// Captures d'écran des constats de l'audit de décembre 2026 (preuves du rapport design/audit-2026-12.md).
//   node tools/audit-jeu/captures.mjs
import { open, sleep, ROOT } from './lib.mjs';
import { readFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
const CAP = join(ROOT, 'design/audit-2026-12'); mkdirSync(CAP, { recursive: true });
const harness = readFileSync(join(ROOT, 'tools/audit-jeu/page.js'), 'utf8');
const b = await open({ width: 390, height: 844, http: +(process.env.AUDIT_HTTP || 8800), devtools: +(process.env.AUDIT_DEVTOOLS || 9560) });
const clean = () => b.js(`document.querySelectorAll('.modal:not(.lesson),.toast,.coach').forEach(x => x.parentNode.removeChild(x)); 1`);
// Ouvre le jeu à la taille voulue et amène une question qui répond au test donné (île, niveau, test sur la question)
const question = async (w, h, grade, isle, node, test) => { await b.viewport(w, h); await b.go('?heure=jour', 2200); await b.js(harness + '; true');
  return b.js(`(() => { const A = window.__arch, T = window.__T; A.S.intro = true; A.S.name = 'Test'; A.S.limit = 0; A.setGrade('${grade}'); A.S.g['${grade}'].placeAsked = 1; const t = document.querySelector('.title'); t && t.click();
    ['type', 'keypad', 'choices', 'mine', 'line', 'money', 'pizza', 'words', 'read'].forEach(k => { A.S.tuto[k] = 1; }); A.IS('${isle}').node = ${node};
    T.fake(true); let ok = false; for (let k = 0; k < 400 && !ok; k++) { A.startEscale('${isle}', ${node}); T.flush(60); const q = A.R.q; ok = (${test})(q); } T.flush(3000); T.fake(false);
    document.querySelectorAll('.modal,.toast,.coach').forEach(x => x.parentNode.removeChild(x)); return ok ? (A.R.q.ask + ' ‖ ' + (A.R.q.prompt || '')).replace(/<[^>]+>/g, '').slice(0, 160) : 'PAS TROUVÉ'; })()`).then(async r => { await sleep(1300); await clean(); return r; }); };
const pt = sel => b.js(`(() => { const e = typeof ${JSON.stringify(sel)} === 'string' && document.querySelector(${JSON.stringify(sel)}); if (!e) return null; const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; })()`);
const geom = sel => b.js(`JSON.stringify([...document.querySelectorAll(${JSON.stringify(sel)})].map(x => { const r = x.getBoundingClientRect(); return (x.dataset.k || x.dataset.a || x.textContent.trim().slice(0, 12)) + ' : haut ' + Math.round(r.top) + ', bas ' + Math.round(r.bottom) + ', largeur ' + Math.round(r.width); }))`);

// 1. Leçon « Pi t'explique » ouverte depuis la fiche d'erreur : aucun bouton utilisable
console.log('1.', await question(390, 844, 'ce2', 'canons', 1, 'q => q.kind === "keypad"')); await sleep(600); await clean();
let p = await pt('[data-a="key"][data-k="1"]'); await b.tap(...p); await sleep(200); p = await pt('[data-a="key"][data-k="ok"]'); await b.tap(...p); await sleep(1600);
await b.shot(join(CAP, 'lecon-1-fiche-erreur.png'));
p = await pt('.sheet-err [data-a="lesson"]'); await b.tap(...p); await sleep(1000); await b.shot(join(CAP, 'lecon-2-sans-issue.png'));
console.log('   boutons de la leçon :', await geom('.modal.lesson button'), '· fenêtre', await b.js('innerWidth + "×" + innerHeight'));
// on touche partout où un enfant essaierait : le bouton fantôme, le fond, le haut
for (const [x, y] of [[195, 640], [330, 640], [195, 100], [20, 400]]) { await b.tap(x, y); await sleep(250); }
console.log('   après 4 touchers (centre bas, droite bas, haut, bord) : leçon encore ouverte =', await b.js('!!document.querySelector(".modal.lesson")'), ', étape =', await b.js('(document.querySelector(".modal.lesson") || {}).lstep'));

// 2. Petit écran : la dernière rangée du pavé (effacer, 0, valider) sort de l'écran sur « Quel nombre forment ces blocs ? »
for (const [w, h] of [[360, 640], [320, 568], [375, 553]]) { console.log('2.', w + '×' + h, await question(w, h, 'cp', 'mine', 5, 'q => q.kind === "mineRead"')); await sleep(500);
  await b.shot(join(CAP, `pave-coupe-${w}x${h}.png`)); console.log('   touches :', await geom('[data-a="key"][data-k="0"],[data-a="key"][data-k="ok"],[data-a="key"][data-k="del"]'), '· hauteur de fenêtre', await b.js('innerHeight'), '· défilement possible :', await b.js('(() => { const g = document.querySelector(".g-bottom"); return g.scrollHeight > g.clientHeight + 1 && /auto|scroll/.test(getComputedStyle(g).overflowY); })()')); }

// 3. Tablette Android en paysage (mise en page 560 × 350) : le pavé et les boutons de résultat sont hors de l'écran
console.log('3.', await question(1280, 800, 'cp', 'canons', 1, 'q => q.kind === "keypad"')); await sleep(500); await b.shot(join(CAP, 'tablette-paysage-jeu.png'));
console.log('   fenêtre', await b.js('innerWidth + "×" + innerHeight'), '· touches :', await geom('[data-a="key"][data-k="1"],[data-a="key"][data-k="4"],[data-a="key"][data-k="ok"]'));

// 4. Fiche d'erreur : un « pourquoi » qui ne va pas avec la question (message générique des calculs)
console.log('4.', await question(390, 844, 'cm1', 'conjug', 8, 'q => /verbe du/.test(q.ask) && /3e/.test(q.answerText) && q.kind === "choices"')); await sleep(500);
p = await b.js(`(() => { const e = [...document.querySelectorAll('[data-a="choice"]')].find(x => /2e/.test(x.textContent)); if (!e) return null; const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; })()`);
if (p) { await b.tap(...p); await sleep(1500); await b.shot(join(CAP, 'pourquoi-hors-sujet-1.png')); console.log('   fiche :', await b.js(`(document.querySelector('.sheet-err .why') || {}).textContent`)); }
console.log('4b.', await question(390, 844, 'ce2', 'cuisine', 7, 'q => q.kind === "compare" && q.fr[0][1] !== q.fr[1][1] && q.fr[0][0] === q.fr[1][0]')); await sleep(500);
p = await b.js(`(() => { const A = window.__arch, q = A.R.q; const e = [...document.querySelectorAll('[data-a="choice"]')].find(x => x.textContent.trim() !== q.answer && x.textContent.trim() !== '='); if (!e) return null; const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; })()`);
if (p) { await b.tap(...p); await sleep(1500); await b.shot(join(CAP, 'pourquoi-hors-sujet-2.png')); console.log('   fiche :', await b.js(`(document.querySelector('.sheet-err .why') || {}).textContent`)); }
// 5. Horloge : « Ta réponse : 9:0 »
console.log('5.', await question(390, 844, 'ce1', 'horloge', 3, 'q => q.kind === "choices" && q.choices.some(c => c.v !== q.answer && /^[0-9]+:[0-9]+$/.test(String(c.v)))')); await sleep(500);
p = await b.js(`(() => { const A = window.__arch, q = A.R.q; const bad = q.choices.find(c => c.v !== q.answer); const tmp = document.createElement('div'); tmp.innerHTML = bad.html; const e = [...document.querySelectorAll('[data-a="choice"]')].find(x => x.textContent.trim() === tmp.textContent.trim()); if (!e) return null; const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; })()`);
if (p) { await b.tap(...p); await sleep(1500); await b.shot(join(CAP, 'horloge-ta-reponse.png')); console.log('   fiche :', await b.js(`(document.querySelector('.sheet-err .why') || {}).textContent.slice(0, 200)`)); }
console.log('Console :', JSON.stringify(b.logs.filter(l => !/idx\.json|404|vibrate/.test(l.text + (l.url || ''))).slice(0, 5)));
await b.close();
