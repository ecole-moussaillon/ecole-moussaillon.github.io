// Carrousel « Mise à jour 2.7 » (Instagram, Facebook), 1080 × 1350, rendu depuis design/com/maj-2.7/carrousel.html (piste « Nuit et laiton » ; l’ancienne version parchemin est carrousel-parchemin.html).
// Prérequis : le serveur local du jeu sur http://127.0.0.1:8765 (python -m http.server 8765).
// Sortie : design/com/maj-2.7/png/1-maj27-<image>.png
//   node design/com/maj-2.7/rendu.mjs          → Instagram et Facebook, 1080 × 1350
//   node design/com/maj-2.7/rendu.mjs tiktok   → TikTok, 1080 × 1920, dans png-tiktok/
import { spawn } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const CHROME = process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const MODE = process.argv[2] || '';
const TIKTOK = MODE === 'tiktok';
const H = TIKTOK ? 1920 : 1350;
const URL = 'http://127.0.0.1:8765/design/com/maj-2.7/carrousel.html' + (TIKTOK ? '?f=tiktok' : '');
const OUT = 'design/com/maj-2.7/png' + (MODE ? '-' + MODE : '');
const PORT = 9334;
const sleep = ms => new Promise(r => setTimeout(r, ms));
mkdirSync(OUT, { recursive: true });

const chrome = spawn(CHROME, ['--headless=new', `--remote-debugging-port=${PORT}`, `--user-data-dir=${join(tmpdir(), 'moussaillon-posts-' + Date.now())}`,
  '--no-first-run', '--no-default-browser-check', '--hide-scrollbars', 'about:blank'], { stdio: 'ignore' });
let ver;
for (let t = 0; t < 50 && !ver; t++) { try { ver = await (await fetch(`http://127.0.0.1:${PORT}/json/version`)).json(); } catch { await sleep(200); } }
if (!ver) { chrome.kill(); throw new Error('Chrome ne répond pas'); }
const target = await (await fetch(`http://127.0.0.1:${PORT}/json/new?about:blank`, { method: 'PUT' })).json();
const ws = new WebSocket(target.webSocketDebuggerUrl);
await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
let id = 0; const wait = new Map();
ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id && wait.has(m.id)) { const { res, rej } = wait.get(m.id); wait.delete(m.id); m.error ? rej(new Error(m.error.message)) : res(m.result); } };
const cdp = (method, params = {}) => new Promise((res, rej) => { const i = ++id; wait.set(i, { res, rej }); ws.send(JSON.stringify({ id: i, method, params })); });
const js = async expr => { const r = await cdp('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw new Error(r.exceptionDetails.text); return r.result.value; };

await cdp('Page.enable'); await cdp('Runtime.enable');
await cdp('Emulation.setDeviceMetricsOverride', { width: 1200, height: H + 150, deviceScaleFactor: 1, mobile: false });
await cdp('Page.navigate', { url: URL });
await sleep(2500);
await js(`document.fonts.ready.then(() => Promise.all([...document.images].map(i => i.decode().catch(() => null)))).then(() => true)`);
const slides = await js(`[...document.querySelectorAll('.slide')].map(s => { const r = s.getBoundingClientRect(); return { name: s.dataset.name, x: r.x + scrollX, y: r.y + scrollY }; })`);
for (const s of slides) {
  const { data } = await cdp('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true, clip: { x: s.x, y: s.y, width: 1080, height: H, scale: 1 } });
  writeFileSync(join(OUT, s.name + '.png'), Buffer.from(data, 'base64'));
  console.log('écrit', s.name);
}
try { await cdp('Browser.close'); } catch {}
chrome.kill();
