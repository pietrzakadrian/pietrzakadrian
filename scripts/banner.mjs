// node scripts/banner.mjs → assets/book.png (880×380 at double density)
import { execFileSync } from 'node:child_process';
import { rmSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { fileURLToPath } from 'node:url';

const assets = fileURLToPath(new URL('../assets/', import.meta.url));
const chrome =
  process.env.CHROME ??
  `${homedir()}/Library/Caches/ms-playwright/chromium_headless_shell-1259/chrome-headless-shell-mac-arm64/chrome-headless-shell`;

const INK = '#1f2430';
const YELLOW = '#fbbf24';
const PAPER = '#fffdf5';
const WIDTH = 880;
const HEIGHT = 380;

const html = `<!doctype html><html lang="en"><meta charset="utf-8">
<style>
@font-face{font-family:Figtree;src:url(fonts/figtree-latin-wght-normal.woff2) format('woff2');font-weight:300 900}
*{box-sizing:border-box;margin:0}
html,body{width:${WIDTH}px;height:${HEIGHT}px;overflow:hidden;background:transparent}
.card{position:relative;width:100%;height:100%;border-radius:20px;overflow:hidden;background:${INK};color:${PAPER};font-family:Figtree,sans-serif;-webkit-font-smoothing:antialiased}
.text{position:absolute;left:48px;top:44px;width:500px}
.tag{font:600 13px/1 ui-monospace,'SF Mono',Menlo,monospace;color:${YELLOW};letter-spacing:.02em}
h1{margin-top:20px;font-size:37px;line-height:1.08;font-weight:800;letter-spacing:-.03em}
h1 em{font-style:normal;color:${YELLOW}}
p{margin-top:18px;font-size:17px;line-height:1.45;font-weight:500;color:rgba(255,253,245,.72)}
.button{position:absolute;left:48px;bottom:44px;display:flex;align-items:center;gap:10px;height:46px;padding:0 22px;border-radius:23px;background:${YELLOW};color:${INK};font-size:17px;font-weight:700}
.button svg{width:18px;height:18px}
.cover{position:absolute;right:64px;top:44px;width:255px;height:340px;border-radius:4px;transform:rotate(4deg);box-shadow:0 2px 0 rgba(255,255,255,.18) inset,-14px 22px 40px rgba(0,0,0,.55)}
</style>
<body><div class="card">
<div class="text">
<div class="tag">chore/dead-code · revert 33607fc1</div>
<h1>An agent removed<br>a permission check.<br><em>Every test passed.</em></h1>
<p>Coding with AI Agents: 195 rules for your own agent, taken from a platform of 12 microservices.</p>
</div>
<div class="button">Get the book<svg viewBox="0 0 18 18" fill="none" stroke="${INK}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9h12M10 4l5 5-5 5"/></svg></div>
<img class="cover" src="coding-with-ai-agents.png" alt="">
</div></body></html>`;

writeFileSync(`${assets}book.html`, html);
execFileSync(chrome, [
  '--no-sandbox',
  '--allow-file-access-from-files',
  '--hide-scrollbars',
  '--default-background-color=00000000',
  '--force-device-scale-factor=2',
  `--window-size=${WIDTH},${HEIGHT}`,
  '--virtual-time-budget=4000',
  `--screenshot=${assets}book.png`,
  `file://${assets}book.html`,
]);
rmSync(`${assets}book.html`);
console.log('assets/book.png');
