// Tutoriels de première fois (« Comment jouer ») : à chaque étape, le bouton « Compris » doit être atteignable,
// et le jeu doit être jouable une fois le tutoriel fini. Une sorte de question après l'autre, sur quatre tailles d'écran.
//   node tools/audit-jeu/tutoriels.mjs
import { open, sleep, ROOT } from './lib.mjs';
import { VIEWS } from './vues.mjs';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
const harness = readFileSync(join(ROOT, 'tools/audit-jeu/page.js'), 'utf8');
const CASES = [['cp', 'canons', 1, 'keypad'], ['cp', 'stade', 1, 'choices'], ['cp', 'mine', 1, 'mine'], ['ce1', 'jungle', 1, 'line'], ['ce1', 'marche', 1, 'money'], ['ce2', 'cuisine', 1, 'pizza'], ['ce2', 'gram', 1, 'words'], ['ce2', 'lecture', 1, 'read'], ['ce2', 'conjug', 9, 'type']];
let port = +(process.env.AUDIT_DEVTOOLS || 9700);
for (const name of (process.argv[2] || 'tel-320,tel-390,ipad,ordi-1920').split(',')) { const [w, h, mobile] = VIEWS[name];
  const b = await open({ width: w, height: h, mobile, touch: mobile, dpr: mobile ? 2 : 1, devtools: port++, http: +(process.env.AUDIT_HTTP || 8803) });
  await b.go('?heure=jour', 2200); await b.js(harness + '; true');
  const r = await b.js(`(() => { const A = window.__arch, T = window.__T, out = []; A.S.intro = true; A.S.limit = 0; A.S.name = 'Test'; document.querySelector('.title').click(); T.fake(true);
    for (const [g, isle, node, kind] of ${JSON.stringify(CASES)}) { A.setGrade(g); A.S.g[g].placeAsked = 1; A.IS(isle).node = node; A.IS(isle).rank = kind === 'type' ? 1 : 0; /* réponse à taper : au rang argent, la route bronze s'arrête au niveau 3 depuis le 06/12/2026 */ let found = false, coach = null;
      for (let t = 0; t < 60 && !coach; t++) { A.S.tuto = {}; document.querySelectorAll('.coach,.modal').forEach(x => x.parentNode.removeChild(x)); A.startEscale(isle, node); T.flush(60); if (!A.R || !A.R.q || A.R.q.kind !== kind) continue; found = true; T.flush(4000); coach = document.querySelector('.coach'); }
      if (!found) { out.push(kind + ' : question de ce type introuvable (' + g + '/' + isle + ')'); continue; } if (!coach) { out.push(kind + ' : pas de tutoriel affiché'); continue; }
      let steps = 0, bad = []; while (document.querySelector('.coach') && steps < 12) { const n = document.querySelector('.coach [data-a="coachnext"]'); const k = T.reach(n); const bub = document.querySelector('.coach .bub').getBoundingClientRect(), ar = document.getElementById('app').getBoundingClientRect();
        if (k.s !== 'ok') bad.push('étape ' + (steps + 1) + ' : bouton ' + k.s + ' ' + (k.d || '')); if (bub.top < ar.top - 1 || bub.bottom > Math.min(innerHeight, ar.bottom) + 1) bad.push('étape ' + (steps + 1) + ' : bulle hors de l’écran (' + Math.round(bub.top) + ' à ' + Math.round(bub.bottom) + ')');
        n.click(); T.flush(100); steps++; }
      const after = !document.querySelector('.coach') && A.R && !A.R.locked; const sc = T.scan(document.querySelector('.screen.game'), 'tuto').filter(x => !/^power/.test(x));
      out.push(kind + ' : ' + steps + ' étapes, ' + (bad.length ? '⚠ ' + bad.join(' ; ') : 'boutons atteignables') + ', ensuite ' + (after ? 'jeu jouable' : '⚠ JEU NON JOUABLE') + (sc.length ? ' (boutons hors d’atteinte après : ' + sc.slice(0, 2).join(' ; ') + ')' : '')); }
    T.fake(false); return out.join(' @@ ') + ' @@ erreurs JS : ' + T.errs.length; })()`);
  console.log(`=== ${name} (${w}×${h})`); for (const l of r.split(' @@ ')) console.log('  ' + l); await b.close(); await sleep(300); }
