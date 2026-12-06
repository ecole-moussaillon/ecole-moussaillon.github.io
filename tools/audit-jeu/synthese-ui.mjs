// Synthèse des tournées du robot joueur (sortie/ui-<écran>.json) : par écran, les boutons inatteignables regroupés par sorte.
//   node tools/audit-jeu/synthese-ui.mjs
import { readdirSync, readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const DIR = join(dirname(fileURLToPath(import.meta.url)), 'sortie');
for (const f of readdirSync(DIR).filter(f => /^ui-.*\.json$/.test(f)).sort()) { const r = JSON.parse(readFileSync(join(DIR, f), 'utf8')), st = r.stats || {};
  console.log(`\n=== ${f.slice(3, -5)} · mise en page ${r.geo ? r.geo.iw + '×' + r.geo.ih + ' ' + (r.geo.tr || '') : '?'} · ${st.escales || 0} escales, ${st.screens || 0} écrans de question, ${st.sheets || 0} fiches d'erreur, ${st.lecons || 0} leçons déroulées, ${r.nErrs} erreurs JS`);
  const ui = r.flags.filter(x => !x.k.startsWith('JEU ')), jeu = r.flags.filter(x => x.k.startsWith('JEU '));
  for (const x of ui) console.log(`  [${x.n}×] ${x.k}\n       ex. ${x.ex.slice(0, 3).map(e => e.slice(0, 260)).join('\n           ')}`);
  const jk = new Map(); for (const x of jeu) { const k = x.k.replace(/^JEU \S+ · /, ''); jk.set(k, (jk.get(k) || 0) + x.n); }
  console.log('  contenu :', [...jk].map(([k, n]) => `${k} ${n}×`).join(' ; ') || 'rien');
  const k2 = Object.entries(st).filter(([k]) => /^(defile|fiche-defile|couvert|coupe|rogne)/.test(k)); if (k2.length) console.log('  compteurs :', k2.map(([k, v]) => `${k} ${v}`).join(', '));
}
