// Durée de jeu par jour : le compteur est enregistré avec la partie, il ne repart pas de zéro quand on relance l'appli.
//   node tools/audit-jeu/limite-jour.mjs
// Vérifie, dans le vrai jeu : 1. le temps déjà joué survit à une relance ; 2. le temps de jeu s'ajoute pendant une escale ;
// 3. une fois la durée atteinte, le port l'explique et « Jouer » ne lance plus d'escale, même après une relance ;
// 4. « 5 minutes de plus » (espace parents) redonne la main, et tient après une relance ; 5. le lendemain, le compteur est à zéro ; 6. « sans limite ».
import { open, sleep, ROOT } from './lib.mjs';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
const b = await open({ width: 390, height: 844, http: +(process.env.AUDIT_HTTP || 8797), devtools: +(process.env.AUDIT_DEVTOOLS || 9475) });
const harness = readFileSync(join(ROOT, 'tools/audit-jeu/page.js'), 'utf8');
let bad = 0;
const ok = (c, t, d = '') => { console.log(`${c ? 'OK    ' : 'ÉCHEC '} ${t}${d ? ' · ' + d : ''}`); if (!c) bad++; };
const load = async () => { await b.go('?heure=jour', 3000); await b.js(harness + '; true'); await b.js(`document.querySelector('.title')?.click(); 1`); await sleep(1200); await b.js(`document.querySelectorAll('.modal,.toast').forEach(x => x.parentNode.removeChild(x)); 1`); };
const st = () => b.js(`(A => JSON.stringify({ joue: Math.round(A.playedMs() / 1000), plus: Math.round(A.extraMs() / 1000), fini: A.sessionOver(), limite: A.S.limit, enJeu: !!(window.__arch.R && !window.__arch.R.done), ecran: (document.querySelector('#app > .screen, #app > .game') || {}).className }))(window.__arch)`).then(JSON.parse);
const pt = sel => b.js(`(() => { const e = [...document.querySelectorAll(${JSON.stringify(sel)})].find(e => e.getClientRects().length); if (!e) return null; e.scrollIntoView({ block: 'center' }); const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; })()`);
const tap = async (sel, wait = 1200) => { const p = await pt(sel); if (!p) return false; await b.tap(...p); await sleep(wait); return true; };

await b.go('?heure=jour', 3000);
// Profil prêt à jouer, durée de 5 minutes, 4 min 45 s déjà jouées aujourd'hui
await b.js(`(() => { const A = window.__arch; A.S.intro = true; A.S.name = 'Test'; A.setGrade('ce2'); A.S.placed = 1; A.S.limitAsked = 1; A.S.tuto = {type:1,keypad:1,choices:1,mine:1,line:1,money:1,pizza:1,words:1,read:1}; A.S.limit = 5; A.S.days[A.today()] = 285; A.save(); return 1; })()`);
// 1. Relance : le temps déjà joué est toujours là
await load(); let s = await st();
ok(s.joue === 285 && !s.fini, 'après une relance, le temps déjà joué aujourd’hui est conservé', `${s.joue} s jouées, limite ${s.limite} min`);
// 2. Une escale jouée en temps réel : le compteur avance et dépasse les 5 minutes
await b.js(`window.__arch.startEscale('canons', 1); 1`); await sleep(3200);
await b.js(`document.querySelectorAll('.modal,.toast').forEach(x => x.parentNode.removeChild(x)); 1`);
for (let k = 0; k < 14; k++) { const done = await b.js(`!window.__arch.R || window.__arch.R.done || !!document.querySelector('.result')`); if (done) break; await b.js(`window.__T.give(true); 1`); await sleep(2700); }
await sleep(2500); s = await st();
ok(s.joue >= 300 && s.fini, 'le temps passé en escale s’ajoute au compteur du jour', `${s.joue} s jouées`);
await tap('.result [data-a="port"]', 1500);
const portTxt = await b.js(`(document.querySelector('#app > .screen') || document.body).textContent.replace(/\\s+/g, ' ')`);
ok(/temps de jeu d’aujourd’hui est écoulé/.test(portTxt) && /espace parents/.test(portTxt), 'le port explique que le temps du jour est écoulé et dit où un adulte peut en accorder');
// 3. Relance : toujours écoulé, « Jouer » ne lance pas d'escale
await load(); s = await st();
ok(s.fini && s.joue >= 300, 'après une relance, la durée reste atteinte (le compteur n’est pas reparti de zéro)', `${s.joue} s jouées`);
await b.js(`window.__arch.renderIsle('stade'); 1`); await sleep(900); await tap('.screen [data-a="play"]', 1500); s = await st();
ok(!s.enJeu, '« Jouer » sur une île ne lance pas d’escale quand la durée est atteinte', `écran : ${s.ecran}`);
const btns = await b.js(`[...document.querySelectorAll('#app button')].filter(x => x.getClientRects().length && !x.disabled).length`);
ok(btns > 0, 'il reste des boutons utilisables à l’écran (pas d’écran sans issue)', `${btns} boutons`);
// 4. Espace parents : 5 minutes de plus
await b.js(`window.__arch.openParents(); 1`); await sleep(900);
const gate = await b.js(`!!document.querySelector('.pgate')`);
if (gate) await b.js(`(() => { const g = document.querySelector('.pgate'); g.parentNode.removeChild(g); return 1; })()`);
const parTxt = await b.js(`(document.querySelector('.parents') || document.body).textContent.replace(/\\s+/g, ' ')`);
ok(/Durée de jeu par jour/.test(parTxt) && /Joué aujourd’hui : 5 min/.test(parTxt), 'l’espace parents affiche « Durée de jeu par jour » et le temps joué aujourd’hui', (parTxt.match(/Joué aujourd’hui[^.]*?s/) || [''])[0]);
const ext = await tap('.parents [data-a="extend"]', 900); s = await st();
ok(ext && !s.fini && s.plus >= 300, '« 5 minutes de plus » redonne du temps de jeu', `${s.plus} s accordées, ${s.joue} s jouées`);
await load(); s = await st();
ok(!s.fini && s.plus >= 300, 'les 5 minutes accordées tiennent après une relance', `${s.plus} s accordées`);
await b.js(`window.__arch.startEscale('canons', 1); 1`); await sleep(1500); s = await st();
ok(s.enJeu, 'une escale se lance de nouveau');
await b.js(`window.__arch.endEscale && document.querySelector('[data-a="quit"]') ? 1 : 1`);
// 5. Le lendemain : ce qui a été joué (et accordé) hier ne compte plus
await b.js(`(() => { const A = window.__arch, S = A.S, k = A.today(), y = A.today(new Date(Date.now() - 864e5)); S.days[y] = S.days[k]; delete S.days[k]; if (S.extra) S.extra.d = y; A.save(); return 1; })()`);
await load(); s = await st();
ok(s.joue === 0 && s.plus === 0 && !s.fini, 'le lendemain, le compteur du jour est à zéro et le navire repart', `${s.joue} s jouées, ${s.plus} s accordées`);
// 6. Sans limite : jamais d'arrêt, même après des heures
await b.js(`(() => { const A = window.__arch; A.S.limit = 0; A.S.days[A.today()] = 9000; A.save(); return 1; })()`); s = await st();
ok(!s.fini, '« sans limite » : pas d’arrêt, quel que soit le temps joué');
const errs = b.logs.filter(l => l.t === 'exception');
ok(!errs.length, 'aucune erreur JS', errs.slice(0, 2).map(e => e.text).join(' | '));
console.log(bad ? `\n${bad} ÉCHEC(S)` : '\nTout est conforme.');
await b.close(); process.exit(bad ? 1 : 0);
