// Balayage des écrans hors jeu : carte, îles, onglets, port, fenêtres, espace parents…
// Le robot part de la carte, touche chaque sorte de bouton (vrais touchers), et sur chaque écran atteint vérifie
// que la couche du dessus garde au moins un bouton atteignable, qu'aucun bouton n'est mort, coupé ou couvert,
// et qu'aucune zone de toucher agrandie (::after) ne déborde sur un voisin.
//   node tools/audit-jeu/ecrans.mjs [écrans : tel-320,tel-390,ipad,ordi-1920] [profondeur : 3] [nombre d'écrans au plus : 260]
// Sortie : tools/audit-jeu/sortie/ecrans-<écran>.json
import { open, ROOT, sleep } from './lib.mjs';
import { VIEWS } from './vues.mjs';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
const pick = (process.argv[2] || 'tel-320,tel-390,ipad,ordi-1920').split(','), DEPTH = +(process.argv[3] || 3), MAXS = +(process.argv[4] || 260);
const OUT = join(ROOT, 'tools/audit-jeu/sortie'); mkdirSync(OUT, { recursive: true });
const harness = readFileSync(join(ROOT, 'tools/audit-jeu/page.js'), 'utf8');
// Actions jamais touchées : celles du jeu (déjà couvertes par audit-ui.mjs), celles qui effacent, rechargent ou sortent de l'appli
const SKIP = new Set(['key', 'choice', 'digpick', 'tk', 'digset', 'blk', 'pay', 'untray', 'wchip', 'slice', 'validate', 'enplay', 'next', 'power', 'openchest',
  'reset2', 'kiddel2', 'kidplay', 'rate', 'fbsend', 'bkdo', 'play', 'tide', 'tidenext', 'placetest', 'start', 'grade', 'pgno', 'pgok', 'sndfix', 'say', 'sagasay', 'codesay', 'kidadd', 'who', 'kiddel1']);
