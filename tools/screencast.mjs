// Screencasts du jeu pour les réseaux sociaux : Chrome sans fenêtre (protocole DevTools, aucune dépendance npm)
// enregistre des séquences jouées automatiquement, puis ffmpeg les rend en MP4 H.264 à cadence fixe.
//
//   node tools/screencast.mjs                     toutes les scènes, format 9:16 (1080 × 1920)
//   node tools/screencast.mjs carte boss          seulement ces scènes
//   node tools/screencast.mjs --format=16x9       format 16:9 (1920 × 1080) : l'écran du téléphone au centre d'un fond flouté
//   node tools/screencast.mjs --format=all        les deux formats, tirés du même enregistrement
//   node tools/screencast.mjs --list              liste des scènes
//
// Le jeu est servi par python -m http.server sur 127.0.0.1:8766 (lancé et arrêté par l'outil s'il ne répond pas ;
// --port=NNNN pour un autre port). Sortie : design/com/screencasts/<format>/<scène>.mp4 (hors git), plus une
// planche <scène>-planche.jpg de six images extraites du MP4 pour contrôle.
// Pas de son : Chrome sans fenêtre ne le capture pas. Les bruitages se posent au montage (skill real-sfx).
import { spawn, execFileSync } from 'node:child_process';
import { mkdirSync, writeFileSync, rmSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const opt = (k, d) => (args.find(a => a.startsWith(`--${k}=`)) || '').split('=')[1] || d;
const CHROME = process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const HTTP = +opt('port', 8766), BASE = `http://127.0.0.1:${HTTP}`;
const DEVTOOLS = 9334, FPS = 30;
const OUT = join(ROOT, 'design/com/screencasts');
const sleep = ms => new Promise(r => setTimeout(r, ms));

// Le jeu est conçu en portrait : on filme toujours un téléphone de 360 × 640 points à l'échelle 3 (1080 × 1920),
// puis chaque format de sortie est tiré du même enregistrement. Formats : [nom, largeur, hauteur de la vidéo].
const VIEW = [360, 640, 3];
const FORMATS = { '9x16': ['9x16', 1080, 1920], '16x9': ['16x9', 1920, 1080] };
const fmts = opt('format', '9x16') === 'all' ? Object.values(FORMATS) : [FORMATS[opt('format', '9x16')] || FORMATS['9x16']];

/* ---------- Serveur du jeu ---------- */
let server;
const up = async () => { try { return (await fetch(`${BASE}/index.html`)).ok; } catch { return false; } };
if (!args.includes('--list') && !await up()) {
  server = spawn('python', ['-m', 'http.server', String(HTTP), '--bind', '127.0.0.1'], { cwd: ROOT, stdio: 'ignore' });
  for (let t = 0; t < 50 && !await up(); t++) await sleep(200);
  if (!await up()) { server.kill(); throw new Error(`Le serveur du jeu ne répond pas sur ${BASE}`); }
}

/* ---------- Chrome et protocole DevTools ---------- */
let chrome, ws, id = 0;
const wait = new Map(), listeners = new Set();
async function launch() {
  chrome = spawn(CHROME, ['--headless=new', `--remote-debugging-port=${DEVTOOLS}`, `--user-data-dir=${join(tmpdir(), 'moussaillon-screencast-' + Date.now())}`,
    '--no-first-run', '--no-default-browser-check', '--hide-scrollbars', '--mute-audio', '--autoplay-policy=no-user-gesture-required', 'about:blank'], { stdio: 'ignore' });
  let ver;
  for (let t = 0; t < 50 && !ver; t++) { try { ver = await (await fetch(`http://127.0.0.1:${DEVTOOLS}/json/version`)).json(); } catch { await sleep(200); } }
  if (!ver) throw new Error('Chrome ne répond pas');
  const target = await (await fetch(`http://127.0.0.1:${DEVTOOLS}/json/new?about:blank`, { method: 'PUT' })).json();
  ws = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
  ws.onmessage = e => { const m = JSON.parse(e.data);
    if (m.id && wait.has(m.id)) { const { res, rej } = wait.get(m.id); wait.delete(m.id); m.error ? rej(new Error(m.error.message)) : res(m.result); }
    else if (m.method) listeners.forEach(f => f(m)); };
  await cdp('Page.enable'); await cdp('Runtime.enable');
}
const cdp = (method, params = {}) => new Promise((res, rej) => { const i = ++id; wait.set(i, { res, rej }); ws.send(JSON.stringify({ id: i, method, params })); });
const js = async expr => { const r = await cdp('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true });
  if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text); return r.result.value; };
let nav = 0;
const go = async (hash = '', ms = 3500) => { await cdp('Page.navigate', { url: `${BASE}/index.html?heure=jour&sc=${++nav}${hash}` }); await sleep(ms); await prep(); };

/* ---------- Aides injectées dans la page ---------- */
// Doigt : un cercle qui s'enfonce puis s'efface là où l'on touche, avant le vrai clic. Nettoyage des bulles d'aide.
const prep = () => js(`(() => {
  if (!document.getElementById('sc-style')) { const s = document.createElement('style'); s.id = 'sc-style';
    s.textContent = '.sc-tap{position:fixed;z-index:2147483647;width:56px;height:56px;margin:-28px 0 0 -28px;border-radius:50%;pointer-events:none;background:rgba(255,255,255,.45);border:3px solid rgba(255,255,255,.95);box-shadow:0 2px 10px rgba(0,0,0,.35);animation:sc-tap .65s ease-out forwards}'
      + '@keyframes sc-tap{0%{transform:scale(1.35);opacity:0}25%{transform:scale(.8);opacity:1}100%{transform:scale(1.5);opacity:0}}'
      + '.coach,.toast{display:none!important}';
    document.head.appendChild(s); }
  window.__tap = async el => { if (typeof el === 'string') el = document.querySelector(el); if (!el) return false;
    const r = el.getBoundingClientRect(), d = document.createElement('div'); d.className = 'sc-tap';
    d.style.left = (r.left + r.width / 2) + 'px'; d.style.top = (r.top + r.height / 2) + 'px'; document.body.appendChild(d);
    setTimeout(() => d.remove(), 700); await new Promise(r => setTimeout(r, 160)); el.click(); return true; };
  // Répond à la question en cours comme un enfant : bon choix ou mauvais, chiffres tapés au pavé puis OK.
  window.__solve = async ok => { const A = window.__arch, q = A.R && A.R.q; if (!q) return 'pas de question';
    const pause = ms => new Promise(r => setTimeout(r, ms));
    if (q.choices) { const k = q.choices.findIndex(c => A.check(c)[0] === ok); return (await window.__tap(document.querySelectorAll('[data-a="choice"]')[k < 0 ? 0 : k])) && q.kind; }
    if (q.kind === 'keypad' || q.kind === 'mineRead') { const v = ok ? String(q.answer) : String((+q.answer || 0) + (q.answer > 1 ? -1 : 1));
      for (const c of v) { await window.__tap('[data-a="key"][data-k="' + c + '"]'); await pause(260); }
      await window.__tap('[data-a="key"][data-k="ok"]'); return q.kind; }
    A.answer(ok, ok ? String(q.answerText || q.answer) : '—'); return q.kind + ' (réponse directe)'; };
  document.querySelectorAll('.modal').forEach(x => x.remove());
  return true; })()`);
const tap = sel => js(`window.__tap(${JSON.stringify(sel)})`);
const solve = ok => js(`window.__solve(${ok})`);
const clean = () => js(`document.querySelectorAll('.coach,.toast,.modal').forEach(x => x.remove()); true`);
// Attend que la question suivante soit affichée (ou la fin de l'escale)
const nextQ = async (max = 6000) => { const k0 = await js('window.__arch.R ? window.__arch.R.k : -1');
  for (let t = 0; t < max; t += 100) { await sleep(100); if (await js(`!window.__arch.R || window.__arch.R.done || (window.__arch.R.k !== ${k0} && !window.__arch.R.locked)`)) break; }
  await clean(); };
// Défilement doux de la carte (easing sinusoïdal, image par image)
const scrollMap = (to, ms) => js(`new Promise(res => { const m = document.getElementById('mapScroll'); if (!m) return res(false);
  const a = m.scrollTop, b = typeof ${JSON.stringify(to)} === 'number' ? ${JSON.stringify(to)} : (${JSON.stringify(to)} === 'haut' ? 0 : m.scrollHeight), t0 = performance.now();
  const f = now => { const p = Math.min(1, (now - t0) / ${ms}); m.scrollTop = a + (b - a) * (1 - Math.cos(Math.PI * p)) / 2; p < 1 ? requestAnimationFrame(f) : res(true); }; requestAnimationFrame(f); })`);

// Profil de démonstration : CE2, quelques îles avancées, tutoriels vus, sons coupés (aucun son n'est enregistré)
async function demoProfile(extra = '') {
  await go('', 2500);
  await js(`(() => { const A = window.__arch, S = A.S;
    Object.assign(S, { name: 'Léo', grade: 'ce2', intro: true, avatar: 'a', gold: 1245, gems: 4, sound: false, music: false, voice: false, limit: 0 });
    Object.keys(S.tuto || {}).forEach(k => S.tuto[k] = 1);
    ['choices','mine','keypad','line','money','type','pizza','words','clock','tap','listen','read','gem1','star1','boss','chest'].forEach(k => S.tuto[k] = 1);
    A.setGrade && A.setGrade('ce2');
    const p = (id, node, stars) => { const s = A.IS(id); s.node = node; stars.forEach((v, k) => { s.stars[k + 1] = v; }); };
    p('canons', 7, [3, 3, 2, 3, 3, 2]); p('stade', 5, [3, 2, 3, 3]); p('mine', 3, [2, 3]); p('lecture', 4, [3, 3, 2]); p('anglais', 3, [3, 2]);
    ${extra}
    dispatchEvent(new Event('pagehide')); return true; })()`);
  await go('#direct', 4000);
  await clean();
}

/* ---------- Enregistrement ---------- */
// Page.startScreencast n'envoie une image que quand l'écran change : chaque image dure jusqu'à la suivante.
async function record(name, play) {
  const W = VIEW[0] * VIEW[2], H = VIEW[1] * VIEW[2], tmp = join(tmpdir(), `moussaillon-sc-${name}-${Date.now()}`);
  mkdirSync(tmp, { recursive: true });
  const frames = [];
  const on = m => { if (m.method !== 'Page.screencastFrame') return; const { data, metadata, sessionId } = m.params;
    const f = join(tmp, `f${String(frames.length).padStart(5, '0')}.jpg`); writeFileSync(f, Buffer.from(data, 'base64'));
    frames.push({ f, t: metadata.timestamp }); cdp('Page.screencastFrameAck', { sessionId }).catch(() => {}); };
  listeners.add(on);
  await cdp('Page.startScreencast', { format: 'jpeg', quality: 92, maxWidth: W, maxHeight: H, everyNthFrame: 1 });
  const t0 = Date.now() / 1000;
  await play();
  const t1 = Date.now() / 1000, dur = t1 - t0;
  await cdp('Page.stopScreencast'); listeners.delete(on);
  if (!frames.length) throw new Error(`${name} : aucune image reçue`);
  // Liste ffmpeg (concat) : durée de chaque image = écart avec la suivante ; la dernière tient jusqu'à la fin de la scène
  frames[0].t = Math.max(frames[0].t, t0);
  const fwd = p => p.replace(/\\/g, '/');
  const lines = frames.map((fr, k) => `file '${fwd(fr.f)}'\nduration ${Math.max(0.001, ((frames[k + 1] ? frames[k + 1].t : t1) - (k ? fr.t : t0))).toFixed(4)}`);
  writeFileSync(join(tmp, 'list.txt'), lines.join('\n') + `\nfile '${fwd(frames.at(-1).f)}'\n`);
  for (const [fname, OW, OH] of fmts) {
    const dir = join(OUT, fname), mp4 = join(dir, `${name}.mp4`); mkdirSync(dir, { recursive: true });
    // 9:16 : l'écran tel quel. 16:9 : l'écran au centre (hauteur 1000 px) sur un agrandissement flouté et assombri de lui-même.
    const vf = OW < OH ? `scale=${OW}:${OH}:flags=lanczos:in_range=pc:out_range=tv,fps=${FPS},format=yuv420p`
      : `fps=${FPS},split[a][b];[a]scale=${OW}:-2,crop=${OW}:${OH},boxblur=40:3,eq=brightness=-0.18:saturation=1.1[bg];[b]scale=-2:${OH - 80}:flags=lanczos[fg];[bg][fg]overlay=(W-w)/2:(H-h)/2,scale=in_range=pc:out_range=tv,format=yuv420p`;
    execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', join(tmp, 'list.txt'), '-filter_complex', vf,
      '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-color_range', 'tv', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-preset', 'slow', '-crf', '17', '-profile:v', 'high', '-movflags', '+faststart', '-r', String(FPS), mp4]);
    // Planche de contrôle : six images réparties sur la durée, extraites du MP4 final
    execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-i', mp4, '-vf', `fps=6/${dur.toFixed(2)},scale=-2:${OW < OH ? 640 : 360},tile=6x1:padding=8:color=0x0b2230`, '-frames:v', '1', join(dir, `${name}-planche.jpg`)]);
    console.log(`${fname}/${name}.mp4 : ${dur.toFixed(1)} s, ${frames.length} images reçues (${(frames.length / dur).toFixed(0)} par seconde)`);
  }
  rmSync(tmp, { recursive: true, force: true });
}

/* ---------- Scènes ---------- */
// Chaque scène : [description, préparation (non filmée), jeu filmé]
const SCENES = {
  carte: ['La carte de l’archipel défile, puis on touche l’île des Canons',
    async () => { await demoProfile(); await scrollMap('bas', 10); await sleep(600); },
    async () => { await sleep(800); await scrollMap('haut', 5000); await sleep(700); await scrollMap('bas', 4500); await sleep(900);
      await tap('[data-a="isle"][data-i="canons"], [data-i="canons"]'); await sleep(2600); }],
  ile: ['La route d’une île : niveaux, coffre au niveau 5 et boss au niveau 10',
    async () => { await demoProfile(); },
    async () => { await js(`window.__arch.renderIsle('canons'); true`); await sleep(600); await clean(); await sleep(3200);
      await js(`(() => { const l = document.querySelector('.route-list'); if (l) l.scrollTo({ top: l.scrollHeight, behavior: 'smooth' }); return true; })()`); await sleep(2600);
      await js(`(() => { const l = document.querySelector('.route-list'); if (l) l.scrollTo({ top: 0, behavior: 'smooth' }); return true; })()`); await sleep(2400); }],
  'bonne-reponse': ['Escale des Canons : deux bonnes réponses tapées au pavé, le boulet touche, les doublons tombent',
    async () => { await demoProfile(); await js(`window.__arch.startEscale('canons', 7); true`); await sleep(2200); await clean(); },
    async () => { await sleep(1200); await solve(true); await sleep(600); await nextQ(); await sleep(1400); await solve(true); await sleep(600); await nextQ(); await sleep(1000); }],
  'erreur-pi': ['Une erreur, puis la fiche « Pas tout à fait ! » où Pi explique la bonne réponse',
    async () => { await demoProfile(); await js(`window.__arch.startEscale('canons', 6); true`); await sleep(2200); await clean(); },
    async () => { await sleep(1200); await solve(false); await sleep(5500); await tap('.sheet-err [data-a="next"]'); await sleep(1800); }],
  'choix-anglais': ['Île de l’anglais : on touche la bonne réponse parmi les choix',
    async () => { await demoProfile(); await js(`window.__arch.startEscale('anglais', 3); true`); await sleep(2200); await clean(); },
    async () => { await sleep(1800); await solve(true); await sleep(600); await nextQ(); await sleep(1800); await solve(true); await sleep(2200); }],
  boss: ['Le boss du niveau 10 : il entre en scène, trois bonnes réponses le font reculer',
    async () => { await demoProfile(`p('canons', 10, [3, 3, 2, 3, 3, 2, 3, 3, 3]);`); },
    async () => { await js(`window.__arch.startEscale('canons', 10); true`); await sleep(3200); await clean();
      for (let k = 0; k < 3; k++) { await solve(true); await sleep(600); await nextQ(); await clean(); await sleep(900); } await sleep(800); }],
  coffre: ['Niveau 5 des Canons réussi : le navire coule, écran de victoire, on ouvre le coffre et les récompenses défilent',
    async () => { await demoProfile(`p('canons', 5, [3, 3, 2, 3]); delete A.IS('canons').stars[5]; delete A.IS('canons').stars[6];`); await js(`window.__arch.startEscale('canons', 5); true`); await sleep(2200); await clean();
      for (let k = 0; k < 5; k++) { await solve(true); await nextQ(8000); } await sleep(300); },
    async () => { await sleep(600); await solve(true); await sleep(3400); await clean(); await sleep(1600); await tap('#chest'); await sleep(4800); }],
};

if (args.includes('--list')) { for (const [k, [d]] of Object.entries(SCENES)) console.log(`${k.padEnd(14)} ${d}`); process.exit(0); }
const pick = args.filter(a => !a.startsWith('--'));
const bad = pick.filter(k => !SCENES[k]); if (bad.length) throw new Error(`Scènes inconnues : ${bad.join(', ')} (voir --list)`);
const todo = pick.length ? pick : Object.keys(SCENES);

try {
  await launch();
  await cdp('Emulation.setTouchEmulationEnabled', { enabled: true });
  await cdp('Emulation.setDeviceMetricsOverride', { width: VIEW[0], height: VIEW[1], deviceScaleFactor: VIEW[2], mobile: true });
  for (const name of todo) {
    const [, setup, play] = SCENES[name];
    try { await setup(); await record(name, play); }
    catch (e) { console.error(`${name} : échec — ${e.message}`); }
  }
} finally {
  try { await cdp('Browser.close'); } catch {}
  chrome?.kill(); server?.kill();
}
