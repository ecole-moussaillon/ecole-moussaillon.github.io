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
  { id: '1', titre: 'Le navire sur la mer', prio: 3, dur: 4, test: 'Ouverture. Drone FPV en piqué : test de vitesse sur l’eau et le sillage.',
    scene: ['the red-sailed pirate ship seen from behind and above, sailing across a glittering turquoise sea toward small tropical islands at sunset, a seagull in the foreground', 'le navire pirate aux voiles rouges vu de dos et d’en haut, qui file sur une mer turquoise scintillante vers de petites îles tropicales au coucher du soleil, une mouette au premier plan'],
    cam: ['fast FPV drone dive: the camera plunges from high above, banks past the seagull and races low over the wake toward the stern of the ship', 'drone FPV en piqué rapide : la caméra plonge de très haut, frôle la mouette en virant et fonce au ras du sillage vers la poupe du navire'],
    seq: [['0–1.5 s', 'The camera dives steeply; the seagull whips past the lens with a beat of its wings.', 'La caméra pique fortement ; la mouette passe en flèche devant l’objectif d’un coup d’ailes.'],
      ['1.5–4 s', 'The camera levels out just above the foaming wake and rushes toward the ship as it surges forward, red sails full, spray flying from the hull.', 'La caméra se redresse juste au-dessus du sillage écumant et fonce vers le navire qui accélère, voiles rouges gonflées, écume qui jaillit de la coque.']],
    son: ['rushing wind, a seagull cry, waves', 'vent qui siffle, cri de mouette, vagues'] },
  { id: '2', titre: 'La proue fend la vague', prio: 4, dur: 4, test: 'La proue fonce sur la caméra et l’éclabousse : le plan choc.',
    scene: ['low angle at water level on the bow of the red-sailed ship crashing through a wave at golden hour; Captain Greybeard and the young captain stand small at the bow rail', 'contre-plongée au ras de l’eau sur la proue du navire aux voiles rouges qui fend une vague à l’heure dorée ; Barbe-Grise et le jeune capitaine sont tout petits au bastingage de la proue'],
    cam: ['camera skimming the waves, pulled backward at high speed as the bow charges straight at it, with strong shake on impact', 'caméra au ras des vagues, tirée en arrière à grande vitesse pendant que la proue fonce droit sur elle, fort tremblement à l’impact'],
    seq: [['0–1.5 s', 'The bow charges at the camera and slams into the wave; a huge wall of spray explodes upward in glittering gold.', 'La proue fonce sur la caméra et percute la vague ; un énorme mur d’écume explose vers le haut en gerbes dorées.'],
      ['1.5–4 s', 'Spray splashes across the lens, the camera shakes, and the bow towers overhead as the ship surges past; the red sails snap in the wind and the young captain points ahead.', 'L’écume éclabousse l’objectif, la caméra tremble, et la proue surplombe l’image pendant que le navire passe en force ; les voiles rouges claquent au vent et le jeune capitaine montre l’horizon.']],
    son: ['huge wave impact, roaring spray, creaking wood', 'énorme impact de vague, écume qui rugit, bois qui craque'] },
  { id: '3', titre: 'Le capitaine dévoilé', prio: 2.5, dur: 4, dos: true, test: 'Personnage vu de dos au départ : la caméra ne tourne pas autour de lui. Léger travelling avant à l’épaule ; c’est Barbe-Grise qui se retourne.',
    scene: ['Captain Greybeard seen from behind at the bow rail at sunset, holding a rope, a blurred red sail in the foreground at the left', 'Barbe-Grise vu de dos au bastingage de la proue au coucher du soleil, une main sur un cordage, une voile rouge floue au premier plan à gauche'],
    cam: ['slight dolly-in with organic handheld movement, staying behind the captain', 'léger travelling avant avec un mouvement organique de caméra à l’épaule, qui reste derrière le capitaine'],
    seq: [['0–1.5 s', 'A violent gust whips the red sail out of the frame, revealing the captain; his beard braids, feather and coat tails lash in the wind.', 'Une rafale violente arrache la voile rouge hors de l’image et dévoile le capitaine ; les tresses de sa barbe, la plume et les pans du manteau fouettent le vent.'],
      ['1.5–4 s', 'He turns his head over his shoulder toward the lens and breaks into a confident grin, the sunset flaring ahead of him.', 'Il tourne la tête par-dessus son épaule vers l’objectif et lance un sourire assuré, le soleil couchant qui flamboie devant lui.']],
    son: ['sail snapping in a gust, wind and waves', 'voile qui claque dans une rafale, vent et vagues'] },
  { id: '4', titre: 'L’apparition de Pi', prio: 5, dur: 4, test: 'Pi pique droit sur l’objectif : test des ailes en vol rapide.',
    scene: ['Pi the parrot flying in front of a glowing sun halo above the ship, Captain Greybeard below at the bow rail with his arm raised', 'Pi le perroquet en vol devant un halo de soleil lumineux au-dessus du navire, Barbe-Grise en bas au bastingage, le bras levé'],
    cam: ['camera holds on Pi as he dives at it, then a whip tilt down follows him to the captain', 'la caméra tient Pi pendant qu’il pique sur elle, puis un panoramique vertical éclair le suit jusqu’au capitaine'],
    seq: [['0–1.5 s', 'Pi tucks his wings and dives straight at the lens out of the sun, a trail of golden sparkles behind him.', 'Pi replie les ailes et pique droit sur l’objectif en sortant du soleil, une traînée d’étincelles dorées derrière lui.'],
      ['1.5–4 s', 'At the last instant he flares his wings and swerves; the camera whips down after him as he swoops toward Captain Greybeard, who laughs with his arm raised.', 'Au dernier instant il ouvre grand les ailes et fait un écart ; la caméra plonge à sa suite pendant qu’il fond vers Barbe-Grise, qui rit, le bras levé.']],
    son: ['wing whoosh, a joyful parrot squawk, wind', 'souffle d’ailes, cri joyeux de perroquet, vent'] },
  { id: '5', titre: 'Barbe-Grise et Pi : « Ohé, moussaillon ! »', prio: 1, dur: 4, test: 'À tester en premier : un visage qui rit et un geste naturel. La caméra avance dès la première image, un seul salut, et le plan s’arrête en plan rapproché poitrine (pas en gros plan).',
    scene: ['medium shot of Captain Greybeard at the bow at sunset, his right hand raised in a greeting, Pi on his left shoulder with wings half open, red sails behind', 'plan moyen de Barbe-Grise à la proue au coucher du soleil, la main droite levée pour saluer, Pi sur l’épaule gauche les ailes entrouvertes, voiles rouges derrière'],
    cam: ['handheld push-in that starts moving on the very first frame and stops at a medium close-up framed from the chest up, with the captain’s whole head, his hat and Pi fully in frame and space above the hat', 'travelling avant à l’épaule qui démarre dès la première image et s’arrête sur un plan rapproché cadré à partir de la poitrine, avec toute la tête du capitaine, son chapeau et Pi entièrement dans l’image et de l’espace au-dessus du chapeau'],
    seq: [['0–1.5 s', 'The camera is already moving in. At the same moment Pi folds his wings and settles on the shoulder, and Captain Greybeard finishes his greeting with one single friendly wave, then lowers his hand to his belt.', 'La caméra avance déjà. Au même moment, Pi replie ses ailes et s’installe sur l’épaule, et Barbe-Grise termine son salut d’un seul geste amical de la main, puis la baisse jusqu’à sa ceinture.'],
      ['1.5–4 s', 'With his hands at rest, Captain Greybeard bursts out laughing, eyes crinkling, braided beard bouncing, and turns his head toward Pi; Pi bobs his head happily. The camera eases to a stop on the medium close-up. The red sail snaps behind them.', 'Les mains au repos, Barbe-Grise éclate de rire, les yeux plissés, la barbe tressée qui rebondit, et tourne la tête vers Pi ; Pi hoche joyeusement la tête. La caméra ralentit et s’arrête sur le plan rapproché. La voile rouge claque derrière eux.']],
    son: ['wing flutter, hearty laugh, wind and waves; no spoken words', 'froissement d’ailes, rire sonore, vent et vagues ; aucune parole'] },
  { id: '6', titre: 'Le jeune capitaine prend la barre', prio: 6, dur: 4, test: 'Orbite rapide autour de la barre : test de cohérence à deux en mouvement.',
    scene: ['the young captain at the wooden ship’s wheel on the quarterdeck, Captain Greybeard behind him pointing at an island on the horizon, Pi on his shoulder, red sails above', 'le jeune capitaine à la barre en bois sur le gaillard d’arrière, Barbe-Grise derrière lui qui montre une île à l’horizon, Pi sur son épaule, voiles rouges au-dessus'],
    cam: ['fast low-angle orbit around the wheel, the horizon tilting hard as the ship turns', 'orbite rapide en contre-plongée autour de la barre, l’horizon qui bascule fortement pendant que le navire vire'],
    seq: [['0–1.5 s', 'The young captain spins the wheel hard to the right with a fierce grin; the spokes blur.', 'Le jeune capitaine fait tourner la barre à fond vers la droite avec un sourire farouche ; les poignées deviennent floues.'],
      ['1.5–4 s', 'The ship heels over, the horizon swings across the frame, the red sails boom as they fill; Captain Greybeard points ahead and roars with laughter, Pi flapping on his shoulder.', 'Le navire gîte, l’horizon bascule à travers l’image, les voiles rouges claquent en se gonflant ; Barbe-Grise montre l’avant et éclate d’un grand rire, Pi battant des ailes sur son épaule.']],
    son: ['rattling wheel, sails booming, rushing water', 'barre qui cliquette, voiles qui claquent, eau qui file'] },
  { id: '7', titre: 'Le Kraken surgit', prio: 7, dur: 4, test: 'Le Kraken jaillit, la caméra recule et secoue : grand mouvement.',
    scene: ['a giant purple cartoon kraken with a pirate hat rising from a stormy sea, its tentacles curled around the red-sailed ship, rain and lightning', 'un Kraken violet géant de dessin animé coiffé d’un chapeau pirate qui sort d’une mer d’orage, ses tentacules enroulés autour du navire aux voiles rouges, pluie et éclairs'],
    cam: ['fast pull-back and tilt up as the kraken erupts, heavy camera shake', 'recul rapide et panoramique vers le haut pendant que le Kraken jaillit, fort tremblement de caméra'],
    seq: [['0–1.5 s', 'The kraken bursts higher out of the sea in an explosion of water; a tentacle slams down beside the ship, sending a wave over the camera.', 'Le Kraken jaillit plus haut hors de la mer dans une explosion d’eau ; un tentacule s’abat à côté du navire et envoie une vague sur la caméra.'],
      ['1.5–4 s', 'The camera tilts up to its huge grumpy comic face as lightning cracks behind it; the ship rocks violently, rain lashes sideways.', 'La caméra remonte vers son énorme visage grognon et comique pendant qu’un éclair claque derrière lui ; le navire tangue violemment, la pluie fouette à l’horizontale.']],
    son: ['thunder crack, massive splash, comic grumpy roar', 'coup de tonnerre, énorme gerbe d’eau, rugissement grognon et comique'] },
  { id: '8', titre: 'Touché !', prio: 8, dur: 5, test: 'Tir, panoramique éclair sur le boulet, impact : l’action en chaîne.',
    scene: ['the young captain on the rain-soaked deck pulling the cord of a brass cannon aimed up at the surprised kraken, in a storm', 'le jeune capitaine sur le pont trempé qui tire le cordon d’un canon de laiton pointé vers le Kraken surpris, dans la tempête'],
    cam: ['handheld shake on the shot, then a whip pan following the cannonball to the kraken, then a snap back to the kid', 'caméra à l’épaule qui tremble au tir, puis panoramique éclair qui suit le boulet jusqu’au Kraken, puis retour sec sur l’enfant'],
    seq: [['0–1.5 s', 'The cannon fires with a blast of orange flame and white smoke and kicks back; the camera jolts with the recoil.', 'Le canon tire dans une explosion de flammes orange et de fumée blanche et recule d’un coup ; la caméra sursaute avec le recul.'],
      ['1.5–3 s', 'Whip pan with the cannonball: it bounces off the kraken’s hat in a burst of golden sparkles, the kraken’s eyes bulge in comic surprise and it plunges under the waves.', 'Panoramique éclair avec le boulet : il rebondit sur le chapeau du Kraken dans une gerbe d’étincelles dorées, le Kraken écarquille les yeux de surprise comique et plonge sous les vagues.'],
      ['3–5 s', 'Snap back to the young captain pumping his fist and cheering, rain glittering in a lightning flash.', 'Retour sec sur le jeune capitaine qui lève le poing en criant de joie, la pluie scintillant dans un éclair.']],
    son: ['cannon boom, metallic bonk, big splash, thunder', 'détonation du canon, choc métallique, grande gerbe d’eau, tonnerre'] },
  { id: '9', titre: 'Pi t’explique', prio: 2, dur: 4, test: 'À tester en second : Pi en gros plan, un regard caméra, une caméra vive mais lisible.',
    scene: ['the captain’s cosy cabin at dusk: Pi on a wooden desk with a sea chart, holding a parchment scroll, a lantern and a porthole showing the sunset sea', 'la cabine douillette du capitaine au crépuscule : Pi sur un bureau en bois couvert d’une carte marine, un parchemin dans les ailes, une lanterne et un hublot qui montre la mer au couchant'],
    cam: ['quick arc around the desk ending in a fast push-in on Pi’s face', 'arc rapide autour du bureau qui finit en travelling avant rapide sur le visage de Pi'],
    seq: [['0–1.5 s', 'The camera swings around the desk past the lantern as Pi studies the scroll.', 'La caméra tourne autour du bureau en passant devant la lanterne pendant que Pi examine le parchemin.'],
      ['1.5–4 s', 'Pi snaps his head up to the lens with a big reassuring smile and taps the drawing on the scroll with his wing as the camera pushes in close; the lantern flame flares.', 'Pi relève vivement la tête vers l’objectif avec un grand sourire rassurant et tapote le dessin du parchemin de l’aile pendant que la caméra se rapproche ; la flamme de la lanterne s’avive.']],
    son: ['parchment rustle, creaking wood, a cheerful parrot chirp', 'froissement de parchemin, bois qui craque, petit cri joyeux de perroquet'] },
  { id: '10', titre: 'Packshot final : la couverture du jeu', prio: 1, dur: 5, pack: true, test: 'La fin de toutes les vidéos, sur l’illustration de la couverture du jeu sans texte : la caméra glisse lentement vers le navire et se pose. Le titre, le prix et les badges s’ajoutent au montage dans le ciel libre.',
    scene: ['high wide view from a jungle cliff at sunset: in the foreground lush tropical leaves and red flowers on mossy rocks, in the middle the red-sailed pirate ship with its black pirate flag sailing across a sparkling turquoise sea toward an archipelago of green rocky islands wrapped in soft mist, the low golden sun on the horizon at the left, the upper part of the frame an open glowing sky with soft pink clouds', 'vue large et en hauteur depuis une falaise de jungle au coucher du soleil : au premier plan des feuilles tropicales luxuriantes et des fleurs rouges sur des rochers moussus, au milieu le navire pirate aux voiles rouges et au pavillon noir qui vogue sur une mer turquoise scintillante vers un archipel d’îles rocheuses verdoyantes enveloppées d’une brume légère, le soleil doré bas sur l’horizon à gauche, le haut de l’image un ciel lumineux et dégagé aux doux nuages roses'],
    cam: ['slow, smooth glide forward toward the ship with a very gentle rise, like a drone drifting at a constant speed, easing to a soft stop at the end', 'lente glissade fluide vers le navire avec une très légère montée, comme un drone qui dérive à vitesse constante, et qui ralentit en douceur jusqu’à l’arrêt à la fin'],
    seq: [['0–2 s', 'The camera glides slowly forward over the foreground foliage; the leaves and red flowers sway gently in the breeze while the ship sails steadily toward the islands, its red sails full of wind and the pirate flag fluttering.', 'La caméra glisse lentement vers l’avant au-dessus du feuillage du premier plan ; les feuilles et les fleurs rouges se balancent doucement dans la brise pendant que le navire vogue tranquillement vers les îles, ses voiles rouges gonflées par le vent et le pavillon pirate qui flotte.'],
      ['2–4 s', 'The slow glide continues with a very gentle rise; sunlight sparkles on the water, the ship’s white wake foams behind it, soft mist drifts between the islands and the clouds drift slowly across the sky.', 'La lente glissade continue avec une très légère montée ; le soleil scintille sur l’eau, le sillage blanc du navire mousse derrière lui, la brume dérive doucement entre les îles et les nuages glissent lentement dans le ciel.'],
      ['4–5 s', 'The camera eases to a soft stop and holds a calm, balanced wide frame: the ship in the lower half heading for the islands, the upper third of the frame an open, calm glowing sky.', 'La caméra ralentit jusqu’à un arrêt en douceur et tient un plan large calme et équilibré : le navire dans la moitié basse, cap sur les îles, le tiers supérieur de l’image un ciel lumineux, calme et dégagé.']],
    son: ['gentle waves, a soft sea breeze, sails flapping softly and a distant seagull', 'vagues douces, légère brise marine, voiles qui claquent doucement et une mouette au loin'] },
];

