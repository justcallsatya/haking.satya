// name, runway length, gust, tailwind, towers [x,height], deck movement, fog, night
const L=[
["First solo",800,0,0,[],0,0,0],
["Shorter strip",600,0,0,[],0,0,0],
["Breezy day",650,14,0,[],0,0,0],
["The mast",650,8,0,[[1800,110]],0,0,0],
["Tailwind",700,10,18,[],0,0,0],
["Night shift",580,12,0,[[1500,130]],0,0,1],
["Fog bank",600,10,0,[[1700,90]],0,1,0],
["City approach",560,16,0,[[1100,190],[1550,140],[1950,80]],0,0,0],
["Carrier deck",520,12,0,[],22,0,0],
["Storm final",500,24,10,[[1500,130],[1900,90]],14,1,1]];
const RS=2200,G=390,c=document.getElementById("c"),g=c.getContext("2d"),keys={};
let lv=0,open=0,p,state="ready",msg="",t=0,last=0;
try{open=Math.min(9,+localStorage.getItem("sf-open")||0)}catch(e){}
const go=document.getElementById("go"),bar=document.getElementById("levels");
function menu(){bar.innerHTML="";L.forEach((l,i)=>{const b=document.createElement("button");b.textContent=i+1;b.title=l[0];b.disabled=i>open;if(i==lv)b.className="on";b.onclick=()=>pick(i);bar.append(b)})}
function pick(i){lv=i;reset();menu()}
function reset(){p={x:0,h:260,v:100,vy:-8};t=0;state="ready";msg="Press Start or Space";go.textContent="Start"}
function start(){if(state=="fly")return;if(state=="won"&&lv<9)pick(lv+1);else reset();state="fly";go.textContent="Flying"}
const deck=()=>L[lv][5]*(1+Math.sin(t*1.3));
function end(ok,text){state=ok?"won":"lost";msg=text;go.textContent=ok?(lv<9?"Next level":"Play again"):"Retry";
if(ok&&lv==open&&lv<9){open++;try{localStorage.setItem("sf-open",open)}catch(e){}menu()}}
function step(dt){
const [,len,gust,tail,towers,move]=L[lv];t+=dt;
p.v+=((keys.ArrowRight?1:0)-(keys.ArrowLeft?1:0))*25*dt;p.v=Math.max(50,Math.min(140,p.v));
let want=keys.ArrowUp?45:keys.ArrowDown?-60:-8;if(p.v<65)want=-70;
p.vy+=(want-p.vy)*3*dt;
const sink=p.vy+gust*Math.sin(t*1.9)*Math.sin(t*.7);
p.x+=(p.v+tail)*dt;p.h=Math.min(330,p.h+sink*dt);
for(const [x,h] of towers)if(Math.abs(p.x-x)<22&&p.h<h)return end(false,"You hit a tower. Climb earlier.");
const on=p.x>=RS&&p.x<=RS+len,floor=on?deck():0;
if(p.h<=floor){p.h=floor;
 const rel=sink-(on?move*1.3*Math.cos(t*1.3):0),speed=p.v+tail;
 if(!on)return end(false,p.x<RS?"Landed short of the runway.":"Landed past the runway.");
 if(rel<-32)return end(false,"Too hard. Release Descend just before touchdown.");
 if(speed>112)return end(false,"Too fast. Slow down on approach.");
 if(p.x+speed*speed/28>RS+len)return end(false,"Overran the end. Touch down earlier or slower.");
 return end(true,lv<9?"Smooth landing!":"All 10 runways cleared!")}
if(p.x>RS+len)end(false,"Missed the runway.")}
function draw(){
const [name,len,,tail,towers,,fog,night]=L[lv],ox=p.x-160,R=(col,x,y,w,h)=>{g.fillStyle=col;g.fillRect(x,y,w,h)};
R(night?"#101d33":"#9ed0e6",0,0,800,450);
R(night?"#1d3326":"#5d8a4a",0,G,800,60);
const deckY=G-deck();
R("#333b44",RS-ox,deckY,len,14);
for(let x=10;x<len;x+=50)R("#fff",RS-ox+x,deckY+6,24,3);
for(let x=0;x<=len;x+=len/8)R(night?"#ffc400":"#e8552d",RS-ox+x-2,deckY-6,4,6);
for(const [x,h] of towers){R("#6b4a5c",x-ox-12,G-h,24,h);R("#ff3b30",x-ox-4,G-h-6,8,6)}
if(fog){const f=g.createLinearGradient(260,0,600,0);f.addColorStop(0,"rgba(215,222,226,0)");f.addColorStop(1,"rgba(215,222,226,.95)");R(f,260,0,540,450)}
g.save();g.translate(160,G-p.h-8);g.rotate(-p.vy/300);
g.fillStyle="#fff";g.strokeStyle="#14263a";g.lineWidth=2;
g.beginPath();g.ellipse(0,0,30,8,0,0,7);g.fill();g.stroke();
g.beginPath();g.moveTo(-20,-4);g.lineTo(-30,-22);g.lineTo(-13,-6);g.fill();g.stroke();
R("#ffc400",-8,0,20,5);g.restore();
R("#14263a",0,0,800,34);
g.font="bold 16px Trebuchet MS";g.fillStyle="#ffc400";g.textAlign="left";
g.fillText(`${lv+1}. ${name}`,12,23);g.textAlign="right";
g.fillText(`Height ${p.h-deck()|0}   Speed ${p.v+tail|0}/112   Sink ${Math.max(0,-p.vy)|0}/32   Runway ${Math.max(0,RS-p.x)|0}`,788,23);
if(state!="fly"){R("#14263a",100,180,600,60);g.fillStyle="#fff";g.textAlign="center";g.font="bold 20px Trebuchet MS";g.fillText(msg,400,217)}}
function frame(now){const dt=Math.min(.05,(now-last)/1000);last=now;if(state=="fly")step(dt);draw();requestAnimationFrame(frame)}
addEventListener("keydown",e=>{if(e.code=="Space"){e.preventDefault();start()}else if(e.key.startsWith("Arrow")){e.preventDefault();keys[e.key]=1}});
addEventListener("keyup",e=>keys[e.key]=0);
document.querySelectorAll("[data-k]").forEach(b=>{b.onpointerdown=()=>keys[b.dataset.k]=1;b.onpointerup=b.onpointerleave=b.onpointercancel=()=>keys[b.dataset.k]=0});
go.onclick=()=>{go.blur();start()};
lv=open;reset();menu();requestAnimationFrame(frame);
