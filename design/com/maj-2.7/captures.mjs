// Captures du jeu pour le carrousel « Mise à jour 2.7 », au format d'un iPhone 15 (393 × 852, densité 3 → 1179 × 2556).
// Les marges de l'encoche et de la barre d'accueil sont simulées (--st 59 px, --sbm 34 px), comme dans l'appli iOS :
// la capture remplit tout l'écran du téléphone dessiné, et rien ne passe sous l'îlot de l'encoche.
//   node design/com/maj-2.7/captures.mjs   → design/com/maj-2.7/src/*.png
import { open, sleep } from '../../../tools/audit-jeu/lib.mjs';
import { writeFileSync, mkdirSync } from 'node:fs';
const OUT = 'design/com/maj-2.7/src'; mkdirSync(OUT, { recursive: true });
const b = await open({ width: 393, height: 852, dpr: 3, http: 8941, devtools: 9741 });
const SAFE = `(() => { const r = document.documentElement.style; r.setProperty('--st', '59px', 'important'); r.setProperty('--sbm', '34px', 'important'); return 1; })()`;
const png = async name => { await b.js(`document.querySelectorAll('.toast,.coach').forEach(x => x.remove()); 1`); const r = await b.cdp('Page.captureScreenshot', { format: 'png' }); writeFileSync(`${OUT}/${name}.png`, Buffer.from(r.data, 'base64')); console.log('écrit', name); };
const pt = sel => b.js(`(() => { const e = [...document.querySelectorAll(${JSON.stringify(sel)})].find(e => e.getClientRects().length); if (!e) return null; const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; })()`);
const tap = async (sel, ms = 600) => { const p = await pt(sel); if (!p) { console.log('introuvable', sel); return false; } await b.tap(...p); await sleep(ms); return true; };
const modal = () => b.js(`(document.querySelector('.modal,.parents,.pgate') || {}).className || ''`);
try {
  // Sauvegarde vidée par le navigateur lui-même (le jeu réécrit son localStorage en quittant la page)
  await b.go('?heure=jour', 1500); await b.cdp('Page.navigate', { url: 'about:blank' }); await sleep(500);
  await b.cdp('Storage.clearDataForOrigin', { origin: new URL(b.BASE).origin, storageTypes: 'local_storage,session_storage' });
  await b.go('?heure=jour', 2400); await b.js(SAFE); await sleep(400);
  if (!await tap('.title', 1500)) { await png('carte'); throw new Error('le jeu ne s’ouvre pas sur l’écran titre'); }
  await b.js(`(() => { document.getElementById('nm').value = 'Moussaillon'; return 1; })()`);
  await tap('.avs.ob button[data-v="b"]', 200); await tap('.grades button[data-g="ce2"]', 200); await tap('#ob button[type="submit"]', 2600);
  await png('duree-choix');
  await tap('[data-a="limpick"][data-v="15"]', 1500);
  // Le premier lancement enchaîne sur une escale : on y capture une question avec le pavé de réponse
  for (let i = 0; i < 3 && await modal(); i++) { const btns = await b.js(`[...document.querySelectorAll('.modal button')].map(x=>x.textContent.trim())`);
    const k = btns.findIndex(t => /plus tard|non|passer|fermer|×/i.test(t)); if (k < 0) break;
    await b.js(`[...document.querySelectorAll('.modal button')][${k}].click(); 1`); await sleep(1200); }
  await sleep(1500); await png('escale');
  for (const [id, step] of [['compfrac', 3], ['negation', 2], ['canons', 4], ['planetes', 2]]) {
    await b.js(`(() => { document.querySelectorAll('.modal,.toast,.coach').forEach(x => x.remove()); const t = document.createElement('button'); t.dataset.a = 'lesson'; t.dataset.l = '${id}'; t.style.cssText = 'position:fixed;left:-99px;top:0'; document.getElementById('app').appendChild(t); t.click(); t.remove(); return 1; })()`);
    await sleep(1400); await b.js(SAFE); await sleep(500);
    for (let k = 1; k < step; k++) { await tap('.modal.lesson [data-a="lnext"]', 900); }
    await sleep(900); await png(`lecon-${id}-${step}`);
    await b.js(`document.querySelectorAll('.modal').forEach(x => x.remove()); 1`); await sleep(300);
  }
  await b.js(`window.__arch.openParents(); 1`); await sleep(1200);
  // Le bloc « Réglages » (durée de jeu, moment de l'année) commence sous la barre d'état ; un bandeau uni masque ce qui défile dessous
  const y = await b.js(`(() => { const p = document.querySelector('.parents'); const h = [...p.querySelectorAll('*')].find(e => !e.children.length && e.textContent.trim() === 'Réglages'); if (!h) return null; p.scrollTop += h.getBoundingClientRect().top - 104; const m = document.createElement('div'); m.style.cssText = 'position:fixed;left:0;right:0;top:0;height:62px;background:#0b2230;z-index:999'; document.body.append(m); return 1; })()`);
  if (!y) console.log('bloc Réglages introuvable');
  await sleep(600); await png('parents-moment');
} finally { await b.close(); }
