'use strict';
// Everything here is local make-believe: no network requests, no system access.
const $ = s => document.querySelector(s);
const out = $('#out'), native = $('#native');
const pick = a => a[Math.random() * a.length | 0];
const rand = n => Math.random() * n | 0;
const hex = n => Array.from({length: n}, () => '0123456789ABCDEF'[rand(16)]).join('');

/* ---------- Fictional code ---------- */
const BASIC = [
`// boot the pretend mainframe\nconst core = new Mainframe("ORION-7");\nfunction wake(node) {\n  if (!node.online) return false;\n  return core.ping(node.id, 0x3F);\n}`,
`import os, random\n\ndef charge_flux(cells=12):\n    # purely decorative\n    for i in range(cells):\n        print("cell", i, random.randint(100, 999))`,
`$ load --module nebula_ui\n$ mount /sim/holodeck\n$ render --fps 60 --glow max`
];
const ADVANCED = [
`template <typename T>\nclass QuantumLattice {\n  std::vector<T> qubits;\npublic:\n  auto entangle(size_t a, size_t b) -> void {\n    qubits[a] ^= qubits[b] << 0x04;  // movie physics\n  }\n};`,
`async function decryptHologram(stream) {\n  const key = await oracle.derive({ rounds: 4096, salt: "stardust" });\n  return stream.map((b, i) => b ^ key[i % key.length])\n               .reduce((acc, b) => acc + String.fromCharCode(b), "");\n}`,
`struct WarpCore { flux: u64, shields: [u8; 16] }\n\nimpl WarpCore {\n    fn stabilize(&mut self) -> Result<(), Error> {\n        while self.flux > 0xFFFF { self.flux >>= 1; }\n        Ok(())\n    }\n}`
];
const COMMANDS = ['scan --target imaginary.sim', 'trace --route moonbase', 'compile neon_kernel', 'sync --satellite FAKE-9', 'unzip plot_device.pkg'];
const FILES = ['star_map.dat', 'ai_core.bin', 'dragon.cfg', 'hologram.pak', 'coffee.sys'];
const MESSAGES = ['INITIALIZING SYSTEM...', 'LOADING MODULES...', 'ACCESS GRANTED', 'SYSTEM SIMULATION COMPLETE'];

/* ---------- Typing engine ---------- */
let queue = '', line, text = '', combo = 0, lastKey = 0, keys = 0, auto = 0, stage = 0;

