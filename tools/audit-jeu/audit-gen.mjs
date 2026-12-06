// Tirage en volume de tous les générateurs de questions, dans la vraie page du jeu, avec contrôle des invariants.
//   node tools/audit-jeu/audit-gen.mjs [tirages par île, classe et niveau : défaut 400] [classes : cp,ce1,ce2,cm1,cm2]
// Sortie : résumé à l'écran, détail dans tools/audit-jeu/sortie/gen.json
import { open, ROOT } from './lib.mjs';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
const N = +(process.argv[2] || 400), GR = (process.argv[3] || 'cp,ce1,ce2,cm1,cm2').split(',');
const OUT = join(ROOT, 'tools/audit-jeu/sortie'); mkdirSync(OUT, { recursive: true });
const b = await open();
await b.go('?heure=jour');
await b.js(readFileSync(join(ROOT, 'tools/audit-jeu/page.js'), 'utf8') + '; true');
const all = { total: 0, cells: 0, exc: [], flags: [], stats: {} };
for (const g of GR) { const r = await b.js(`JSON.stringify(window.__T.volume(['${g}'], ${N}))`).then(JSON.parse); all.total += r.total; all.cells += r.cells; all.exc.push(...r.exc); console.log(`${g} : ${r.total} questions, ${r.cells} cases, ${r.exc.length} exceptions`); }
const rep = await b.js('JSON.stringify(window.__T.report())').then(JSON.parse);
all.flags = rep.flags; all.stats = rep.stats; all.errs = rep.errs; all.console = b.logs;
writeFileSync(join(OUT, 'gen.json'), JSON.stringify(all, null, 1));
console.log(`\nTOTAL : ${all.total} questions sur ${all.cells} cases (île × classe × niveau), ${all.exc.length} exceptions de générateur, ${rep.nErrs} erreurs JS.`);
console.log(`Opérations recalculées : ${rep.stats.arith || 0}. Pièces au plus pour payer : ${rep.stats.maxCoins}. Pizzas de plus de 9 parts : ${rep.stats.pizzaOver9 || 0}.`);
console.log('Explications qui ne citent pas la bonne réponse (par île, à relire) :', Object.entries(rep.stats).filter(([k]) => k.startsWith('expl-')).map(([k, v]) => `${k.slice(18)} ${v}`).join(', '));
console.log(`\n${rep.flags.length} sortes d'anomalies :`);
for (const f of rep.flags) console.log(`\n[${f.n}×] ${f.k}\n     ${f.ex.slice(0, 2).join('\n     ')}`);
await b.close();
