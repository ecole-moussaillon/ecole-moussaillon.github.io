// Premier lancement et profils d'enfants, de bout en bout, avec de vrais touchers :
// écran titre, formulaire de bienvenue, fenêtres d'accueil, ajout d'un enfant (annulé, puis mené au bout),
// « Qui joue ? » au lancement et depuis la carte, changement d'enfant (la page se recharge), retrait d'un enfant.
// À chaque étape : la couche du dessus garde-t-elle ses boutons atteignables, et finit-on sur une carte jouable ?
//   node tools/audit-jeu/profils.mjs [écrans : tel-320,tel-390,ipad,ordi-1920]
import { open, sleep, ROOT } from './lib.mjs';
import { VIEWS } from './vues.mjs';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
const harness = readFileSync(join(ROOT, 'tools/audit-jeu/page.js'), 'utf8');
const LAYERS = `'.modal,.parents,.pgate,.docwrap,.sheet-err,.coach,.sheet,[role="dialog"],[role="alertdialog"]'`;
let port = +(process.env.AUDIT_DEVTOOLS || 9800);
for (const name of (process.argv[2] || 'tel-320,tel-390,ipad,ordi-1920').split(',')) { const [w, h, mobile] = VIEWS[name];
  const b = await open({ width: w, height: h, mobile, touch: mobile, dpr: mobile ? 2 : 1, devtools: port++, http: +(process.env.AUDIT_HTTP || 8840) });
  const out = []; let warn = 0; const say = (s, bad) => { if (bad) warn++; out.push((bad ? '⚠ ' : '  ') + s); };
  const inj = async () => { if (!await b.js('!!window.__T')) { await b.js(harness + '; true'); } };
  const clean = () => b.js(`document.querySelectorAll('.toast').forEach(x => x.parentNode.removeChild(x)); 1`);
  // Couche du dessus : ses boutons et leur état
  const look = async label => { await inj(); await clean(); const st = await b.js(`(() => { const T = window.__T, app = document.getElementById('app');
      const layers = [...app.querySelectorAll(${LAYERS})].filter(x => x.getClientRects().length); const top = layers.length ? layers[layers.length - 1] : app, scr = app.firstElementChild;
      const els = [...top.querySelectorAll('[data-a],button,a[href]')].filter(e => !e.disabled && e.getClientRects().length && getComputedStyle(e).visibility !== 'hidden').map(e => { const k = T.reach(e); return { id: e.dataset.a || (e.id ? '#' + e.id : (e.getAttribute('type') || e.dataset.g || e.dataset.v || 'bouton')), s: k.s, d: k.d || '' }; });
      let prof = 0; try { prof = JSON.parse(localStorage.getItem('moussaillon-profils')).list.length; } catch (e) {}
      return JSON.stringify({ scr: scr ? scr.className : '?', layers: layers.map(l => l.className.split(' ').slice(0, 2).join('.')), els, name: window.__arch.S.name, prof, errs: T.errs.length }); })()`).then(JSON.parse);
    const bad = st.els.filter(e => e.s !== 'ok' && e.s !== 'defile'), isles = st.els.filter(e => e.id === 'isle' && e.s === 'ok').length;
    say(`${label} : écran « ${st.scr.replace(/\s*(enter|seagl)/g, '')} »${st.layers.length ? ', fenêtre « ' + st.layers.join(' > ') + ' »' : ', aucune fenêtre'} ; ${st.els.length} boutons, ${bad.length ? bad.length + ' hors d’atteinte : ' + bad.slice(0, 4).map(e => e.id + ' ' + e.s + ' ' + e.d).join(' ; ') : 'tous atteignables'} ; enfant « ${st.name} », ${st.prof} profil(s)${st.errs ? ' ; ERREURS JS : ' + st.errs : ''}`, bad.some(e => e.id !== 'isle' && e.id !== 'portisle') || st.errs > 0 || (st.layers.length > 0 && !st.els.some(e => e.s === 'ok')));
    return { ...st, isles }; };
  const tap = async (sel, wait = 700, n = 0) => { const p = await b.js(`(() => { const app = document.getElementById('app'); const layers = [...app.querySelectorAll(${LAYERS})].filter(x => x.getClientRects().length); const top = layers.length ? layers[layers.length - 1] : app;
      const e = [...(top.matches(${JSON.stringify(sel)}) ? [top] : top.querySelectorAll(${JSON.stringify(sel)}))].filter(e => !e.disabled && e.getClientRects().length)[${n}]; if (!e) return null; e.scrollIntoView({ block: 'center' }); const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; })()`);
    if (!p) { say(`bouton introuvable : ${sel}`, true); return false; } if (mobile) await b.tap(...p); else await b.click(...p); await sleep(wait); return true; };
  const gate = async () => { if (!await b.js(`!!document.querySelector('.pgate')`)) return; await look('Porte parentale'); await b.js(`(() => { const g = document.querySelector('.pgate'); document.getElementById('pgin').value = g._ans; return 1; })()`); await tap('[data-a="pgok"]', 500); };
  // Referme une à une les fenêtres d'accueil (bienvenue, test du capitaine…) par leur bouton de sortie, sans lancer de jeu
  const closeAll = async label => { for (let i = 0; i < 8; i++) { await sleep(1300); const st = await look(`${label}, étape ${i + 1}`); if (!st.layers.length) return st;
      const pick = st.els.find(e => /later|close|coachnext|tipclose|quitno/.test(e.id) && e.s === 'ok') || st.els.find(e => e.s === 'ok' && !/placetest|play|start/.test(e.id)); if (!pick) { say('aucun bouton pour sortir de cette fenêtre', true); return st; }
      await tap(pick.id[0] === '#' ? pick.id : `[data-a="${pick.id}"]`, 600); } return look(label + ', fin'); };
  const fillOb = async (nm, grade) => { await b.js(`(() => { const i = document.getElementById('nm'); i.value = ${JSON.stringify(nm)}; i.dispatchEvent(new Event('input', { bubbles: true })); return 1; })()`);
    await tap('.avs.ob button[data-v="b"]', 250); await tap(`.grades button[data-g="${grade}"]`, 250); await tap('#ob button[type="submit"]', 900); };
  const playable = async label => { const st = await look(label); say(`  → ${!st.layers.length && st.isles > 0 ? 'carte jouable (' + st.isles + ' îles sous le doigt)' : 'CARTE NON JOUABLE'}`, !!st.layers.length || !st.isles); return st; };

  // 1. Premier lancement
  await b.go('?heure=jour', 1500); await b.js(`localStorage.clear(); sessionStorage.clear(); 1`); await b.go('?heure=jour', 2500);
  await look('1. Écran titre, premier lancement'); await tap('.title', 1200);
  const ob = await look('1. Formulaire de bienvenue'); if (ob.els.some(e => e.id === 'obclose')) say('une croix « annuler » sur le formulaire du tout premier enfant', true);
  await fillOb('Ana', 'ce1'); await closeAll('1. Après « Hisser les voiles »'); await playable('1. Fin du premier lancement');
  // 2. Ajouter un enfant puis annuler par la croix
  await tap('#cog', 700); await gate(); await look('2. Espace parents'); await tap('[data-a="kidadd"]', 2800);
  const ob2 = await look('2. Formulaire du second enfant'); if (!ob2.els.some(e => e.id === 'obclose' && e.s === 'ok')) say('pas de croix atteignable pour annuler l’ajout', true);
  await tap('[data-a="obclose"]', 2800); const back = await closeAll('2. Après l’annulation'); if (back.name !== 'Ana' || back.prof !== 1) say(`retour attendu à « Ana », 1 profil ; obtenu « ${back.name} », ${back.prof}`, true);
  // 3. Ajouter un enfant pour de bon
  await tap('#cog', 700); await gate(); await tap('[data-a="kidadd"]', 2800); await look('3. Formulaire du second enfant'); await fillOb('Bob', 'cm1'); const s3 = await closeAll('3. Second enfant, après « Hisser les voiles »');
  if (s3.name !== 'Bob' || s3.prof !== 2) say(`attendu « Bob », 2 profils ; obtenu « ${s3.name} », ${s3.prof}`, true); await playable('3. Carte du second enfant');
  // 4. « Qui joue ? » au lancement
  await b.go('?heure=jour', 2500); const t = await look('4. Écran titre « Qui joue ? »'); if (t.els.filter(e => e.id === 'who' && e.s === 'ok').length !== 2) say('les deux enfants ne sont pas tous deux atteignables', true);
  await tap('[data-a="who"]', 2800, 0); const s4 = await closeAll('4. Après le choix du premier enfant'); if (s4.name !== 'Ana') say(`attendu « Ana », obtenu « ${s4.name} »`, true); await playable('4. Carte après le choix');
  // 5. « Qui joue ? » depuis la carte
  await tap('[data-a="kids"]', 600); await look('5. Fenêtre « Qui joue ? » sur la carte'); await tap('[data-a="who"]:not([aria-current])', 2800); const s5 = await closeAll('5. Après le changement d’enfant'); if (s5.name !== 'Bob') say(`attendu « Bob », obtenu « ${s5.name} »`, true);
  await playable('5. Carte après le changement'); await tap('[data-a="kids"]', 600); await tap('[data-a="who"][aria-current]', 600); await playable('5. Après avoir touché l’enfant qui joue déjà');
  await tap('[data-a="kids"]', 600); await tap('[data-a="kidsclose"]', 600); await playable('5. Après « Fermer »');
  // 6. Retirer un enfant
  await tap('#cog', 700); await gate(); await tap('[data-a="kiddel1"]', 500); await look('6. « Oui, retirer » ou « Non »'); await tap('[data-a="kiddel0"]', 500); await tap('[data-a="kiddel1"]', 500); await tap('[data-a="kiddel2"]', 900);
  const s6 = await look('6. Après le retrait'); if (s6.prof !== 1) say(`attendu 1 profil, obtenu ${s6.prof}`, true);
  await tap('[data-a="closeparents"]', 700); await playable('6. Carte après le retrait');
  const con = b.logs.filter(l => !/idx\.json|404|vibrate/.test(l.text + (l.url || '')));
  console.log(`=== ${name} (${w}×${h}) : ${warn} alerte(s), ${con.length} message(s) console`); for (const l of out) console.log(l); for (const c of con.slice(0, 5)) console.log('  console :', JSON.stringify(c).slice(0, 300));
  await b.close(); await sleep(300); }
