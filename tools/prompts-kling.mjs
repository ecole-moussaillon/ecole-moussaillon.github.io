// Test image → vidéo à petit coût (Kling ou modèle équivalent) avant de lancer Seedance.
//   node tools/prompts-kling.mjs   →   design/com/prompts-kling.html
// Images de départ : les images ChatGPT rangées dans design/com/images-depart/image-<id>.png
// (série « style 3, peinture cinématographique » du 02/12/2026, prompts dans design/com/prompts-images.html).
// Prompts courts, écrits d'après ce que montre chaque image : une action, un mouvement de caméra.
// Règle de Pierre : affichage en français, « Copier EN » copie l'anglais gardé dans <pre class="prompt-en" hidden>.
import { writeFileSync, existsSync } from 'node:fs';
import { join, resolve, dirname, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const OUT = join(ROOT, 'design/com/prompts-kling.html');
const IMG = id => join(ROOT, `design/com/images-depart/image-${id}.png`).replace(/\\/g, '/');

const STYLE = {
  en: 'Painterly cinematic animation, exactly the style, light and colours of the image. Keep every character, face and costume exactly as in the image. Smooth natural motion.',
  fr: 'Animation cinématographique façon peinture, exactement le style, la lumière et les couleurs de l’image. Garder chaque personnage, visage et costume exactement comme sur l’image. Mouvement fluide et naturel.',
};
const NEG = {
  en: 'text, letters, subtitles, logo, watermark, extra characters, extra fingers, deformed hands, face change, identity change, photorealistic, scary, flicker, morphing, style change',
  fr: 'texte, lettres, sous-titres, logo, filigrane, personnages en plus, doigts en trop, mains déformées, visage qui change, changement d’identité, photoréaliste, effrayant, scintillement, déformation, changement de style',
};

// La séquence d'ouverture (prio : ordre de test conseillé, 1 = d'abord)
const SEQUENCE = [
  { id: '1', titre: 'Le navire sur la mer', prio: 3, test: 'Ouverture. Sans visage : bon test de fluidité de l’eau et du sillage.',
    en: 'High aerial shot. The red-sailed ship sails forward across the turquoise sea, its curving white wake stretching behind it; sun glitter sparkles on the water. The seagulls at the bottom glide slowly across the frame. The camera slowly descends and pushes toward the ship. The islands on the horizon stay still.',
    fr: 'Plan aérien en hauteur. Le navire aux voiles rouges avance sur la mer turquoise, son sillage blanc courbe s’allongeant derrière lui ; les reflets du soleil scintillent sur l’eau. Les mouettes du bas planent lentement à travers l’image. La caméra descend lentement et se rapproche du navire. Les îles à l’horizon restent immobiles.' },
  { id: '2', titre: 'La proue fend la vague', prio: 4, test: 'Beaucoup d’eau et d’écume : test de physique.',
    en: 'Low angle at water level. The bow of the ship plunges forward through the wave; a big crown of spray bursts up and falls back in glittering golden droplets. The red sails billow and the pennants snap in the wind. The ship rises and falls on the swell. Slight camera shake from the impact, then steady.',
    fr: 'Contre-plongée au ras de l’eau. La proue du navire plonge vers l’avant à travers la vague ; une grande couronne d’écume jaillit et retombe en gouttelettes dorées scintillantes. Les voiles rouges se gonflent et les flammes claquent au vent. Le navire monte et descend sur la houle. Léger tremblement de caméra à l’impact, puis stable.' },
  { id: '3', titre: 'Le capitaine dévoilé', prio: 2.5, test: 'Le dévoilement : la voile s’écarte et le visage, vu de dos au départ, doit rester celui de Barbe-Grise.',
    en: 'The out-of-focus red sail in the foreground sweeps away to the left in a gust of wind, revealing the whole scene. The old pirate captain at the rail lets go of the rope, slowly turns his head over his shoulder toward the camera and breaks into a warm, knowing smile. His beard braids, red feather and coat tails blow in the wind. The sea sparkles in the sunset. Slow push-in.',
    fr: 'La voile rouge floue du premier plan s’écarte vers la gauche dans une rafale de vent et dévoile toute la scène. Le vieux capitaine pirate au bastingage lâche le cordage, tourne lentement la tête par-dessus son épaule vers la caméra et esquisse un sourire chaleureux et complice. Les tresses de sa barbe, la plume rouge et les pans du manteau volent au vent. La mer scintille au coucher du soleil. Lent travelling avant.' },
  { id: '4', titre: 'L’apparition de Pi', prio: 5, test: 'Un vol : on regarde si les ailes gardent leurs plumes et leurs couleurs.',
    en: 'The parrot flaps its wings powerfully in front of the glowing sun halo, then glides down toward the captain, trailing golden sparkles and a loose feather that twirls in the air. Below, the captain laughs and reaches his arm higher toward the parrot. The red sail ripples. The camera tilts down slightly, following the parrot.',
    fr: 'Le perroquet bat puissamment des ailes devant le halo lumineux du soleil, puis plane en descendant vers le capitaine, en laissant une traînée d’étincelles dorées et une plume détachée qui tourbillonne dans l’air. En bas, le capitaine rit et tend le bras plus haut vers le perroquet. La voile rouge ondule. La caméra s’incline légèrement vers le bas en suivant le perroquet.' },
  { id: '5', titre: 'Barbe-Grise et Pi : « Ohé, moussaillon ! »', prio: 1, test: 'À tester en premier : un visage qui rit, une main qui salue, Pi qui bouge. Le plus dur à tenir.',
    en: 'The old pirate captain waves his right hand at the camera in a big friendly greeting and laughs warmly, eyes crinkling, his braided beard bouncing. The parrot on his shoulder folds its wings, settles down and bobs its head happily. The red sail ripples in the breeze behind them. Slow push-in.',
    fr: 'Le vieux capitaine pirate salue la caméra de la main droite d’un grand geste amical et rit chaleureusement, les yeux plissés, sa barbe tressée qui rebondit. Le perroquet sur son épaule replie ses ailes, s’installe et hoche joyeusement la tête. La voile rouge ondule dans la brise derrière eux. Lent travelling avant.' },
  { id: '6', titre: 'Le jeune capitaine prend la barre', prio: 6, test: 'Deux personnages et des mains sur la barre : test de cohérence à deux.',
    en: 'The young pirate boy grips the ship’s wheel and turns it firmly to the right with a determined grin; the wheel rotates under his hands. Behind him, the old captain keeps pointing at the island on the horizon and laughs, the parrot on his shoulder flapping its wings. The red sails billow, the horizon slowly tilts as the ship turns. Slow push-in.',
    fr: 'Le jeune garçon pirate empoigne la barre et la tourne fermement vers la droite avec un sourire décidé ; la barre tourne sous ses mains. Derrière lui, le vieux capitaine continue de montrer l’île à l’horizon et rit, le perroquet battant des ailes sur son épaule. Les voiles rouges se gonflent, l’horizon s’incline lentement pendant que le navire vire. Lent travelling avant.' },
  { id: '7', titre: 'Le Kraken surgit', prio: 7, test: 'Tempête, tentacules, pluie : grand mouvement.',
    en: 'The purple kraken rises a little higher out of the stormy sea with a grumpy comic frown; its tentacles sway and curl around the ship, water streaming off them. Huge waves crash, rain falls diagonally, lightning flashes in the purple clouds. The red-sailed ship rocks heavily on the waves. Slow push-in, low over the water.',
    fr: 'Le Kraken violet sort un peu plus haut de la mer d’orage avec une moue grognonne et comique ; ses tentacules ondulent et s’enroulent autour du navire, l’eau en ruisselle. D’énormes vagues se brisent, la pluie tombe en diagonale, des éclairs illuminent les nuages violets. Le navire aux voiles rouges tangue fortement sur les vagues. Lent travelling avant, au ras de l’eau.' },
  { id: '8', titre: 'Touché !', prio: 8, test: 'Une action en chaîne (tir, boulet, Kraken qui plonge) : si 5 s ne suffisent pas, passer à 10 s.',
    en: 'The cannon recoils with a burst of orange fire and thick white smoke. The cannonball flies toward the kraken, which jolts in comic surprise, eyes wide, and ducks under the waves with a big splash. The young pirate boy lets go of the cord and pumps his fist in the air, cheering. Rain glitters, lightning flashes. Static camera.',
    fr: 'Le canon recule dans une gerbe de feu orange et une épaisse fumée blanche. Le boulet vole vers le Kraken, qui sursaute de surprise comique, les yeux écarquillés, et plonge sous les vagues dans une grande gerbe d’eau. Le jeune garçon pirate lâche le cordon et lève le poing en l’air en criant de joie. La pluie scintille, des éclairs éclatent. Caméra fixe.' },
  { id: '9', titre: 'Pi t’explique', prio: 2, test: 'À tester en second : Pi en gros plan, un regard caméra, un geste d’aile.',
    en: 'The parrot looks down at the parchment scroll, then lifts its head toward the camera with a kind, reassuring smile and taps the drawing on the scroll with the tip of its wing, nodding gently. The lantern flame flickers, dust motes drift in the warm light, the sea glitters through the porthole. Gentle push-in.',
    fr: 'Le perroquet regarde le parchemin, puis lève la tête vers la caméra avec un sourire gentil et rassurant et tapote le dessin du parchemin du bout de l’aile, en hochant doucement la tête. La flamme de la lanterne vacille, des poussières flottent dans la lumière chaude, la mer scintille par le hublot. Léger travelling avant.' },
  { id: '10', titre: 'Cap sur l’archipel (plan final)', prio: 3, test: 'La fin de toutes les vidéos : le haut doit rester un ciel vide pour le titre.',
    en: 'The red-sailed ship sails forward toward the islands, leaving a white wake; small waves roll and glitter in the low sun, palm trees sway gently on the islands. Slow crane up and back. The upper part of the frame stays clear, calm glowing sky with nothing crossing it.',
    fr: 'Le navire aux voiles rouges avance vers les îles en laissant un sillage blanc ; de petites vagues roulent et scintillent sous le soleil bas, les palmiers des îles se balancent doucement. Lente grue qui monte et recule. Le haut de l’image reste un ciel lumineux, calme et dégagé, que rien ne traverse.' },
];

const IDEES = [
  { id: 'A', titre: 'Du cahier à l’océan', test: 'Ouverture pour les parents (script « Encore un écran ? »).',
    en: 'Magic on the desk: the waves rise out of the open notebook and spill over the edge of the desk in a glittering little waterfall. The tiny red-sailed ship sails forward off the page, rocking on the waves. Golden sparkles float up, the curtain sways in the breeze from the window. Slow push-in.',
    fr: 'De la magie sur le bureau : les vagues sortent du cahier ouvert et débordent du bord du bureau en une petite cascade scintillante. Le minuscule navire aux voiles rouges avance et quitte la page en tanguant sur les vagues. Des étincelles dorées s’élèvent, le rideau se balance dans la brise de la fenêtre. Lent travelling avant.' },
  { id: 'B', titre: 'La bouteille à la mer', test: 'Une invitation : enchaîne sur le screencast de la carte.',
    en: 'The glass bottle bobs on the waves and drifts slowly toward the camera, the rolled parchment glowing softly inside; sun glints dance on the glass. In the background the red-sailed ship sails along the horizon. Water-level camera, gentle bobbing with the waves.',
    fr: 'La bouteille de verre danse sur les vagues et dérive lentement vers la caméra, le parchemin roulé brillant doucement à l’intérieur ; des reflets de soleil dansent sur le verre. À l’arrière-plan, le navire aux voiles rouges longe l’horizon. Caméra au ras de l’eau, qui se balance doucement avec les vagues.' },
  { id: 'C', titre: 'À travers les nuages', test: 'Autre ouverture, très spectaculaire.',
    en: 'The camera dives slowly down through the opening in the golden clouds toward the archipelago; the clouds drift apart on the sides, light rays shimmer. Far below, the tiny red-sailed ship sails between the islands, leaving a white wake.',
    fr: 'La caméra plonge lentement par l’ouverture des nuages dorés vers l’archipel ; les nuages s’écartent sur les côtés, les rayons de lumière miroitent. Tout en bas, le minuscule navire aux voiles rouges navigue entre les îles en laissant un sillage blanc.' },
  { id: 'D', titre: 'Nuit étoilée et mer phosphorescente', test: 'Fin apaisante : « une session courte, puis au lit ».',
    en: 'The ship glides slowly forward on the night sea; its wake and the wave crests glow bright turquoise. The sleepy parrot on the lantern yawns, blinks slowly and nods off. The lanterns flicker warmly, a shooting star crosses the starry sky. Very slow push-in.',
    fr: 'Le navire glisse lentement sur la mer de nuit ; son sillage et la crête des vagues brillent d’un turquoise vif. Le perroquet ensommeillé sur la lanterne bâille, cligne lentement des yeux et s’assoupit. Les lanternes vacillent chaudement, une étoile filante traverse le ciel étoilé. Très lent travelling avant.' },
  { id: 'E', titre: 'Sous la surface : l’œil du Kraken', test: 'Transition vers le boss, drôle et intrigante.',
    en: 'Underwater. The purple kraken blinks slowly, then grins mischievously while looking up at the ship above. A tentacle curls gently upward, bubbles rise, small fish dart past. Rays of sunlight shimmer through the water. Slow push-in toward the kraken’s face.',
    fr: 'Sous l’eau. Le Kraken violet cligne lentement des yeux, puis sourit d’un air malicieux en regardant le navire au-dessus. Un tentacule s’enroule doucement vers le haut, des bulles montent, de petits poissons filent. Les rayons du soleil miroitent dans l’eau. Lent travelling avant vers le visage du Kraken.' },
  { id: 'F', titre: 'La tempête s’apaise', test: 'Après l’erreur, la lumière revient : raccord avec « Pi t’explique ».',
    en: 'The parrot on the wet rail shakes its whole body vigorously, spraying glittering droplets in all directions, then opens its eyes and smiles happily. Rays of sunlight sweep across the deck, the rainbow glows, the red sails ripple. Static camera.',
    fr: 'Le perroquet sur le bastingage mouillé s’ébroue vigoureusement de tout son corps, projetant des gouttelettes scintillantes dans toutes les directions, puis ouvre les yeux et sourit, heureux. Les rayons du soleil balaient le pont, l’arc-en-ciel brille, les voiles rouges ondulent. Caméra fixe.' },
  { id: 'G', titre: 'Le trésor sur la plage', test: 'La récompense, pour les vidéos destinées aux enfants.',
    en: 'The young pirate boy scoops up a handful of gold coins from the open chest and lets them pour back down, sparkling, his face glowing with wonder. The parrot on the lid flaps its wings and bounces with joy. Golden light shimmers from the chest, palm leaves sway. Slow push-in.',
    fr: 'Le jeune garçon pirate prend une poignée de pièces d’or dans le coffre ouvert et les laisse retomber en scintillant, le visage illuminé d’émerveillement. Le perroquet sur le couvercle bat des ailes et sautille de joie. La lumière dorée miroite depuis le coffre, les palmes se balancent. Lent travelling avant.' },
  { id: 'H', titre: 'Une jeune capitaine à la barre', test: 'Variante du 6 avec l’avatar d.',
    en: 'The young pirate girl grips the ship’s wheel and turns it firmly to the right with a determined grin, her braid and mustard coat flying in the wind. Behind her, the old captain keeps pointing at the island on the horizon and laughs, the parrot on his shoulder flapping its wings. The red sails billow. Slow push-in.',
    fr: 'La jeune fille pirate empoigne la barre et la tourne fermement vers la droite avec un sourire décidé, sa tresse et son manteau moutarde volant au vent. Derrière elle, le vieux capitaine continue de montrer l’île à l’horizon et rit, le perroquet battant des ailes sur son épaule. Les voiles rouges se gonflent. Lent travelling avant.' },
];

// Enchaînements : image de début + image de fin (si l'outil propose une « image de fin »)
const LIENS = [
  { id: '4-5', debut: '4', fin: '5', titre: 'Pi se pose sur l’épaule de Barbe-Grise', test: 'Relie l’apparition de Pi au salut : un seul clip continu.',
    en: 'The parrot glides down out of the sun and lands on the old captain’s left shoulder, wings braking, while the camera moves in from a wide shot to a medium close-up of the captain, who laughs and waves at the camera. Smooth continuous move.',
    fr: 'Le perroquet descend en planant depuis le soleil et se pose sur l’épaule gauche du vieux capitaine, ailes qui freinent, pendant que la caméra passe d’un plan large à un plan rapproché du capitaine, qui rit et salue la caméra. Mouvement continu et fluide.' },
  { id: '3-5', debut: '3', fin: '5', titre: 'Barbe-Grise se retourne', test: 'Du capitaine vu de dos au salut face caméra (Pi arrive en volant dans le champ).',
    en: 'The old captain at the rail turns around toward the camera and waves with a big laugh; the parrot flies in from the top of the frame and lands on his shoulder. The camera moves in from behind him to a medium close-up in front of him. Smooth continuous move.',
    fr: 'Le vieux capitaine au bastingage se retourne vers la caméra et salue en riant ; le perroquet entre en volant par le haut de l’image et se pose sur son épaule. La caméra passe de derrière lui à un plan rapproché face à lui. Mouvement continu et fluide.' },
];

const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const rel = p => relative(dirname(OUT), p).replace(/\\/g, '/');
const block = (label, fr, en) => `<div class="prompt-block"><div class="prompt-label"><span>${esc(label)}</span><button class="copy-btn" type="button">Copier EN</button></div>
    <pre class="prompt-fr">${esc(fr)}</pre><pre class="prompt-en" hidden>${esc(en)}</pre></div>`;
const all = [...SEQUENCE, ...IDEES].map(p => p.id).concat(LIENS.flatMap(l => [l.debut, l.fin]));
for (const id of new Set(all)) if (!existsSync(IMG(id))) console.warn(`image manquante : image-${id}.png`);
const thumb = (id, label) => `<a class="start" href="${esc(rel(IMG(id)))}" target="_blank" rel="noopener"><img src="${esc(rel(IMG(id)))}" alt="Image ${esc(id)}"><span>${esc(label)}</span></a>`;
const path = id => `<code>design\\com\\images-depart\\image-${id}.png</code>`;

const card = (p, lien = false) => `<section class="scene${p.prio && p.prio <= 2.5 ? ' prio' : ''}" id="clip-${p.id}">
  <div class="row"><div class="thumbs">${lien ? thumb(p.debut, 'début') + thumb(p.fin, 'fin') : thumb(p.id, '')}</div>
  <div class="body">
    <div class="scene-header"><input type="checkbox" data-scene="${p.id}" aria-label="Clip ${p.id} testé"><div class="scene-num">${esc(p.id)}</div>
      <div><div class="scene-desc">${esc(p.titre)}</div><div class="use">${esc(p.test)}</div>
      <div class="use">${lien ? `<b>Image de début :</b> ${path(p.debut)} · <b>image de fin :</b> ${path(p.fin)}` : `<b>Image de départ :</b> ${path(p.id)}`}</div></div></div>
    ${block(`Prompt · 5 s · 9:16`, `${p.fr}\n${STYLE.fr}`, `${p.en}\n${STYLE.en}`)}
    ${block('Prompt négatif', NEG.fr, NEG.en)}
  </div></div>
</section>`;
const ordre = SEQUENCE.filter(p => p.prio <= 2.5).sort((a, b) => a.prio - b.prio).map(p => p.id).join(', ');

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
h2.part{font-size:22px;margin:34px 0 6px}
.intro{color:var(--dim);font-size:14px;margin:0 0 14px}
.subtitle{color:var(--dim);font-size:14px;margin-bottom:24px}
.howto{background:var(--panel);border:1px solid var(--border);border-radius:10px;padding:14px 18px;font-size:14px;color:var(--dim);margin-bottom:20px}
.howto ol{margin:4px 0 8px;padding-left:22px}
.howto b{color:var(--text)}
table{width:100%;border-collapse:collapse;font-size:14px;color:var(--text);margin-top:6px}
td,th{border-bottom:1px solid var(--border);padding:6px 8px;text-align:left;vertical-align:top}
th{color:var(--accent);font-weight:600}
.scene{background:var(--panel);border:1px solid var(--border);border-radius:12px;padding:18px 20px;margin-bottom:18px}
.scene.prio{border-color:var(--accent)}
.row{display:flex;gap:18px;align-items:flex-start}
.thumbs{flex:none;display:flex;gap:8px}
.start{width:150px;color:var(--dim);font-size:12px;text-decoration:none;text-align:center}
.thumbs .start + .start{width:150px}
.start img{width:100%;aspect-ratio:9/16;object-fit:cover;border-radius:8px;border:1px solid var(--border);display:block;margin-bottom:2px}
.body{flex:1;min-width:0}
.scene-header{display:flex;gap:12px;align-items:flex-start;margin-bottom:12px}
.scene-header input{width:20px;height:20px;margin-top:3px;accent-color:var(--done);flex:none;cursor:pointer}
.scene-num{font-size:20px;font-weight:700;color:var(--accent);min-width:30px}
.scene-desc{font-size:17px;font-weight:600}
.use{font-size:13px;color:var(--dim)}
.use b{color:var(--text);font-weight:600}
.scene.done .scene-desc{text-decoration:line-through;color:var(--dim)}
pre{margin:0;padding:14px;background:var(--panel-2);font:12.5px/1.5 Consolas,'SF Mono',monospace;white-space:pre-wrap;color:var(--text);overflow-wrap:anywhere}
.prompt-block{background:var(--panel-2);border:1px solid var(--border);border-radius:8px;overflow:hidden;margin-bottom:10px}
.prompt-label{display:flex;justify-content:space-between;align-items:center;gap:10px;padding:8px 14px;border-bottom:1px solid var(--border);font-size:12px;color:var(--dim);text-transform:uppercase;letter-spacing:.05em}
.copy-btn{background:var(--accent);color:var(--bg);border:0;border-radius:5px;padding:6px 12px;font:600 12px system-ui,sans-serif;cursor:pointer;flex:none}
.copy-btn.copied{background:var(--done)}
@media (max-width:700px){.row{flex-direction:column}.start{width:120px}}
</style></head><body><div class="container">
<h1>Moussaillon : test vidéo à petit coût</h1>
<div class="subtitle">Image → vidéo (Kling ou équivalent) · ${SEQUENCE.length} clips de la séquence, ${IDEES.length} idées, ${LIENS.length} enchaînements · 5 s · 9:16 · avant de lancer Seedance</div>
<div class="howto">
<h2>Comment tester</h2>
<ol>
<li>Mode <b>image → vidéo</b>, joins l’<b>image de départ</b> (vignette à gauche, clic pour la pleine définition), format <b>9:16</b>, durée <b>5 s</b>, qualité <b>standard</b> : le moins cher, et ça suffit pour juger.</li>
<li>Colle le prompt (<b>« Copier EN »</b>) et, si l’outil a un champ « prompt négatif », le prompt négatif.</li>
<li>Commence par les clips encadrés en or (<b>${ordre}</b>) : ce sont les plus durs (visages, main, regard caméra). Si un modèle échoue dessus, inutile d’aller plus loin avec lui.</li>
<li>Pour comparer deux modèles, garde exactement la même image, le même prompt et la même durée.</li>
<li>Les <b>enchaînements</b>, en bas, demandent un outil qui accepte une <b>image de fin</b> : le modèle invente le mouvement entre les deux.</li>
</ol>
<p>Images : série ChatGPT « peinture cinématographique » du 02/12/2026, rangées dans <code>design/com/images-depart/</code> (hors git). Les répliques (« Ohé, moussaillon ! ») sont retirées : la voix off des scripts parle par-dessus.</p>
<h2 style="margin-top:14px">Grille de jugement</h2>
<table><thead><tr><th>Critère</th><th>Ce qu’on regarde</th></tr></thead><tbody>
<tr><td>Identité</td><td>Le visage, la barbe, le chapeau et les couleurs restent ceux de l’image jusqu’à la dernière seconde.</td></tr>
<tr><td>Mains et ailes</td><td>Pas de doigts en trop, les ailes de Pi gardent leurs plumes et leurs couleurs.</td></tr>
<tr><td>Mouvement</td><td>Fluide, sans saccade ni déformation ; l’action demandée est bien jouée.</td></tr>
<tr><td>Style</td><td>Le rendu peint de l’image, pas un rendu photo ni un dessin plat.</td></tr>
<tr><td>Propreté</td><td>Aucun texte, aucun logo, aucun scintillement.</td></tr>
<tr><td>Utilisable</td><td>Au moins 3 s d’affilée gardables au montage.</td></tr>
</tbody></table>
</div>
<h2 class="part">La séquence d’ouverture</h2>
<p class="intro">Le navire, la proue, le capitaine dévoilé, l’apparition de Pi, puis l’aventure jusqu’au plan final.</p>
${SEQUENCE.map(p => card(p)).join('\n')}
<h2 class="part">Les idées en plus</h2>
<p class="intro">D’autres ouvertures, transitions et fins, à piocher selon les scripts.</p>
${IDEES.map(p => card(p)).join('\n')}
<h2 class="part">Les enchaînements (image de début et image de fin)</h2>
<p class="intro">Pour relier deux images en un seul clip continu.</p>
${LIENS.map(p => card(p, true)).join('\n')}
</div>
<script>
document.querySelectorAll('.scene input[type="checkbox"]').forEach(cb => {
  const key = 'moussaillon-test-video-v2-' + cb.dataset.scene;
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
console.log(`test video : ${SEQUENCE.length} clips, ${IDEES.length} idees, ${LIENS.length} enchainements -> ${relative(ROOT, OUT)}`);