const IDEES = [
  { id: 'A', titre: 'Du cahier à l’océan', dur: 4, test: 'Ouverture pour les parents (script « Encore un écran ? »).',
    scene: ['a child’s desk at golden hour: an open school notebook from which real waves spill over the edge of the desk, a tiny red-sailed ship sailing out of the page', 'le bureau d’un enfant à l’heure dorée : un cahier d’écolier ouvert d’où de vraies vagues débordent du bureau, un minuscule navire aux voiles rouges qui sort de la page'],
    cam: ['fast push-in to the notebook, then the camera drops to page level and chases the tiny ship', 'travelling avant rapide vers le cahier, puis la caméra descend au niveau de la page et poursuit le minuscule navire'],
    seq: [['0–1.5 s', 'The waves surge out of the notebook as the camera rushes in.', 'Les vagues jaillissent du cahier pendant que la caméra fonce vers lui.'],
      ['1.5–4 s', 'At page level, the camera chases the tiny ship as it races across the page and plunges off the edge of the desk on a glittering waterfall; golden sparkles burst up.', 'Au ras de la page, la caméra poursuit le minuscule navire qui file sur la page et bascule du bord du bureau sur une cascade scintillante ; des étincelles dorées jaillissent.']],
    son: ['rushing water and a magical shimmer', 'eau qui déferle et scintillement magique'] },
  { id: 'B', titre: 'La bouteille à la mer', dur: 4, test: 'Une invitation : enchaîne sur le screencast de la carte.',
    scene: ['water-level close-up of a corked glass bottle with a rolled parchment map tied with a red ribbon, floating on sunset waves, the red-sailed ship on the horizon', 'gros plan au ras de l’eau sur une bouteille bouchée contenant une carte roulée nouée d’un ruban rouge, qui flotte sur les vagues du couchant, le navire aux voiles rouges à l’horizon'],
    cam: ['camera skimming fast over the waves toward the bottle, then a quick orbit around it', 'caméra qui fonce au ras des vagues vers la bouteille, puis orbite rapide autour d’elle'],
    seq: [['0–1.5 s', 'The camera races over the glittering waves straight at the bottle.', 'La caméra file sur les vagues scintillantes droit vers la bouteille.'],
      ['1.5–4 s', 'A wave lifts the bottle as the camera whips around it; the parchment inside flares with golden light, the ship on the horizon behind.', 'Une vague soulève la bouteille pendant que la caméra tourne vivement autour ; le parchemin à l’intérieur s’illumine d’or, le navire à l’horizon derrière.']],
    son: ['waves rushing, glass clink, magical shimmer', 'vagues qui déferlent, tintement de verre, scintillement magique'] },
  { id: 'C', titre: 'À travers les nuages', dur: 4, test: 'Autre ouverture : le piqué à travers les nuages.',
    scene: ['view from high above golden sunset clouds, a round opening revealing an archipelago of small islands on a turquoise sea far below, the tiny red-sailed ship among them', 'vue de très haut au-dessus de nuages dorés au couchant, une ouverture ronde qui dévoile, tout en bas, un archipel de petites îles sur une mer turquoise, le minuscule navire aux voiles rouges parmi elles'],
    cam: ['fast FPV dive straight down through the opening in the clouds', 'drone FPV en piqué rapide droit à travers l’ouverture des nuages'],
    seq: [['0–1.5 s', 'The camera plunges into the opening, clouds streaking past the edges of the frame.', 'La caméra plonge dans l’ouverture, les nuages filant sur les bords de l’image.'],
      ['1.5–4 s', 'It bursts out under the clouds and the archipelago rushes up toward the lens; the ship sails between the islands, leaving a white wake.', 'Elle débouche sous les nuages et l’archipel monte vers l’objectif à toute vitesse ; le navire navigue entre les îles en laissant un sillage blanc.']],
    son: ['roaring wind of a dive', 'grondement du vent dans le piqué'] },
  { id: 'D', titre: 'Nuit étoilée et mer phosphorescente', dur: 4, test: 'Fin de nuit, mais en mouvement : la caméra vole avec Pi.',
    scene: ['calm night at sea under a starry sky and the milky way: the red-sailed ship with glowing lanterns on dark water, its wake glowing turquoise, Pi flying low over the water in the foreground', 'nuit calme en mer sous un ciel étoilé et la voie lactée : le navire aux voiles rouges et ses lanternes allumées sur l’eau sombre, son sillage turquoise lumineux, Pi qui vole au ras de l’eau au premier plan'],
    cam: ['fast tracking shot flying alongside Pi just above the glowing water', 'travelling rapide qui vole à côté de Pi juste au-dessus de l’eau lumineuse'],
    seq: [['0–2 s', 'The camera flies with Pi as he skims the glowing wave crests, his wingtips trailing turquoise sparkles.', 'La caméra vole avec Pi qui rase la crête des vagues lumineuses, le bout de ses ailes laissant des étincelles turquoise.'],
      ['2–4 s', 'Pi climbs past the ship’s glowing lanterns and a shooting star streaks across the starry sky.', 'Pi remonte devant les lanternes allumées du navire et une étoile filante file dans le ciel étoilé.']],
    son: ['wing beats, soft rushing water, quiet night', 'battements d’ailes, eau qui file doucement, nuit calme'] },
  { id: 'E', titre: 'Sous la surface : l’œil du Kraken', dur: 4, test: 'Transition vers le boss, avec une approche rapide sur l’œil.',
    scene: ['underwater view: the friendly purple kraken in the foreground looking up at the ship’s hull above, sunbeams through turquoise water, bubbles and small fish', 'vue sous-marine : le sympathique Kraken violet au premier plan qui regarde la coque du navire au-dessus, rayons de soleil dans l’eau turquoise, bulles et petits poissons'],
    cam: ['fast push-in toward the kraken’s eye through a cloud of bubbles', 'travelling avant rapide vers l’œil du Kraken à travers un nuage de bulles'],
    seq: [['0–1.5 s', 'The camera surges through the bubbles and a school of fish scatters past the lens.', 'La caméra fonce à travers les bulles et un banc de poissons s’éparpille devant l’objectif.'],
      ['1.5–4 s', 'The kraken’s eye snaps wide open and it flashes a mischievous grin up at the ship; a tentacle uncoils upward fast.', 'L’œil du Kraken s’ouvre d’un coup et il lance un sourire malicieux vers le navire ; un tentacule se déroule vite vers le haut.']],
    son: ['muffled underwater whoosh and bubbles', 'souffle sous-marin feutré et bulles'] },
  { id: 'F', titre: 'La tempête s’apaise', dur: 4, test: 'Après l’erreur, la lumière revient : raccord avec « Pi t’explique ».',
    scene: ['just after a storm: Pi on the wet ship’s rail in the foreground, a rainbow over the red-sailed ship, sunbeams breaking through clouds', 'juste après une tempête : Pi sur le bastingage mouillé au premier plan, un arc-en-ciel au-dessus du navire aux voiles rouges, rayons de soleil qui percent les nuages'],
    cam: ['snap zoom on Pi, then a quick rise revealing the rainbow over the ship', 'zoom sec sur Pi, puis montée rapide qui dévoile l’arc-en-ciel au-dessus du navire'],
    seq: [['0–1.5 s', 'Pi shakes his whole body, spraying glittering droplets all over the lens.', 'Pi s’ébroue de tout son corps et projette des gouttelettes scintillantes sur l’objectif.'],
      ['1.5–4 s', 'The camera rises as sunbeams sweep across the deck and the rainbow blazes over the red sails; Pi spreads his wings with a happy smile.', 'La caméra monte pendant que les rayons du soleil balaient le pont et que l’arc-en-ciel s’embrase au-dessus des voiles rouges ; Pi déploie ses ailes avec un sourire heureux.']],
    son: ['water spray, a happy parrot chirp, wind', 'gouttes projetées, petit cri joyeux de perroquet, vent'] },
  { id: 'G', titre: 'Le trésor sur la plage', dur: 4, test: 'La récompense, pour les vidéos destinées aux enfants.',
    scene: ['a tropical beach at golden hour: the young captain kneeling by an open treasure chest full of gold and gems, Pi on the lid with wings spread', 'une plage tropicale à l’heure dorée : le jeune capitaine agenouillé près d’un coffre ouvert plein d’or et de pierres, Pi sur le couvercle les ailes ouvertes'],
    cam: ['fast low orbit around the chest', 'orbite rapide et basse autour du coffre'],
    seq: [['0–1.5 s', 'The young captain throws a double handful of gold coins into the air.', 'Le jeune capitaine lance deux poignées de pièces d’or en l’air.'],
      ['1.5–4 s', 'The coins rain down glittering as the camera whips around the chest; Pi bounces and flaps on the lid, golden light bursting from inside.', 'Les pièces retombent en pluie scintillante pendant que la caméra tourne vivement autour du coffre ; Pi sautille et bat des ailes sur le couvercle, la lumière dorée jaillissant de l’intérieur.']],
    son: ['jingling coins, a happy parrot squawk, waves', 'pièces qui tintent, cri joyeux de perroquet, vagues'] },
  { id: 'H', titre: 'Une jeune capitaine à la barre', dur: 4, test: 'Variante du 6 avec l’avatar d.',
    scene: ['the young girl captain with a long braid and a mustard coat at the wooden ship’s wheel, Captain Greybeard behind her pointing at an island, Pi on his shoulder, red sails above', 'la jeune capitaine à la longue tresse et au manteau moutarde à la barre en bois, Barbe-Grise derrière elle qui montre une île, Pi sur son épaule, voiles rouges au-dessus'],
    cam: ['fast low-angle orbit around the wheel, the horizon tilting hard as the ship turns', 'orbite rapide en contre-plongée autour de la barre, l’horizon qui bascule fortement pendant que le navire vire'],
    seq: [['0–1.5 s', 'The young girl captain spins the wheel hard to the right with a fierce grin, her braid whipping in the wind.', 'La jeune capitaine fait tourner la barre à fond vers la droite avec un sourire farouche, sa tresse fouettant le vent.'],
      ['1.5–4 s', 'The ship heels over, the horizon swings across the frame, the red sails boom; Captain Greybeard points ahead and roars with laughter, Pi flapping on his shoulder.', 'Le navire gîte, l’horizon bascule à travers l’image, les voiles rouges claquent ; Barbe-Grise montre l’avant et éclate de rire, Pi battant des ailes sur son épaule.']],
    son: ['rattling wheel, sails booming, rushing water', 'barre qui cliquette, voiles qui claquent, eau qui file'] },
];

