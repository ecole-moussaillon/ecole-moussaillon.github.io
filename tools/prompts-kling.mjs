// Test image → vidéo à petit coût (Kling ou modèle équivalent) avant de lancer Seedance.
//   node tools/prompts-kling.mjs   →   design/com/prompts-kling.html
// Image de départ : les maquettes composées de design/com/images-depart/plan-<n>.png (python tools/images-depart.py),
// puis, une fois faites, les images ChatGPT (image-<n>.png). Prompts courts : une action, un mouvement de caméra.
// Règle de Pierre : affichage en français, « Copier EN » copie l'anglais gardé dans <pre class="prompt-en" hidden>.
import { writeFileSync, existsSync } from 'node:fs';
import { join, resolve, dirname, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const OUT = join(ROOT, 'design/com/prompts-kling.html');
const IMG = n => join(ROOT, `design/com/images-depart/plan-${n}.png`).replace(/\\/g, '/');

const STYLE = {
  en: 'Painterly 3D animation, warm golden light, smooth natural motion. Keep the characters, faces and costumes exactly as in the image.',
  fr: 'Animation 3D façon peinture, lumière dorée et chaude, mouvement fluide et naturel. Garder les personnages, les visages et les costumes exactement comme sur l’image.',
};
const NEG = {
  en: 'text, letters, subtitles, logo, watermark, extra characters, extra fingers, deformed hands, face change, identity change, photorealistic, scary, flicker, morphing',
  fr: 'texte, lettres, sous-titres, logo, filigrane, personnages en plus, doigts en trop, mains déformées, visage qui change, changement d’identité, photoréaliste, effrayant, scintillement, déformation',
};

// ordre : test conseillé en premier (les visages sont le plus difficile)
const PLANS = [
  { n: 1, titre: 'Barbe-Grise salue sur le quai', test: 'À tester en premier : un visage qui rit et une main en mouvement, le plus dur à tenir.',
    en: 'The bearded pirate captain finishes his wave with a big friendly swing of his right hand and laughs warmly; his braided beard bounces and the red feather flutters in the breeze. The parrot on his shoulder bobs its head and fluffs its feathers. Lantern lights twinkle in the blurred harbour behind. Slow push-in.',
    fr: 'Le capitaine pirate barbu termine son salut d’un grand geste amical de la main droite et rit chaleureusement ; sa barbe tressée rebondit et la plume rouge frémit dans la brise. Le perroquet sur son épaule hoche la tête et gonfle ses plumes. Les lanternes scintillent dans le port flou derrière. Lent travelling avant.' },
  { n: 4, titre: 'Pi réfléchit puis montre de l’aile', test: 'À tester en second : un petit personnage expressif, des plumes, un geste d’aile.',
    en: 'The parrot taps its beak twice with the tip of its wing, head tilted, thinking. Then its eyes light up, it smiles kindly at the camera and opens its wing to point to the side, with a little nod. Feathers move softly. Warm blurred harbour lights behind. Static camera, then a gentle push-in.',
    fr: 'Le perroquet se tapote le bec deux fois du bout de l’aile, la tête penchée, en réfléchissant. Puis ses yeux s’illuminent, il sourit gentiment à la caméra et ouvre l’aile pour montrer le côté, avec un petit signe de tête. Les plumes bougent doucement. Lumières chaudes et floues du port derrière. Caméra fixe, puis léger travelling avant.' },
  { n: 2, titre: 'Le jeune capitaine à la proue', test: 'Un visage d’enfant en gros plan, le vent, un regard caméra.',
    en: 'The young pirate boy smiles confidently; the wind lifts the red feather and the red bandana tails. He turns his head toward the island on the horizon, narrows his eyes with determination, then looks back at the camera with a wide grin. The sea sparkles behind him. Slow arc to the right.',
    fr: 'Le jeune garçon pirate sourit avec assurance ; le vent soulève la plume rouge et les pans du bandana rouge. Il tourne la tête vers l’île à l’horizon, plisse les yeux d’un air décidé, puis revient vers la caméra avec un grand sourire. La mer scintille derrière lui. Lent arc de caméra vers la droite.' },
  { n: 3, titre: 'Le Kraken dans la tempête', test: 'L’eau, la pluie et un grand mouvement : on voit si le modèle tient la physique.',
    en: 'The purple kraken rises higher out of the stormy sea with a comic grumpy frown, tentacles waving, huge splashes of white water. In the foreground the red-sailed ship rocks on the big waves, sails flapping. Lightning flashes in the dark purple clouds, rain falls diagonally. Slow push-in, low over the waves.',
    fr: 'Le Kraken violet sort encore plus haut de la mer d’orage avec une moue grognonne et comique, tentacules qui ondulent, énormes gerbes d’eau blanche. Au premier plan, le navire aux voiles rouges tangue sur les grosses vagues, voiles qui claquent. Des éclairs illuminent les nuages violets sombres, la pluie tombe en diagonale. Lent travelling avant, au ras des vagues.' },
  { n: 6, titre: 'Le navire file vers les îles (plan final)', test: 'Le plus simple : la mer et le navire, sans visage. Bon test de fluidité et de format.',
    en: 'The red-sailed ship sails forward toward the tropical islands on the horizon, sails full, leaving a white wake; waves roll and glitter in the low sun. Slow crane up and back. The sky in the top third stays clear and calm.',
    fr: 'Le navire aux voiles rouges avance vers les îles tropicales à l’horizon, voiles gonflées, en laissant un sillage blanc ; les vagues roulent et scintillent sous le soleil bas. Lente grue qui monte et recule. Le ciel du tiers supérieur reste dégagé et calme.' },
];

const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const rel = p => relative(dirname(OUT), p).replace(/\\/g, '/');
const block = (label, fr, en) => `<div class="prompt-block"><div class="prompt-label"><span>${esc(label)}</span><button class="copy-btn" type="button">Copier EN</button></div>
    <pre class="prompt-fr">${esc(fr)}</pre><pre class="prompt-en" hidden>${esc(en)}</pre></div>`;
for (const p of PLANS) if (!existsSync(IMG(p.n))) console.warn(`image manquante : plan-${p.n}.png (python tools/images-depart.py)`);

const card = p => `<section class="scene" id="plan-${p.n}">
  <div class="row"><a class="start" href="${esc(rel(IMG(p.n)))}" target="_blank" rel="noopener"><img src="${esc(rel(IMG(p.n)))}" alt="Image de départ du plan ${p.n}"></a>
  <div class="body">
    <div class="scene-header"><input type="checkbox" data-scene="${p.n}" aria-label="Plan ${p.n} testé"><div class="scene-num">${p.n}.</div>
      <div><div class="scene-desc">${esc(p.titre)}</div><div class="use">${esc(p.test)}</div>
      <div class="use"><b>Image de départ :</b> <code>design\\com\\images-depart\\plan-${p.n}.png</code></div></div></div>
    ${block(`Prompt · 5 s · 9:16`, `${p.fr}\n${STYLE.fr}`, `${p.en}\n${STYLE.en}`)}
    ${block('Prompt négatif', NEG.fr, NEG.en)}
  </div></div>
</section>`;

const html = `<!doctype html>
<html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Test vidéo Moussaillon</title>
<style>
:root{--bg:#0b2230;--panel:#12303f;--panel-2:#0f2836;--border:rgba(243,213,140,.2);--text:#e9f3ee;--dim:#a9c2c5;--accent:#f3d58c;--done:#5cbf86}
*{box-sizing:border-box}
body{margin:0;background:var(--bg);color:var(--text);font:15px/1.55 system-ui,-apple-system,'Segoe UI',sans-serif;padding:28px 16px 80px}
.container{max-width:1000px;margin:0 auto}
h1{font:600 30px/1.1 Georgia,serif;margin:0 0 4px;color:var(--accent)}
h2{font:600 20px Georgia,serif;color:var(--accent);margin:0 0 8px}
.subtitle{color:var(--dim);font-size:14px;margin-bottom:24px}
.howto{background:var(--panel);border:1px solid var(--border);border-radius:10px;padding:14px 18px;font-size:14px;color:var(--dim);margin-bottom:20px}
.howto ol,.howto ul{margin:4px 0 8px;padding-left:22px}
.howto b{color:var(--text)}
table{width:100%;border-collapse:collapse;font-size:14px;color:var(--text);margin-top:6px}
td,th{border-bottom:1px solid var(--border);padding:6px 8px;text-align:left;vertical-align:top}
th{color:var(--accent);font-weight:600}
.scene{background:var(--panel);border:1px solid var(--border);border-radius:12px;padding:18px 20px;margin-bottom:18px}
.row{display:flex;gap:18px;align-items:flex-start}
.start{flex:none;width:170px}
.start img{width:100%;aspect-ratio:9/16;object-fit:cover;border-radius:8px;border:1px solid var(--border);display:block}
.body{flex:1;min-width:0}
.scene-header{display:flex;gap:12px;align-items:flex-start;margin-bottom:12px}
.scene-header input{width:20px;height:20px;margin-top:3px;accent-color:var(--done);flex:none;cursor:pointer}
.scene-num{font-size:20px;font-weight:700;color:var(--accent);min-width:28px}
.scene-desc{font-size:17px;font-weight:600}
.use{font-size:13px;color:var(--dim)}
.use b{color:var(--text);font-weight:600}
.scene.done .scene-desc{text-decoration:line-through;color:var(--dim)}
pre{margin:0;padding:14px;background:var(--panel-2);font:12.5px/1.5 Consolas,'SF Mono',monospace;white-space:pre-wrap;color:var(--text);overflow-wrap:anywhere}
.prompt-block{background:var(--panel-2);border:1px solid var(--border);border-radius:8px;overflow:hidden;margin-bottom:10px}
.prompt-label{display:flex;justify-content:space-between;align-items:center;gap:10px;padding:8px 14px;border-bottom:1px solid var(--border);font-size:12px;color:var(--dim);text-transform:uppercase;letter-spacing:.05em}
.copy-btn{background:var(--accent);color:var(--bg);border:0;border-radius:5px;padding:6px 12px;font:600 12px system-ui,sans-serif;cursor:pointer;flex:none}
.copy-btn.copied{background:var(--done)}
@media (max-width:640px){.row{flex-direction:column}.start{width:140px}}
</style></head><body><div class="container">
<h1>Moussaillon : test vidéo à petit coût</h1>
<div class="subtitle">Image → vidéo (Kling ou équivalent) · ${PLANS.length} plans · 5 s · 9:16 · avant de lancer Seedance</div>
<div class="howto">
<h2>Comment tester</h2>
<ol>
<li>Choisis le mode <b>image → vidéo</b>, joins l’<b>image de départ</b> du plan (vignette à gauche), format <b>9:16</b>, durée <b>5 s</b>, qualité <b>standard</b> : c’est le moins cher et ça suffit pour juger.</li>
<li>Colle le prompt (<b>« Copier EN »</b>) et, si l’outil a un champ « prompt négatif », le prompt négatif.</li>
<li>Commence par les plans <b>1</b> et <b>4</b> : s’ils tiennent les visages, les autres passeront. Si un modèle échoue sur le plan 1, inutile d’aller plus loin avec lui.</li>
<li>Pour comparer deux modèles, garde exactement la même image, le même prompt et la même durée.</li>
</ol>
<p>Les images de départ sont pour l’instant les maquettes composées avec les visuels du jeu. Les images ChatGPT (<code>prompts-images.html</code>) les remplaceront ensuite.</p>
<p>Les répliques (« Ohé, moussaillon ! », « Raté de peu ! ») sont retirées pour ce test : la voix off des scripts parle par-dessus.</p>
<h2 style="margin-top:14px">Grille de jugement</h2>
<table><thead><tr><th>Critère</th><th>Ce qu’on regarde</th></tr></thead><tbody>
<tr><td>Identité</td><td>Le visage, la barbe, le chapeau et les couleurs restent ceux de l’image jusqu’à la dernière seconde.</td></tr>
<tr><td>Mains et ailes</td><td>Pas de doigts en trop, l’aile de Pi garde ses plumes.</td></tr>
<tr><td>Mouvement</td><td>Fluide, sans saccade ni déformation ; l’action demandée est bien jouée.</td></tr>
<tr><td>Style</td><td>Le rendu peint du jeu, pas un rendu photo ni un dessin plat.</td></tr>
<tr><td>Propreté</td><td>Aucun texte, aucun logo, aucun scintillement.</td></tr>
<tr><td>Utilisable</td><td>Au moins 3 s d’affilée gardables au montage.</td></tr>
</tbody></table>
</div>
${PLANS.map(card).join('\n')}
</div>
<script>
document.querySelectorAll('.scene input[type="checkbox"]').forEach(cb => {
  const key = 'moussaillon-test-video-' + cb.dataset.scene;
  try { if (localStorage.getItem(key) === '1') { cb.checked = true; cb.closest('.scene').classList.add('done'); } } catch (e) {}
  cb.addEventListener('change', () => { try { localStorage.setItem(key, cb.checked ? '1' : '0'); } catch (e) {} cb.closest('.scene').classList.toggle('done', cb.checked); });
});
document.querySelectorAll('.copy-btn').forEach(btn => btn.addEventListener('click', () => {
  const t = btn.closest('.prompt-block').querySelector('pre.prompt-en').textContent;
  const done = () => { btn.classList.add('copied'); btn.textContent = 'Copié'; setTimeout(() => { btn.classList.remove('copied'); btn.textContent = 'Copier EN'; }, 1500); };
  (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(done, () => { const a = document.createElement('textarea'); a.value = t; document.body.append(a); a.select(); document.execCommand('copy'); a.remove(); done(); });
}));
</script></body></html>`;
writeFileSync(OUT, html);
console.log(`test video : ${PLANS.length} plans -> ${relative(ROOT, OUT)}`);
