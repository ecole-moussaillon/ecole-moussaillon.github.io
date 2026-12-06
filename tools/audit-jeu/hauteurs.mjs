// À partir de quelle hauteur d'écran les boutons de réponse sortent-ils de l'écran ?
// Pour chaque largeur et chaque hauteur, le robot joue des escales (CP et CM2, niveaux 5 et 10 de chaque île, mélange, test)
// et compte les écrans de question où un bouton de réponse est coupé, rogné ou couvert, sans défilement possible.
//   node tools/audit-jeu/hauteurs.mjs [largeurs : 320,360,375,390,412] [hauteurs : 480 à 760 par pas de 20]
// Compte aussi les écrans « resserrés » (fitGame) et ceux où un bouton de réponse n'est visible qu'en faisant défiler.
// Sortie : tools/audit-jeu/sortie/hauteurs-<largeurs>.json et un tableau à l'écran
import { open, ROOT, sleep } from './lib.mjs';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
const WS = (process.argv[2] || '320,360,375,390,412').split(',').map(Number);
const HS = process.argv[3] ? process.argv[3].split(',').map(Number) : Array.from({ length: 15 }, (_, k) => 480 + 20 * k);
const OUT = join(ROOT, 'tools/audit-jeu/sortie'); mkdirSync(OUT, { recursive: true });
const harness = readFileSync(join(ROOT, 'tools/audit-jeu/page.js'), 'utf8');
const b = await open({ width: 390, height: 844, http: +(process.env.AUDIT_HTTP || 8798), devtools: +(process.env.AUDIT_DEVTOOLS || 9520) });
const all = [];
for (const w of WS) for (const h of HS) { await b.viewport(w, h); await b.go('?heure=jour', 1600); await b.js(harness + '; true');
  const r = await b.js(`(() => { const A = window.__arch, T = window.__T; A.S.intro = true; A.S.name = 'Test'; A.S.limit = 0; A.S.grade = 'cp'; const t = document.querySelector('.title'); t && t.click();
    document.querySelectorAll('.modal').forEach(x => x.parentNode.removeChild(x)); T.vp = '${w}x${h}'; T.fake(true);
    // compteur par sorte de question : écrans vus, écrans avec un bouton de réponse hors d'atteinte
    const K = {}; const cs = T.checkScreen; T.checkScreen = () => { const q = A.R.q, k = q.kind + (q.kind === 'choices' && q.promptClass ? '/' + q.promptClass.split(' ')[0] : ''); const c = K[k] || (K[k] = { n: 0, bad: 0, ex: '' });
      c.n++; const gm = document.querySelector('.screen.game'); const bad = T.scan(gm, 'h').filter(x => !/^(power|quit|say|tuto|enplay)/.test(x));
      if ([...gm.querySelectorAll('#gb [data-a]')].some(e => T.reach(e).s === 'defile')) c.sc = (c.sc || 0) + 1; if (gm.classList.contains('tight')) c.tg = (c.tg || 0) + 1;
      if (bad.length) { c.bad++; if (!c.ex) c.ex = A.S.grade + '/' + (A.R.qi || A.R.i).id + '/niv' + A.R.node + ' : ' + bad.slice(0, 3).join(' ; '); } };
    const S2 = {}; const pe = T.playEscale;
    for (const g of ['cp', 'cm2']) T.tour(g, { ranks: [0], nodes: [5, 10], mix: 2, tests: 1, lesson: false });
    const rep = T.report(); const sheet = rep.flags.filter(f => /^FICHE D.ERREUR/.test(f.k)).map(f => f.n + '× ' + f.k.replace(/^FICHE D.ERREUR \\S+ · /, '')), res = rep.flags.filter(f => /^RÉSULTAT/.test(f.k)).map(f => f.n + '× ' + f.k.replace(/^RÉSULTAT \\S+ · /, '') + ' (' + (f.ex[0] || '').slice(0, 90) + ')'), blo = rep.flags.filter(f => /^BLOCAGE/.test(f.k)).map(f => f.n + '× ' + f.k);
    return JSON.stringify({ K, sheet, res, blo, errs: rep.nErrs, sheets: rep.stats.sheets, defile: rep.stats['fiche-defile:${w}x${h}'] || 0 }); })()`).then(JSON.parse);
  r.w = w; r.h = h; all.push(r);
  const bad = Object.entries(r.K).filter(([, c]) => c.bad).map(([k, c]) => `${k} ${c.bad}/${c.n}`);
  const sc = Object.entries(r.K).filter(([, c]) => c.sc).map(([k, c]) => `${k} ${c.sc}/${c.n}`), tg = Object.values(r.K).reduce((n, c) => n + (c.tg || 0), 0), tot = Object.values(r.K).reduce((n, c) => n + c.n, 0);
  console.log(`${w}×${h} : ${bad.length ? 'réponse hors d’atteinte → ' + bad.join(', ') : 'toutes les réponses atteignables'}${r.res.length ? ' ‖ résultat : ' + r.res.join(' ; ') : ''}${r.sheet.length ? ' ‖ fiche : ' + r.sheet.join(' ; ') : ''}${r.blo.length ? ' ‖ ' + r.blo.join(' ; ') : ''}${r.errs ? ' ‖ ' + r.errs + ' erreurs JS' : ''} ‖ ${tot} écrans, ${tg} resserrés, à faire défiler : ${sc.join(', ') || 'aucun'}`);
}
writeFileSync(join(OUT, 'hauteurs-' + WS.join('-') + '.json'), JSON.stringify(all, null, 1));
await b.close();
