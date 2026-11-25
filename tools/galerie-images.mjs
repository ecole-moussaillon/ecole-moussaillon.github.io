// Galerie locale de toutes les images de Moussaillon : assets du jeu, originaux PNG (dossiers Codex),
// dossier design/ et anciennes versions retrouvées dans l'historique git.
// Usage : node tools/galerie-images.mjs   →   design/com/galerie-images.html
// Les vignettes et l'historique sont écrits dans design/com/galerie/ (hors git, voir .gitignore).
// Sans dépendance npm : ffmpeg pour les vignettes, git pour l'historique.
import { readFileSync, writeFileSync, existsSync, mkdirSync, readdirSync, statSync } from 'node:fs';
import { join, relative, basename, extname, dirname, resolve } from 'node:path';
import { execFileSync, execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';

const run = promisify(execFile);
const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const OUT_DIR = join(ROOT, 'design/com');
const GAL = join(OUT_DIR, 'galerie');
const THUMBS = join(GAL, 'vignettes');
const HIST = join(GAL, 'historique');
const CODEX = 'C:/Users/p.rouby/Documents/Codex';
const LOTS = join(CODEX, '2026-10-14/referenced-chatgpt-conversation-this-is-an');
const CRER = join(CODEX, '2026-11-20/cr-er/outputs');
const IMG_RE = /\.(png|webp|jpe?g)$/i;
for (const d of [GAL, THUMBS, HIST]) mkdirSync(d, { recursive: true });

const norm = p => resolve(p).replace(/\\/g, '/');
const walk = d => !existsSync(d) ? [] : readdirSync(d, { withFileTypes: true }).flatMap(e =>
  e.isDirectory() ? (e.name.startsWith('.') || e.name === '__pycache__' ? [] : walk(join(d, e.name))) : IMG_RE.test(e.name) ? [norm(join(d, e.name))] : []);
const ls = d => !existsSync(d) ? [] : readdirSync(d).filter(n => IMG_RE.test(n)).sort().map(n => norm(join(d, n)));

// Noms lisibles depuis design/assets.json (id → nom)
const NOMS = {};
try { for (const a of JSON.parse(readFileSync(join(ROOT, 'design/assets.json'), 'utf8'))) NOMS[a.id] = a.nom; } catch {}
const idOf = p => basename(p).replace(/\.[^.]+$/, '').replace(/@.*$/, '');

// Dimensions lues dans l'en-tête du fichier (PNG, WebP, JPEG)
function dims(p) {
  const b = readFileSync(p);
  if (b.readUInt32BE(0) === 0x89504e47) return [b.readUInt32BE(16), b.readUInt32BE(20)];
  if (b.toString('ascii', 0, 4) === 'RIFF' && b.toString('ascii', 8, 12) === 'WEBP') {
    const c = b.toString('ascii', 12, 16);
    if (c === 'VP8X') return [1 + b.readUIntLE(24, 3), 1 + b.readUIntLE(27, 3)];
    if (c === 'VP8L') { const v = b.readUInt32LE(21); return [1 + (v & 0x3fff), 1 + ((v >> 14) & 0x3fff)]; }
    if (c === 'VP8 ') return [b.readUInt16LE(26) & 0x3fff, b.readUInt16LE(28) & 0x3fff];
  }
  if (b[0] === 0xff && b[1] === 0xd8) {
    let i = 2;
    while (i < b.length) {
      if (b[i] !== 0xff) { i++; continue; }
      const m = b[i + 1], len = b.readUInt16BE(i + 2);
      if (m >= 0xc0 && m <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(m)) return [b.readUInt16BE(i + 7), b.readUInt16BE(i + 5)];
      i += 2 + len;
    }
  }
  return [0, 0];
}

// 1. Historique git : images d'assets/ supprimées ou remplacées depuis la création de l'appli
const git = (...a) => execFileSync('git', a, { cwd: ROOT, encoding: 'utf8', maxBuffer: 64 << 20, stdio: ['ignore', 'pipe', 'ignore'] });
const histPaths = [...new Set(git('log', '--all', '--pretty=format:', '--name-only').split('\n').filter(p => /^assets\/.*\.(png|webp|jpe?g)$/i.test(p)))];
const hist = [];
for (const p of histPaths) {
  const cur = existsSync(join(ROOT, p)) ? git('hash-object', p).trim() : '';
  const seen = new Set([cur]);
  for (const line of git('log', '--all', '--format=%h %ad', '--date=short', '--', p).trim().split('\n')) {
    const [c, date] = line.split(' ');
    let blob; try { blob = git('rev-parse', `${c}:${p}`).trim(); } catch { continue; } // commit de suppression
    if (seen.has(blob)) continue;
    seen.add(blob);
    const ext = extname(p), out = join(HIST, `${basename(p, ext)}@${date}-${c}${ext}`);
    if (!existsSync(out)) writeFileSync(out, execFileSync('git', ['cat-file', 'blob', blob], { cwd: ROOT, maxBuffer: 64 << 20 }));
    hist.push({ p: norm(out), note: `${cur ? 'Ancienne version' : 'Supprimée du jeu'} · commit ${c} du ${date.split('-').reverse().join('/')}` });
  }
}

// 2. Sections
const A = n => norm(join(ROOT, 'assets', n + '.webp'));
const L = (lot, n) => norm(join(LOTS, 'outputs', lot, n + '.png'));
const L7 = 'archipel-lot7/7a-capitaine', L3 = 'archipel-lot3-mini-jeux-horloge', L4 = 'archipel-lot4-personnalisation-finitions', L6 = 'archipel-lot6-histoire-journal', LI = 'archipel-indispensables';
const pair = (lot, n, note = '') => [{ p: L(lot, n), note: 'Original PNG ' + note }, { p: A(n), note: 'Version du jeu (WebP) ' + note }];
const KEY = [
  { id: 'barbe-grise', t: 'Le capitaine Barbe-Grise', d: 'Le vieux capitaine qui guide l’enfant (accueil, test du capitaine, explications). Il n’existe qu’en buste, avec Pi sur l’épaule.',
    items: [...pair(L3, 'guide-capitaine'), { p: norm(join(ROOT, 'design/seedance-refs/guide-capitaine.png')), note: 'Référence Seedance' }] },
  { id: 'jeune-capitaine', t: 'Le jeune capitaine (avatar de l’enfant)', d: 'Quatre portraits au choix (a à d) : têtes, corps en pied 1024 × 1536 et pose de victoire. Les chapeaux, armes et accessoires se posent par-dessus le corps.',
    items: [...['a', 'b', 'c', 'd'].flatMap(k => pair(k === 'a' ? LI : L4, 'capt-' + k, '· tête')), ...['a', 'b', 'c', 'd'].flatMap(k => pair(L7, 'capt-body-' + k, '· corps en pied')),
      ...pair(L4, 'capt-victory', '· victoire'),
      ...['hat-tricorne', 'hat-bandana', 'hat-bicorne', 'hat-plume', 'hat-couronne', 'acc-patch', 'acc-spyglass', 'acc-compass', 'acc-monkey', 'wpn-wood', 'wpn-cutlass', 'wpn-gold'].flatMap(n => pair(L7, n, '· garde-robe')),
      { p: norm(join(LOTS, 'outputs/archipel-lot7/planche-apercu.png')), note: 'Planche du lot 7 (capitaine, navire, port)' }] },
  { id: 'pi', t: 'Pi le perroquet', d: 'Le perroquet de Barbe-Grise, qui explique les erreurs (« Pi t’explique »). Quatre poses de guide et une carte d’équipage.',
    items: [...pair(L3, 'guide-perroquet-bravo', '· bravo'), ...pair(L3, 'guide-perroquet-hmm', '· hmm'), ...pair(L6, 'guide-perroquet-lit', '· lit'), ...pair(L6, 'guide-perroquet-montre', '· montre'),
      ...pair(LI, 'crew-perroquet', '· équipage'), { p: norm(join(ROOT, 'design/seedance-refs/guide-perroquet-montre.png')), note: 'Référence Seedance' }] },
];
const taken = new Set(KEY.flatMap(s => s.items.map(i => i.p)));
const fam = n => { const id = idOf(n), k = id.split('-')[0];
  return ({ boss: 'Boss', crew: 'Équipage', hero: 'Décors d’île (hero)', isle: 'Îles de la carte', ship: 'Navires', bld: 'Port à bâtir', fx: 'Effets', deco: 'Décor de carte', saga: 'Saga', hat: 'Garde-robe', acc: 'Garde-robe', wpn: 'Garde-robe',
    fig: 'Figures de proue', coin: 'Monnaie et récompenses', gem: 'Monnaie et récompenses', chest: 'Monnaie et récompenses', bill: 'Mini-jeux', block: 'Mini-jeux', food: 'Mini-jeux', foot: 'Mini-jeux', bg: 'Fonds', tex: 'Textures',
    lagoon: 'Lagons', pennant: 'Fanions', ui: 'Interface' })[k] || 'Divers'; };
const grouped = files => { const g = {}; for (const p of files) (g[fam(p)] ||= []).push({ p }); return Object.entries(g).sort(([a], [b]) => a.localeCompare(b, 'fr')); };
const sub = (base, files) => { const g = {}; for (const p of files) (g[relative(base, dirname(p)).replace(/\\/g, '/') || '.'] ||= []).push({ p }); return Object.entries(g).sort(([a], [b]) => a.localeCompare(b, 'fr')); };
const free = list => list.filter(p => !taken.has(p));

const SECTIONS = [
  ...KEY.map(s => ({ ...s, groups: [['', s.items.filter(i => existsSync(i.p))]] })),
  { id: 'jeu', t: 'Toutes les images du jeu (assets/)', d: 'Les versions WebP réellement chargées par l’appli, classées par famille.', groups: grouped(free(ls(join(ROOT, 'assets')))) },
  { id: 'lots', t: 'Originaux PNG des lots « archipel » (octobre 2026)', d: 'Pleine définition, fond transparent. Dossier Codex du 14/10/2026.', groups: sub(join(LOTS, 'outputs'), free(walk(join(LOTS, 'outputs')))).concat([['work (textures en cours)', free(walk(join(LOTS, 'work'))).map(p => ({ p }))]]) },
  { id: 'crer', t: 'Originaux PNG de novembre 2026 (carte, Baie des Défis, interface)', d: 'Dossier Codex du 20/11/2026 : nuages, récifs, mouettes, fanions, planches et boutons d’interface. Pour chaque asset : sources-png (sortie brute), png (détouré), assets (WebP).', groups: sub(CRER, walk(CRER)).concat([['work', walk(join(CODEX, '2026-11-20/cr-er/work')).map(p => ({ p }))]]) },
  { id: 'design', t: 'Dossier design/ du dépôt', d: 'Références Seedance, visuels de communication, captures App Store et Google Play, maquettes.', groups: sub(join(ROOT, 'design'), walk(join(ROOT, 'design')).filter(p => !p.includes('/design/com/galerie/') && !p.includes('/personnage-capitaine/'))) },
  { id: 'historique', t: 'Historique : images retirées ou remplacées', d: 'Retrouvées dans l’historique git du dépôt et extraites dans design/com/galerie/historique/.', groups: grouped(hist.map(h => h.p)).map(([k, v]) => [k, v.map(i => ({ ...i, note: hist.find(h => h.p === i.p).note }))]) },
];

// 3. Vignettes (ffmpeg, 4 en parallèle, gardées d'une exécution à l'autre)
const all = SECTIONS.flatMap(s => s.groups.flatMap(([, it]) => it));
const thumbOf = p => join(THUMBS, createHash('sha1').update(p + statSync(p).mtimeMs).digest('hex').slice(0, 16) + '.webp');
const todo = [...new Set(all.map(i => i.p))].filter(p => !existsSync(thumbOf(p)));
let k = 0;
await Promise.all(Array.from({ length: 4 }, async () => {
  while (k < todo.length) {
    const p = todo[k++];
    try { await run('ffmpeg', ['-loglevel', 'error', '-y', '-i', p, '-vf', 'scale=360:360:force_original_aspect_ratio=decrease', '-frames:v', '1', '-c:v', 'libwebp', '-quality', '80', thumbOf(p)]); }
    catch (e) { console.warn('vignette impossible :', p); }
  }
}));

// 4. Page
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const fileUrl = p => 'file:///' + encodeURI(p).replace(/#/g, '%23');
const win = p => p.replace(/\//g, '\\');
const size = n => n > 1 << 20 ? (n / (1 << 20)).toFixed(1) + ' Mo' : Math.round(n / 1024) + ' ko';
const card = ({ p, note }) => {
  const [w, h] = dims(p), st = statSync(p), t = thumbOf(p), id = idOf(p);
  const thumb = existsSync(t) ? relative(OUT_DIR, t).replace(/\\/g, '/') : fileUrl(p);
  const tag = /\.png$/i.test(p) ? 'png' : /\.webp$/i.test(p) ? 'webp' : 'jpg';
  return `<figure class="c" data-q="${esc((p + ' ' + (NOMS[id] || '') + ' ' + (note || '')).toLowerCase())}">
<a class="th" href="${esc(fileUrl(p))}" target="_blank" rel="noopener"><img src="${esc(thumb)}" alt="${esc(id)}" loading="lazy" decoding="async"></a>
<figcaption><b>${esc(basename(p))}</b><span class="tag ${tag}">${tag.toUpperCase()}</span>
${NOMS[id] ? `<span class="nom">${esc(NOMS[id])}</span>` : ''}${note ? `<span class="note">${esc(note.trim())}</span>` : ''}
<span class="meta">${w} × ${h} px · ${size(st.size)}</span>
<code>${esc(win(p))}</code>
<span class="act"><a href="${esc(fileUrl(p))}" target="_blank" rel="noopener">Ouvrir</a><button type="button" data-copy="${esc(win(p))}">Copier le chemin</button><button type="button" data-copy="${esc(win(dirname(p)))}">Copier le dossier</button></span></figcaption></figure>`;
};
const total = new Set(all.map(i => i.p)).size;
const html = `<!doctype html>
<html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Galerie des images Moussaillon</title>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=IM+Fell+English+SC&family=Lexend:wght@400;500;700&display=swap">
<style>
:root{--abyss:#0b2230;--panel:#12303f;--line:rgba(243,213,140,.2);--foam:#e9f3ee;--mist:#a9c2c5;--brass:#c9973f;--brass-hi:#f3d58c;--lagoon:#5fb3a8;--wax:#e0644f;color-scheme:dark}
*{box-sizing:border-box}
body{margin:0;background:var(--abyss);color:var(--foam);font:15px/1.5 Lexend,system-ui,sans-serif}
.wrap{max-width:1400px;margin:0 auto;padding:24px 16px 80px}
h1,h2{font-family:'IM Fell English SC',Georgia,serif;font-weight:400;margin:0;color:var(--brass-hi)}
h1{font-size:clamp(32px,5vw,52px);line-height:1.05}
h2{font-size:30px;margin-top:48px;scroll-margin-top:90px}
h3{font-size:14px;letter-spacing:.06em;text-transform:uppercase;color:var(--lagoon);margin:24px 0 10px;font-weight:500}
p.d{color:var(--mist);margin:6px 0 14px;max-width:80ch}
.bar{position:sticky;top:0;z-index:5;background:rgba(11,34,48,.94);backdrop-filter:blur(6px);border-bottom:1px solid var(--line);padding:10px 16px;display:flex;flex-wrap:wrap;gap:8px;align-items:center}
.bar input{flex:1 1 220px;min-width:0;background:var(--panel);border:1px solid var(--line);color:var(--foam);border-radius:8px;padding:8px 12px;font:inherit}
.bar a{color:var(--brass-hi);text-decoration:none;font-size:13px;padding:4px 8px;border:1px solid var(--line);border-radius:999px;white-space:nowrap}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:12px}
.key .grid{grid-template-columns:repeat(auto-fill,minmax(260px,1fr))}
.c{margin:0;background:var(--panel);border:1px solid var(--line);border-radius:12px;overflow:hidden;display:flex;flex-direction:column}
.th{display:block;aspect-ratio:1;background:repeating-conic-gradient(#1d4152 0 25%,#173847 0 50%) 0 0/20px 20px}
.th img{width:100%;height:100%;object-fit:contain;display:block}
figcaption{padding:10px;display:flex;flex-direction:column;gap:3px;font-size:13px;min-width:0}
figcaption b{font-size:14px;word-break:break-all}
.tag{align-self:flex-start;font-size:10px;font-weight:700;padding:1px 6px;border-radius:4px;background:#2b5466}
.tag.png{background:#7a5a1e}
.nom{color:var(--brass-hi)}.note{color:var(--lagoon)}.meta{color:var(--mist)}
code{font:11px/1.35 Consolas,monospace;color:var(--mist);word-break:break-all;user-select:all}
.act{display:flex;flex-wrap:wrap;gap:6px;margin-top:4px}
.act a,.act button{font:12px Lexend,sans-serif;color:var(--abyss);background:var(--brass-hi);border:0;border-radius:6px;padding:4px 8px;cursor:pointer;text-decoration:none}
.act button{background:var(--mist)}
.hide{display:none!important}
.toast{position:fixed;bottom:16px;left:50%;transform:translateX(-50%);background:var(--lagoon);color:var(--abyss);padding:8px 16px;border-radius:999px;opacity:0;transition:opacity .2s}
.toast.on{opacity:1}
.intro{display:flex;gap:16px;flex-wrap:wrap;color:var(--mist);font-size:14px}
.intro code{font-size:12px}
</style></head><body>
<div class="bar"><input id="q" type="search" placeholder="Filtrer : capt, perroquet, boss, lot7, png…" aria-label="Filtrer les images">
${SECTIONS.map(s => `<a href="#${s.id}">${esc(s.t.split(' (')[0])}</a>`).join('')}</div>
<div class="wrap">
<h1>Galerie des images de Moussaillon</h1>
<p class="d">${total} images, du lancement de l’appli à aujourd’hui. Clique sur une vignette ou sur « Ouvrir » pour voir l’image en pleine définition ; « Copier le chemin » met le chemin Windows complet dans le presse-papiers. Les PNG sont les originaux détourés en haute définition ; les WebP sont les versions allégées du jeu.</p>
<div class="intro"><span>Dossier prêt pour l’animation du capitaine : <code>${esc(win(norm(join(OUT_DIR, 'personnage-capitaine'))))}</code></span><span>Page générée le ${new Date().toLocaleDateString('fr-FR')} par <code>node tools/galerie-images.mjs</code></span></div>
${SECTIONS.map((s, i) => `<section id="${s.id}" class="${i < KEY.length ? 'key' : ''}"><h2>${esc(s.t)}</h2><p class="d">${esc(s.d)}</p>
${s.groups.filter(([, it]) => it.length).map(([g, it]) => `${g ? `<h3>${esc(g)} · ${it.length}</h3>` : ''}<div class="grid">${it.map(card).join('\n')}</div>`).join('\n')}</section>`).join('\n')}
</div><div class="toast" id="toast">Chemin copié</div>
<script>
const q=document.getElementById('q'),cards=[...document.querySelectorAll('.c')];
q.addEventListener('input',()=>{const v=q.value.trim().toLowerCase().split(/\\s+/).filter(Boolean);
cards.forEach(c=>c.classList.toggle('hide',!v.every(w=>c.dataset.q.includes(w))));
document.querySelectorAll('section').forEach(s=>{s.querySelectorAll('h3').forEach(h=>{const g=h.nextElementSibling;h.classList.toggle('hide',!g.querySelector('.c:not(.hide)'))});s.classList.toggle('hide',!s.querySelector('.c:not(.hide)'))})});
document.addEventListener('click',e=>{const b=e.target.closest('[data-copy]');if(!b)return;const t=b.dataset.copy;
const done=()=>{const el=document.getElementById('toast');el.classList.add('on');setTimeout(()=>el.classList.remove('on'),1200)};
(navigator.clipboard?navigator.clipboard.writeText(t):Promise.reject()).then(done,()=>{const a=document.createElement('textarea');a.value=t;document.body.append(a);a.select();document.execCommand('copy');a.remove();done()})});
</script></body></html>`;
writeFileSync(join(OUT_DIR, 'galerie-images.html'), html);
console.log(`galerie : ${total} images, ${todo.length} vignettes créées, ${hist.length} versions historiques → design/com/galerie-images.html`);
