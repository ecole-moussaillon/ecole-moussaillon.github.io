// Gestes pressés d'un enfant, en temps réel et avec de vrais touchers : double toucher sur « J'ai compris »,
// toucher pendant l'attente de la fiche d'erreur, abandon au milieu d'une réponse, double toucher sur un choix.
//   node tools/audit-jeu/courses.mjs [largeur hauteur, défaut 390 844]
import { open, sleep, ROOT } from './lib.mjs';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
const W = +(process.argv[2] || 390), H = +(process.argv[3] || 844);
const harness = readFileSync(join(ROOT, 'tools/audit-jeu/page.js'), 'utf8');
const b = await open({ width: W, height: H, http: +(process.env.AUDIT_HTTP || 8801), devtools: +(process.env.AUDIT_DEVTOOLS || 9580) });
await b.go('?heure=jour', 2500); await b.js(harness + '; true');
await b.js(`(() => { const A = window.__arch; A.S.intro = true; A.S.name = 'Test'; A.S.limit = 0; A.setGrade('ce2'); A.S.g.ce2.placeAsked = 1; ['type', 'keypad', 'choices', 'mine', 'line', 'money', 'pizza', 'words', 'read'].forEach(k => { A.S.tuto[k] = 1; });
  A.ISLES.forEach(i => { if (!i.soon && !i.v) A.S.g.ce2.wins[i.sea] = 99; }); const t = document.querySelector('.title'); t && t.click(); return 1; })()`);
await sleep(1500);
const clean = () => b.js(`document.querySelectorAll('.toast,.coach').forEach(x => x.parentNode.removeChild(x)); 1`);
const st = () => b.js(`(() => { const A = window.__arch, R = A.R; return JSON.stringify(R ? { k: R.k, res: R.res.length, locked: !!R.locked, input: R.input || '', fiche: !!document.querySelector('.sheet-err'), modal: (document.querySelector('.modal') || {}).className || '', kind: R.q && R.q.kind } : { R: null, ecran: (document.querySelector('#app > .screen') || {}).className, fiche: !!document.querySelector('.sheet-err') }); })()`).then(JSON.parse);
const pt = sel => b.js(`(() => { const e = document.querySelector(${JSON.stringify(sel)}); if (!e) return null; const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; })()`);
const start = async (isle, kind) => { for (let t = 0; t < 30; t++) { await b.js(`window.__arch.startEscale('${isle}', 3); 1`); await sleep(350); if (await b.js(`window.__arch.R && window.__arch.R.q && window.__arch.R.q.kind === '${kind}'`)) break; } await sleep(2600); await clean(); };
const wrongChoice = () => b.js(`(() => { const q = window.__arch.R.q, i = q.choices.findIndex(c => c.v !== q.answer); const e = document.querySelector('[data-a="choice"][data-i="' + i + '"]'); const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; })()`);
const out = [];
// A. Double toucher sur « J'ai compris » : le second toucher tombe-t-il sur la question suivante ?
for (const [isle, kind] of [['vocab', 'choices'], ['gram', 'choices'], ['canons', 'keypad'], ['stade', 'choices']]) for (const gap of [90, 180, 320]) { await start(isle, kind); const s0 = await st(); if (s0.kind !== kind) { out.push(`A ${isle}/${kind} : question de ce type introuvable`); continue; }
  if (kind === 'choices') { const p = await wrongChoice(); await b.tap(...p); } else { let p = await pt('[data-a="key"][data-k="1"]'); await b.tap(...p); await sleep(120); p = await pt('[data-a="key"][data-k="ok"]'); await b.tap(...p); }
  await sleep(1300); const p = await pt('.sheet-err [data-a="next"]'); if (!p) { out.push(`A ${isle} : pas de fiche d'erreur ! ${JSON.stringify(await st())}`); continue; }
  const s1 = await st(); await b.tap(...p, 40); await sleep(gap); await b.tap(...p, 40); await sleep(900); const s2 = await st();
  const hit = await b.js(`(() => { const e = document.elementFromPoint(${p[0]}, ${p[1]}); const a = e && e.closest('[data-a]'); return a ? a.dataset.a + (a.dataset.k ? '=' + a.dataset.k : '') : (e ? e.className : ''); })()`);
  out.push(`A double toucher « J'ai compris » (${isle}, ${kind}, ${gap} ms) : avant ${s1.res} réponses, après ${s2.res}${s2.res > s1.res ? '  ⚠ UNE RÉPONSE DONNÉE SANS LE VOULOIR' : ''}${s2.input ? '  ⚠ chiffre tapé sans le vouloir : « ' + s2.input + ' »' : ''} · sous le doigt après la fiche : ${hit} · fiche ${s2.fiche}, verrou ${s2.locked}`); }