let port = +(process.env.AUDIT_DEVTOOLS || 9480); const HTTP = +(process.env.AUDIT_HTTP || 8796);
for (const name of pick) { const [w, h, mobile] = VIEWS[name];
  const b = await open({ width: w, height: h, mobile, touch: mobile, dpr: mobile ? 2 : 1, devtools: port++, http: HTTP });
  // 1. Un profil qui a déjà joué : quelques escales gagnées, de l'or, un équipage (pour voir le port, le navire, les quêtes…)
  await b.go('?heure=jour', 2500); await b.js(harness + '; true');
  await b.js(`(() => { const A = window.__arch, T = window.__T; A.S.intro = true; A.S.name = 'Test'; A.S.limit = 0; A.setGrade('ce2'); T.vp = '${name}'; T.fake(true);
    ['type', 'keypad', 'choices', 'mine', 'line', 'money', 'pizza', 'words', 'read'].forEach(k => { A.S.tuto[k] = 1; }); A.S.gold = 6000;
    for (const id of ['canons', 'stade', 'mine']) for (let n = 1; n <= 10; n++) { const s = A.IS(id); s.node = Math.max(s.node, n); T.playEscale(id, n, { pWrong: n === 3 ? .4 : 0, check: false }); }
    A.S.gold = 6000; T.playEscale('canons', 1, { pWrong: 0, check: false }); T.fake(false); T.reset(); return 1; })()`);
  const fresh = async () => { await b.go('?heure=jour', 1100); await b.js(harness + '; true');
    await b.js(`(() => { window.__T.vp = '${name}'; const t = document.querySelector('.title'); t && t.click(); return 1; })()`); await sleep(1000);
    await b.js(`document.querySelectorAll('.toast').forEach(x => x.parentNode.removeChild(x)); 1`); };
  // Liste des boutons visibles de la couche du dessus, un par sorte d'action
  const look = async () => { if (!await b.js('!!window.__T')) { await b.js(harness + '; true'); await b.js(`window.__T.vp = '${name}'; 1`); } return lookNow(); };
  const lookNow = () => b.js(`(() => { const T = window.__T, app = document.getElementById('app');
    const layers = [...app.querySelectorAll('.modal,.parents,.pgate,.docwrap,.sheet-err,.coach,.sheet,[role="dialog"],[role="alertdialog"]')].filter(x => x.getClientRects().length);
    const top = layers.length ? layers[layers.length - 1] : app, scr = app.firstElementChild;
    const sig = (scr ? scr.className.replace(/\\b(enter|seagl)\\b/g, '').trim() : '?') + ' > ' + layers.map(l => l.className.split(' ').slice(0, 2).join('.')).join(' > ');
    const all = [...top.querySelectorAll('[data-a],button,a[href]')].filter(e => !e.disabled && e.getClientRects().length && getComputedStyle(e).visibility !== 'hidden');
    const els = all.map(e => { const k = T.reach(e); return { a: e.dataset.a || (e.id ? '#' + e.id : ''), id: (e.dataset.a || (e.id ? '#' + e.id : e.tagName.toLowerCase())) + (e.dataset.t ? '=' + e.dataset.t : '') + (e.dataset.l ? '=' + e.dataset.l : ''), txt: (e.getAttribute('aria-label') || e.textContent || '').trim().replace(/\\s+/g, ' ').slice(0, 40), s: k.s, d: k.d || '' }; });
    const bad = T.scan(top, 'ecrans'), ps = T.pseudo();
    const wide = document.documentElement.scrollWidth > innerWidth + 1 ? 'la page déborde en largeur (' + document.documentElement.scrollWidth + ' > ' + innerWidth + ')' : '';
    const txtBad = /undefined|NaN|\\[object|\\$\\{/.test(top.textContent) ? (top.textContent.match(/.{0,40}(undefined|NaN|\\[object|\\$\\{).{0,40}/) || [''])[0] : '';
    return JSON.stringify({ sig, nl: layers.length, layer: layers.length ? top.className : '', els, bad, ps, wide, txtBad, errs: T.errs.length }); })()`).then(JSON.parse);
  const act = async id => { const [a, v] = id.split('=');
    const p = await b.js(`(() => { const app = document.getElementById('app'); const layers = [...app.querySelectorAll('.modal,.parents,.pgate,.docwrap,.sheet-err,.coach,.sheet,[role="dialog"],[role="alertdialog"]')].filter(x => x.getClientRects().length); const top = layers.length ? layers[layers.length - 1] : app;
      const e = [...top.querySelectorAll(${JSON.stringify(a)}[0] === '#' ? ${JSON.stringify(a)} : '[data-a="${a}"]')].find(e => !e.disabled && e.getClientRects().length && (${JSON.stringify(v || '')} === '' || e.dataset.t === ${JSON.stringify(v || '')} || e.dataset.l === ${JSON.stringify(v || '')})); if (!e) return null;
      e.scrollIntoView({ block: 'center' }); const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; })()`);
    if (!p) return false; if (mobile) await b.tap(...p); else await b.click(...p); await sleep(650);
    // Porte parentale : on répond juste, comme un adulte
    await b.js(`(() => { const g = document.querySelector('.pgate'); if (!g) return 0; document.getElementById('pgin').value = g._ans; g.querySelector('[data-a="pgok"]').click(); return 1; })()`); await sleep(250);
    await b.js(`document.querySelectorAll('.toast').forEach(x => x.parentNode.removeChild(x)); 1`); return true; };
  const seen = new Map(), queue = [[]], findings = [], states = [], tried = new Set(), BACK = /close|^home$|^tab=map$|^quitno$|^placelater$|^reset0$|^kiddel0$|^lprev$|^coachnext$/; let lastP = -1;
  while (queue.length && states.length < MAXS) { const path = queue.shift(); if (states.length % 20 === 0 && states.length !== lastP) { lastP = states.length; console.log(`  … ${name} : ${states.length} écrans, ${queue.length} chemins en attente`); }
    await fresh(); let ok = true; for (const id of path) { if (!await act(id)) { ok = false; break; } } if (!ok) continue;
    const st = await look(); const key = st.sig + ' | ' + st.els.map(e => e.id).filter((x, i, a) => a.indexOf(x) === i).join(',');
    if (seen.has(key)) continue; seen.set(key, path); states.push({ path, sig: st.sig, n: st.els.length });
    const where = `${st.sig}  ⟵ ${path.join(' › ') || 'départ'}`;
    if (st.layer && !st.els.some(e => e.s === 'ok' || e.s === 'defile')) findings.push({ g: 'SANS ISSUE', where, d: `aucun bouton atteignable dans « ${st.layer} » : ${st.els.map(e => e.id + ' ' + e.s + ' ' + e.d).join(' ; ') || 'aucun bouton'}` });
    for (const x of st.bad) findings.push({ g: 'BOUTON', where, d: x });
    for (const x of st.ps) findings.push({ g: 'ZONE DE TOUCHER', where, d: x });
    if (st.wide) findings.push({ g: 'LARGEUR', where, d: st.wide }); if (st.txtBad) findings.push({ g: 'TEXTE', where, d: st.txtBad }); if (st.errs) findings.push({ g: 'ERREUR JS', where, d: String(st.errs) });
    // On ne suit ni les boutons qui ferment ou reviennent en arrière (ils ramènent à un écran déjà vu, sauf quand une fenêtre en cache une autre), ni deux fois la même action depuis la même sorte d'écran
    if (path.length < DEPTH) for (const id of [...new Set(st.els.filter(e => e.a && !SKIP.has(e.a) && (st.nl >= 2 || !BACK.test(e.id)) && (e.s === 'ok' || e.s === 'defile')).map(e => e.id))]) { const k2 = st.sig + ' ⟶ ' + id; if (tried.has(k2)) continue; tried.add(k2); queue.push([...path, id]); }
  }
  const con = b.logs.filter(l => !/idx\.json|404|vibrate/.test(l.text + (l.url || '')));
  writeFileSync(join(OUT, `ecrans-${name}.json`), JSON.stringify({ states, findings, console: con }, null, 1));
  console.log(`\n=== ${name} (${w}×${h}) : ${states.length} écrans distincts visités, ${findings.length} constats, ${con.length} messages console`);
  const grp = new Map(); for (const f of findings) { const k = f.g + ' · ' + f.d.replace(/\(.*$/, '').trim(); const e = grp.get(k) || { n: 0, ex: [] }; e.n++; if (e.ex.length < 3) e.ex.push(f.where + ' ‖ ' + f.d); grp.set(k, e); }
  for (const [k, e] of [...grp].sort((a, b) => b[1].n - a[1].n).slice(0, 60)) console.log(`  [${e.n}×] ${k}\n        ${e.ex.join('\n        ').slice(0, 900)}`);
  for (const c of con.slice(0, 6)) console.log('  console :', JSON.stringify(c).slice(0, 300));
  await b.close(); await sleep(300);
}
