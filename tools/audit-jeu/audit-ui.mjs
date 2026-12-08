// Robot joueur : joue de vraies escales (vrais clics DOM, erreurs volontaires) dans plusieurs tailles d'écran et vérifie
// qu'on peut toujours continuer : fiche d'erreur, « J'ai compris », question suivante, résultat, coffre, boutons atteignables.
//   node tools/audit-jeu/audit-ui.mjs [écrans, défaut : tous] [classes] [rangs, défaut 0,1,2] [niveaux, défaut 1 à 10]
//   ex. node tools/audit-jeu/audit-ui.mjs tel-390,ipad cp,cm2 0 1,5,10
// Sortie : résumé à l'écran, détail dans tools/audit-jeu/sortie/ui-<écran>.json
import { open, ROOT, sleep } from './lib.mjs';
import { VIEWS } from './vues.mjs';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
const pick = (process.argv[2] && process.argv[2] !== 'tous' ? process.argv[2].split(',') : Object.keys(VIEWS));
const GR = (process.argv[3] || 'cp,ce1,ce2,cm1,cm2').split(','), RK = (process.argv[4] || '0,1,2').split(',').map(Number), ND = (process.argv[5] || '1,2,3,4,5,6,7,8,9,10').split(',').map(Number);
const OUT = join(ROOT, 'tools/audit-jeu/sortie'); mkdirSync(OUT, { recursive: true });
const harness = readFileSync(join(ROOT, 'tools/audit-jeu/page.js'), 'utf8');
let port = +(process.env.AUDIT_DEVTOOLS || 9360); const HTTP = +(process.env.AUDIT_HTTP || 8791);
for (const name of pick) { const [w, h, mobile] = VIEWS[name]; const t0 = Date.now();
  const b = await open({ width: w, height: h, mobile, touch: mobile, dpr: mobile ? 2 : 1, devtools: port++, http: HTTP });
  await b.go('?heure=jour', 3000);
  await b.js(harness + '; true');
  const geo = await b.js(`(() => { const A = window.__arch; A.S.intro = true; A.S.name = 'Test'; A.S.limit = 0; A.S.grade = 'ce2'; document.querySelectorAll('.modal').forEach(x => x.remove()); const t = document.querySelector('.title'); t && t.click();
    document.querySelectorAll('.modal').forEach(x => x.remove()); window.__T.vp = '${name}'; window.__T.fake(true);
    const ar = document.getElementById('app').getBoundingClientRect(); return { iw: innerWidth, ih: innerHeight, app: [Math.round(ar.left), Math.round(ar.top), Math.round(ar.width), Math.round(ar.height)], tr: document.getElementById('app').style.transform || '' }; })()`);
  console.log(`\n=== ${name} : écran ${w}×${h}, fenêtre de mise en page ${geo.iw}×${geo.ih}, appli ${geo.app.join(',')} ${geo.tr}`);
  // Une île à la fois, et non la tournée d'un seul bloc : la page rend la main entre deux îles, ce qui laisse Chrome ramasser ses déchets.
  // D'un seul bloc (20 à 40 s de script sans pause), les écrans jetés et les sauvegardes s'entassent : 1,3 Go après le CP, 4,6 Go en CM2,
  // puis le processus de la page tombe faute de mémoire et le robot attend sans fin (les « gels » en CM2 de l'audit, expliqués le 07/12/2026).
  // Après un ramasse-miettes la page revient à son état de départ (12 Mo de tas JS, 613 nœuds, 35 écouteurs) : le jeu ne fuit pas.
  const ISL = JSON.parse(await b.js(`JSON.stringify(window.__arch.ISLES.filter(i => !i.soon).map(i => i.id))`));
  for (const g of GR) { await b.js('window.__T.seen.clear(), 1');
    for (const r of RK) for (const i of ISL) await b.js(`window.__T.tour('${g}', { ranks: [${r}], isles: ['${i}'], nodes: ${JSON.stringify(ND)}, lesson: true }), 1`);
    await b.js(`window.__T.tour('${g}', { ranks: [], nodes: ${JSON.stringify(ND)}, lesson: true }), 1`); /* escales mélangées et test du capitaine */ process.stdout.write(g + ' '); }
  const rep = await b.js('JSON.stringify(window.__T.report())').then(JSON.parse);
  rep.console = b.logs.filter(l => !/idx\.json|404|vibrate/.test(l.text + (l.url || ''))); rep.geo = geo;
  writeFileSync(join(OUT, `ui-${name}.json`), JSON.stringify(rep, null, 1));
  const st = rep.stats;
  console.log(`\n${st.escales || 0} escales, ${st.screens || 0} écrans de question, ${st.sheets || 0} fiches d'erreur traversées, ${rep.nErrs} erreurs JS, ${rep.console.length} messages console — ${Math.round((Date.now() - t0) / 1000)} s`);
  console.log('fiches qui défilent :', st['fiche-defile:' + name] || 0, '· boutons à faire défiler :', Object.entries(st).filter(([k]) => k.startsWith('defile:')).map(([k, v]) => `${k.slice(7)} ${v}`).join(', ') || 'aucun');
  for (const e of rep.errs.slice(0, 8)) console.log(`  ERREUR JS [${e.where}] ${e.msg.slice(0, 300)} ‖ ${String(e.ctx).slice(0, 160)}`);
  for (const f of rep.flags.slice(0, 40)) console.log(`  [${f.n}×] ${f.k}\n        ${f.ex.slice(0, 2).map(x => x.slice(0, 420)).join('\n        ')}`);
  if (rep.flags.length > 40) console.log(`  … et ${rep.flags.length - 40} autres sortes (voir ui-${name}.json)`);
  await b.close(); await sleep(300);
}
