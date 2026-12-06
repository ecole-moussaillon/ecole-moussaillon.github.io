// Exploration : quelles formes de questions produit chaque générateur ? (prépare les vérifications de audit-gen.mjs)
//   node tools/audit-jeu/explore.mjs [tirages par case, défaut 150] [dossier de sortie]
import { open, ROOT } from './lib.mjs';
import { writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
const N = +(process.argv[2] || 150), OUT = process.argv[3] || join(ROOT, 'tools/audit-jeu/sortie');
mkdirSync(OUT, { recursive: true });
const b = await open();
await b.go('?heure=jour');
const res = await b.js(`(() => {
  const A = window.__arch, out = { cells: [], keys: {}, kinds: {} };
  A.S.limit = 0; A.S.intro = true;
  const txt = h => { const d = document.createElement('div'); d.innerHTML = String(h ?? ''); return d.textContent.replace(/\\s+/g, ' ').trim(); };
  for (const g of ['cp', 'ce1', 'ce2', 'cm1', 'cm2']) { A.setGrade(g);
    for (const i of A.ISLES) { if (i.soon) continue;
      for (let l = 1; l <= 5; l++) { const shapes = {}, errs = [];
        for (let n = 0; n < ${N}; n++) { let q; try { q = i.gen(l); } catch (e) { errs.push(String(e && e.stack || e).slice(0, 300)); continue; }
          Object.keys(q).forEach(k => { out.keys[k] = (out.keys[k] || 0) + 1; }); out.kinds[q.kind] = (out.kinds[q.kind] || 0) + 1;
          const sh = q.kind + ' | ' + txt(q.ask).replace(/\\d+/g, 'N').slice(0, 70) + ' | ' + txt(q.prompt).replace(/\\d+/g, 'N').slice(0, 40);
          const s = shapes[sh] || (shapes[sh] = { n: 0, ex: [] }); s.n++;
          if (s.ex.length < 2) s.ex.push({ ask: txt(q.ask), prompt: txt(q.prompt).slice(0, 300), text: q.text ? q.text.slice(0, 200) : undefined, choices: q.choices ? q.choices.map(c => txt(c.html) + (c.v === q.answer ? ' ✔' : '') + (c.why ? '  ⟨' + txt(c.why) + '⟩' : '')) : undefined, answer: q.answer, answerText: q.answerText, explain: txt(q.explain), hint: txt(q.hint), log: q.log, extra: Object.fromEntries(Object.entries(q).filter(([k, v]) => !['ask', 'prompt', 'choices', 'answer', 'answerText', 'explain', 'hint', 'log', 'kind', 'text'].includes(k) && typeof v !== 'function').map(([k, v]) => [k, v instanceof RegExp ? String(v) : v])) }); }
        out.cells.push({ g, i: i.id, l, shapes, errs }); } } }
  return out; })()`);
writeFileSync(join(OUT, 'explore.json'), JSON.stringify(res, null, 1));
let md = '';
for (const c of res.cells) { md += `\n## ${c.g} · ${c.i} · niveau ${c.l}${c.errs.length ? ` — ${c.errs.length} EXCEPTIONS : ${c.errs[0]}` : ''}\n`;
  for (const [sh, s] of Object.entries(c.shapes)) { md += `- [${s.n}] ${sh}\n`; for (const e of s.ex) md += `    · ${e.ask} ‖ ${e.prompt}${e.text ? ' ‖ TEXTE: ' + e.text : ''} ‖ ${e.choices ? e.choices.join(' / ') : 'rép. ' + JSON.stringify(e.answer)} ‖ AT: ${e.answerText} ‖ EX: ${e.explain} ‖ HINT: ${e.hint}\n`; } }
writeFileSync(join(OUT, 'explore.md'), md);
console.log('cases :', res.cells.length, '· kinds :', JSON.stringify(res.kinds)); console.log('clés :', JSON.stringify(res.keys));
console.log('exceptions :', res.cells.filter(c => c.errs.length).map(c => `${c.g}/${c.i}/${c.l}: ${c.errs[0]}`).join('\n') || 'aucune');
console.log('journal console :', JSON.stringify(b.logs.slice(0, 10)));
await b.close();