// Enchaînements en mode « Frames » : image de début + image de fin
const LIENS = [
  { id: '4-5', debut: '4', fin: '5', titre: 'Pi se pose sur l’épaule de Barbe-Grise', dur: 4, test: 'Relie l’apparition de Pi au salut en un seul mouvement rapide.',
    scene: ['on the ship at sunset, from Pi flying in the sun halo to a medium close-up of Captain Greybeard with Pi on his shoulder', 'sur le navire au coucher du soleil, de Pi en vol dans le halo du soleil au plan rapproché de Barbe-Grise avec Pi sur l’épaule'],
    cam: ['whip tilt down following Pi, then a fast push-in to the medium close-up', 'panoramique vertical éclair qui suit Pi, puis travelling avant rapide jusqu’au plan rapproché'],
    seq: [['0–2 s', 'Pi dives out of the sun and the camera whips down with him toward Captain Greybeard.', 'Pi pique hors du soleil et la caméra plonge avec lui vers Barbe-Grise.'],
      ['2–4 s', 'Pi lands on his left shoulder with a flurry of wings and the captain bursts out laughing and waves at the lens.', 'Pi se pose sur son épaule gauche dans un tourbillon d’ailes et le capitaine éclate de rire en saluant l’objectif.']],
    son: ['wing whoosh, hearty laugh, wind and waves', 'souffle d’ailes, rire sonore, vent et vagues'] },
  { id: '3-5', debut: '3', fin: '5', titre: 'Barbe-Grise se retourne', dur: 5, dos: true, test: 'Du capitaine vu de dos au salut face caméra : c’est lui qui se retourne, la caméra ne tourne pas autour de lui.',
    scene: ['on the bow at sunset, from Captain Greybeard seen from behind at the rail to a medium close-up of him facing the camera with Pi on his shoulder', 'sur la proue au coucher du soleil, de Barbe-Grise vu de dos au bastingage au plan rapproché face caméra, Pi sur l’épaule'],
    cam: ['slight dolly-in with organic handheld movement; the camera keeps its position and the captain turns around to face it', 'léger travelling avant avec un mouvement organique de caméra à l’épaule ; la caméra garde sa place et c’est le capitaine qui se retourne vers elle'],
    seq: [['0–2.5 s', 'Captain Greybeard lets go of the rope and turns around to face the camera, coat flaring in the wind.', 'Barbe-Grise lâche le cordage et se retourne face à la caméra, le manteau qui s’évase au vent.'],
      ['2.5–5 s', 'Pi shoots into the frame from above and lands on his shoulder; the captain laughs and waves at the lens.', 'Pi entre en flèche par le haut de l’image et se pose sur son épaule ; le capitaine rit et salue l’objectif.']],
    son: ['wind gust, wing whoosh, hearty laugh', 'rafale de vent, souffle d’ailes, rire sonore'] },
];