const RULES = /(\/\/.*|#.*)|("[^"]*")|\b(0x[\dA-F]+|\d+)\b|\b(const|let|function|return|if|for|while|in|import|def|class|public|template|typename|auto|void|async|await|new|struct|impl|fn|mut)\b|(\w+)(?=\()/g;
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const paint = s => esc(s).replace(RULES, (m, c, str, n, k) => `<span class="${c ? 'c' : str ? 's' : n ? 'n' : k ? 'k' : 'f'}">${m}</span>`);

function newLine(cls = '') {
  if (line) line.classList.remove('cur');
  line = out.appendChild(document.createElement('div'));
  line.className = 'cur ' + cls;
  line.textContent = text = '';
  while (out.children.length > 150) out.firstChild.remove();
}
function type(n) {
  const advanced = combo > 40;
  while (queue.length < n) queue += pick(advanced ? ADVANCED.concat(BASIC.slice(2)) : BASIC) + '\n\n';
  for (const ch of queue.slice(0, n)) {
    if (ch === '\n') { line.innerHTML = paint(text); newLine(); }
    else text += ch;
  }
  queue = queue.slice(n);
  line.innerHTML = paint(text);
  out.scrollTop = out.scrollHeight;
}
function message(msg) {
  const rest = text; newLine('sys'); line.textContent = '> ' + msg;
  newLine(); text = rest; line.innerHTML = paint(rest);
  out.scrollTop = out.scrollHeight;
  log(msg);
}
function hit() {
  const now = Date.now();
  combo = now - lastKey < 600 ? combo + 1 : 0;
  lastKey = now;
  type(Math.min(3 + (combo / 8 | 0), 12));
  beep(300 + rand(500), .03);
  if (++keys % 60 === 0) {
    const msg = MESSAGES[stage++ % 4];
    message(msg);
    if (msg === 'ACCESS GRANTED') banner(msg);
  }
  if (keys % 90 === 0) scan();
}

/* ---------- Side windows ---------- */
function log(msg) {
  const el = $('#log');
  el.textContent = (el.textContent + `\n[${new Date().toLocaleTimeString('en-GB')}] ${msg}`).split('\n').slice(-30).join('\n');
  el.scrollTop = el.scrollHeight;
}
let scanTimer = 0;
function scan() {
  if (scanTimer) return;
  const el = $('#scan');
  el.innerHTML = ['Sim memory', 'Fake ports', pick(FILES), pick(FILES)]
    .map(n => `<div><span>${n}</span> <b>0%</b><div class="bar"><i style="width:0"></i></div></div>`).join('');
  const rows = [...el.children], done = rows.map(() => 0);
  log('Simulated scan started');
  scanTimer = setInterval(() => {
    rows.forEach((r, i) => {
      done[i] = Math.min(100, done[i] + rand(9));
      r.querySelector('b').textContent = done[i] + '%';
      r.querySelector('i').style.width = done[i] + '%';
    });
    if (done.every(d => d === 100)) { stopScan(); log('Scan complete: 0 real things touched'); }
  }, 150);
}
function stopScan() { clearInterval(scanTimer); scanTimer = 0; }

let ambient = 0;
function startAmbient() {
  clearInterval(ambient);
  ambient = setInterval(() => {
    if (document.hidden) return;
    $('#hex').textContent = Array.from({length: 14}, () => `${hex(4)}: ${hex(2)} ${hex(2)} ${hex(2)}`).join('\n');
    if (Math.random() < .5) log(pick(['$ ' + pick(COMMANDS), 'Loading ' + pick(FILES), 'Node 0x' + hex(4) + ' responded']));
  }, 900);
}

/* ---------- Banner and sound ---------- */
let bannerTimer, audio, sound = false;
function banner(msg) {
  const b = $('#banner');
  b.textContent = msg; b.hidden = false;
  clearTimeout(bannerTimer);
  bannerTimer = setTimeout(() => b.hidden = true, 2200);
  beep(880, .25);
}
function beep(freq, len) {
  if (!sound || !audio) return;
  const o = audio.createOscillator(), g = audio.createGain();
  o.type = 'square'; o.frequency.value = freq; g.gain.value = .03;
  o.connect(g).connect(audio.destination);
  o.start(); o.stop(audio.currentTime + len);
}

/* ---------- Buttons ---------- */
const THEMES = ['green', 'cyber', 'red', 'matrix'], NAMES = ['Classic Green Hacker', 'Blue Cyberpunk', 'Red Terminal', 'Matrix'];
let theme = 0;
const actions = {
  start() {
    if (auto) return;
    startAmbient(); message('INITIALIZING SYSTEM...'); scan();
    auto = setInterval(() => type(3), 50);
  },
  stop() {
    clearInterval(auto); clearInterval(ambient); auto = 0; stopScan();
    message('Simulation stopped');
  },
  code() { queue = ''; newLine(); type(0); queue = pick(ADVANCED) + '\n'; type(queue.length); },
  scan,
  access() { message('ACCESS GRANTED'); banner('ACCESS GRANTED'); },
  clear() { out.textContent = ''; line = null; queue = ''; newLine(); },
  theme() {
    theme = (theme + 1) % 4;
    document.documentElement.dataset.theme = THEMES[theme];
    color = getComputedStyle(document.documentElement).getPropertyValue('--fg');
    message('Theme: ' + NAMES[theme]);
  },
  sound(btn) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return message('Sound is not supported in this browser');
    audio = audio || new AC(); audio.resume();
    sound = !sound;
    btn.textContent = sound ? 'Sound on' : 'Sound off';
    btn.classList.toggle('on', sound); beep(600, .1);
  },
  full() {
    const d = document, el = d.documentElement;
    const req = el.requestFullscreen || el.webkitRequestFullscreen;
    if (!req) return message('Fullscreen unavailable here. On iPhone, use Share, then Add to Home Screen.');
    const active = d.fullscreenElement || d.webkitFullscreenElement;
    Promise.resolve(active ? (d.exitFullscreen || d.webkitExitFullscreen).call(d) : req.call(el))
      .catch(() => message('Fullscreen was blocked'));
  },
  keys(btn) {
    const kb = $('#kb');
    kb.hidden = !kb.hidden;
    btn.classList.toggle('on', !kb.hidden); native.blur();
  }
};
document.addEventListener('click', e => {
  const btn = e.target.closest('button[data-a]');
  if (!btn) return;
  actions[btn.dataset.a](btn);
  if (e.detail) btn.blur(); // so Space types code instead of pressing the button again
});

/* ---------- Input: physical, phone and on-screen keyboards ---------- */
document.addEventListener('keydown', e => {
  if (e.target === native || e.ctrlKey || e.metaKey || e.altKey) return;
  if (e.key.length > 1 && !['Enter', 'Backspace'].includes(e.key)) return;
  if (e.target.tagName === 'BUTTON' && (e.key === 'Enter' || e.key === ' ')) return;
  e.preventDefault(); hit();
});
native.addEventListener('input', () => { hit(); native.value = ''; });
out.addEventListener('click', () => { if ($('#kb').hidden) native.focus({preventScroll: true}); });
['1234567890', 'qwertyuiop', 'asdfghjkl', 'zxcvbnm;()'].forEach(row => {
  const div = $('#kb').appendChild(document.createElement('div'));
  for (const c of row) {
    const b = div.appendChild(document.createElement('button'));
    b.textContent = c; b.tabIndex = -1;
    b.addEventListener('pointerdown', e => { e.preventDefault(); hit(); });
  }
});
// Keep the layout above the phone keyboard
if (window.visualViewport) visualViewport.addEventListener('resize', () => {
  document.body.style.height = visualViewport.height + 'px'; window.scrollTo(0, 0);
});

/* ---------- Matrix rain (about 20 fps, light on old phones) ---------- */
const canvas = $('#rain'), ctx = canvas.getContext('2d');
let drops = [], color = '#39ff6a';
function resize() {
  canvas.width = innerWidth; canvas.height = innerHeight;
  drops = Array.from({length: Math.ceil(innerWidth / 16)}, () => rand(innerHeight / 16));
}
addEventListener('resize', resize);
setInterval(() => {
  if (document.hidden) return;
  ctx.fillStyle = 'rgba(0,0,0,.1)'; ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.font = '14px monospace';
  drops.forEach((y, i) => {
    ctx.fillStyle = theme === 3 && Math.random() < .08 ? '#fff' : color;
    ctx.fillText(pick('アカサタナハマ0123456789ABCDEF'), i * 16, y * 16);
    drops[i] = y * 16 > canvas.height && Math.random() > .97 ? 0 : y + 1;
  });
}, 50);

resize(); newLine(); startAmbient();
message('Press any key, tap Keyboard, or tap Start hacking');
