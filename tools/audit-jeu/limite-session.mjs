// Limite de session : que voit l'enfant quand les 5 minutes par défaut sont écoulées ? Peut-il rejouer sans fermer l'appli ?
//   node tools/audit-jeu/limite-session.mjs
// La limite est ramenée à 3 secondes pour le test (S.limit = 0.05) ; tout le reste est le jeu réel, avec de vrais touchers.
import { open, sleep, ROOT } from './lib.mjs';
import { readFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
const CAP = join(ROOT, 'design/audit-2026-12'); mkdirSync(CAP, { recursive: true });
const b = await open({ width: 390, height: 844, http: +(process.env.AUDIT_HTTP || 8795), devtools: +(process.env.AUDIT_DEVTOOLS || 9460) });
await b.go('?heure=jour', 3000);
await b.js(readFileSync(join(ROOT, 'tools/audit-jeu/page.js'), 'utf8') + '; true');
const def = await b.js(`window.__arch.S.limit`);
console.log('Limite par défaut d’un profil neuf :', def, 'minutes');
await b.js(`(() => { const A = window.__arch; A.S.intro = true; A.S.name = 'Test'; A.setGrade('ce2'); A.S.placed = 1; A.S.tuto = {type:1,keypad:1,choices:1,mine:1,line:1,money:1,pizza:1,words:1,read:1}; A.S.limit = 0.05; document.querySelector('.title')?.click(); return 1; })()`);
await sleep(1500);
await b.js(`document.querySelectorAll('.modal,.toast').forEach(x => x.parentNode.removeChild(x)); 1`);
const pt = sel => b.js(`(() => { const e = document.querySelector(${JSON.stringify(sel)}); if (!e) return null; e.scrollIntoView({ block: 'center' }); const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; })()`);
const state = () => b.js(`(() => { const s = document.querySelector('#app > .screen, #app > .game'); return JSON.stringify({ ecran: s ? s.className : '?', boutons: [...document.querySelectorAll('#app button, #app [data-a]')].filter(x => x.getClientRects().length).map(x => (x.textContent.trim().replace(/\\s+/g, ' ').slice(0, 40) || x.dataset.a) + (x.disabled ? ' [désactivé]' : '')).slice(0, 14) }); })()`);
// 1. Une escale jouée en entier (bonnes réponses), en temps réel : plus de 3 secondes de jeu
await b.js(`window.__arch.startEscale('canons', 1); 1`); await sleep(3200);
await b.js(`document.querySelectorAll('.modal,.toast').forEach(x => x.parentNode.removeChild(x)); 1`);
for (let k = 0; k < 14; k++) { const done = await b.js(`!window.__arch.R || window.__arch.R.done || !!document.querySelector('.result')`); if (done) break;
  await b.js(`window.__T.give(true); 1`); await sleep(2700); }
await sleep(2500);
console.log('Fin d’escale :', await state()); await b.shot(join(CAP, 'limite-1-resultat.png'));
// 2. Le bouton principal de l'écran de résultat
let p = await pt('.result [data-a="port"]'); if (p) { await b.tap(...p); await sleep(1500); }
console.log('Après le bouton principal :', await state()); await b.shot(join(CAP, 'limite-2-port.png'));
// 3. « Voir la carte »
p = await pt('.port [data-a="home"]'); if (p) { await b.tap(...p); await sleep(2000); }
await b.js(`document.querySelectorAll('.modal,.toast').forEach(x => x.parentNode.removeChild(x)); 1`);
console.log('Carte :', await state());
p = await pt('.tide button'); await sleep(400); await b.shot(join(CAP, 'limite-3-carte.png'));
if (p) { await b.tap(...p); await sleep(800); } console.log('Après un toucher sur le bouton de la marée :', await state());
// 4. Passer par une île : page de l'île puis « Jouer »
await b.js(`window.__arch.renderIsle ? (window.__arch.renderIsle('stade'), 1) : 0`); await sleep(900);
console.log('Page d’île :', await state());
p = await pt('.screen [data-a="play"]'); if (p) { await b.tap(...p); await sleep(1500); }
console.log('Après « Jouer » sur une île :', await state()); await b.shot(join(CAP, 'limite-4-apres-jouer.png'));
// 5. Rechargement de la page (= fermer puis rouvrir l'appli) : le compteur repart-il de zéro ?
await b.js(`window.__arch.S.limit = 5; 1`); await sleep(300);
await b.go('?heure=jour', 3000);
console.log('Après relance :', await b.js(`(() => { const A = window.__arch; document.querySelector('.title')?.click(); A.startEscale('canons', 1); return JSON.stringify({ limite: A.S.limit, enJeu: !!A.R, ecran: (document.querySelector('#app > .screen, #app > .game') || {}).className }); })()`));
console.log('Console :', JSON.stringify(b.logs.filter(l => !/idx\.json|404|vibrate/.test(l.text + (l.url || ''))).slice(0, 5)));
await b.close();