/* ---------- Assemblage du prompt (structure du guide Kling 4.0) ---------- */
const T = {
  en: { assets: '[Assets]', set: '[Overall settings]', seq: '[Sequence of events]', audio: '[Audio]',
    start: 'Start frame: the uploaded image. The video starts exactly on it; preserve its lighting, colours and painterly style, and keep every character’s face, costume and proportions strictly consistent with it from the first to the last second.',
    startPack: 'Start frame: the uploaded image. The video starts exactly on it; preserve its lighting, colours and painterly style, and keep the ship’s shape, red sails and black flag strictly consistent with it from the first to the last second.',
    frames: 'First frame and last frame: the two uploaded images. The video starts exactly on the first frame and ends exactly on the last frame; keep every character’s face, costume and proportions strictly consistent with them.',
    scene: 'Scene', style: 'Visual style: painterly cinematic hand-painted animation, exactly as in the uploaded image; warm golden light, clean frame.', cam: 'Camera', shot: 'Action-movie energy: fast, bold, motivated camera movement from the very first frame, natural motion blur. One continuous shot. Vertical 9:16.',
    shotPack: 'Calm, elegant product-shot feel: slow, steady, perfectly smooth camera movement, the landscape gently alive. One continuous shot. Vertical 9:16.',
    shotDos: 'Organic handheld camera: subtle natural sway and a slight dolly-in only; the camera stays on the same side of the character throughout. The energy comes from the wind and the character’s own movement. One continuous shot. Vertical 9:16.',
    after: 'Natural ambience only. No background music, no subtitles.' },
  fr: { assets: '[Images]', set: '[Réglages d’ensemble]', seq: '[Déroulé]', audio: '[Son]',
    start: 'Image de départ : l’image envoyée. La vidéo commence exactement sur elle ; conserver sa lumière, ses couleurs et son style peint, et garder le visage, le costume et les proportions de chaque personnage strictement identiques à l’image, de la première à la dernière seconde.',
    startPack: 'Image de départ : l’image envoyée. La vidéo commence exactement sur elle ; conserver sa lumière, ses couleurs et son style peint, et garder la forme du navire, ses voiles rouges et son pavillon noir strictement identiques à l’image, de la première à la dernière seconde.',
    frames: 'Image de début et image de fin : les deux images envoyées. La vidéo commence exactement sur l’image de début et se termine exactement sur l’image de fin ; garder le visage, le costume et les proportions de chaque personnage strictement identiques à ces images.',
    scene: 'Scène', style: 'Style visuel : animation cinématographique peinte à la main, exactement comme sur l’image envoyée ; lumière dorée et chaude, image nette et propre.', cam: 'Caméra', shot: 'Énergie de film d’action : mouvement de caméra rapide, franc et motivé dès la première image, flou de mouvement naturel. Un seul plan continu. Vertical 9:16.',
    shotPack: 'Esprit packshot, calme et élégant : mouvement de caméra lent, régulier et parfaitement fluide, le paysage doucement vivant. Un seul plan continu. Vertical 9:16.',
    shotDos: 'Caméra à l’épaule organique : léger balancement naturel et léger travelling avant seulement ; la caméra reste du même côté du personnage du début à la fin. L’énergie vient du vent et du mouvement du personnage lui-même. Un seul plan continu. Vertical 9:16.',
    after: 'Ambiance naturelle uniquement. Pas de musique de fond, pas de sous-titres.' },
};
const prompt = (p, lang, lien) => {
  const L = T[lang], k = lang === 'fr' ? 1 : 0, sep = lang === 'fr' ? ' : ' : ': ';
  return [L.assets, lien ? L.frames : p.pack ? L.startPack : L.start, '', L.set, `${L.scene}${sep}${p.scene[k]}.`, L.style, `${L.cam}${sep}${p.cam[k]}.`, p.pack ? L.shotPack : p.dos ? L.shotDos : L.shot, '',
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
<li>Réglages : format <b>9:16</b>, <b>720p</b> pour les tests (le coût s’affiche sur le bouton Generate), durée indiquée sur chaque prompt (4 s le plus souvent : les plans sont courts et montés cut, on n’en garde qu’une à deux secondes ; durée plus courte = mouvement plus dense et coût plus bas).</li>
<li>Colle le prompt (<b>« Copier EN »</b>). <b>Pas de prompt négatif</b> : le guide de Kling 4.0 déconseille les instructions négatives et ne garde que « pas de sous-titres, pas de musique de fond », déjà dans chaque prompt. Tout le reste est dit en positif (« garder les visages strictement identiques »).</li>
<li>Chaque prompt suit la structure du guide : rôle de l’image, réglages d’ensemble, déroulé minuté, son. « Un seul plan continu » empêche Kling 4.0 de découper tout seul (le multi-plan est activé par défaut).</li>
<li><b>Caméra de film d’action</b> : chaque prompt nomme un mouvement franc (drone FPV en piqué, panoramique éclair, orbite rapide, travelling avant rapide, caméra à l’épaule) et l’action démarre dès la première image. Si un visage se déforme dans un mouvement trop violent, garde le mouvement et passe la durée à 5 s.</li>
<li><b>Packshot final</b> (clip 10) : seul plan lent du lot. La caméra glisse et se pose, le paysage vit (voiles, vagues, brume, feuillage) ; l’image de départ est sans texte, car Kling déforme les lettres : titre, prix et badges se posent au montage.</li>
<li><b>Personnage vu de dos au départ</b> (clip 3, enchaînement 3 → 5) : jamais d’orbite ni de caméra qui tourne autour de lui. Léger travelling avant et caméra à l’épaule organique ; c’est le personnage qui se retourne.</li>
<li>Commence par les clips encadrés en or (<b>${ordre}</b>) : visages, main, regard caméra. S’ils tiennent, les autres passeront.</li>
<li>Les <b>enchaînements</b>, en bas : première image et dernière image dans l’onglet Frames, le modèle invente le mouvement entre les deux.</li>
</ol>
<p>Le son est généré par Kling 4.0 (ambiance seule, sans paroles) ; au montage, la voix off et les bruitages <b>real-sfx</b> le remplacent ou s’y ajoutent. Images : série ChatGPT « peinture cinématographique » du 02/12/2026 (1, 2, 8 et D en version 2) ; image 10 = l’illustration de l’écran titre du jeu sans texte, cadrée comme la couverture (<code>python tools/images-depart.py kling</code>) ; le tout dans <code>design/com/images-depart/</code>, hors git. Pour changer un prompt : <code>node tools/prompts-kling.mjs</code> après modification.</p>
<h2 style="margin-top:14px">Grille de jugement</h2>
<table><thead><tr><th>Critère</th><th>Ce qu’on regarde</th></tr></thead><tbody>
<tr><td>Identité</td><td>Le visage, la barbe, le chapeau et les couleurs restent ceux de l’image jusqu’à la dernière seconde.</td></tr>
<tr><td>Mains et ailes</td><td>Pas de doigts en trop, les ailes de Pi gardent leurs plumes et leurs couleurs.</td></tr>
<tr><td>Mouvement</td><td>Fluide, sans saccade ni déformation ; l’action demandée est jouée dans l’ordre du déroulé.</td></tr>
<tr><td>Un seul plan</td><td>Aucune coupe ajoutée par le modèle.</td></tr>
<tr><td>Style</td><td>Le rendu peint de l’image, pas un rendu photo ni un dessin plat.</td></tr>
<tr><td>Propreté</td><td>Aucun texte, aucun sous-titre, aucune musique.</td></tr>
<tr><td>Énergie</td><td>La caméra bouge franchement dès la première image ; ça se monte en cut.</td></tr>
<tr><td>Utilisable</td><td>Au moins 1,5 s d’affilée gardable au montage.</td></tr>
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
