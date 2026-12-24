# GhostKeys: Hacker Simulator
Mash any key and cinematic (entirely fictional) code appears. Plain HTML, CSS and JavaScript. No build step, API keys, network calls or assets.

## Run locally
Open `index.html` in a browser.

## Use
Type on a physical keyboard, tap the terminal for your phone's keyboard, or tap **Keyboard** for the on-screen one. Fast typing speeds up output and shows more complex code.

## Upload to GitHub
1. Create a new public repository (for example `ghostkeys`) without a README.
2. In this folder, run:

       git init
       git add .
       git commit -m "Add hacker simulator"
       git branch -M main
       git remote add origin https://github.com/YOUR-USERNAME/ghostkeys.git
       git push -u origin main

Without Git: on the repository page choose **uploading an existing file** and drag in the files. `index.html` must be at the top level.

## GitHub Pages
Settings → Pages → Source: **Deploy from a branch** → `main`, `/ (root)` → Save. After a minute or two the site is at `https://YOUR-USERNAME.github.io/ghostkeys/`.

## Netlify
- From GitHub: **Add new project → Import an existing project → GitHub**, pick the repository, leave the build command empty, set the publish directory to `.`, and deploy.
- Without GitHub: drag this folder onto https://app.netlify.com/drop.
