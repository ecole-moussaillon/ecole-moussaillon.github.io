// Captures et contrôles de toutes les étapes des leçons « Pi t'explique », dans le jeu.
//   node tools/lecons-captures.mjs [largeur×hauteur] [page] [bureau|tel] [leçons]
//   → design/pi-texplique/jeu/<largeur>x<hauteur>/<leçon>-<étape>.jpg, bande-<leçon>.jpg, planche.jpg et controle.json
// [leçons] : liste séparée par des virgules (par défaut toutes celles du jeu). LECONS_OUT=<dossier> écrit ailleurs.
// Une leçon muette (sans vo: 1 dans LESSONS) ne doit lancer aucune voix ; une leçon enregistrée doit lancer la sienne.
// Par défaut 390×844 sur index.html. Chaque étape est contrôlée : boutons atteignables et assez grands, dessin et bulle
// dans l'écran, bulle sans recouvrement du dessin, images chargées, aucune erreur JS.
import { open, sleep, ROOT } from './audit-jeu/lib.mjs';
import { mkdirSync, writeFileSync, readFileSync, rmSync } from 'node:fs';
import { join } from 'node:path';
const [W, H] = (process.argv[2] || '390x844').split(/[x×]/).map(Number), PAGE = process.argv[3] || 'index.html';
const DIR = `design/pi-texplique/jeu/${W}x${H}`, OUT = process.env.LECONS_OUT || join(ROOT, DIR); mkdirSync(OUT, { recursive: true });
const DESK = process.argv[4] === 'bureau'; // ordinateur : souris, pas d'émulation mobile (le jeu s'agrandit par fitTablet)
const b = await open({ width: W, height: H, http: +(process.env.LECONS_HTTP || 8831), devtools: +(process.env.LECONS_DEVTOOLS || 9631), ...(DESK ? { mobile: false, touch: false, dpr: 1 } : {}) });
const jpg = async (file, o = {}) => { const r = await b.cdp('Page.captureScreenshot', { format: 'jpeg', quality: 88, ...o }); writeFileSync(file, Buffer.from(r.data, 'base64')); };
const bad = [], list = [];
try {
  await b.cdp('Page.navigate', { url: `${b.BASE}/${PAGE}?heure=jour` }); await sleep(2800);
  await b.js(`(() => { const A = window.__arch; A.S.intro = true; A.S.name = 'Test'; A.S.limit = 0; A.setGrade && A.setGrade('ce2'); if (A.S.g.ce2) A.S.g.ce2.placeAsked = 1; const t = document.querySelector('.title'); t && t.click(); return 1; })()`);
  await sleep(1300);
  const all = await b.js(`window.__arch.lessons()`), VO = Object.fromEntries(all.map(x => [x[0], x[1]])), want = (process.argv[5] || '').split(',').filter(Boolean);
  const ids = want.length ? want : all.map(x => x[0]); ids.filter(id => !(id in VO)).forEach(id => bad.push(`${id} : leçon inconnue`));
  const pt = sel => b.js(`(() => { const e = document.querySelector(${JSON.stringify(sel)}); if (!e || !e.getClientRects().length) return null; const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; })()`);
  // État d'une étape : géométrie à l'écran (après mise à l'échelle) de chaque partie
  const state = () => b.js(`(() => { const m = document.querySelector('.modal.lesson'); if (!m) return null; const R = e => { const r = e.getBoundingClientRect(); return [Math.round(r.left), Math.round(r.top), Math.round(r.right), Math.round(r.bottom)]; };
    const hit = e => { const r = e.getBoundingClientRect(), t = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return !!t && (t === e || e.contains(t)); };
    const btn = a => { const e = m.querySelector('[data-a="' + a + '"]'); return e && e.getClientRects().length ? { r: R(e), hit: hit(e), cut: e.scrollWidth > e.clientWidth + 1, txt: e.textContent.trim() } : null; };
    const viz = m.querySelector('#lviz'), kids = [...viz.querySelectorAll('*')].filter(e => e.getClientRects().length && !e.closest('svg svg')), box = kids.reduce((a, e) => { const r = e.getBoundingClientRect(); if (!r.width || !r.height) return a; return [Math.min(a[0], r.left), Math.min(a[1], r.top), Math.max(a[2], r.right), Math.max(a[3], r.bottom)]; }, [1e9, 1e9, -1e9, -1e9]).map(Math.round);
    return { scr: [innerWidth, innerHeight], modal: R(m), s: +getComputedStyle(m).getPropertyValue('--lzs'), deco: m.classList.contains('lzA') ? 'pont' : 'carnet', titre: m.querySelector('.lz-hd b').textContent, hd: R(m.querySelector('.lz-hd')), dots: R(m.querySelector('.ldots')), k: m.querySelectorAll('.ldots i.on').length, n: m.querySelectorAll('.ldots i').length,
      stage: R(viz), dessin: box, bulle: R(m.querySelector('#ltxt')), texte: m.querySelector('#ltxt').textContent, gras: [...m.querySelectorAll('#ltxt b')].map(x => x.textContent), pi: R(m.querySelector('.lz-talk img')),
      vo: (window.__arch.voSrc && window.__arch.voSrc.n) || null, next: btn('lnext'), prev: btn('lprev'), close: btn('lclose'), imgs: [...m.querySelectorAll('img')].filter(i => !i.naturalWidth).length, wide: document.documentElement.scrollWidth > innerWidth + 1, fs: parseFloat(getComputedStyle(m.querySelector('#ltxt')).fontSize) }; })()`);
  for (const id of ids) {
    await b.js(`(() => { document.querySelectorAll('.modal,.toast,.coach').forEach(x => x.remove()); const t = document.createElement('button'); t.dataset.a = 'lesson'; t.dataset.l = '${id}'; t.id = 'lz-test'; t.style.cssText = 'position:fixed;left:-99px;top:0'; document.getElementById('app').appendChild(t); t.click(); t.remove(); return 1; })()`);
    await sleep(1100);
    let st = await state(); if (!st) { bad.push(`${id} : la leçon ne s'ouvre pas`); continue; }
    for (let k = 1; k <= st.n; k++) {
      await sleep(350); st = await state(); if (!st) { bad.push(`${id} ${k} : leçon fermée trop tôt`); break; }
      const w = `${id} ${k}`, [mw, mh] = st.scr, sz = r => [r[2] - r[0], r[3] - r[1]];
      if (st.k !== k) bad.push(`${w} : étape affichée ${st.k}`);
      for (const [n, e] of [['« Suite »', st.next], ['la croix', st.close], ...(k > 1 ? [['« Retour »', st.prev]] : [])]) { if (!e) { bad.push(`${w} : ${n} absent`); continue; } const [bw, bh] = sz(e.r);
        if (!e.hit) bad.push(`${w} : ${n} recouvert`); if (bw < 40 || bh < 40) bad.push(`${w} : ${n} trop petit (${bw}×${bh})`); if (e.cut) bad.push(`${w} : texte de ${n} coupé`); if (e.r[0] < 0 || e.r[1] < 0 || e.r[2] > mw || e.r[3] > mh) bad.push(`${w} : ${n} hors de l'écran`); }
      if (k === 1 && st.prev) bad.push(`${w} : « Retour » affiché à la première étape`);
      if (st.next && st.next.txt !== (k === st.n ? 'J’ai compris !' : 'Suite')) bad.push(`${w} : bouton « ${st.next.txt} »`);
      if (st.dessin[0] < 0 || st.dessin[2] > mw) bad.push(`${w} : le dessin déborde en largeur (${st.dessin[0]} → ${st.dessin[2]} sur ${mw})`);
      if (st.dessin[1] < st.dots[3]) bad.push(`${w} : le dessin monte sur la barre d'étapes (${st.dessin[1]} < ${st.dots[3]})`);
      if (st.dessin[3] > st.bulle[1]) bad.push(`${w} : le dessin descend sous le haut de la bulle (${st.dessin[3]} > ${st.bulle[1]})`);
      if (st.bulle[2] > mw || st.bulle[0] < 0) bad.push(`${w} : la bulle sort de l'écran`);
      if (st.bulle[3] > st.next.r[1]) bad.push(`${w} : la bulle touche les boutons`);
      if (!st.texte) bad.push(`${w} : bulle vide`); if (!st.gras.length) bad.push(`${w} : aucun passage en gras`);
      if (st.imgs) bad.push(`${w} : ${st.imgs} image(s) non chargée(s)`); if (st.wide) bad.push(`${w} : la page déborde en largeur`);
      await b.js(`document.querySelectorAll('.toast,.coach').forEach(x => x.remove()); 1`);
      const file = `${id}-${k}.jpg`; await jpg(join(OUT, file)); list.push({ lecon: id, etape: k, fichier: file, ...st });
      const p = await pt('.modal.lesson [data-a="lnext"]'); if (p) { await (DESK ? b.click(...p) : b.tap(...p)); await sleep(350); }
    }
    if (await b.js(`!!document.querySelector('.modal.lesson')`)) bad.push(`${id} : « J'ai compris ! » ne ferme pas la leçon`);
  }
  // Gestes, sur une leçon de chaque décor : « Retour », la croix, la touche Échap ; puis la vraie pastille « Pi t'explique » d'une île
  const tapSel = async sel => { const p = await pt(sel); if (!p) return false; await (DESK ? b.click(...p) : b.tap(...p)); await sleep(400); return true; };
  const openL = id => b.js(`(() => { document.querySelectorAll('.modal,.toast,.coach').forEach(x => x.remove()); const t = document.createElement('button'); t.dataset.a = 'lesson'; t.dataset.l = '${id}'; t.style.cssText = 'position:fixed;left:-99px;top:0'; document.getElementById('app').appendChild(t); t.click(); t.remove(); return 1; })()`);
  const gestes = [];
  for (const id of ['canons', 'conjug']) {
    await openL(id); await sleep(900); await tapSel('.modal.lesson [data-a="lnext"]'); await tapSel('.modal.lesson [data-a="lnext"]'); let st = await state();
    if (!st || st.k !== 3) bad.push(`${id} : deux « Suite » ne mènent pas à l'étape 3`);
    await tapSel('.modal.lesson [data-a="lprev"]'); st = await state(); if (!st || st.k !== 2) bad.push(`${id} : « Retour » ne revient pas à l'étape 2`); else gestes.push(`${id} : Retour ok`);
    await tapSel('.modal.lesson [data-a="lclose"]'); if (await state()) bad.push(`${id} : la croix ne ferme pas la leçon`); else gestes.push(`${id} : croix ok`);
    await openL(id); await sleep(900); await b.cdp('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 }); await b.cdp('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 }); await sleep(400);
    if (await state()) { bad.push(`${id} : Échap ne ferme pas la leçon`); await b.js(`document.querySelectorAll('.modal.lesson').forEach(x => x.remove()); 1`); } else gestes.push(`${id} : Échap ok`);
  }
  await b.js(`(() => { document.querySelectorAll('.modal,.toast,.coach').forEach(x => x.remove()); window.__arch.renderIsle('canons'); return 1; })()`); await sleep(900); await b.js(`document.querySelectorAll('.modal,.toast,.coach').forEach(x => x.remove()); 1`);
  if (await tapSel('[data-a="lesson"]')) { await sleep(700); const st = await state(); if (!st) bad.push(`île des canons : la pastille « Pi t'explique » n'ouvre pas la leçon`); else { gestes.push(`pastille de l'île : ouvre « ${st.titre} »`); await tapSel('.modal.lesson [data-a="lclose"]'); const back = await b.js(`!!document.querySelector('[data-a="lesson"]') && !document.querySelector('.modal.lesson')`); if (!back) bad.push(`île des canons : après la croix, l'écran de l'île n'est pas revenu`); else gestes.push(`retour à l'île ok`); } }
  else gestes.push(`pastille de l'île absente à ce niveau (CE2, canons)`);
  const voOk = x => VO[x.lecon] ? x.vo === `vo-l-${x.lecon}-${x.etape}` : !/^vo-l-/.test(x.vo || ''), voix = list.filter(voOk).length;
  list.filter(x => !VO[x.lecon] && /^vo-l-/.test(x.vo || '')).forEach(x => bad.push(`${x.lecon} ${x.etape} : leçon muette, mais la voix ${x.vo} a été lancée`));
  const errs = b.logs.filter(l => !/idx\.json|404|vibrate|favicon/.test(l.text + (l.url || '')));
  if (errs.length) bad.push(...errs.slice(0, 5).map(e => 'console : ' + e.text));
  writeFileSync(join(OUT, 'controle.json'), JSON.stringify({ taille: `${W}×${H}`, page: PAGE, defauts: bad, ecrans: list }, null, 1));
  // Planche : les écrans côte à côte, 4 par leçon
  if (list.length) { const cw = W, n = list.length / 4;
    const HTML = join(ROOT, DIR, 'planche.html'); mkdirSync(join(ROOT, DIR), { recursive: true });
    writeFileSync(HTML, `<!doctype html><meta charset="utf-8"><body style="margin:0;background:#efe9df"><div id="p" style="display:grid;grid-template-columns:repeat(4,${cw}px);gap:10px;padding:10px">${list.map(x => `<img src="data:image/jpeg;base64,${readFileSync(join(OUT, x.fichier)).toString('base64')}" style="width:${cw}px;height:${H}px;display:block;border-radius:10px">`).join('')}</div>`);
    await b.viewport(4 * cw + 50, 800, { dpr: 1, mobile: false, touch: false });
    await b.cdp('Page.navigate', { url: `${b.BASE}/${DIR}/planche.html` }); await sleep(1500);
    await b.js(`Promise.all([...document.images].map(i => i.decode().catch(() => 0))).then(() => 1)`);
    const pw = 4 * cw + 50, ph = n * (H + 10) + 10;
    if (n <= 12) await jpg(join(OUT, 'planche.jpg'), { captureBeyondViewport: true, clip: { x: 0, y: 0, width: pw, height: ph, scale: Math.min(1, 1250 / pw) } });
    for (let i = 0; i < n; i++) await jpg(join(OUT, `bande-${list[i * 4].lecon}.jpg`), { captureBeyondViewport: true, clip: { x: 0, y: i * (H + 10), width: pw, height: H + 20, scale: 1 } });
    rmSync(HTML, { force: true }); }
  const s = list[0] || {};
  console.log(`${W}×${H} (${PAGE}) : ${list.length} écrans, échelle ${s.s}, bulle ${s.fs ? (s.fs * s.s).toFixed(1) : '?'} px, ${bad.length} défaut(s)`); console.log('  gestes : ' + gestes.join(' · ')); console.log(`  voix : ${voix} étapes sur ${list.length} conformes (enregistrement lancé, ou silence pour une leçon muette)` + (voix < list.length ? ' (non conformes : ' + list.filter(x => !voOk(x)).map(x => x.lecon + ' ' + x.etape + '=' + x.vo).slice(0, 12).join(', ') + ')' : '')); bad.forEach(x => console.log('  - ' + x));
} finally { await b.close(); }