// B. Toucher un autre choix pendant l'attente de la fiche (350 ms) puis toucher « J'ai compris » normalement
{ await start('vocab', 'choices'); const p = await wrongChoice(); await b.tap(...p, 30); await b.tap(p[0], p[1] + 5, 30); await sleep(1300); const s = await st(); out.push(`B double toucher sur un choix faux : ${s.res} réponse comptée (attendu 1), fiche ${s.fiche}`);
  const n = await pt('.sheet-err [data-a="next"]'); if (n) { await b.tap(...n); await sleep(700); } const s2 = await st(); out.push(`  puis « J'ai compris » : fiche ${s2.fiche}, verrou ${s2.locked}, question n° ${s2.k}`); }
// C. Mauvaise réponse puis croix « quitter » avant la fiche, puis « Continuer »
{ await start('vocab', 'choices'); const p = await wrongChoice(); await b.tap(...p, 30); const q = await pt('[data-a="quit"]'); await b.tap(...q, 30); await sleep(1500); const s = await st(); out.push(`C faux puis croix aussitôt : fenêtre « ${s.modal} », fiche ${s.fiche}`);
  const no = await pt('.modal [data-a="quitno"]'); if (no) { await b.tap(...no); await sleep(600); } const s2 = await st(); const n = await pt('.sheet-err [data-a="next"]');
  const reach = n ? await b.js(`JSON.stringify(window.__T.reach(document.querySelector('.sheet-err [data-a="next"]')))`) : 'pas de bouton'; out.push(`  après « Continuer » : fiche ${s2.fiche}, verrou ${s2.locked}, « J'ai compris » ${reach}`);
  if (n) { await b.tap(...n); await sleep(700); } const s3 = await st(); out.push(`  puis « J'ai compris » : fiche ${s3.fiche}, verrou ${s3.locked}${s3.locked && !s3.fiche ? '  ⚠ JEU FIGÉ' : ''}`); }
// D. Mauvaise réponse puis quitter pour de bon avant la fiche : la fiche ne doit pas surgir sur la carte
{ await start('vocab', 'choices'); const p = await wrongChoice(); await b.tap(...p, 30); const q = await pt('[data-a="quit"]'); await b.tap(...q, 30); await sleep(250); const y = await pt('.modal [data-a="quityes"]'); if (y) await b.tap(...y, 30); await sleep(1800); const s = await st();
  out.push(`D faux, croix, « Quitter » : ${JSON.stringify(s)}${s.fiche ? '  ⚠ fiche d’erreur affichée hors du jeu' : ''}`); }
// E. Bonne réponse puis quitter pendant l'attente de la question suivante (1,9 s)
{ await start('vocab', 'choices'); const p = await b.js(`(() => { const q = window.__arch.R.q, i = q.choices.findIndex(c => c.v === q.answer); const r = document.querySelector('[data-a="choice"][data-i="' + i + '"]').getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; })()`); await b.tap(...p, 30); await sleep(300);
  const q = await pt('[data-a="quit"]'); if (q) await b.tap(...q, 30); await sleep(300); const y = await pt('.modal [data-a="quityes"]'); if (y) await b.tap(...y, 30); await sleep(2600); const s = await st(); out.push(`E juste, croix, « Quitter », attente : ${JSON.stringify(s)}`);
  // et on rejoue tout de suite : la minuterie de l'ancienne escale ne doit pas faire sauter une question de la nouvelle
  await b.js(`window.__arch.startEscale('vocab', 3); 1`); await sleep(2500); const s2 = await st(); out.push(`  nouvelle escale aussitôt : question n° ${s2.k} (attendu 0), ${s2.res} réponse(s)`); }
// F. Bonne réponse, on quitte et on relance une escale dans la seconde : l'ancienne minuterie « question suivante » agit-elle sur la nouvelle escale ?
{ await start('vocab', 'choices'); const p = await b.js(`(() => { const q = window.__arch.R.q, i = q.choices.findIndex(c => c.v === q.answer); const r = document.querySelector('[data-a="choice"][data-i="' + i + '"]').getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; })()`); await b.tap(...p, 30); await sleep(200);
  await b.js(`window.__arch.startEscale('gram', 3); 1`); await sleep(2600); const s = await st(); out.push(`F juste puis nouvelle escale dans la seconde : question n° ${s.k} (attendu 0)${s.k > 0 ? '  ⚠ une question sautée' : ''}`); }
console.log(out.join('\n'));
console.log('Erreurs JS :', await b.js('window.__T.errs.length'), JSON.stringify(await b.js('JSON.stringify(window.__T.errs.slice(0, 5))')).slice(0, 900));
console.log('Console :', JSON.stringify(b.logs.filter(l => !/idx\.json|404|vibrate/.test(l.text + (l.url || ''))).slice(0, 6)).slice(0, 1200));
await b.close();
