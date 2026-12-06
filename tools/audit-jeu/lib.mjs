// Banc d'essai du jeu : sert le dépôt en local et pilote Chrome sans fenêtre par le protocole DevTools
// (aucune dépendance npm, même principe que tools/screencast.mjs).
import { spawn } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { rmSync } from 'node:fs';

export const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
export const sleep = ms => new Promise(r => setTimeout(r, ms));
const CHROME = process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe';

export async function open({ http = 8791, devtools = 9351, width = 390, height = 844, mobile = true, dpr = 2, touch = true } = {}) {
  const BASE = `http://127.0.0.1:${http}`;
  const up = async () => { try { return (await fetch(`${BASE}/index.html`)).ok; } catch { return false; } };
  let server = null;
  if (!await up()) {
    server = spawn('python', ['-m', 'http.server', String(http), '--bind', '127.0.0.1'], { cwd: ROOT, stdio: 'ignore' });
    for (let t = 0; t < 50 && !await up(); t++) await sleep(200);
    if (!await up()) { server.kill(); throw new Error(`Le serveur du jeu ne répond pas sur ${BASE}`); }
  }
  const profile = join(tmpdir(), 'moussaillon-audit-' + Date.now() + '-' + devtools);
  const chrome = spawn(CHROME, ['--headless=new', `--remote-debugging-port=${devtools}`, `--user-data-dir=${profile}`,
    '--no-first-run', '--no-default-browser-check', '--hide-scrollbars', '--mute-audio', '--autoplay-policy=no-user-gesture-required', 'about:blank'], { stdio: 'ignore' });
  let ver;
  for (let t = 0; t < 60 && !ver; t++) { try { ver = await (await fetch(`http://127.0.0.1:${devtools}/json/version`)).json(); } catch { await sleep(200); } }
  if (!ver) throw new Error('Chrome ne répond pas');
  const target = await (await fetch(`http://127.0.0.1:${devtools}/json/new?about:blank`, { method: 'PUT' })).json();
  const ws = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
  let id = 0; const wait = new Map(); const logs = [];
  ws.onmessage = e => { const m = JSON.parse(e.data);
    if (m.id && wait.has(m.id)) { const { res, rej } = wait.get(m.id); wait.delete(m.id); m.error ? rej(new Error(m.error.message)) : res(m.result); }
    else if (m.method === 'Inspector.targetCrashed') { for (const { rej } of wait.values()) rej(new Error('La page a planté (moteur de rendu arrêté, mémoire ?)')); wait.clear(); }
    else if (m.method === 'Runtime.exceptionThrown') { const d = m.params.exceptionDetails; logs.push({ t: 'exception', text: (d.exception && d.exception.description) || d.text, url: d.url, line: d.lineNumber }); }
    else if (m.method === 'Runtime.consoleAPICalled' && ['error', 'warning'].includes(m.params.type)) logs.push({ t: m.params.type, text: m.params.args.map(a => a.value ?? a.description ?? '').join(' ') });
    else if (m.method === 'Log.entryAdded' && m.params.entry.level === 'error') logs.push({ t: 'log', text: m.params.entry.text, url: m.params.entry.url }); };
  const cdp = (method, params = {}) => new Promise((res, rej) => { const i = ++id; wait.set(i, { res, rej }); ws.send(JSON.stringify({ id: i, method, params })); });
  await cdp('Page.enable'); await cdp('Runtime.enable'); await cdp('Log.enable');
  const js = async expr => { const r = await cdp('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true });
    if (r.exceptionDetails) throw new Error((r.exceptionDetails.exception && r.exceptionDetails.exception.description) || r.exceptionDetails.text); return r.result.value; };
  const viewport = async (w, h, o = {}) => { await cdp('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: o.dpr ?? dpr, mobile: o.mobile ?? mobile, screenWidth: w, screenHeight: h });
    await cdp('Emulation.setTouchEmulationEnabled', { enabled: o.touch ?? touch }); };
  await viewport(width, height);
  const go = async (query = '', ms = 2500) => { await cdp('Page.navigate', { url: `${BASE}/index.html${query}` }); await sleep(ms); };
  // Vrai toucher (ou vrai clic) aux coordonnées de l'écran : passe par le test d'atteinte du navigateur, comme un doigt
  const tap = async (x, y, hold = 60) => { await cdp('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y, id: 1 }] }); await sleep(hold); await cdp('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await sleep(30); };
  const click = async (x, y) => { await cdp('Input.dispatchMouseEvent', { type: 'mousePressed', x, y, button: 'left', clickCount: 1 }); await cdp('Input.dispatchMouseEvent', { type: 'mouseReleased', x, y, button: 'left', clickCount: 1 }); };
  const shot = async file => { const r = await cdp('Page.captureScreenshot', { format: 'png' }); const { writeFileSync } = await import('node:fs'); writeFileSync(file, Buffer.from(r.data, 'base64')); };
  const close = async () => { try { ws.close(); } catch {} chrome.kill(); if (server) server.kill(); await sleep(400); try { rmSync(profile, { recursive: true, force: true }); } catch {} };
  return { BASE, cdp, js, go, viewport, tap, click, shot, logs, close };
}
