// Test image → vidéo avec Kling 4.0 (sur Higgsfield) avant de lancer Seedance.
//   node tools/prompts-kling.mjs   →   design/com/prompts-kling.html
// Images de départ : les images ChatGPT rangées dans design/com/images-depart/image-<id>.png
// (série « style 3, peinture cinématographique » du 02/12/2026 ; 1, 2, 8 et D en version 2, les v1 gardées à côté).
// Format du guide officiel de Kling 4.0 (kling.ai/quickstart/kling-4-model-user-guide) : rôle de chaque image,
// réglages d'ensemble, déroulé minuté, son. Tout en positif : le guide déconseille les instructions négatives
// et ne garde que deux interdits utiles (pas de sous-titres, pas de musique de fond).
// Règle de Pierre : affichage en français, « Copier EN » copie l'anglais gardé dans <pre class="prompt-en" hidden>.
import { writeFileSync, existsSync } from 'node:fs';
import { join, resolve, dirname, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const OUT = join(ROOT, 'design/com/prompts-kling.html');
const IMG = id => join(ROOT, `design/com/images-depart/image-${id}.png`).replace(/\\/g, '/');

// Entrée : { id, titre, prio, test, dur, scene:[en,fr], cam:[en,fr], seq:[[temps, en, fr]…], son:[en,fr] }
const SEQUENCE = [
  { id: '1', titre: 'Le navire sur la mer', prio: 3, dur: 5, test: 'Ouverture. Sans visage : bon test de l’eau, du sillage et de la mouette au premier plan.',
    scene: ['the red-sailed pirate ship seen from behind and above, sailing across a glittering turquoise sea toward small tropical islands at sunset, a seagull in the foreground', 'le navire pirate aux voiles rouges vu de dos et d’en haut, qui file sur une mer turquoise scintillante vers de petites îles tropicales au coucher du soleil, une mouette au premier plan'],
    cam: ['high aerial shot gliding slowly forward behind the ship', 'plan aérien en hauteur qui glisse lentement vers l’avant, derrière le navire'],
    seq: [['0–2 s', 'The ship sails steadily toward the islands, its white wake stretching and foaming behind it; sun glitter sparkles across the water.', 'Le navire avance régulièrement vers les îles, son sillage blanc s’allonge et mousse derrière lui ; les reflets du soleil scintillent sur l’eau.'],
      ['2–5 s', 'The seagull in the foreground beats its wings twice and glides out of the frame to the right, revealing more of the sea. The red sails fill with wind, the flags flutter.', 'La mouette du premier plan bat deux fois des ailes et sort de l’image en planant vers la droite, ce qui dégage la mer. Les voiles rouges se gonflent, les pavillons flottent.']],
    son: ['wind, waves and a distant seagull call', 'vent, vagues et cri lointain de mouette'] },
  { id: '2', titre: 'La proue fend la vague', prio: 4, dur: 5, test: 'Beaucoup d’écume, et l’équipage tout petit à la proue : test de physique et de détails.',
    scene: ['low angle at water level on the bow of the red-sailed ship crashing through a wave at golden hour; Captain Greybeard and the young captain stand small at the bow rail', 'contre-plongée au ras de l’eau sur la proue du navire aux voiles rouges qui fend une vague à l’heure dorée ; Barbe-Grise et le jeune capitaine sont tout petits au bastingage de la proue'],
    cam: ['static low camera close to the water, with a slight shake at the impact of the wave', 'caméra basse fixe près de l’eau, avec un léger tremblement à l’impact de la vague'],
    seq: [['0–2 s', 'The bow plunges into the wave; a big crown of spray bursts up and falls back in glittering golden droplets.', 'La proue plonge dans la vague ; une grande couronne d’écume jaillit et retombe en gouttelettes dorées scintillantes.'],
      ['2–5 s', 'The ship rises on the swell. At the bow rail, the young captain points ahead and Captain Greybeard laughs; the red sails billow and the pennants snap in the wind.', 'Le navire remonte sur la houle. Au bastingage de la proue, le jeune capitaine montre l’horizon et Barbe-Grise rit ; les voiles rouges se gonflent et les flammes claquent au vent.']],
    son: ['crashing wave, spray, creaking wood and wind', 'vague qui se brise, écume, bois qui craque et vent'] },
  { id: '3', titre: 'Le capitaine dévoilé', prio: 2.5, dur: 5, test: 'Le dévoilement : la voile s’écarte et le visage, vu de dos au départ, doit rester celui de Barbe-Grise.',
    scene: ['Captain Greybeard seen from behind at the bow rail at sunset, holding a rope, a blurred red sail in the foreground at the left', 'Barbe-Grise vu de dos au bastingage de la proue au coucher du soleil, une main sur un cordage, une voile rouge floue au premier plan à gauche'],
    cam: ['slow push-in toward the captain', 'lent travelling avant vers le capitaine'],
    seq: [['0–2 s', 'A gust of wind sweeps the blurred red sail out of the frame to the left, revealing the whole scene; his beard braids, red feather and coat tails blow in the wind.', 'Une rafale de vent emporte la voile rouge floue hors de l’image par la gauche et dévoile toute la scène ; les tresses de sa barbe, la plume rouge et les pans du manteau volent au vent.'],
      ['2–5 s', 'Captain Greybeard lets go of the rope, slowly turns his head over his shoulder toward the camera and breaks into a warm, knowing smile. The sea sparkles in the sunset behind him.', 'Barbe-Grise lâche le cordage, tourne lentement la tête par-dessus son épaule vers la caméra et esquisse un sourire chaleureux et complice. La mer scintille au coucher du soleil derrière lui.']],
    son: ['flapping sail, wind and waves', 'voile qui claque, vent et vagues'] },
  { id: '4', titre: 'L’apparition de Pi', prio: 5, dur: 5, test: 'Un vol : les ailes de Pi doivent garder leurs plumes et leurs couleurs.',
    scene: ['Pi the parrot flying in front of a glowing sun halo above the ship, Captain Greybeard below at the bow rail with his arm raised', 'Pi le perroquet en vol devant un halo de soleil lumineux au-dessus du navire, Barbe-Grise en bas au bastingage, le bras levé'],
    cam: ['slight tilt down following Pi', 'léger panoramique vers le bas qui suit Pi'],
    seq: [['0–2 s', 'Pi flaps his wings powerfully in front of the sun halo, golden sparkles trailing behind him; a loose feather twirls in the air.', 'Pi bat puissamment des ailes devant le halo du soleil, une traînée d’étincelles dorées derrière lui ; une plume détachée tourbillonne dans l’air.'],
      ['2–5 s', 'Pi glides down toward Captain Greybeard, who laughs and reaches his arm higher toward him. The red sail ripples beside them.', 'Pi descend en planant vers Barbe-Grise, qui rit et tend le bras plus haut vers lui. La voile rouge ondule à côté d’eux.']],
    son: ['wing flaps, a joyful parrot squawk, wind', 'battements d’ailes, un cri joyeux de perroquet, vent'] },
  { id: '5', titre: 'Barbe-Grise et Pi : « Ohé, moussaillon ! »', prio: 1, dur: 5, test: 'À tester en premier : un visage qui rit, une main qui salue, Pi qui bouge. Le plus dur à tenir.',
    scene: ['medium close-up of Captain Greybeard at the bow at sunset, waving, Pi on his left shoulder with wings half open, red sails behind', 'plan rapproché de Barbe-Grise à la proue au coucher du soleil, qui salue, Pi sur l’épaule gauche les ailes entrouvertes, voiles rouges derrière'],
    cam: ['slow push-in', 'lent travelling avant'],
    seq: [['0–2 s', 'Captain Greybeard waves his right hand at the camera in a big friendly greeting and laughs warmly, eyes crinkling, his braided beard bouncing.', 'Barbe-Grise salue la caméra de la main droite d’un grand geste amical et rit chaleureusement, les yeux plissés, sa barbe tressée qui rebondit.'],
      ['2–5 s', 'Pi folds his wings, settles on the shoulder and bobs his head happily. The red sail ripples in the breeze behind them.', 'Pi replie ses ailes, s’installe sur l’épaule et hoche joyeusement la tête. La voile rouge ondule dans la brise derrière eux.']],
    son: ['warm hearty laugh, wind and waves; no spoken words', 'rire chaleureux et sonore, vent et vagues ; aucune parole'] },
  { id: '6', titre: 'Le jeune capitaine prend la barre', prio: 6, dur: 5, test: 'Deux personnages et des mains sur la barre : test de cohérence à deux.',
    scene: ['the young captain at the wooden ship’s wheel on the quarterdeck, Captain Greybeard behind him pointing at an island on the horizon, Pi on his shoulder, red sails above', 'le jeune capitaine à la barre en bois sur le gaillard d’arrière, Barbe-Grise derrière lui qui montre une île à l’horizon, Pi sur son épaule, voiles rouges au-dessus'],
    cam: ['slow push-in from a low angle', 'lent travelling avant en contre-plongée'],
    seq: [['0–2 s', 'The young captain grips the wheel and turns it firmly to the right with a determined grin; the wheel rotates under his hands.', 'Le jeune capitaine empoigne la barre et la tourne fermement vers la droite avec un sourire décidé ; la barre tourne sous ses mains.'],
      ['2–5 s', 'Captain Greybeard keeps pointing at the island and laughs, Pi flaps his wings. The red sails billow and the horizon slowly tilts as the ship turns.', 'Barbe-Grise continue de montrer l’île et rit, Pi bat des ailes. Les voiles rouges se gonflent et l’horizon s’incline lentement pendant que le navire vire.']],
    son: ['creaking wheel, wind in the sails, waves', 'barre qui grince, vent dans les voiles, vagues'] },
  { id: '7', titre: 'Le Kraken surgit', prio: 7, dur: 5, test: 'Tempête, tentacules, pluie : grand mouvement.',
    scene: ['a giant purple cartoon kraken with a pirate hat rising from a stormy sea, its tentacles curled around the red-sailed ship, rain and lightning', 'un Kraken violet géant de dessin animé coiffé d’un chapeau pirate qui sort d’une mer d’orage, ses tentacules enroulés autour du navire aux voiles rouges, pluie et éclairs'],
    cam: ['slow push-in, low over the water', 'lent travelling avant au ras de l’eau'],
    seq: [['0–2 s', 'The kraken rises a little higher with a grumpy, comic frown; water streams off its hat and tentacles.', 'Le Kraken sort un peu plus haut avec une moue grognonne et comique ; l’eau ruisselle de son chapeau et de ses tentacules.'],
      ['2–5 s', 'Its tentacles sway around the ship, huge waves crash, rain falls diagonally and lightning flashes in the purple clouds. The ship rocks heavily on the waves.', 'Ses tentacules ondulent autour du navire, d’énormes vagues se brisent, la pluie tombe en diagonale et des éclairs illuminent les nuages violets. Le navire tangue fortement sur les vagues.']],
    son: ['storm, thunder, crashing waves and a comic grumpy rumble from the kraken', 'tempête, tonnerre, vagues qui se brisent et grognement comique du Kraken'] },
  { id: '8', titre: 'Touché !', prio: 8, dur: 6, test: 'Une action en chaîne (tir, boulet, Kraken surpris) : 6 s, à passer à 8 s si c’est trop rapide.',
    scene: ['the young captain on the rain-soaked deck pulling the cord of a brass cannon aimed up at the surprised kraken, in a storm', 'le jeune capitaine sur le pont trempé qui tire le cordon d’un canon de laiton pointé vers le Kraken surpris, dans la tempête'],
    cam: ['static camera', 'caméra fixe'],
    seq: [['0–2 s', 'The cannon fires with a burst of orange flame and thick white smoke and recoils; the cannonball flies up toward the kraken.', 'Le canon tire dans une gerbe de flammes orange et une épaisse fumée blanche et recule ; le boulet monte vers le Kraken.'],
      ['2–4 s', 'The cannonball bounces off the kraken’s hat in a burst of golden sparkles; the kraken’s eyes go wide in comic surprise and it ducks under the waves with a big splash.', 'Le boulet rebondit sur le chapeau du Kraken dans une gerbe d’étincelles dorées ; le Kraken écarquille les yeux de surprise comique et plonge sous les vagues dans une grande gerbe d’eau.'],
      ['4–6 s', 'The young captain lets go of the cord and pumps his fist in the air, cheering. Rain glitters in a flash of lightning.', 'Le jeune capitaine lâche le cordon et lève le poing en l’air en criant de joie. La pluie scintille dans un éclair.']],
    son: ['cannon boom, splash, rain and thunder', 'détonation du canon, gerbe d’eau, pluie et tonnerre'] },
  { id: '9', titre: 'Pi t’explique', prio: 2, dur: 5, test: 'À tester en second : Pi en gros plan, un regard caméra, un geste d’aile.',
    scene: ['the captain’s cosy cabin at dusk: Pi on a wooden desk with a sea chart, holding a parchment scroll, a lantern and a porthole showing the sunset sea', 'la cabine douillette du capitaine au crépuscule : Pi sur un bureau en bois couvert d’une carte marine, un parchemin dans les ailes, une lanterne et un hublot qui montre la mer au couchant'],
    cam: ['gentle push-in', 'léger travelling avant'],
    seq: [['0–2 s', 'Pi looks down at the scroll, thinking, head tilted.', 'Pi regarde le parchemin en réfléchissant, la tête penchée.'],
      ['2–5 s', 'Pi lifts his head toward the camera with a kind, reassuring smile and taps the drawing on the scroll with the tip of his wing, nodding gently. The lantern flame flickers, dust motes drift in the warm light.', 'Pi lève la tête vers la caméra avec un sourire gentil et rassurant et tapote le dessin du parchemin du bout de l’aile, en hochant doucement la tête. La flamme de la lanterne vacille, des poussières flottent dans la lumière chaude.']],
    son: ['quiet cabin ambience, soft creaking wood, distant waves', 'ambiance calme de cabine, bois qui craque doucement, vagues lointaines'] },
  { id: '10', titre: 'Cap sur l’archipel (plan final)', prio: 3, dur: 5, test: 'La fin de toutes les vidéos : le haut doit rester un ciel vide pour le titre.',
    scene: ['wide aerial view at sunset: the red-sailed ship small in the lower part of the frame, sailing toward an archipelago of tropical islands, the upper part of the frame a clear glowing sky', 'vue aérienne large au coucher du soleil : le navire aux voiles rouges petit dans le bas de l’image, qui vogue vers un archipel d’îles tropicales, le haut de l’image un ciel lumineux et dégagé'],
    cam: ['slow crane up and back', 'lente grue qui monte et recule'],
    seq: [['0–5 s', 'The ship sails toward the islands, leaving a white wake; small waves roll and glitter in the low sun, palm trees sway gently on the islands. The upper part of the frame stays a clear, calm glowing sky.', 'Le navire vogue vers les îles en laissant un sillage blanc ; de petites vagues roulent et scintillent sous le soleil bas, les palmiers des îles se balancent doucement. Le haut de l’image reste un ciel lumineux, calme et dégagé.']],
    son: ['gentle waves and soft wind', 'vagues douces et vent léger'] },
];

const IDEES = [
  { id: 'A', titre: 'Du cahier à l’océan', dur: 5, test: 'Ouverture pour les parents (script « Encore un écran ? »).',
    scene: ['a child’s desk at golden hour: an open school notebook from which real waves spill over the edge of the desk, a tiny red-sailed ship sailing out of the page', 'le bureau d’un enfant à l’heure dorée : un cahier d’écolier ouvert d’où de vraies vagues débordent du bureau, un minuscule navire aux voiles rouges qui sort de la page'],
    cam: ['slow push-in', 'lent travelling avant'],
    seq: [['0–2 s', 'The waves rise out of the notebook and spill over the edge of the desk in a glittering little waterfall.', 'Les vagues sortent du cahier et débordent du bureau en une petite cascade scintillante.'],
      ['2–5 s', 'The tiny ship sails forward off the page, rocking on the waves. Golden sparkles float up, the curtain sways in the breeze.', 'Le minuscule navire avance et quitte la page en tanguant sur les vagues. Des étincelles dorées s’élèvent, le rideau se balance dans la brise.']],
    son: ['small lapping waves and a soft magical shimmer', 'petites vagues qui clapotent et léger scintillement magique'] },
  { id: 'B', titre: 'La bouteille à la mer', dur: 5, test: 'Une invitation : enchaîne sur le screencast de la carte.',
    scene: ['water-level close-up of a corked glass bottle with a rolled parchment map tied with a red ribbon, floating on sunset waves, the red-sailed ship on the horizon', 'gros plan au ras de l’eau sur une bouteille bouchée contenant une carte roulée nouée d’un ruban rouge, qui flotte sur les vagues du couchant, le navire aux voiles rouges à l’horizon'],
    cam: ['water-level camera gently bobbing with the waves', 'caméra au ras de l’eau qui se balance doucement avec les vagues'],
    seq: [['0–5 s', 'The bottle bobs on the waves and drifts slowly toward the camera, the parchment glowing softly inside; sun glints dance on the glass. The ship sails along the horizon.', 'La bouteille danse sur les vagues et dérive lentement vers la caméra, le parchemin brillant doucement à l’intérieur ; des reflets de soleil dansent sur le verre. Le navire longe l’horizon.']],
    son: ['gentle waves and glass clinking softly', 'vagues douces et verre qui tinte doucement'] },
  { id: 'C', titre: 'À travers les nuages', dur: 5, test: 'Autre ouverture, très spectaculaire.',
    scene: ['view from high above golden sunset clouds, a round opening revealing an archipelago of small islands on a turquoise sea far below, the tiny red-sailed ship among them', 'vue de très haut au-dessus de nuages dorés au couchant, une ouverture ronde qui dévoile, tout en bas, un archipel de petites îles sur une mer turquoise, le minuscule navire aux voiles rouges parmi elles'],
    cam: ['slow vertical dive down through the opening', 'lente plongée verticale à travers l’ouverture'],
    seq: [['0–5 s', 'The camera dives down through the opening; the clouds drift apart on the sides and light rays shimmer. Far below, the tiny ship sails between the islands, leaving a white wake.', 'La caméra plonge à travers l’ouverture ; les nuages s’écartent sur les côtés et les rayons de lumière miroitent. Tout en bas, le minuscule navire navigue entre les îles en laissant un sillage blanc.']],
    son: ['soft wind rushing past', 'souffle léger du vent'] },
  { id: 'D', titre: 'Nuit étoilée et mer phosphorescente', dur: 5, test: 'Fin apaisante : « une session courte, puis au lit ». Pi vole au premier plan.',
    scene: ['calm night at sea under a starry sky and the milky way: the red-sailed ship with glowing lanterns on dark water, its wake glowing turquoise, Pi flying low over the water in the foreground', 'nuit calme en mer sous un ciel étoilé et la voie lactée : le navire aux voiles rouges et ses lanternes allumées sur l’eau sombre, son sillage turquoise lumineux, Pi qui vole au ras de l’eau au premier plan'],
    cam: ['very slow push-in', 'très lent travelling avant'],
    seq: [['0–2 s', 'Pi glides over the glowing water with slow, graceful wing beats; the turquoise light shimmers on the wave crests.', 'Pi plane au-dessus de l’eau lumineuse avec de lents battements d’ailes gracieux ; la lumière turquoise miroite sur la crête des vagues.'],
      ['2–5 s', 'The ship glides slowly forward, its lanterns flickering warmly. A shooting star crosses the starry sky.', 'Le navire glisse lentement vers l’avant, ses lanternes vacillant chaudement. Une étoile filante traverse le ciel étoilé.']],
    son: ['quiet night sea, soft wing flaps, gentle creaking', 'mer calme de nuit, légers battements d’ailes, doux grincements'] },
  { id: 'E', titre: 'Sous la surface : l’œil du Kraken', dur: 5, test: 'Transition vers le boss, drôle et intrigante.',
    scene: ['underwater view: the friendly purple kraken in the foreground looking up at the ship’s hull above, sunbeams through turquoise water, bubbles and small fish', 'vue sous-marine : le sympathique Kraken violet au premier plan qui regarde la coque du navire au-dessus, rayons de soleil dans l’eau turquoise, bulles et petits poissons'],
    cam: ['slow push-in toward the kraken’s face', 'lent travelling avant vers le visage du Kraken'],
    seq: [['0–2 s', 'The kraken blinks slowly, looking up at the ship.', 'Le Kraken cligne lentement des yeux en regardant le navire.'],
      ['2–5 s', 'It grins mischievously; a tentacle curls gently upward, bubbles rise and small fish dart past. Sunbeams shimmer through the water.', 'Il sourit d’un air malicieux ; un tentacule s’enroule doucement vers le haut, des bulles montent et de petits poissons filent. Les rayons du soleil miroitent dans l’eau.']],
    son: ['muffled underwater ambience and bubbles', 'ambiance sous-marine feutrée et bulles'] },
  { id: 'F', titre: 'La tempête s’apaise', dur: 5, test: 'Après l’erreur, la lumière revient : raccord avec « Pi t’explique ».',
    scene: ['just after a storm: Pi on the wet ship’s rail in the foreground, a rainbow over the red-sailed ship, sunbeams breaking through clouds', 'juste après une tempête : Pi sur le bastingage mouillé au premier plan, un arc-en-ciel au-dessus du navire aux voiles rouges, rayons de soleil qui percent les nuages'],
    cam: ['static camera', 'caméra fixe'],
    seq: [['0–3 s', 'Pi shakes his whole body vigorously, spraying glittering droplets in all directions, eyes squeezed shut.', 'Pi s’ébroue vigoureusement de tout son corps, projetant des gouttelettes scintillantes dans toutes les directions, les yeux plissés.'],
      ['3–5 s', 'Pi opens his eyes and smiles happily. Sunbeams sweep across the deck, the rainbow glows, the red sails ripple.', 'Pi ouvre les yeux et sourit, heureux. Les rayons du soleil balaient le pont, l’arc-en-ciel brille, les voiles rouges ondulent.']],
    son: ['dripping water, a happy parrot chirp, light wind', 'eau qui goutte, petit cri joyeux de perroquet, vent léger'] },
  { id: 'G', titre: 'Le trésor sur la plage', dur: 5, test: 'La récompense, pour les vidéos destinées aux enfants.',
    scene: ['a tropical beach at golden hour: the young captain kneeling by an open treasure chest full of gold and gems, Pi on the lid with wings spread', 'une plage tropicale à l’heure dorée : le jeune capitaine agenouillé près d’un coffre ouvert plein d’or et de pierres, Pi sur le couvercle les ailes ouvertes'],
    cam: ['slow push-in', 'lent travelling avant'],
    seq: [['0–2 s', 'The young captain scoops up a handful of gold coins from the chest, his face glowing with wonder in the golden light.', 'Le jeune capitaine prend une poignée de pièces d’or dans le coffre, le visage illuminé d’émerveillement dans la lumière dorée.'],
      ['2–5 s', 'He lets the coins pour back down, sparkling; Pi flaps his wings and bounces with joy on the lid. Palm leaves sway.', 'Il laisse retomber les pièces en scintillant ; Pi bat des ailes et sautille de joie sur le couvercle. Les palmes se balancent.']],
    son: ['jingling coins, gentle waves, a happy parrot squawk', 'pièces qui tintent, vagues douces, cri joyeux de perroquet'] },
  { id: 'H', titre: 'Une jeune capitaine à la barre', dur: 5, test: 'Variante du 6 avec l’avatar d.',
    scene: ['the young girl captain with a long braid and a mustard coat at the wooden ship’s wheel, Captain Greybeard behind her pointing at an island, Pi on his shoulder, red sails above', 'la jeune capitaine à la longue tresse et au manteau moutarde à la barre en bois, Barbe-Grise derrière elle qui montre une île, Pi sur son épaule, voiles rouges au-dessus'],
    cam: ['slow push-in from a low angle', 'lent travelling avant en contre-plongée'],
    seq: [['0–2 s', 'The young girl captain grips the wheel and turns it firmly to the right with a determined grin, her braid and coat flying in the wind.', 'La jeune capitaine empoigne la barre et la tourne fermement vers la droite avec un sourire décidé, sa tresse et son manteau volant au vent.'],
      ['2–5 s', 'Captain Greybeard keeps pointing at the island and laughs, Pi flaps his wings. The red sails billow.', 'Barbe-Grise continue de montrer l’île et rit, Pi bat des ailes. Les voiles rouges se gonflent.']],
    son: ['creaking wheel, wind in the sails, waves', 'barre qui grince, vent dans les voiles, vagues'] },
];

// Enchaînements en mode « Frames » : image de début + image de fin
const LIENS = [
  { id: '4-5', debut: '4', fin: '5', titre: 'Pi se pose sur l’épaule de Barbe-Grise', dur: 5, test: 'Relie l’apparition de Pi au salut : un seul clip continu.',
    scene: ['on the ship at sunset, from Pi flying in the sun halo to a medium close-up of Captain Greybeard with Pi on his shoulder', 'sur le navire au coucher du soleil, de Pi en vol dans le halo du soleil au plan rapproché de Barbe-Grise avec Pi sur l’épaule'],
    cam: ['smooth continuous move in from the wide shot to the medium close-up', 'mouvement continu et fluide, du plan large au plan rapproché'],
    seq: [['0–3 s', 'Pi glides down out of the sun toward Captain Greybeard and lands on his left shoulder, wings braking.', 'Pi descend du soleil en planant vers Barbe-Grise et se pose sur son épaule gauche, ailes qui freinent.'],
      ['3–5 s', 'Captain Greybeard laughs and waves at the camera.', 'Barbe-Grise rit et salue la caméra.']],
    son: ['wing flaps, warm laugh, wind and waves', 'battements d’ailes, rire chaleureux, vent et vagues'] },
  { id: '3-5', debut: '3', fin: '5', titre: 'Barbe-Grise se retourne', dur: 6, test: 'Du capitaine vu de dos au salut face caméra, Pi arrive en volant.',
    scene: ['on the bow at sunset, from Captain Greybeard seen from behind at the rail to a medium close-up of him facing the camera with Pi on his shoulder', 'sur la proue au coucher du soleil, de Barbe-Grise vu de dos au bastingage au plan rapproché face caméra, Pi sur l’épaule'],
    cam: ['smooth continuous arc around him, from behind to in front', 'arc continu et fluide autour de lui, de dos à face'],
    seq: [['0–3 s', 'Captain Greybeard turns around toward the camera while the camera arcs around him.', 'Barbe-Grise se retourne vers la caméra pendant que la caméra tourne autour de lui.'],
      ['3–6 s', 'Pi flies in from the top of the frame and lands on his shoulder; Captain Greybeard laughs and waves.', 'Pi entre en volant par le haut de l’image et se pose sur son épaule ; Barbe-Grise rit et salue.']],
    son: ['wind, waves, wing flaps and a warm laugh', 'vent, vagues, battements d’ailes et rire chaleureux'] },
];

/* ---------- Assemblage du prompt (structure du guide Kling 4.0) ---------- */
const T = {
  en: { assets: '[Assets]', set: '[Overall settings]', seq: '[Sequence of events]', audio: '[Audio]',
    start: 'Start frame: the uploaded image. Preserve its composition, lighting, colours and painterly style, and keep every character’s face, costume and proportions strictly consistent with it from the first to the last second.',
    frames: 'First frame and last frame: the two uploaded images. The video starts exactly on the first frame and ends exactly on the last frame; keep every character’s face, costume and proportions strictly consistent with them.',
    scene: 'Scene', style: 'Visual style: painterly cinematic hand-painted animation, exactly as in the uploaded image; warm golden light, clean frame.', cam: 'Camera', shot: 'One continuous shot. Vertical 9:16.',
    after: 'Natural ambience only. No background music, no subtitles.' },
  fr: { assets: '[Images]', set: '[Réglages d’ensemble]', seq: '[Déroulé]', audio: '[Son]',
    start: 'Image de départ : l’image envoyée. Conserver sa composition, sa lumière, ses couleurs et son style peint, et garder le visage, le costume et les proportions de chaque personnage strictement identiques à l’image, de la première à la dernière seconde.',
    frames: 'Image de début et image de fin : les deux images envoyées. La vidéo commence exactement sur l’image de début et se termine exactement sur l’image de fin ; garder le visage, le costume et les proportions de chaque personnage strictement identiques à ces images.',
    scene: 'Scène', style: 'Style visuel : animation cinématographique peinte à la main, exactement comme sur l’image envoyée ; lumière dorée et chaude, image nette et propre.', cam: 'Caméra', shot: 'Un seul plan continu. Vertical 9:16.',
    after: 'Ambiance naturelle uniquement. Pas de musique de fond, pas de sous-titres.' },
};
const prompt = (p, lang, lien) => {
  const L = T[lang], k = lang === 'fr' ? 1 : 0, sep = lang === 'fr' ? ' : ' : ': ';
  return [L.assets, lien ? L.frames : L.start, '', L.set, `${L.scene}${sep}${p.scene[k]}.`, L.style, `${L.cam}${sep}${p.cam[k]}.`, L.shot, '',
    L.seq, ...p.seq.map(s => `${s[0]}${sep}${s[k + 1]}`), '', L.audio, `${p.son[k][0].toUpperCase()}${p.son[k].slice(1)}. ${L.after}`].join('\n');
};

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
    ${block(`Prompt Kling 4.0 · ${p.dur} s · 9:16 · 720p`, prompt(p, 'fr', lien), prompt(p, 'en', lien))}
  </div></div>
</section>`;
const ordre = SEQUENCE.filter(p => p.prio <= 2.5).sort((a, b) => a.prio - b.prio).map(p => p.id).join(', ');

const html = `<!doctype html>
<html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Test Kling Moussaillon</title>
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
<h1>Moussaillon : test Kling 4.0</h1>
<div class="subtitle">Kling 4.0 sur Higgsfield · image → vidéo · ${SEQUENCE.length} clips de la séquence, ${IDEES.length} idées, ${LIENS.length} enchaînements · 9:16 · 720p · avant de lancer Seedance</div>
<div class="howto">
<h2>Comment tester</h2>
<ol>
<li>Dans Higgsfield : <b>Video → Create Video → Model → Kling 4.0</b>, onglet <b>Frames</b>. Mets l’image de la vignette (clic pour la pleine définition) en <b>première image</b>.</li>
<li>Réglages : format <b>9:16</b>, <b>720p</b> pour les tests (le coût s’affiche sur le bouton Generate), durée indiquée sur chaque prompt (5 s le plus souvent).</li>
<li>Colle le prompt (<b>« Copier EN »</b>). <b>Pas de prompt négatif</b> : le guide de Kling 4.0 déconseille les instructions négatives et ne garde que « pas de sous-titres, pas de musique de fond », déjà dans chaque prompt. Tout le reste est dit en positif (« garder les visages strictement identiques »).</li>
<li>Chaque prompt suit la structure du guide : rôle de l’image, réglages d’ensemble, déroulé minuté, son. « Un seul plan continu » empêche Kling 4.0 de découper tout seul (le multi-plan est activé par défaut).</li>
<li>Commence par les clips encadrés en or (<b>${ordre}</b>) : visages, main, regard caméra. S’ils tiennent, les autres passeront.</li>
<li>Les <b>enchaînements</b>, en bas : première image et dernière image dans l’onglet Frames, le modèle invente le mouvement entre les deux.</li>
</ol>
<p>Le son est généré par Kling 4.0 (ambiance seule, sans paroles) ; au montage, la voix off et les bruitages <b>real-sfx</b> le remplacent ou s’y ajoutent. Images : série ChatGPT « peinture cinématographique » du 02/12/2026 (1, 2, 8 et D en version 2), dans <code>design/com/images-depart/</code>, hors git. Pour changer un prompt : <code>node tools/prompts-kling.mjs</code> après modification.</p>
<h2 style="margin-top:14px">Grille de jugement</h2>
<table><thead><tr><th>Critère</th><th>Ce qu’on regarde</th></tr></thead><tbody>
<tr><td>Identité</td><td>Le visage, la barbe, le chapeau et les couleurs restent ceux de l’image jusqu’à la dernière seconde.</td></tr>
<tr><td>Mains et ailes</td><td>Pas de doigts en trop, les ailes de Pi gardent leurs plumes et leurs couleurs.</td></tr>
<tr><td>Mouvement</td><td>Fluide, sans saccade ni déformation ; l’action demandée est jouée dans l’ordre du déroulé.</td></tr>
<tr><td>Un seul plan</td><td>Aucune coupe ajoutée par le modèle.</td></tr>
<tr><td>Style</td><td>Le rendu peint de l’image, pas un rendu photo ni un dessin plat.</td></tr>
<tr><td>Propreté</td><td>Aucun texte, aucun sous-titre, aucune musique.</td></tr>
<tr><td>Utilisable</td><td>Au moins 3 s d’affilée gardables au montage.</td></tr>
</tbody></table>
</div>
<h2 class="part">La séquence d’ouverture</h2>
<p class="intro">Le navire, la proue, le capitaine dévoilé, l’apparition de Pi, puis l’aventure jusqu’au plan final.</p>
${SEQUENCE.map(p => card(p)).join('\n')}
<h2 class="part">Les idées en plus</h2>
<p class="intro">D’autres ouvertures, transitions et fins, à piocher selon les scripts.</p>
${IDEES.map(p => card(p)).join('\n')}
<h2 class="part">Les enchaînements (première et dernière image)</h2>
<p class="intro">Pour relier deux images en un seul clip continu.</p>
${LIENS.map(p => card(p, true)).join('\n')}
</div>
<script>
document.querySelectorAll('.scene input[type="checkbox"]').forEach(cb => {
  const key = 'moussaillon-test-kling4-' + cb.dataset.scene;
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
console.log(`Kling 4.0 : ${SEQUENCE.length} clips, ${IDEES.length} idees, ${LIENS.length} enchainements -> ${relative(ROOT, OUT)}`);
