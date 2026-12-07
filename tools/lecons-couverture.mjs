// Couverture des leçons « Pi t'explique » : pour chaque classe, chaque île et chaque niveau de difficulté (1 à 5),
// dit si une leçon est proposée (table LFOR de src/app.html) et laquelle. But du chantier : 0 case vide.
//   node tools/lecons-couverture.mjs            résumé par classe et par île
//   node tools/lecons-couverture.mjs ce2        détail d'une classe : compétence de chaque case, leçon ou « à écrire »
//   node tools/lecons-couverture.mjs --manque   liste de toutes les cases sans leçon
import { readFileSync } from 'node:fs';
const src = readFileSync(new URL('../src/app.html', import.meta.url), 'utf8');
const cut = (start, end) => { const i = src.indexOf(start); if (i < 0) throw new Error('introuvable : ' + start); const j = src.indexOf(end, i); return src.slice(i + start.length, j + end.length); };
const SKILLS = new Function('return {' + cut('const SKILLS = {', '} };').slice(0, -1))();
const LFOR = new Function('return [' + cut('const LFOR = [', '];\nconst lessonFor').slice(0, -'\nconst lessonFor'.length - 1))();
const TITLES = Object.fromEntries([...src.matchAll(/^\s{4}(\w+): \{ t: '([^']+)', deco: '([AB])'/gm)].map(m => [m[1], m[2]]));
const orphelines = Object.keys(TITLES).filter(id => !LFOR.some(r => r[0] === id)), inconnues = [...new Set(LFOR.map(r => r[0]).filter(id => !TITLES[id]))];
if (orphelines.length) console.log('Leçons écrites mais proposées nulle part : ' + orphelines.join(', '));
if (inconnues.length) console.log('LFOR cite des leçons qui n’existent pas : ' + inconnues.join(', '));
const NAMES = Object.fromEntries([...src.matchAll(/\{ id: '(\w+)', sea: '([mf])'[^\n]*? art: '[^']*', n: '([^']+)'/g)].map(m => [m[1], { n: m[3], sea: m[2] }]));
const GRADES = ['cp', 'ce1', 'ce2', 'cm1', 'cm2'], arg = process.argv[2];
const lesson = (g, isle, lv) => { const r = LFOR.find(x => x[1] === isle && x[2] === g && x[3].includes(lv)); return r ? r[0] : null; };
const cells = g => Object.entries(SKILLS[g]).flatMap(([isle, sk]) => sk.map((s, k) => ({ g, isle, lv: k + 1, skill: s, les: lesson(g, isle, k + 1) })));
const order = Object.keys(NAMES);
const byIsle = l => order.filter(i => l.some(c => c.isle === i)).map(i => [i, l.filter(c => c.isle === i)]);
if (GRADES.includes(arg)) {
  for (const [isle, l] of byIsle(cells(arg))) {
    console.log(`\n${NAMES[isle].n} (${isle})`);
    for (const c of l) console.log(`  ${c.lv}  ${c.les ? '✔ ' + (TITLES[c.les] || c.les) : '·  à écrire'}  —  ${c.skill}`);
  }
} else if (arg === '--manque') {
  for (const g of GRADES) for (const c of cells(g).filter(c => !c.les)) console.log(`${g}\t${c.isle}\t${c.lv}\t${c.skill}`);
} else {
  let tot = 0, ok = 0;
  console.log('île'.padEnd(24) + GRADES.map(g => g.toUpperCase().padEnd(7)).join(''));
  for (const isle of order) console.log(NAMES[isle].n.padEnd(24) + GRADES.map(g => { const l = cells(g).filter(c => c.isle === isle); return (l.length ? `${l.filter(c => c.les).length}/5` : '—').padEnd(7); }).join(''));
  console.log('');
  for (const g of GRADES) { const l = cells(g), n = l.filter(c => c.les).length; tot += l.length; ok += n; console.log(`${g.toUpperCase().padEnd(4)} ${String(n).padStart(3)} cases sur ${l.length} ont une leçon, ${l.length - n} à couvrir`); }
  console.log(`\nTotal : ${ok} sur ${tot} (${tot - ok} à couvrir), ${Object.keys(TITLES).length} leçons écrites`);
}
