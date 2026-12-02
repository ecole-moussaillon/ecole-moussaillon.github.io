// Prompts d'images (ChatGPT Image / GPT Image) pour les images de départ des plans Seedance de Moussaillon.
//   node tools/prompts-images.mjs   →   design/com/prompts-images.html
// Règle de Pierre : chaque prompt s'affiche en français (traduction complète) ; « Copier EN » copie la version
// anglaise, gardée dans la page dans <pre class="prompt-en" hidden>. Les images de référence s'affichent en vignettes,
// dans l'ordre où les joindre (Image 1, Image 2…). Pour changer un prompt : modifier ses textes ici et relancer.
import { writeFileSync, existsSync } from 'node:fs';
import { join, resolve, dirname, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const OUT = join(ROOT, 'design/com/prompts-images.html');
const slash = p => p.replace(/\\/g, '/');
const PC = slash(join(ROOT, 'design/com/personnage-capitaine'));
const SR = slash(join(ROOT, 'design/seedance-refs'));
const AS = slash(join(ROOT, 'assets'));
const LOTS = 'C:/Users/p.rouby/Documents/Codex/2026-10-14/referenced-chatgpt-conversation-this-is-an/outputs/archipel-indispensables';

// Références : [chemin, légende FR, légende EN]
const REF = {
  barbe: [`${PC}/1-barbe-grise/barbe-grise-buste-avec-pi.png`, 'Barbe-Grise (buste, Pi sur l’épaule)', 'Captain Greybeard (bust, Pi on his shoulder)'],
  capt: [`${PC}/2-jeune-capitaine/tetes/capt-a.png`, 'Jeune capitaine : visage et tricorne', 'young captain, face and tricorne'],
  body: [`${PC}/2-jeune-capitaine/corps/capt-body-a.png`, 'Jeune capitaine : corps en pied', 'young captain, full body'],
  victory: [`${PC}/2-jeune-capitaine/corps/capt-victory.png`, 'Jeune capitaine : saut de victoire', 'young captain, victory jump'],
  captD: [`${PC}/2-jeune-capitaine/tetes/capt-d.png`, 'Jeune capitaine, avatar d (tresse)', 'young captain, avatar d (braid)'],
  bodyD: [`${PC}/2-jeune-capitaine/corps/capt-body-d.png`, 'Avatar d : corps en pied', 'avatar d, full body'],
  piBravo: [`${PC}/3-pi-perroquet/guide-perroquet-bravo.png`, 'Pi, ailes ouvertes', 'Pi, wings open'],
  piHmm: [`${PC}/3-pi-perroquet/guide-perroquet-hmm.png`, 'Pi qui réfléchit', 'Pi thinking'],
  piRead: [`${PC}/3-pi-perroquet/guide-perroquet-lit.png`, 'Pi qui lit un parchemin', 'Pi reading a scroll'],
  piShow: [`${PC}/3-pi-perroquet/guide-perroquet-montre.png`, 'Pi qui montre de l’aile', 'Pi pointing with his wing'],
  ship: [`${SR}/ship-player-3.png`, 'Le navire aux voiles rouges', 'the red-sailed ship'],
  kraken: [`${SR}/boss-kraken.png`, 'Le Kraken', 'the kraken'],
  golden: [`${SR}/bg-sea-golden.png`, 'Mer dorée (lumière et style)', 'golden sea (light and style)'],
  storm: [`${SR}/bg-storm.png`, 'Mer d’orage', 'stormy sea'],
  port: [`${SR}/bg-port-dusk.png`, 'Port au crépuscule', 'harbour at dusk'],
  portBase: [`${SR}/port-base.png`, 'Le port vu du ciel', 'the harbour island from above'],
  horloge: [`${SR}/isle-horloge.png`, 'Île de l’horloge', 'clock-tower island'],
  jungle: [`${AS}/isle-jungle.webp`, 'Île de la jungle', 'jungle island'],
  chestC: [`${LOTS}/chest-closed.png`, 'Coffre fermé', 'closed chest'],
  chestO: [`${LOTS}/chest-open.png`, 'Coffre ouvert', 'open chest'],
};

// Style commun, ajouté à la fin de chaque prompt
const STYLE = {
  en: `Style: premium painterly 3D animated-feature look that matches the attached references exactly: warm hand-painted textures, soft golden outlines, rounded friendly shapes, a family adventure film for children aged 6 to 10. Spectacular cinematic lighting: strong golden-hour backlight, volumetric light rays, glittering water, atmospheric haze, deep layered perspective. Palette: turquoise sea, parchment cream, brass gold, navy blue, pirate red.
Characters keep exactly the faces, proportions, costumes and colours of the references. No extra characters. Friendly, never scary, no weapons pointed at anyone.
Format: vertical 9:16, the main subject inside the central area so the frame can be cropped. No text, no letters, no numbers, no logo, no watermark, no interface.`,
  fr: `Style : rendu de long métrage d’animation 3D haut de gamme, façon peinture, identique aux références jointes : textures chaleureuses peintes à la main, contours dorés doux, formes rondes et amicales, un film d’aventure familial pour enfants de 6 à 10 ans. Lumière cinématographique spectaculaire : fort contre-jour d’heure dorée, rayons de lumière volumétriques, eau scintillante, brume atmosphérique, perspective profonde en plusieurs plans. Palette : mer turquoise, crème parchemin, or laiton, bleu marine, rouge pirate.
Les personnages gardent exactement les visages, proportions, costumes et couleurs des références. Aucun personnage en plus. Amical, jamais effrayant, aucune arme pointée sur quelqu’un.
Format : vertical 9:16, le sujet principal dans la zone centrale pour pouvoir recadrer. Aucun texte, aucune lettre, aucun chiffre, aucun logo, aucun filigrane, aucune interface.`,
};

// Style des planches : lumière de studio et format paysage (pas de contre-jour ni de 9:16)
const STYLE_SHEET = {
  en: `Style: premium painterly 3D animated-feature look that matches the attached references exactly: warm hand-painted textures, soft golden outlines, rounded friendly shapes, family-friendly. The character keeps exactly the face, proportions, costume and colours of the references.
Format: horizontal 3:2 sheet, all views fully visible, nothing cropped. No text, no letters, no numbers, no labels, no logo, no watermark.`,
  fr: `Style : rendu de long métrage d’animation 3D haut de gamme, façon peinture, identique aux références jointes : textures chaleureuses peintes à la main, contours dorés doux, formes rondes et amicales, tout public. Le personnage garde exactement le visage, les proportions, le costume et les couleurs des références.
Format : planche horizontale 3:2, toutes les vues entièrement visibles, rien de coupé. Aucun texte, aucune lettre, aucun chiffre, aucune étiquette, aucun logo, aucun filigrane.`,
};

// Fiches d'identité courtes (n = numéro de l'image jointe)
const ID = {
  barbe: n => ({ en: `Captain Greybeard (Image ${n}): jovial, stocky elderly pirate, rosy cheeks, bushy white eyebrows, long white-grey braided beard with gold beads and a tiny gold anchor, navy tricorne with gold trim and a big red feather over a red bandana, navy coat with brass buttons and gold embroidery, cream ruffled shirt, brown leather bandolier with a big brass buckle, wide red sash.`,
    fr: `Le capitaine Barbe-Grise (Image ${n}) : vieux pirate jovial et trapu, joues roses, sourcils blancs broussailleux, longue barbe gris-blanc tressée avec des perles dorées et une petite ancre dorée, tricorne bleu marine bordé d’or avec une grande plume rouge sur un bandana rouge, manteau bleu marine à boutons de laiton et broderies dorées, chemise crème à jabot, baudrier de cuir brun à grosse boucle de laiton, large ceinture rouge.` }),
  pi: n => ({ en: `Pi the parrot (Image ${n}): small cheerful parrot with a bright red head, green body, blue, yellow and green wing feathers with red tips, tiny black tricorne with gold trim and a red feather, red bandana, small brass compass pendant on a leather strap, big round eyes, dark curved beak.`,
    fr: `Pi le perroquet (Image ${n}) : petit perroquet joyeux à la tête rouge vif, au corps vert, aux plumes d’ailes bleues, jaunes et vertes à bouts rouges, minuscule tricorne noir bordé d’or avec une plume rouge, bandana rouge, petit pendentif boussole en laiton sur une lanière de cuir, grands yeux ronds, bec sombre et recourbé.` }),
  kid: (f, b) => ({ en: `The young captain (face: Image ${f}, body: Image ${b}): a 10-year-old pirate kid with tousled brown hair, big brown eyes and freckles, navy tricorne with gold trim and a big red feather over a red bandana, long navy coat with gold trim and brass buttons, cream ruffled shirt, brown leather bandolier, red sash, dark brown trousers, tall brown boots.`,
    fr: `Le jeune capitaine (visage : Image ${f}, corps : Image ${b}) : un enfant pirate de 10 ans aux cheveux bruns en bataille, aux grands yeux marron et aux taches de rousseur, tricorne bleu marine bordé d’or avec une grande plume rouge sur un bandana rouge, long manteau bleu marine bordé d’or à boutons de laiton, chemise crème à jabot, baudrier de cuir brun, ceinture rouge, pantalon brun foncé, hautes bottes brunes.` }),
  ship: n => ({ en: `The ship (Image ${n}): three-masted wooden pirate ship with bright red sails, a dark wooden hull with gold trim and carvings, a black skull flag on the main mast, small red pennants, brass cannons along the side.`,
    fr: `Le navire (Image ${n}) : trois-mâts pirate en bois aux voiles rouge vif, coque de bois sombre à liserés et sculptures dorés, pavillon noir à tête de mort au grand mât, petites flammes rouges, canons de laiton le long du flanc.` }),
  kraken: n => ({ en: `The kraken (Image ${n}): giant purple cartoon kraken with big round friendly eyes, a black pirate tricorne with a gold ship's-wheel emblem and a red bandana, curling tentacles with orange suckers; grumpy but funny, never scary.`,
    fr: `Le Kraken (Image ${n}) : kraken géant violet de dessin animé aux grands yeux ronds sympathiques, tricorne pirate noir orné d’une roue de gouvernail dorée et bandana rouge, tentacules enroulés à ventouses orange ; grognon mais drôle, jamais effrayant.` }),
};

const T = (en, fr) => ({ en, fr });

// ---------- Étape 0 : planches de personnages (à faire en premier, elles servent ensuite de références) ----------
const PLANCHES = [
  { id: '0a', sheet: true, titre: 'Planche de Barbe-Grise en pied, sans Pi', but: 'Le seul Barbe-Grise existant est un buste avec Pi sur l’épaule. Cette planche permet de le montrer en pied, de dos ou de profil, et seul avant l’apparition de Pi.',
    refs: ['barbe'], ids: [ID.barbe(1)],
    text: T(`Character model sheet of Captain Greybeard, full body, WITHOUT the parrot: remove Pi from his shoulder completely. Four views side by side on a plain warm parchment background, same scale, neutral standing pose: front, three-quarter, side profile, back. Below the coat show dark trousers and brown leather boots with brass buckles, and a brass-hilted cutlass in its scabbard at his hip. Even soft studio light, no shadows on the background, no labels.`,
      `Planche de personnage du capitaine Barbe-Grise, en pied, SANS le perroquet : retirer complètement Pi de son épaule. Quatre vues côte à côte sur un simple fond parchemin chaud, à la même échelle, en pose debout neutre : face, trois-quarts, profil, dos. Sous le manteau, montrer un pantalon sombre et des bottes de cuir brun à boucles de laiton, et un sabre à garde de laiton dans son fourreau à la hanche. Lumière de studio douce et égale, aucune ombre sur le fond, aucune étiquette.`) },
  { id: '0b', sheet: true, titre: 'Planche du jeune capitaine en pied, avec son tricorne', but: 'Le corps en pied existant est tête nue. Cette planche réunit le visage avec le chapeau et le corps entier.',
    refs: ['capt', 'body'], ids: [ID.kid(1, 2)],
    text: T(`Character model sheet of the young captain, full body, wearing his tricorne exactly as in Image 1, outfit exactly as in Image 2. Four views side by side on a plain warm parchment background, same scale: front, three-quarter, side profile, back, plus one small extra pose of him running. Even soft studio light, no labels.`,
      `Planche de personnage du jeune capitaine, en pied, coiffé de son tricorne exactement comme sur l’Image 1, tenue exactement comme sur l’Image 2. Quatre vues côte à côte sur un simple fond parchemin chaud, à la même échelle : face, trois-quarts, profil, dos, plus une petite pose supplémentaire où il court. Lumière de studio douce et égale, aucune étiquette.`) },
  { id: '0c', sheet: true, titre: 'Planche de Pi en vol', but: 'Pi n’existe que posé. Pour son apparition spectaculaire, il faut ses ailes en vol.',
    refs: ['piBravo', 'piShow'], ids: [ID.pi(1)],
    text: T(`Character model sheet of Pi the parrot in flight, exactly the same design as Images 1 and 2. Five poses on a plain warm parchment background, same scale: wings fully raised, wings fully down, gliding with wings spread wide, diving toward the viewer, landing with feet forward and wings braking. Feathers clearly readable, even soft studio light, no labels.`,
      `Planche de personnage de Pi le perroquet en vol, exactement le même dessin que sur les Images 1 et 2. Cinq poses sur un simple fond parchemin chaud, à la même échelle : ailes complètement levées, ailes complètement baissées, en vol plané ailes grandes ouvertes, en piqué vers le spectateur, à l’atterrissage pattes en avant et ailes qui freinent. Plumes bien lisibles, lumière de studio douce et égale, aucune étiquette.`) },
  { id: '0d', sheet: true, titre: 'Planche du navire sous tous les angles', but: 'Le navire n’existe que de profil. Les plans vus de face, de dessus ou depuis le pont en ont besoin.',
    refs: ['ship'], ids: [ID.ship(1)],
    text: T(`Model sheet of the red-sailed pirate ship, exactly the same design as Image 1. Five views on a plain warm parchment background: front view of the bow with the figurehead, three-quarter front, stern with the captain's cabin windows, top-down view, and the main deck seen from the quarterdeck with the wooden ship's wheel. Even soft light, no water, no labels.`,
      `Planche du navire aux voiles rouges, exactement le même dessin que sur l’Image 1. Cinq vues sur un simple fond parchemin chaud : la proue vue de face avec sa figure de proue, trois-quarts avant, la poupe avec les fenêtres de la cabine du capitaine, vue de dessus, et le pont principal vu depuis le gaillard d’arrière avec la barre en bois. Lumière douce et égale, pas d’eau, aucune étiquette.`) },
];

// ---------- La séquence principale : l'ouverture ----------
const SEQUENCE = [
  { id: 1, titre: 'Le navire sur la mer', anim: 'Vue de drone : la caméra descend lentement vers le navire qui file, le sillage s’allonge, les îles grandissent à l’horizon.',
    refs: ['ship', 'golden', 'horloge'], ids: [ID.ship(1)],
    text: T(`Epic high aerial view at golden hour. The red-sailed ship sails across a vast turquoise sea in the lower half of the frame, seen from above at three-quarter angle, cutting a long curving white wake. Sun glitter sparkles on the water like gold dust; light and colours as in Image 2. Far away near the top, a scattering of small tropical islands rises from a soft haze, one with a stone clock tower like Image 3. A few soft clouds cast shadows on the sea. A tiny flock of seagulls glides below the camera. Grand sense of scale and freedom.`,
      `Vue aérienne spectaculaire, haute, à l’heure dorée. Le navire aux voiles rouges file sur une vaste mer turquoise dans la moitié basse de l’image, vu d’en haut et de trois-quarts, en traçant un long sillage blanc courbe. Le soleil fait scintiller l’eau comme de la poussière d’or ; lumière et couleurs comme sur l’Image 2. Au loin vers le haut, un semis de petites îles tropicales sort d’une brume douce, dont une avec une tour d’horloge en pierre comme sur l’Image 3. Quelques nuages doux projettent leur ombre sur la mer. Une petite volée de mouettes plane sous la caméra. Grande impression d’espace et de liberté.`) },
  { id: 2, titre: 'La proue fend la vague', anim: 'Au ras de l’eau : la proue fonce vers la caméra, la vague explose en gerbe dorée, les voiles passent au-dessus de nous.',
    refs: ['ship', 'golden'], ids: [ID.ship(1)],
    text: T(`Dramatic water-level low angle, the camera almost touching the waves. The bow of the red-sailed ship charges straight toward the viewer and splits a big wave; a huge crown of spray bursts up, every droplet glowing in the golden backlight. The carved figurehead and the bowsprit point over the camera, the red sails tower above against a glowing sky, ropes taut. Sun flare behind the foremast. Feeling of speed and power.`,
      `Contre-plongée spectaculaire au ras de l’eau, la caméra touchant presque les vagues. La proue du navire aux voiles rouges fonce droit vers le spectateur et fend une grosse vague ; une immense couronne d’écume jaillit, chaque gouttelette brillant dans le contre-jour doré. La figure de proue sculptée et le beaupré passent au-dessus de la caméra, les voiles rouges s’élèvent haut contre un ciel lumineux, cordages tendus. Halo de soleil derrière le mât de misaine. Impression de vitesse et de puissance.`) },
  { id: 3, titre: 'Le capitaine dévoilé', anim: 'La voile qui masque le premier plan s’envole sous le vent : Barbe-Grise apparaît en contre-jour, puis se tourne vers nous avec un grand sourire.',
    refs: ['barbe', 'ship'], ids: [ID.barbe(1), ID.ship(2)], note: 'Avec la planche 0a, joindre aussi la planche (Barbe-Grise en pied, sans Pi).',
    text: T(`On the bow of the ship, at sunset. In the foreground, a huge red sail ripples in the wind, out of focus, and hides the left half of the frame. In the revealed right half, Captain Greybeard stands at the bow rail, seen from behind in three-quarter view, one hand on a rope, gazing at the horizon, silhouetted against the low sun with a brilliant golden rim light on his beard braids, red feather and coat tails blowing in the wind. Pi is NOT on his shoulder in this image. The sea glitters ahead. Mysterious, heroic, a reveal about to happen.`,
      `Sur la proue du navire, au coucher du soleil. Au premier plan, une immense voile rouge ondule au vent, floue, et cache la moitié gauche de l’image. Dans la moitié droite dévoilée, le capitaine Barbe-Grise se tient au bastingage de la proue, vu de dos et de trois-quarts, une main sur un cordage, le regard vers l’horizon, en silhouette contre le soleil bas, avec un liseré doré éclatant sur les tresses de sa barbe, la plume rouge et les pans du manteau qui volent au vent. Pi n’est PAS sur son épaule dans cette image. La mer scintille devant lui. Mystérieux, héroïque, une révélation sur le point d’arriver.`) },
  { id: 4, titre: 'L’apparition de Pi', anim: 'Pi jaillit du soleil, plonge vers la caméra dans une traînée d’étincelles, puis remonte et vire vers le capitaine.',
    refs: ['piBravo', 'piShow', 'barbe'], ids: [ID.pi(1), ID.barbe(3)], note: 'Avec la planche 0c, joindre aussi la planche (Pi en vol).',
    text: T(`Pi the parrot bursts out of the blazing sun, flying straight toward the viewer, wings spread wide and feathers fanned, beak open in a joyful squawk. A trail of golden sparkles and two or three loose feathers swirl behind him; the sun forms a radiant halo around his silhouette. Below, small in the frame, Captain Greybeard stands at the bow rail with his arm raised toward Pi, laughing, red sails and sea behind. Magical, joyful, a hero's entrance.`,
      `Pi le perroquet jaillit du soleil éclatant et vole droit vers le spectateur, ailes grandes ouvertes et plumes déployées en éventail, bec ouvert dans un cri joyeux. Une traînée d’étincelles dorées et deux ou trois plumes détachées tourbillonnent derrière lui ; le soleil forme un halo rayonnant autour de sa silhouette. En bas, petit dans l’image, le capitaine Barbe-Grise se tient au bastingage de la proue, le bras levé vers Pi, en riant, avec les voiles rouges et la mer derrière. Magique, joyeux, une entrée de héros.`) },
  { id: 5, titre: 'Barbe-Grise et Pi : « Ohé, moussaillon ! »', anim: 'Pi se pose sur l’épaule, Barbe-Grise salue la caméra et lance sa réplique.',
    refs: ['barbe', 'ship'], ids: [ID.barbe(1), ID.pi(1)],
    text: T(`Medium close-up on the bow, warm sunset. Captain Greybeard, exactly as in Image 1, waves his right hand at the viewer with a huge welcoming laugh, eyes crinkled. Pi has just landed on his left shoulder, wings still half open, feathers ruffled by the landing. Behind them, the red sails glow with backlight and the sea shimmers out of focus; a few golden sparkles from Pi's flight still float in the air. Warm, welcoming, as if greeting a new sailor.`,
      `Plan rapproché sur la proue, coucher de soleil chaud. Le capitaine Barbe-Grise, exactement comme sur l’Image 1, salue le spectateur de la main droite avec un grand rire accueillant, les yeux plissés. Pi vient de se poser sur son épaule gauche, ailes encore entrouvertes, plumes ébouriffées par l’atterrissage. Derrière eux, les voiles rouges brillent en contre-jour et la mer miroite, floue ; quelques étincelles dorées laissées par le vol de Pi flottent encore dans l’air. Chaleureux, accueillant, comme pour saluer un nouveau marin.`) },
  { id: 6, titre: 'Le jeune capitaine prend la barre', anim: 'L’enfant tourne la barre d’un geste décidé, Barbe-Grise pointe l’horizon, le navire vire.',
    refs: ['capt', 'body', 'barbe', 'ship'], ids: [ID.kid(1, 2), ID.barbe(3), ID.ship(4)], note: 'Avec les planches 0b et 0d, les joindre aussi. Variante : avatar d (tresse) ou b, voir les idées en plus.',
    text: T(`Heroic low angle on the quarterdeck. The young captain grips the big wooden ship's wheel with both hands, chin up, determined grin, coat and red feather snapping in the wind. Just behind him, Captain Greybeard leans in and points his whole arm toward the horizon, Pi on his shoulder. Above them, the red sails fill the sky, full of wind, with golden light pouring through them. Ahead, past the bow, a tropical island glows in the haze. The kid is the hero of the frame.`,
      `Contre-plongée héroïque sur le gaillard d’arrière. Le jeune capitaine empoigne à deux mains la grande barre en bois, menton levé, sourire décidé, le manteau et la plume rouge claquant au vent. Juste derrière lui, le capitaine Barbe-Grise se penche et tend tout le bras vers l’horizon, Pi sur l’épaule. Au-dessus d’eux, les voiles rouges gonflées de vent remplissent le ciel, traversées par la lumière dorée. Devant, au-delà de la proue, une île tropicale brille dans la brume. L’enfant est le héros de l’image.`) },
  { id: 7, titre: 'Le Kraken surgit', anim: 'La mer se soulève, les tentacules jaillissent autour du navire, le Kraken ouvre de grands yeux grognons.',
    refs: ['kraken', 'ship', 'storm'], ids: [ID.kraken(1), ID.ship(2)],
    text: T(`Stormy sea under purple and orange clouds like Image 3, rain slanting, a lightning bolt in the distance. The kraken erupts from the waves right beside the red-sailed ship, towering three times higher than the main mast, water cascading off its head and hat. Giant tentacles curl up around the ship on both sides, framing it. The kraken wears a grumpy, comic frown, more funny than frightening. Low camera angle from the waves, huge splashes in the foreground. Epic scale.`,
      `Mer d’orage sous des nuages violets et orange comme sur l’Image 3, pluie oblique, un éclair au loin. Le Kraken jaillit des vagues juste à côté du navire aux voiles rouges, trois fois plus haut que le grand mât, l’eau ruisselant de sa tête et de son chapeau. Des tentacules géants s’enroulent autour du navire des deux côtés et l’encadrent. Le Kraken fait une moue grognonne et comique, plus drôle qu’effrayante. Caméra basse au ras des vagues, énormes éclaboussures au premier plan. Échelle épique.`) },
  { id: 8, titre: 'Touché !', anim: 'Le canon tire, le boulet rebondit sur le chapeau du Kraken dans une gerbe d’étincelles, le Kraken coule pour de rire.',
    refs: ['capt', 'body', 'kraken', 'ship'], ids: [ID.kid(1, 2), ID.kraken(3), ID.ship(4)],
    text: T(`On the rain-soaked deck in the storm. In the foreground, the young captain, soaked and grinning, has just pulled the cord of a brass cannon: a burst of orange flame and white smoke blasts out toward the kraken. The cannonball flies toward the kraken in the background, which looks at it cross-eyed with a comic "uh-oh" face. Lightning lights the scene blue-white, rain drops glitter in the flash. Fun, triumphant, cartoon action, nobody hurt.`,
      `Sur le pont trempé, dans la tempête. Au premier plan, le jeune capitaine, trempé et souriant, vient de tirer le cordon d’un canon de laiton : une gerbe de flammes orange et de fumée blanche jaillit vers le Kraken. Le boulet vole vers le Kraken à l’arrière-plan, qui le regarde en louchant avec une tête comique de « oh oh ». Un éclair illumine la scène en blanc bleuté, les gouttes de pluie scintillent dans le flash. Drôle, triomphant, action de dessin animé, personne n’est blessé.`) },
  { id: 9, titre: 'Pi t’explique', anim: 'Dans la cabine, Pi se tapote le bec, lit le parchemin, puis montre la solution de l’aile en regardant la caméra.',
    refs: ['piRead', 'piShow', 'piHmm'], ids: [ID.pi(1)],
    text: T(`The captain's cabin at dusk, cosy and warm. A big wooden desk covered with a parchment sea chart, a brass compass, an inkwell with a quill and a small brass spyglass. A lantern glows at frame left, a round porthole behind shows the golden sunset sea. Pi stands on the desk, holding an unrolled parchment scroll as in Image 1, looking at the viewer with a kind, reassuring smile, about to explain. The scroll shows only faint inked drawings of a ship and stars. Soft dust motes float in the lantern light.`,
      `La cabine du capitaine au crépuscule, douillette et chaude. Un grand bureau en bois couvert d’une carte marine sur parchemin, d’une boussole de laiton, d’un encrier avec une plume et d’une petite longue-vue de laiton. Une lanterne luit à gauche de l’image, un hublot rond derrière montre la mer dorée du couchant. Pi se tient sur le bureau, tenant un parchemin déroulé comme sur l’Image 1, et regarde le spectateur avec un sourire gentil et rassurant, prêt à expliquer. Le parchemin ne montre que de légers dessins à l’encre d’un navire et d’étoiles. De fines poussières flottent dans la lumière de la lanterne.`) },
  { id: 10, titre: 'Cap sur l’archipel (plan final)', anim: 'La caméra monte et recule, le navire file vers les îles ; le haut de l’image reste libre pour le titre et le prix.',
    refs: ['ship', 'golden', 'horloge', 'jungle'], ids: [ID.ship(1)],
    text: T(`Wide aerial view at sunset. The red-sailed ship is small in the lower third of the frame, sailing toward an archipelago of many small tropical islands scattered across a golden sea, light as in Image 2; one has a stone clock tower like Image 3, another a lush jungle like Image 4. A long white wake trails behind the ship. The upper 40 percent of the frame is clean glowing sky with soft warm gradients, no birds, no clouds crossing it, kept empty for a title. Majestic, peaceful, an invitation to adventure.`,
      `Vue aérienne large au coucher du soleil. Le navire aux voiles rouges est petit dans le tiers inférieur de l’image et vogue vers un archipel de nombreuses petites îles tropicales éparpillées sur une mer dorée, lumière comme sur l’Image 2 ; l’une porte une tour d’horloge en pierre comme sur l’Image 3, une autre une jungle luxuriante comme sur l’Image 4. Un long sillage blanc suit le navire. Les 40 % du haut de l’image sont un ciel lumineux et dégagé aux dégradés chauds et doux, sans oiseau ni nuage qui le traverse, laissé vide pour un titre. Majestueux, paisible, une invitation à l’aventure.`) },
];

// ---------- Idées en plus : d'autres choix ----------
const IDEES = [
  { id: 'A', titre: 'Du cahier à l’océan', pitch: 'Pour les parents : les devoirs deviennent l’aventure. Un cahier d’écolier sur un bureau, la marge se change en vagues et le navire sort de la page. Ouverture très forte pour le script « Encore un écran ? ».',
    anim: 'Les lignes du cahier ondulent et deviennent des vagues ; le petit navire sort de la page et grandit.',
    refs: ['ship', 'golden'], ids: [ID.ship(1)],
    text: T(`A child's desk in a warm bedroom at golden hour, sunlight through a window. An open French school notebook with blue lined pages, a pencil and an eraser beside it. Magic is happening: the blue lines of the page ripple and turn into real turquoise waves spilling over the edge of the desk, and a tiny red-sailed ship, like Image 1, sails out of the page on them, sails full, leaving a little wake of foam. Pencil doodles of numbers on the page are blurred and unreadable. Golden sparkles float above the notebook. Wonder and everyday life mixed.`,
      `Le bureau d’un enfant dans une chambre chaleureuse à l’heure dorée, le soleil entre par une fenêtre. Un cahier d’écolier français ouvert aux pages à lignes bleues, un crayon et une gomme à côté. La magie opère : les lignes bleues de la page ondulent et deviennent de vraies vagues turquoise qui débordent du bureau, et un minuscule navire aux voiles rouges, comme sur l’Image 1, sort de la page sur ces vagues, voiles gonflées, en laissant un petit sillage d’écume. Les griffonnages de chiffres au crayon sur la page sont flous et illisibles. Des étincelles dorées flottent au-dessus du cahier. Émerveillement et quotidien mêlés.`) },
  { id: 'B', titre: 'La bouteille à la mer', pitch: 'Une invitation : la bouteille arrive vers la caméra, s’ouvre, la carte de l’archipel se déroule. Bon raccord vers le screencast de la carte.',
    anim: 'La bouteille flotte vers nous, le bouchon saute, le parchemin se déroule et laisse s’échapper des étincelles.',
    refs: ['golden', 'ship'], ids: [ID.ship(2)],
    text: T(`Water-level close-up at sunset. A glass bottle with a cork, a rolled parchment map tied with a red ribbon inside, floats toward the viewer on gentle turquoise waves, glowing softly from within. Sun glitter dances around it. Far behind, out of focus, the red-sailed ship of Image 2 sails on the horizon. Intimate, mysterious, an invitation.`,
      `Gros plan au ras de l’eau au coucher du soleil. Une bouteille de verre bouchée, contenant une carte sur parchemin roulée et nouée d’un ruban rouge, flotte vers le spectateur sur de douces vagues turquoise, en brillant doucement de l’intérieur. Des reflets de soleil dansent autour d’elle. Loin derrière, flou, le navire aux voiles rouges de l’Image 2 vogue à l’horizon. Intime, mystérieux, une invitation.`) },
  { id: 'C', titre: 'À travers les nuages', pitch: 'Autre ouverture : la caméra plonge dans un trou de nuages et découvre tout l’archipel d’un coup. Effet « waouh » garanti, et les 15 îles sont visibles.',
    anim: 'La caméra traverse les nuages en piqué ; l’archipel et le navire apparaissent en dessous.',
    refs: ['portBase', 'horloge', 'jungle', 'ship'], ids: [ID.ship(4)],
    text: T(`Breathtaking view from high above a sea of golden sunset clouds. In the centre, a wide round opening in the clouds reveals, far below, a turquoise sea dotted with about fifteen small tropical islands of different shapes: a harbour island like Image 1, a clock-tower island like Image 2, a jungle island like Image 3, sandy atolls and rocky islets. The tiny red-sailed ship of Image 4 sails between them, leaving a white wake. Light rays pour down through the opening. Vertigo and wonder.`,
      `Vue à couper le souffle depuis très haut au-dessus d’une mer de nuages dorés au coucher du soleil. Au centre, une large ouverture ronde dans les nuages dévoile, très bas, une mer turquoise parsemée d’une quinzaine de petites îles tropicales de formes différentes : une île portuaire comme sur l’Image 1, une île à tour d’horloge comme sur l’Image 2, une île de jungle comme sur l’Image 3, des atolls de sable et des îlots rocheux. Le minuscule navire aux voiles rouges de l’Image 4 navigue entre elles en laissant un sillage blanc. Des rayons de lumière descendent par l’ouverture. Vertige et émerveillement.`) },
  { id: 'D', titre: 'Nuit d’étoiles et mer phosphorescente', pitch: 'Version nocturne du plan final, très spectaculaire et apaisante : parfaite pour l’argument « une session courte, puis au lit ».',
    anim: 'Le navire glisse, le sillage s’illumine en turquoise, une étoile filante traverse le ciel.',
    refs: ['ship', 'piHmm'], ids: [ID.ship(1), ID.pi(2)],
    text: T(`Calm night at sea under a sky full of stars and a soft milky way. The red-sailed ship glides across black-blue water, its lanterns glowing warm orange; its wake and the crests of the small waves shine with bright turquoise bioluminescence. Pi sits on a lantern at the stern, eyes half closed, sleepy and content. The upper half of the frame is a starry sky with one shooting star, otherwise clear for a title. Peaceful, magical, a goodnight feeling.`,
      `Nuit calme en mer sous un ciel plein d’étoiles et une douce voie lactée. Le navire aux voiles rouges glisse sur une eau bleu-noir, ses lanternes brillant d’un orange chaud ; son sillage et la crête des petites vagues luisent d’une phosphorescence turquoise vive. Pi est assis sur une lanterne à la poupe, les yeux mi-clos, endormi et content. La moitié haute de l’image est un ciel étoilé avec une seule étoile filante, dégagé par ailleurs pour un titre. Paisible, magique, une ambiance de bonne nuit.`) },
  { id: 'E', titre: 'Sous la surface : l’œil du Kraken', pitch: 'Transition vers le boss : vue sous l’eau, le navire en ombre chinoise au-dessus, l’œil du Kraken qui cligne. Drôle et intrigant.',
    anim: 'L’œil cligne, des bulles montent, un tentacule s’enroule doucement vers la coque.',
    refs: ['kraken', 'ship'], ids: [ID.kraken(1), ID.ship(2)],
    text: T(`Underwater view looking up. Shafts of golden sunlight pierce the turquoise water from the surface, where the dark silhouette of the red-sailed ship's hull floats. In the foreground, the huge round friendly eye of the purple kraken of Image 1, its hat brim just visible, peeks up at the ship with a mischievous look. A tentacle with orange suckers curls gently upward; bubbles and small fish swirl around. Playful suspense, not scary.`,
      `Vue sous-marine vers le haut. Des faisceaux de soleil doré traversent l’eau turquoise depuis la surface, où flotte la silhouette sombre de la coque du navire aux voiles rouges. Au premier plan, l’énorme œil rond et sympathique du Kraken violet de l’Image 1, le bord de son chapeau tout juste visible, guette le navire d’un air malicieux. Un tentacule à ventouses orange s’enroule doucement vers le haut ; des bulles et de petits poissons tourbillonnent autour. Suspense joueur, pas effrayant.`) },
  { id: 'F', titre: 'La tempête s’apaise', pitch: 'Métaphore de l’erreur expliquée : après la tempête, la lumière revient, un arc-en-ciel, Pi s’ébroue. Raccord idéal avec « Pi t’explique ».',
    anim: 'Les nuages s’ouvrent, les rayons balaient la mer, Pi secoue ses plumes mouillées.',
    refs: ['ship', 'piBravo', 'storm'], ids: [ID.ship(1), ID.pi(2)],
    text: T(`Just after a storm. Dark purple clouds like Image 3 are breaking apart, and broad rays of golden sunlight sweep across the calming sea. A bright rainbow arches over the red-sailed ship, whose wet sails and deck shine. In the foreground on the ship's rail, Pi shakes the water off his feathers in a spray of glittering droplets, eyes squeezed shut, happy. Relief, hope, warmth after the storm.`,
      `Juste après une tempête. Des nuages violets sombres comme sur l’Image 3 se déchirent, et de larges rayons de soleil doré balaient la mer qui se calme. Un arc-en-ciel éclatant s’arrondit au-dessus du navire aux voiles rouges, dont les voiles et le pont mouillés brillent. Au premier plan, sur le bastingage, Pi s’ébroue dans une gerbe de gouttelettes scintillantes, les yeux plissés, heureux. Soulagement, espoir, chaleur après l’orage.`) },
  { id: 'G', titre: 'Le trésor sur la plage', pitch: 'La récompense : le jeune capitaine ouvre le coffre, la lumière dorée éclaire son visage. Pour les vidéos destinées aux enfants.',
    anim: 'Le couvercle s’ouvre, l’or déborde, l’enfant saute de joie.',
    refs: ['capt', 'body', 'chestO', 'piBravo'], ids: [ID.kid(1, 2), ID.pi(4)],
    text: T(`A small tropical beach at golden hour, white sand, palm trees, turquoise water. The young captain kneels behind the open treasure chest of Image 3, overflowing with gold doubloons and red and blue gems; warm golden light from inside the chest lights his amazed face from below. Pi lands on the edge of the lid, wings spread as in Image 4. Coins sparkle in the sand. Pure joy and reward.`,
      `Une petite plage tropicale à l’heure dorée, sable blanc, palmiers, eau turquoise. Le jeune capitaine est agenouillé derrière le coffre au trésor ouvert de l’Image 3, qui déborde de doublons d’or et de pierres rouges et bleues ; une lumière dorée et chaude venue du coffre éclaire son visage émerveillé par en dessous. Pi se pose sur le bord du couvercle, ailes ouvertes comme sur l’Image 4. Des pièces scintillent dans le sable. Joie pure et récompense.`) },
  { id: 'H', titre: 'Une jeune capitaine à la barre', pitch: 'Variante du plan 6 avec l’avatar d (tresse brune, manteau moutarde) : montrer que le jeu s’adresse aux filles comme aux garçons. On peut faire de même avec l’avatar b.',
    anim: 'Comme le plan 6 : elle tourne la barre, Barbe-Grise pointe l’horizon.',
    refs: ['captD', 'bodyD', 'barbe', 'ship'], ids: [ID.barbe(3), ID.ship(4)],
    text: T(`Heroic low angle on the quarterdeck. The young captain of Images 1 and 2, a 10-year-old girl with a long brown braid, exactly the same face, hat and mustard coat as the references, grips the big wooden ship's wheel with both hands, chin up, determined grin, braid and coat flying in the wind. Just behind her, Captain Greybeard leans in and points toward the horizon, Pi on his shoulder. Red sails full of wind and golden light above them, a tropical island glowing ahead. She is the hero of the frame.`,
      `Contre-plongée héroïque sur le gaillard d’arrière. La jeune capitaine des Images 1 et 2, une fille de 10 ans à la longue tresse brune, avec exactement le même visage, le même chapeau et le même manteau moutarde que les références, empoigne à deux mains la grande barre en bois, menton levé, sourire décidé, la tresse et le manteau volant au vent. Juste derrière elle, le capitaine Barbe-Grise se penche et montre l’horizon, Pi sur l’épaule. Au-dessus d’eux, les voiles rouges gonflées de vent et la lumière dorée ; devant, une île tropicale qui brille. Elle est l’héroïne de l’image.`) },
];

/* ---------- Assemblage ---------- */
const promptText = (it, lang) => {
  const head = lang === 'fr' ? 'Images jointes :' : 'Attached images:';
  const refs = it.refs.map((r, k) => `Image ${k + 1} — ${REF[r][lang === 'fr' ? 1 : 2]}`);
  const ids = (it.ids || []).map(x => x[lang]);
  return [head, ...refs, '', ...ids, ...(ids.length ? [''] : []), it.text[lang], '', (it.sheet ? STYLE_SHEET : STYLE)[lang]].join('\n');
};
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const fileUrl = p => 'file:///' + encodeURI(p);
const rel = p => p.startsWith(slash(ROOT)) ? relative(dirname(OUT), p).replace(/\\/g, '/') : fileUrl(p);
const missing = Object.entries(REF).filter(([, [p]]) => !existsSync(p)).map(([k]) => k);
if (missing.length) console.warn('Références introuvables :', missing.join(', '));

const card = (it, label) => `<section class="scene" id="img-${it.id}">
  <div class="scene-header"><input type="checkbox" data-scene="${it.id}" aria-label="Image ${it.id} faite"><div class="scene-num">${esc(it.id)}.</div>
    <div><div class="scene-desc">${esc(it.titre)}</div>
    ${it.pitch ? `<div class="pitch">${esc(it.pitch)}</div>` : ''}
    <div class="use">${it.anim ? `<b>Ensuite dans Seedance :</b> ${esc(it.anim)}` : `<b>Pourquoi :</b> ${esc(it.but)}`}</div>
    ${it.note ? `<div class="use">${esc(it.note)}</div>` : ''}</div></div>
  <div class="refs">${it.refs.map((r, k) => `<a class="ref" href="${esc(fileUrl(REF[r][0]))}" target="_blank" rel="noopener" title="${esc(REF[r][0].replace(/\//g, '\\'))}">
    <img src="${esc(rel(REF[r][0]))}" alt="" loading="lazy"><b>Image ${k + 1}</b><span>${esc(REF[r][1])}</span><code>${esc(REF[r][0].replace(/\//g, '\\'))}</code></a>`).join('')}</div>
  <div class="prompt-block">
    <div class="prompt-label"><span>${esc(label)}</span><button class="copy-btn" type="button">Copier EN</button></div>
    <pre class="prompt-fr">${esc(promptText(it, 'fr'))}</pre>
    <pre class="prompt-en" hidden>${esc(promptText(it, 'en'))}</pre>
  </div>
</section>`;

const html = `<!doctype html>
<html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Images de départ Moussaillon</title>
<style>
:root{--bg:#0b2230;--panel:#12303f;--panel-2:#0f2836;--border:rgba(243,213,140,.2);--text:#e9f3ee;--dim:#a9c2c5;--accent:#f3d58c;--done:#5cbf86}
*{box-sizing:border-box}
body{margin:0;background:var(--bg);color:var(--text);font:15px/1.55 system-ui,-apple-system,'Segoe UI',sans-serif;padding:28px 16px 80px}
.container{max-width:1000px;margin:0 auto}
h1{font:600 30px/1.1 Georgia,serif;margin:0 0 4px;color:var(--accent)}
h2{font:600 22px Georgia,serif;color:var(--accent);margin:36px 0 6px}
.intro{color:var(--dim);font-size:14px;margin:0 0 14px}
.subtitle{color:var(--dim);font-size:14px;margin-bottom:24px}
.howto,details.style-prefix{background:var(--panel);border:1px solid var(--border);border-radius:10px;padding:14px 18px;font-size:14px;color:var(--dim);margin-bottom:20px}
.howto p{margin:0 0 6px}
.howto ol{margin:4px 0 6px;padding-left:22px}
details.style-prefix summary{cursor:pointer;font-weight:600;color:var(--accent)}
pre{margin:12px 0 0;padding:14px;background:var(--panel-2);border-radius:6px;font:12.5px/1.5 Consolas,'SF Mono',monospace;white-space:pre-wrap;color:var(--text);overflow-wrap:anywhere}
.scene{background:var(--panel);border:1px solid var(--border);border-radius:12px;padding:18px 20px;margin-bottom:18px}
.scene-header{display:flex;gap:12px;align-items:flex-start;margin-bottom:12px}
.scene-header input{width:20px;height:20px;margin-top:3px;accent-color:var(--done);flex:none;cursor:pointer}
.scene-num{font-size:20px;font-weight:700;color:var(--accent);min-width:34px}
.scene-desc{font-size:17px;font-weight:600}
.pitch{font-size:14px;margin:2px 0}
.use{font-size:13px;color:var(--dim)}
.use b{color:var(--text);font-weight:600}
.scene.done .scene-desc{text-decoration:line-through;color:var(--dim)}
.refs{display:grid;grid-template-columns:repeat(auto-fill,minmax(130px,1fr));gap:8px;margin-bottom:12px}
.ref{display:flex;flex-direction:column;gap:2px;background:var(--panel-2);border:1px solid var(--border);border-radius:8px;padding:6px;color:var(--text);text-decoration:none;font-size:12px;min-width:0}
.ref img{width:100%;aspect-ratio:1;object-fit:contain;background:repeating-conic-gradient(#1d4152 0 25%,#173847 0 50%) 0 0/16px 16px;border-radius:4px}
.ref b{color:var(--accent)}
.ref code{font-size:10px;color:var(--dim);overflow-wrap:anywhere}
.prompt-block{background:var(--panel-2);border:1px solid var(--border);border-radius:8px;overflow:hidden}
.prompt-label{display:flex;justify-content:space-between;align-items:center;gap:10px;padding:8px 14px;border-bottom:1px solid var(--border);font-size:12px;color:var(--dim);text-transform:uppercase;letter-spacing:.05em}
.copy-btn{background:var(--accent);color:var(--bg);border:0;border-radius:5px;padding:6px 12px;font:600 12px system-ui,sans-serif;cursor:pointer;flex:none}
.copy-btn.copied{background:var(--done)}
.prompt-block pre{margin:0;border-radius:0}
</style></head><body><div class="container">
<h1>Moussaillon : images de départ</h1>
<div class="subtitle">Prompts ChatGPT Image (GPT Image) · ${PLANCHES.length} planches de personnages · ${SEQUENCE.length} images pour la séquence d’ouverture · ${IDEES.length} idées en plus · format 9:16</div>
<div class="howto">
<ol>
<li>Dans ChatGPT, joins les images de référence <b>dans l’ordre indiqué</b> (Image 1, Image 2…). Clique sur une vignette pour ouvrir l’original en pleine définition ; le chemin du fichier est écrit dessous.</li>
<li>Clique sur <b>« Copier EN »</b> et colle le prompt tel quel. Le texte français affiché est sa traduction complète, pour validation.</li>
<li>Commence par les <b>planches</b> (étape 0) : une fois validées, joins-les en plus des références pour les images de la séquence. C’est ce qui garde les visages identiques d’une image à l’autre.</li>
<li>Si ChatGPT ne propose pas le 9:16, demande le format portrait le plus haut (2:3) : le sujet est placé au centre pour recadrer ensuite en 9:16.</li>
<li>Range les images retenues dans <code>design/com/images-depart/</code> sous le nom <code>image-&lt;numéro&gt;.png</code> : elles deviendront la première image des clips Seedance.</li>
</ol>
<p>Si un visage dérive, réponds simplement dans la même conversation : « garde exactement le visage et la tenue de l’Image 1 ». Coche une image quand elle est faite : la case reste cochée dans ce navigateur. Page générée par <code>node tools/prompts-images.mjs</code>.</p>
</div>
<details class="style-prefix"><summary>Style commun (inclus à la fin de chaque prompt)</summary><pre>${esc(STYLE.fr)}</pre></details>

<h2>Étape 0 · Les planches de personnages</h2>
<p class="intro">À faire en premier : elles complètent les visuels du jeu qui manquent (Barbe-Grise en pied sans Pi, le jeune capitaine en pied avec son chapeau, Pi en vol, le navire sous tous les angles).</p>
${PLANCHES.map(it => card(it, `Planche ${it.id} · 3:2 · fond parchemin`)).join('\n')}

<h2>La séquence d’ouverture</h2>
<p class="intro">Le récit en dix images : le navire sur la mer, la proue qui fend la vague, le capitaine dévoilé, l’apparition de Pi, puis l’aventure jusqu’au plan final. Chaque image est la première image d’un clip Seedance.</p>
${SEQUENCE.map(it => card(it, `Image ${it.id} · 9:16`)).join('\n')}

<h2>Idées en plus</h2>
<p class="intro">D’autres choix pour ouvrir, faire une transition ou finir : à piocher selon les scripts.</p>
${IDEES.map(it => card(it, `Idée ${it.id} · 9:16`)).join('\n')}
</div>
<script>
document.querySelectorAll('.scene input[type="checkbox"]').forEach(cb => {
  const key = 'moussaillon-images-depart-' + cb.dataset.scene;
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
console.log(`prompts : ${PLANCHES.length} planches, ${SEQUENCE.length} images, ${IDEES.length} idées -> ${relative(ROOT, OUT)}`);
