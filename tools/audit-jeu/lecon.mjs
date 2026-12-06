// Leçon « Pi t'explique » (constat B1 de l'audit du 5 décembre 2026) : elle doit toujours avoir une issue.
// Pour chaque île qui a une leçon, avec de vrais touchers : ouverture par la pastille de l'île, boutons atteignables
// et assez larges à chaque étape, déroulé jusqu'à « J'ai compris ! », fermeture par la croix, fermeture par Échap.
// Et le chemin de l'enfant : mauvaise réponse, « La leçon » sur la fiche d'erreur, leçon, retour à la fiche, « J'ai compris ».
//   node tools/audit-jeu/lecon.mjs [écrans, défaut : les 12 de vues.mjs]
import { open, sleep, ROOT } from './lib.mjs';
import { VIEWS } from './vues.mjs';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
const harness = readFileSync(join(ROOT, 'tools/audit-jeu/page.js'), 'utf8');
let port = +(process.env.AUDIT_DEVTOOLS || 10000), total = 0;
for (const name of (process.argv[2] || Object.keys(VIEWS).join(',')).split(',')) { const [w, h, mobile] = VIEWS[name];
  const b = await open({ width: w, height: h, mobile, touch: mobile, dpr: mobile ? 2 : 1, devtools: port++, http: +(process.env.AUDIT_HTTP || 8890) });
  const bad = [], note = []; let lessons = 0, steps = 0;
  await b.go('?heure=jour', 2400); await b.js(harness + '; true');
  await b.js(`(() => { const A = window.__arch; A.S.intro = true; A.S.name = 'Test'; A.S.limit = 0; A.setGrade('ce2'); A.S.g.ce2.placeAsked = 1; ['type', 'keypad', 'choices', 'mine', 'line', 'money', 'pizza', 'words', 'read'].forEach(k => { A.S.tuto[k] = 1; }); document.querySelector('.title').click(); return 1; })()`); await sleep(1300);
  const clean = () => b.js(`document.querySelectorAll('.toast,.coach').forEach(x => x.parentNode.removeChild(x)); 1`);
  const pt = sel => b.js(`(() => { const e = document.querySelector(${JSON.stringify(sel)}); if (!e || !e.getClientRects().length) return null; e.scrollIntoView({ block: 'center' }); const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; })()`);
  const tap = async (sel, wait = 350) => { const p = await pt(sel); if (!p) return false; if (mobile) await b.tap(...p); else await b.click(...p); await sleep(wait); return true; };
  // État de la leçon : boutons, largeurs, atteignabilité, texte tronqué
  const state = () => b.js(`(() => { const T = window.__T, m = document.querySelector('.modal.lesson'); if (!m) return JSON.stringify({ open: false });
    const one = a => { const e = m.querySelector('[data-a="' + a + '"]'); if (!e || !e.getClientRects().length) return null; const r = e.getBoundingClientRect(), k = T.reach(e); return { w: Math.round(r.width), h: Math.round(r.height), s: k.s, d: k.d || '', cut: e.scrollWidth > e.clientWidth + 1, txt: e.textContent.trim() }; };
    const box = m.querySelector('.box').getBoundingClientRect(), dots = [...m.querySelectorAll('.ldots i')];
    return JSON.stringify({ open: true, next: one('lnext'), prev: one('lprev'), close: one('lclose'), k: dots.filter(d => d.classList.contains('on')).length, n: dots.length, txt: m.querySelector('#ltxt').textContent.length, viz: m.querySelector('#lviz').children.length, wide: document.documentElement.scrollWidth > innerWidth + 1, box: [Math.round(box.left), Math.round(box.right)] }); })()`).then(JSON.parse);
  const check = (st, where) => { steps++;
    for (const [n, e] of [['« Suite »', st.next], ['la croix', st.close], ...(st.k > 1 ? [['« Retour »', st.prev]] : [])]) { if (!e) { bad.push(`${where} : ${n} absent`); continue; }
      if (e.s !== 'ok' && e.s !== 'defile') bad.push(`${where} : ${n} ${e.s} ${e.d}`); if (e.w < 40 || e.h < 40) bad.push(`${where} : ${n} trop petit (${e.w}×${e.h})`); if (e.cut) bad.push(`${where} : texte de ${n} coupé`); }
    if (st.next && st.next.w < 110) bad.push(`${where} : « Suite » étroit (${st.next.w} px)`);
    if (st.k === 1 && st.prev) bad.push(`${where} : « Retour » affiché à la première étape`); if (!st.txt) bad.push(`${where} : texte de la leçon vide`); if (!st.viz) bad.push(`${where} : dessin de la leçon vide`); if (st.wide) bad.push(`${where} : la page déborde en largeur`); };
  const isles = JSON.parse(await b.js(`JSON.stringify(window.__arch.ISLES.filter(i => !i.soon).map(i => i.id))`)); const widths = [];
  // Depuis le 06/12/2026 (constat M2), une leçon n'est proposée que dans les classes et aux niveaux pour lesquels elle est écrite :
  // pour chaque île à leçon, on cherche une classe et une étape de la route où la pastille s'affiche.
  const WITH = ['canons', 'stade', 'mine', 'cuisine', 'horloge', 'jungle', 'marche', 'formes', 'accords', 'conjug'];
  for (const id of isles) { if (!WITH.includes(id)) continue; let shown = false;
    for (const g of ['ce2', 'cp', 'ce1', 'cm1', 'cm2']) { for (const node of [1, 3, 5, 7, 9]) {
        await b.js(`(() => { const A = window.__arch; A.setGrade('${g}'); A.S.g['${g}'].placeAsked = 1; A.IS('${id}').node = ${node}; A.renderIsle('${id}'); return 1; })()`); await sleep(400); await b.js(`document.querySelectorAll('.modal.rkm').forEach(x => x.parentNode.removeChild(x)); 1`); await clean();
        if (await pt('[data-a="lesson"]')) { shown = true; break; } } if (shown) break; }
    if (!shown) { bad.push(`${id} : la pastille « Pi t'explique » ne s'affiche dans aucune classe`); continue; } lessons++;
    // a. pastille, toutes les étapes, « J'ai compris ! »
    if (!await tap('[data-a="lesson"]', 500)) { bad.push(`${id} : pastille introuvable`); continue; } let st = await state(); if (!st.open) { bad.push(`${id} : la leçon ne s'ouvre pas`); continue; }
    const n = st.n; for (let k = 1; k <= n; k++) { st = await state(); if (!st.open) { bad.push(`${id} : leçon fermée avant la fin (étape ${k} sur ${n})`); break; } if (st.k !== k) bad.push(`${id} : étape ${st.k} affichée, ${k} attendue`); check(st, `${id}, étape ${k} sur ${n}`); if (st.next) widths.push(st.next.w);
      if (k === n && st.next && !/compris/i.test(st.next.txt)) bad.push(`${id} : dernier bouton « ${st.next.txt} »`);
      if (k === 2) { await tap('.modal.lesson [data-a="lprev"]'); const s2 = await state(); if (s2.k !== 1) bad.push(`${id} : « Retour » ne revient pas à l'étape 1`); await tap('.modal.lesson [data-a="lnext"]'); }
      await tap('.modal.lesson [data-a="lnext"]'); }
    st = await state(); if (st.open) bad.push(`${id} : la leçon reste ouverte après « J'ai compris ! »`);
    // b. la croix, dès la première étape
    await tap('[data-a="lesson"]', 500); await tap('.modal.lesson [data-a="lclose"]'); st = await state(); if (st.open) { bad.push(`${id} : la croix ne ferme pas la leçon`); await b.js(`document.querySelectorAll('.modal.lesson').forEach(x => x.parentNode.removeChild(x)); 1`); }
    // c. la touche Échap
    await tap('[data-a="lesson"]', 500); await b.cdp('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 }); await b.cdp('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 }); await sleep(300);
    st = await state(); if (st.open) { bad.push(`${id} : Échap ne ferme pas la leçon`); await b.js(`document.querySelectorAll('.modal.lesson').forEach(x => x.parentNode.removeChild(x)); 1`); }
    // d. l'écran de l'île reste utilisable
    const back = JSON.parse(await b.js(`JSON.stringify(['home', 'play', 'lesson'].map(a => { const e = document.querySelector('[data-a="' + a + '"]'); return a + ' ' + (e ? window.__T.reach(e).s : 'absent'); }))`)); if (back.some(x => !/ ok$| defile$/.test(x))) bad.push(`${id} : après la leçon, ${back.join(', ')}`); }
  // e. Le chemin de l'enfant : erreur, « La leçon », toute la leçon, retour à la fiche d'erreur, « J'ai compris », question suivante
  await b.js(`window.__arch.setGrade('ce2'); 1`); await sleep(300);
  for (const id of ['canons', 'accords']) { let ok = false;
    for (let t = 0; t < 12 && !ok; t++) { await b.js(`window.__arch.startEscale('${id}', 2); 1`); await sleep(2700); await clean(); const kind = await b.js(`window.__arch.R && window.__arch.R.q ? window.__arch.R.q.kind : ''`);
      if (kind === 'keypad') { const a = await b.js(`String(window.__arch.R.q.answer)`); await tap(`[data-a="key"][data-k="${a === '7' ? '8' : '7'}"]`, 150); await tap('[data-a="key"][data-k="ok"]', 1400); }
      else if (kind === 'choices') { const i = await b.js(`window.__arch.R.q.choices.findIndex(c => c.v !== window.__arch.R.q.answer)`); await tap(`[data-a="choice"][data-i="${i}"]`, 1400); } else continue;
      if (!await pt('.sheet-err [data-a="lesson"]')) { if (!await pt('.sheet-err')) continue; note.push(`${id} : fiche d'erreur sans bouton « La leçon » (question ${kind})`); await tap('.sheet-err [data-a="next"]', 500); continue; }
      const k0 = await b.js(`window.__arch.R.k`); await tap('.sheet-err [data-a="lesson"]', 500); let st = await state(); if (!st.open) { bad.push(`${id} : « La leçon » de la fiche d'erreur n'ouvre rien`); break; }
      for (let k = 1; k <= st.n; k++) { check(await state(), `${id}, depuis la fiche d'erreur, étape ${k}`); await tap('.modal.lesson [data-a="lnext"]'); }
      st = await state(); if (st.open) { bad.push(`${id} : depuis la fiche d'erreur, la leçon ne se ferme pas`); break; }
      const sheet = await b.js(`(() => { const e = document.querySelector('.sheet-err [data-a="next"]'); return e ? window.__T.reach(e).s : 'absent'; })()`); if (sheet !== 'ok') bad.push(`${id} : après la leçon, « J'ai compris » de la fiche d'erreur ${sheet}`);
      await tap('.sheet-err [data-a="next"]', 900); const after = JSON.parse(await b.js(`JSON.stringify({ k: window.__arch.R ? window.__arch.R.k : -1, locked: !!(window.__arch.R && window.__arch.R.locked), fiche: !!document.querySelector('.sheet-err') })`));
      if (after.fiche || after.locked || after.k !== k0 + 1) bad.push(`${id} : après la leçon puis « J'ai compris », le jeu ne reprend pas (${JSON.stringify(after)})`); ok = true; }
    if (!ok && !bad.length) note.push(`${id} : chemin par la fiche d'erreur non obtenu en 12 essais`); await b.js(`window.__arch.endEscale && document.querySelectorAll('.sheet-err,.modal').forEach(x => x.parentNode.removeChild(x)); 1`); }
  const errs = await b.js('window.__T.errs.length'), con = b.logs.filter(l => !/idx\.json|404|vibrate/.test(l.text + (l.url || '')));
  total += bad.length + errs;
  console.log(`=== ${name} (${w}×${h}) : ${lessons} leçons, ${steps} étapes contrôlées, « Suite » de ${Math.min(...widths)} à ${Math.max(...widths)} px ; ${bad.length} défaut(s), ${errs} erreur(s) JS, ${con.length} message(s) console`);
  for (const l of [...new Set(bad)].slice(0, 25)) console.log('  ⚠ ' + l); for (const l of [...new Set(note)]) console.log('  note : ' + l); for (const c of con.slice(0, 4)) console.log('  console :', JSON.stringify(c).slice(0, 300));
  await b.close(); await sleep(300); }
console.log(total ? `\n${total} défaut(s) au total` : '\nAucun défaut : la leçon a toujours une issue.'); process.exit(total ? 1 : 0);
