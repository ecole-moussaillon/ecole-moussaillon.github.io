// Durée de jeu proposée aux parents (constat B2 de l'audit du 5 décembre 2026), avec de vrais touchers :
//  1. premier lancement : après « Hisser les voiles », la fenêtre « Durée de jeu » s'affiche, ses 5 choix sont atteignables,
//     même pendant le message de bienvenue ; le choix est enregistré ; le test du capitaine est proposé ensuite ; la carte est jouable ;
//  2. au lancement suivant, la fenêtre ne revient pas ; l'espace parents montre le choix et propose les 5 mêmes durées ;
//  3. un enfant de la version précédente (5 minutes d'office, jamais annoncées) reçoit la fenêtre une fois ;
//  4. un enfant dont le parent avait déjà réglé une autre durée ne la reçoit pas.
//   node tools/audit-jeu/limite-choix.mjs [écrans, défaut : les 12 de vues.mjs]
import { open, sleep, ROOT } from './lib.mjs';
import { VIEWS } from './vues.mjs';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
const harness = readFileSync(join(ROOT, 'tools/audit-jeu/page.js'), 'utf8');
const SHOT = process.env.AUDIT_SHOT || ''; // dossier où déposer une capture de la fenêtre (facultatif)
let port = +(process.env.AUDIT_DEVTOOLS || 10200), total = 0;
for (const name of (process.argv[2] || Object.keys(VIEWS).join(',')).split(',')) { const [w, h, mobile] = VIEWS[name];
  const b = await open({ width: w, height: h, mobile, touch: mobile, dpr: mobile ? 2 : 1, devtools: port++, http: +(process.env.AUDIT_HTTP || 8900) });
  const bad = [], info = [];
  const inj = async () => { if (!await b.js('!!window.__T')) await b.js(harness + '; true'); };
  const pt = sel => b.js(`(() => { const e = [...document.querySelectorAll(${JSON.stringify(sel)})].find(e => e.getClientRects().length); if (!e) return null; e.scrollIntoView({ block: 'center' }); const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; })()`);
  const tap = async (sel, wait = 500) => { const p = await pt(sel); if (!p) { bad.push(`bouton introuvable : ${sel}`); return false; } if (mobile) await b.tap(...p); else await b.click(...p); await sleep(wait); return true; };
  const S = () => b.js(`JSON.stringify({ limit: window.__arch.S.limit, asked: window.__arch.S.limitAsked || 0, name: window.__arch.S.name })`).then(JSON.parse);
  // La fenêtre « Durée de jeu » : ses boutons, leur état, sa place dans l'écran
  const lim = async () => { await inj(); return JSON.parse(await b.js(`(() => { const T = window.__T, m = document.querySelector('.modal.lim'); if (!m) return JSON.stringify({ open: false, modal: (document.querySelector('.modal') || {}).className || '' });
    const box = m.querySelector('.box').getBoundingClientRect();
    return JSON.stringify({ open: true, btns: [...m.querySelectorAll('[data-a="limpick"]')].map(e => { const r = e.getBoundingClientRect(), k = T.reach(e); return { t: e.textContent.trim(), v: e.dataset.v, s: k.s, d: k.d || '', w: Math.round(r.width), h: Math.round(r.height), cut: e.scrollWidth > e.clientWidth + 1 }; }),
      note: /espace parents/.test(m.textContent), toast: !!document.querySelector('.toast'), box: [Math.round(box.top), Math.round(box.bottom)], scroll: m.scrollHeight > m.clientHeight + 1, wide: document.documentElement.scrollWidth > innerWidth + 1, errs: T.errs.length }); })()`)); };
  const checkLim = (st, where) => { if (!st.open) { bad.push(`${where} : la fenêtre « Durée de jeu » n'est pas affichée (fenêtre présente : « ${st.modal} »)`); return false; }
    if (st.btns.map(x => x.t).join(' | ') !== '5 min | 10 min | 15 min | 30 min | Sans limite') bad.push(`${where} : choix affichés « ${st.btns.map(x => x.t).join(' | ')} »`);
    for (const x of st.btns) { if (x.s !== 'ok' && x.s !== 'defile') bad.push(`${where} : « ${x.t} » ${x.s} ${x.d}`); if (x.w < 100 || x.h < 44) bad.push(`${where} : « ${x.t} » trop petit (${x.w}×${x.h})`); if (x.cut) bad.push(`${where} : « ${x.t} » coupé`); }
    if (!st.note) bad.push(`${where} : la phrase sur l'espace parents manque`); if (st.wide) bad.push(`${where} : la page déborde en largeur`); return true; };
  const playable = async where => { await inj(); await sleep(300); const r = JSON.parse(await b.js(`(() => { document.querySelectorAll('.toast').forEach(x => x.parentNode.removeChild(x)); const T = window.__T; return JSON.stringify({ modal: (document.querySelector('.modal,.parents,.pgate') || {}).className || '', isles: [...document.querySelectorAll('[data-a="isle"]')].filter(e => T.reach(e).s === 'ok').length }); })()`)); if (r.modal || !r.isles) bad.push(`${where} : carte non jouable (fenêtre « ${r.modal} », ${r.isles} île(s) sous le doigt)`); };
  const enter = async () => { await b.go('?heure=jour', 2400); await inj(); await tap('.title', 1500); };

  // 1. Premier lancement
  await b.go('?heure=jour', 1500); await b.js(`localStorage.clear(); sessionStorage.clear(); 1`); await enter();
  await b.js(`(() => { const i = document.getElementById('nm'); i.value = 'Ana'; return 1; })()`); await tap('.avs.ob button[data-v="b"]', 200); await tap('.grades button[data-g="ce1"]', 200); await tap('#ob button[type="submit"]', 1300);
  let st = await lim(); if (checkLim(st, '1. premier lancement')) { info.push(`fenêtre de ${st.box[0]} à ${st.box[1]} px${st.scroll ? ' (défile)' : ''}, boutons ${st.btns[0].w}×${st.btns[0].h}`);
    if (SHOT) await b.shot(join(SHOT, `limite-5-choix-de-la-duree-${name}.png`));
    await sleep(900); st = await lim(); checkLim(st, '1. pendant le message de bienvenue'); info.push(st.toast ? 'message de bienvenue affiché en même temps : les choix restent atteignables' : 'pas de message en même temps');
    let s = await S(); if (s.limit !== 5 || s.asked) bad.push(`1. avant le choix : limite ${s.limit}, déjà demandé ${s.asked}`);
    await tap('.modal.lim [data-a="limpick"][data-v="30"]', 300); s = await S(); if (s.limit !== 30 || !s.asked) bad.push(`1. après « 30 min » : limite ${s.limit}, demandé ${s.asked}`);
    if ((await lim()).open) bad.push('1. la fenêtre reste ouverte après le choix'); await sleep(900);
    const place = await b.js(`!!document.querySelector('.modal.place')`); if (!place) bad.push('1. le test du capitaine n’est pas proposé après le choix'); else { const r = await b.js(`['placetest', 'placelater'].map(a => window.__T.reach(document.querySelector('[data-a="' + a + '"]')).s).join(',')`); if (r !== 'ok,ok') bad.push(`1. test du capitaine : boutons ${r}`); await tap('[data-a="placelater"]', 500); }
    await playable('1. après le premier lancement'); }
  // 2. Lancement suivant : pas de fenêtre ; espace parents
  await enter(); await sleep(700); st = await lim(); if (st.open) bad.push('2. la fenêtre revient au lancement suivant'); await playable('2. lancement suivant');
  await tap('#cog', 700); await b.js(`(() => { const g = document.querySelector('.pgate'); if (!g) return 0; document.getElementById('pgin').value = g._ans; return 1; })()`); await tap('[data-a="pgok"]', 700);
  const seg = JSON.parse(await b.js(`JSON.stringify([...document.querySelectorAll('.parents [data-a="limit"]')].map(e => { e.scrollIntoView({ block: 'center' }); return e.textContent.trim() + (e.getAttribute('aria-pressed') === 'true' ? '*' : '') + ' ' + window.__T.reach(e).s; }))`));
  if (seg.join(' | ') !== '5 min ok | 10 min ok | 15 min ok | 30 min* ok | Sans limite ok') bad.push(`2. espace parents : ${seg.join(' | ')}`);
  await tap('.parents [data-a="limit"][data-v="10"]', 500); let s2 = await S(); if (s2.limit !== 10) bad.push(`2. espace parents, « 10 min » : limite ${s2.limit}`); await tap('[data-a="closeparents"]', 500); await playable('2. après l’espace parents');
  // 3. Enfant de la version précédente : 5 minutes d'office, jamais demandé
  await b.js(`(() => { const A = window.__arch; A.S.limit = 5; delete A.S.limitAsked; A.setGrade(A.S.grade); return 1; })()`); await enter(); await sleep(600);
  st = await lim(); if (checkLim(st, '3. enfant de la version précédente')) { await tap('.modal.lim [data-a="limpick"][data-v="0"]', 600); const s = await S(); if (s.limit !== 0 || !s.asked) bad.push(`3. après « Sans limite » : limite ${s.limit}, demandé ${s.asked}`); } await sleep(700); await playable('3. après le choix');
  // 4. Enfant dont le parent avait déjà réglé une autre durée : pas de fenêtre
  await b.js(`(() => { const A = window.__arch; A.S.limit = 15; delete A.S.limitAsked; A.setGrade(A.S.grade); return 1; })()`); await enter(); await sleep(600);
  st = await lim(); if (st.open) bad.push('4. la fenêtre s’affiche alors qu’un parent avait déjà réglé 15 min'); const s4 = await S(); if (s4.limit !== 15 || !s4.asked) bad.push(`4. limite ${s4.limit}, demandé ${s4.asked}`); await playable('4. durée déjà réglée');
  await inj(); const errs = await b.js('window.__T.errs.length'), con = b.logs.filter(l => !/idx\.json|404|vibrate/.test(l.text + (l.url || '')));
  total += bad.length + con.filter(c => /error/i.test(c.level || c.type || '')).length;
  console.log(`=== ${name} (${w}×${h}) : ${bad.length} défaut(s), ${errs} erreur(s) JS sur la dernière page, ${con.length} message(s) console ; ${info.join(' ; ')}`);
  for (const l of bad) console.log('  ⚠ ' + l); for (const c of con.slice(0, 4)) console.log('  console :', JSON.stringify(c).slice(0, 300));
  await b.close(); await sleep(300); }
console.log(total ? `\n${total} défaut(s) au total` : '\nAucun défaut.'); process.exit(total ? 1 : 0);
