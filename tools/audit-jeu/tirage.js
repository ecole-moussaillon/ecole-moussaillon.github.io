// Tirage de questions en ligne de commande (Node, DOM simulé) : lecture rapide de ce que produit un générateur.
//   node tools/audit-jeu/tirage.js <classe> <île> <niveau 1-5> [nombre, défaut 20] [filtre texte]
// Classes : cp ce1 ce2 cm1 cm2. Îles : canons stade mine formes jungle marche cuisine horloge enigmes lecture conjug anglais culture gram accords vocab.
'use strict';
const fs = require('fs');
const path = require("path").join(__dirname, "../../src/app.html");
const html = fs.readFileSync(path, 'utf8');
const m = html.match(/<script>([\s\S]*)<\/script>/);
if (!m) { console.error('script introuvable'); process.exit(1); }
const code = m[1];

// ---------- Stubs ----------
function el(tag) {
  const e = {
    tag, style: new Proxy({}, { get: (t, k) => k === 'setProperty' || k === 'removeProperty' ? () => {} : t[k], set: (t, k, v) => { t[k] = v; return true; } }),
    children: [], dataset: {},
    classList: { add() {}, remove() {}, toggle() {}, contains: () => false },
    setAttribute() {}, getAttribute: () => null, removeAttribute() {},
    appendChild(c) { this.children.push(c); return c; }, prepend() {}, after() {}, remove() {},
    addEventListener() {}, removeEventListener() {},
    querySelector: () => null, querySelectorAll: () => [],
    getBoundingClientRect: () => ({ left: 0, top: 0, right: 375, bottom: 700, width: 375, height: 700 }),
    get firstElementChild() { return null; },
    clientWidth: 375, clientHeight: 700, offsetTop: 0, offsetHeight: 0, scrollTop: 0, scrollHeight: 0,
    set innerHTML(v) { this._html = v; }, get innerHTML() { return this._html || ''; },
    set textContent(v) { this._t = v; }, get textContent() { return this._t || ''; },
    focus() {}, click() {}, animate: () => ({}),
  };
  if (tag === 'canvas') { e.width = 0; e.height = 0; e.getContext = () => new Proxy({}, { get: (t, k) => k === 'createRadialGradient' ? () => ({ addColorStop() {} }) : () => {} }); }
  return e;
}
const appEl = el('div'); appEl.id = 'app';
const storage = () => { let m = new Map(); return { getItem: k => m.has(k) ? m.get(k) : null, setItem: (k, v) => m.set(k, String(v)), removeItem: k => m.delete(k), clear: () => m.clear() }; };
global.window = global;
global.document = {
  querySelector: s => s === '#app' ? appEl : null, querySelectorAll: () => [],
  createElement: t => el(t), body: el('body'), documentElement: el('html'),
  addEventListener() {}, hidden: false,
};
global.localStorage = storage(); global.sessionStorage = storage();
global.location = { hash: '', search: '', pathname: '/', protocol: 'https:', reload() {} };
global.history = { replaceState() {} };
Object.defineProperty(global, 'navigator', { value: { userAgent: 'node', platform: 'node', storage: null }, configurable: true });
global.innerWidth = 375; global.innerHeight = 700;
global.addEventListener = () => {}; global.removeEventListener = () => {};
global.matchMedia = () => ({ matches: false });
global.MutationObserver = class { observe() {} disconnect() {} takeRecords() { return []; } };
global.requestAnimationFrame = () => 0; global.cancelAnimationFrame = () => {};
global.Image = class { set src(v) { this._s = v; } get src() { return this._s; } };
global.fetch = () => Promise.reject(new Error('no net'));
global.XMLHttpRequest = class { open() {} send() { this.onerror && this.onerror(); } };

// ---------- Charger ----------
try { eval(code); } catch (e) { console.error('ÉCHEC CHARGEMENT :', e && e.stack); process.exit(1); }
const A = window.__arch;
if (!A) { console.error('__arch absent'); process.exit(1); }

// ---------- Vérifications ----------
const [, , g = 'ce2', isl = 'canons', lv = '1', n = '20', filt = ''] = process.argv;
A.S.limit = 0; A.setGrade(g);
const isle = A.ISLES.find(i => i.id === isl);
if (!isle) { console.error('île inconnue : ' + isl); process.exit(1); }
if (isle.soon) { console.error(`${isl} n'existe pas en ${g}`); process.exit(1); }
const txt = h => String(h ?? '').replace(/<span class="frac"[^>]*><b>(\d+)<\/b><b>(\d+)<\/b><\/span>(<span class="sr">[^<]*<\/span>)?/g, '$1/$2').replace(/<svg[\s\S]*?<\/svg>/g, '[figure]').replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();
let shown = 0;
for (let t = 0; t < 5000 && shown < +n; t++) {
  const q = isle.gen(+lv), s = [
    `[${q.kind}] ${txt(q.ask)}${q.prompt ? ' ‖ ' + txt(q.prompt) : ''}${q.text ? '\n   TEXTE : ' + (q.title ? q.title + ' — ' : '') + q.text.replace(/\n/g, ' / ') : ''}`,
    q.choices ? '   choix : ' + q.choices.map(c => (c.v === q.answer ? '✔ ' : '') + txt(c.html) + (c.why ? ` ⟨${txt(c.why)}⟩` : '')).join('  |  ') : q.kind === 'words' ? `   mots : ${q.chips.join(' · ')}  → bons : ${q.ans.map(k => q.chips[k]).join(' · ')}${q.multi ? ' (plusieurs)' : ''}` : `   réponse attendue : ${JSON.stringify(q.answer ?? q.target ?? q.k)}`,
    `   affichée : ${txt(q.answerText)}`, `   explication : ${txt(q.explain)}`, `   indice : ${txt(q.hint)}`,
    q.typeable ? `   à écrire : ${txt(q.typeable.ask)} ‖ ${txt(q.typeable.prompt || q.prompt)} → ${q.typeable.ans}` : '', q.en ? `   anglais entendu : ${q.en}` : ''].filter(Boolean).join('\n');
  if (filt && !s.toLowerCase().includes(filt.toLowerCase())) continue;
  console.log(s + '\n'); shown++;
}
process.exit(0);
