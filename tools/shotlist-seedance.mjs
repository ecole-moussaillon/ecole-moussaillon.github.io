// Shotlist Seedance des plans IA pour les vidéos réseaux de Moussaillon.
//   node tools/shotlist-seedance.mjs   →   design/com/shotlist-seedance.html
// Règle de Pierre : chaque prompt s'affiche en français ; le bouton « Copier EN » copie la version anglaise complète
// (préfixe de style compris), gardée dans la page dans <pre class="prompt-en" hidden>.
// Pour réviser un plan : modifier ses textes EN et FR ci-dessous, puis relancer le script.
import { writeFileSync, existsSync } from 'node:fs';
import { join, resolve, dirname, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const OUT = join(ROOT, 'design/com/shotlist-seedance.html');
const LOTS = 'C:/Users/p.rouby/Documents/Codex/2026-10-14/referenced-chatgpt-conversation-this-is-an/outputs';
const PC = join(ROOT, 'design/com/personnage-capitaine').replace(/\\/g, '/');
const SR = join(ROOT, 'design/seedance-refs').replace(/\\/g, '/');

// Images de référence (chemins complets)
const REF = {
  barbe: [`${PC}/1-barbe-grise/barbe-grise-buste-avec-pi.png`, 'Barbe-Grise avec Pi sur l’épaule'],
  capt: [`${PC}/2-jeune-capitaine/tetes/capt-a.png`, 'Jeune capitaine : visage et tricorne'],
  body: [`${PC}/2-jeune-capitaine/corps/capt-body-a.png`, 'Jeune capitaine : corps en pied'],
  victory: [`${PC}/2-jeune-capitaine/corps/capt-victory.png`, 'Jeune capitaine : saut de victoire'],
  piHmm: [`${PC}/3-pi-perroquet/guide-perroquet-hmm.png`, 'Pi qui réfléchit'],
  piShow: [`${PC}/3-pi-perroquet/guide-perroquet-montre.png`, 'Pi qui montre de l’aile'],
  piRead: [`${PC}/3-pi-perroquet/guide-perroquet-lit.png`, 'Pi qui lit un parchemin'],
  piBravo: [`${PC}/3-pi-perroquet/guide-perroquet-bravo.png`, 'Pi qui applaudit, ailes ouvertes'],
  ship: [`${SR}/ship-player-3.png`, 'Le navire aux voiles rouges'],
  kraken: [`${SR}/boss-kraken.png`, 'Le Kraken des Tables'],
  storm: [`${SR}/bg-storm.png`, 'Mer d’orage'],
  port: [`${SR}/bg-port-dusk.png`, 'Port au crépuscule'],
  golden: [`${SR}/bg-sea-golden.png`, 'Mer dorée'],
  horloge: [`${SR}/isle-horloge.png`, 'Île de l’horloge'],
  chestC: [`${LOTS}/archipel-indispensables/chest-closed.png`, 'Coffre fermé'],
  chestO: [`${LOTS}/archipel-indispensables/chest-open.png`, 'Coffre ouvert plein d’or'],
};

const PREFIX = {
  en: `Style: Painterly stylized 3D animation for a children's educational pirate game. Warm hand-painted textures, soft golden outlines, rounded friendly shapes, family-friendly. No photorealism, no gore, no scary faces.
Color: Golden-hour palette. Turquoise sea, parchment cream, brass gold, navy blue, pirate-red accents. 60:30:10 balance: dominant / secondary / accent.
Lighting: Warm key light, golden rim light on every character, soft atmospheric haze over the sea.
Camera: Cinematic lens language, smooth motivated moves, gentle 180° shutter motion blur.
Acting: Expressive cartoon acting. Clear readable poses, living eyes with catch-lights, anticipation before every action, follow-through on hair, feathers and fabric. Characters are always moving, never frozen.
Physics: Gravity and inertia respected. Water splashes, cloth and feathers react to wind and motion. Contact shadows under every prop and foot.
Continuity: Characters, costumes, props and ship identical to the references in every cut. No identity drift, no extra characters.
Format: Vertical 9:16. 24fps smooth motion. No text, no letters, no logos, no subtitles anywhere in the frame.
Audio: Character dialogue in French only where written, soft natural ambience. No music, no sound effects.`,
  fr: `Style : animation 3D stylisée façon peinture, pour un jeu éducatif de pirates destiné aux enfants. Textures chaleureuses peintes à la main, contours dorés doux, formes rondes et amicales, tout public. Pas de photoréalisme, pas de violence sanglante, pas de visages effrayants.
Couleur : palette d’heure dorée. Mer turquoise, crème parchemin, or laiton, bleu marine, touches de rouge pirate. Équilibre 60:30:10 : dominante / secondaire / accent.
Lumière : lumière principale chaude, liseré doré sur chaque personnage, léger voile atmosphérique au-dessus de la mer.
Caméra : langage d’objectif cinématographique, mouvements fluides et motivés, léger flou de mouvement d’obturateur à 180°.
Jeu d’acteur : jeu de dessin animé expressif. Poses claires et lisibles, regards vivants avec reflets de lumière, anticipation avant chaque action, mouvement qui se prolonge dans les cheveux, les plumes et les tissus. Les personnages bougent toujours, jamais figés.
Physique : gravité et inertie respectées. Les éclaboussures, les tissus et les plumes réagissent au vent et au mouvement. Ombres de contact sous chaque objet et chaque pied.
Continuité : personnages, costumes, accessoires et navire identiques aux références dans chaque plan. Aucune dérive d’apparence, aucun personnage en plus.
Format : vertical 9:16. 24 images par seconde, mouvement fluide. Aucun texte, aucune lettre, aucun logo, aucun sous-titre nulle part dans l’image.
Son : dialogues des personnages en français, uniquement là où ils sont écrits, ambiance naturelle discrète. Pas de musique, pas de bruitages.`,
};

// Fiches personnages (repères de continuité), avec le numéro d'image à citer
const CH = {
  barbe: n => ({
    en: `CAPTAIN GREYBEARD — jovial elderly pirate, stocky and round, rosy cheeks, bushy white eyebrows, long white-grey beard in thick braids with gold beads and a tiny gold anchor charm. Navy tricorne with gold trim, a big red feather and a red bandana underneath. Navy coat with brass buttons and gold embroidery, cream ruffled shirt, brown leather bandolier with a big brass buckle, wide red sash, brass-hilted cutlass at his hip, dark trousers, brown leather boots. Deep, warm, booming voice. Matches @image${n} exactly.`,
    fr: `CAPITAINE BARBE-GRISE — vieux pirate jovial, trapu et tout rond, joues roses, sourcils blancs broussailleux, longue barbe gris-blanc en grosses tresses ornées de perles dorées et d’une petite ancre dorée. Tricorne bleu marine bordé d’or, grande plume rouge et bandana rouge dessous. Manteau bleu marine à boutons de laiton et broderies dorées, chemise crème à jabot, baudrier de cuir brun à grosse boucle de laiton, large ceinture rouge, sabre à garde de laiton à la hanche, pantalon sombre, bottes de cuir brun. Voix grave, chaleureuse et sonore. Identique à @image${n}.` }),
  pi: n => ({
    en: `PI — small cheerful parrot: bright red head and crest, green body, blue and yellow wing feathers with red tips, tiny black tricorne with gold trim over a red bandana, small brass compass pendant on a brown leather strap across his chest, big round eyes with catch-lights, dark curved beak. Quick, bouncy, expressive; squawky high-pitched voice. Matches @image${n} exactly.`,
    fr: `PI — petit perroquet joyeux : tête et huppe rouge vif, corps vert, plumes des ailes bleues et jaunes à bouts rouges, minuscule tricorne noir bordé d’or sur un bandana rouge, petit pendentif boussole en laiton sur une lanière de cuir brun en travers de la poitrine, grands yeux ronds avec reflets de lumière, bec sombre et recourbé. Vif, sautillant, expressif ; voix aiguë et criarde. Identique à @image${n}.` }),
  kid: (f, b) => ({
    en: `THE YOUNG CAPTAIN — a 10-year-old pirate kid, tousled brown hair, big brown eyes, wide confident smile. Navy tricorne with gold trim, a big red feather and a red bandana underneath. Long navy coat with gold trim and brass buttons, cream ruffled shirt, brown leather bandolier, red sash knotted at the hip, dark brown trousers, tall brown boots with brass buckles. Brave and full of energy. Face and hat match @image${f}, full body and outfit match @image${b} exactly.`,
    fr: `LE JEUNE CAPITAINE — un enfant pirate de 10 ans, cheveux bruns en bataille, grands yeux marron, large sourire assuré. Tricorne bleu marine bordé d’or, grande plume rouge et bandana rouge dessous. Long manteau bleu marine bordé d’or à boutons de laiton, chemise crème à jabot, baudrier de cuir brun, ceinture rouge nouée sur la hanche, pantalon brun foncé, hautes bottes brunes à boucles de laiton. Courageux et plein d’énergie. Visage et chapeau identiques à @image${f}, corps et tenue identiques à @image${b}.` }),
  ship: n => ({
    en: `THE SHIP — three-masted wooden pirate ship with bright red sails, gold trim along the hull, a black skull flag on the main mast, a row of brass cannons on the side. Matches @image${n} exactly.`,
    fr: `LE NAVIRE — trois-mâts pirate en bois aux voiles rouge vif, liserés dorés le long de la coque, pavillon noir à tête de mort au grand mât, rangée de canons de laiton sur le flanc. Identique à @image${n}.` }),
  kraken: n => ({
    en: `THE KRAKEN — giant purple cartoon kraken with big friendly eyes, black pirate tricorne with a gold ship's-wheel emblem and a red bandana, curling tentacles with orange suckers. Grumpy but funny, never scary. Matches @image${n} exactly.`,
    fr: `LE KRAKEN — kraken géant violet de dessin animé aux grands yeux sympathiques, tricorne pirate noir orné d’une roue de gouvernail dorée et bandana rouge, tentacules enroulés à ventouses orange. Grognon mais drôle, jamais effrayant. Identique à @image${n}.` }),
  chest: (c, o) => ({
    en: `THE CHEST — wooden treasure chest with brass corners, turquoise enamel bands and a brass lock plate with a star; when open it overflows with gold doubloons and red and blue gems. Closed it matches @image${c}, open it matches @image${o} exactly.`,
    fr: `LE COFFRE — coffre au trésor en bois à coins de laiton, bandes d’émail turquoise et serrure de laiton ornée d’une étoile ; ouvert, il déborde de doublons d’or et de pierres rouges et bleues. Fermé, il est identique à @image${c} ; ouvert, identique à @image${o}.` }),
};

// Plans. Chaque prompt : 15 s (durée d'un clip Seedance) ; au montage on n'en garde que 3 à 5 s.
const SCENES = [
  { n: 1, fr: 'Barbe-Grise et Pi accueillent le moussaillon sur le quai, au coucher du soleil.', en: 'Captain Greybeard and Pi welcome the young sailor on the dock at sunset.',
    use: 'Ouverture de la vidéo (0–4 s) : la réplique du capitaine.',
    refs: ['barbe', 'port'],
    ch: [CH.barbe(1), CH.pi(1)],
    scene: { en: 'A wooden harbour dock at golden sunset, lanterns lit, barrels stacked at frame right, the red-sailed ship moored behind, matching @image2. Captain Greybeard stands at the end of the dock, back to the sea, Pi perched on his left shoulder. Camera on the dock planks, six metres in front of him, sun low behind him at frame left.',
      fr: 'Un quai de port en bois au coucher du soleil, lanternes allumées, tonneaux empilés à droite de l’image, le navire aux voiles rouges amarré derrière, identique à @image2. Le capitaine Barbe-Grise se tient au bout du quai, dos à la mer, Pi perché sur son épaule gauche. Caméra sur les planches du quai, à six mètres devant lui, soleil bas derrière lui à gauche de l’image.' },
    cuts: [
      { en: ['Wide, 35mm, low angle, slow push-in', 'Greybeard looks out at the sea, then turns toward the lens with a big grin as if he just spotted a new sailor. He plants his fists on his hips, chest swelling with a deep breath. Pi bobs his head and fluffs his feathers. Gulls glide across the sunset sky. Golden backlight outlines his beard braids and the red feather.'],
        fr: ['Plan large, 35 mm, contre-plongée, lent travelling avant', 'Barbe-Grise regarde la mer, puis se tourne vers l’objectif avec un grand sourire, comme s’il venait de repérer un nouveau marin. Il pose les poings sur les hanches, la poitrine gonflée par une grande inspiration. Pi hoche la tête et gonfle ses plumes. Des mouettes planent dans le ciel du couchant. Le contre-jour doré dessine les tresses de sa barbe et la plume rouge.'] },
      { en: ['Medium close-up, 50mm, eye level, gentle handheld float', 'Greybeard leans toward the lens, raises his right hand in a big wave and says in French, booming and warm: "Ohé, moussaillon ! Prêt à conquérir l’archipel ?" His eyebrows lift, his braids bounce with each word, crow’s-feet crease around his eyes. Pi watches his face, beak half open.'],
        fr: ['Plan rapproché, 50 mm, à hauteur d’yeux, léger flottement caméra à l’épaule', 'Barbe-Grise se penche vers l’objectif, lève la main droite dans un grand salut et dit en français, d’une voix sonore et chaleureuse : « Ohé, moussaillon ! Prêt à conquérir l’archipel ? » Ses sourcils se lèvent, ses tresses rebondissent à chaque mot, des pattes d’oie se creusent au coin de ses yeux. Pi observe son visage, le bec entrouvert.'] },
      { en: ['Medium, 35mm, slow tilt up following Pi', 'Greybeard winks. Pi spreads his wings, hops off the shoulder, flaps up in a small circle above the captain’s hat and lands back on the shoulder with a proud little bow. Greybeard laughs, his belly shaking. Sun flare blooms behind them.'],
        fr: ['Plan moyen, 35 mm, lent panoramique vertical qui suit Pi', 'Barbe-Grise fait un clin d’œil. Pi déploie ses ailes, saute de l’épaule, décrit un petit cercle en battant des ailes au-dessus du chapeau du capitaine et se repose sur l’épaule avec une petite révérence fière. Barbe-Grise éclate de rire, le ventre secoué. Un halo de soleil s’épanouit derrière eux.'] },
    ] },
  { n: 2, fr: 'Le jeune capitaine prend la barre du navire, Barbe-Grise lui montre l’horizon.', en: 'The young captain takes the ship’s wheel while Greybeard points to the horizon.',
    use: 'Après le screencast de la carte : « c’est toi le capitaine ».',
    refs: ['capt', 'body', 'barbe', 'ship', 'golden'],
    ch: [CH.kid(1, 2), CH.barbe(3), CH.pi(3), CH.ship(4)],
    scene: { en: 'On the quarterdeck of the red-sailed ship, sailing over a golden sea like @image5, late afternoon. The young captain stands at the wooden ship’s wheel, centre frame. Greybeard stands one step behind him at frame right, Pi on his shoulder. Red sails fill the top of the frame, the bow and the open sea ahead.',
      fr: 'Sur le gaillard d’arrière du navire aux voiles rouges, qui file sur une mer dorée comme @image5, en fin d’après-midi. Le jeune capitaine se tient à la barre en bois, au centre de l’image. Barbe-Grise est un pas derrière lui à droite de l’image, Pi sur l’épaule. Les voiles rouges remplissent le haut de l’image, la proue et la mer ouverte devant.' },
    cuts: [
      { en: ['Medium shot from the bow side, 35mm, slow dolly-in', 'The young captain grips the wheel with both hands, takes a breath and turns it hard to the right with a determined grin. The wheel spins, his coat tails and the red feather whip in the wind. Behind him, Greybeard nods, impressed.'],
        fr: ['Plan moyen depuis la proue, 35 mm, lent travelling avant', 'Le jeune capitaine empoigne la barre à deux mains, prend une inspiration et la tourne fort vers la droite avec un sourire décidé. La barre tourne, les pans de son manteau et la plume rouge claquent dans le vent. Derrière lui, Barbe-Grise hoche la tête, impressionné.'] },
      { en: ['Over-the-shoulder, 50mm, behind the kid', 'Greybeard leans in beside the kid and points his whole arm toward the horizon. He says in French, proud and warm: "À toi la barre, moussaillon !" Far away, a small tropical island with palm trees glows in the haze. The bow rises and falls on the swell.'],
        fr: ['Plan par-dessus l’épaule, 50 mm, derrière l’enfant', 'Barbe-Grise se penche à côté de l’enfant et tend tout le bras vers l’horizon. Il dit en français, fier et chaleureux : « À toi la barre, moussaillon ! » Au loin, une petite île tropicale avec des palmiers brille dans la brume. La proue monte et descend sur la houle.'] },
      { en: ['Wide aerial, 24mm, crane up and back', 'The camera rises above the stern: the whole ship cuts a white wake across the golden sea, red sails full, the island ahead. Pi takes off from Greybeard’s shoulder and flies alongside the main mast, wings wide.'],
        fr: ['Plan large aérien, 24 mm, grue qui monte et recule', 'La caméra s’élève au-dessus de la poupe : tout le navire trace un sillage blanc sur la mer dorée, voiles rouges gonflées, l’île devant. Pi s’envole de l’épaule de Barbe-Grise et vole le long du grand mât, ailes grandes ouvertes.'] },
    ] },
  { n: 3, fr: 'Combat contre le Kraken : le jeune capitaine tire au canon, le Kraken coule pour de rire.', en: 'Kraken battle: the young captain fires the cannon and the kraken sinks comically.',
    use: 'Avec le screencast du boss : « chaque bonne réponse charge ton canon ».',
    refs: ['capt', 'body', 'ship', 'kraken', 'storm'],
    ch: [CH.kid(1, 2), CH.ship(3), CH.kraken(4)],
    scene: { en: 'A stormy purple-orange sea like @image5, rain falling diagonally. The red-sailed ship at frame left, broadside facing the kraken. The kraken rises from the waves at frame right, three times as tall as the main mast. The young captain stands on deck beside a brass cannon, a lit lantern hanging above him.',
      fr: 'Une mer d’orage violette et orange comme @image5, pluie qui tombe en diagonale. Le navire aux voiles rouges à gauche de l’image, le flanc tourné vers le kraken. Le kraken surgit des vagues à droite de l’image, trois fois plus haut que le grand mât. Le jeune capitaine se tient sur le pont à côté d’un canon de laiton, une lanterne allumée suspendue au-dessus de lui.' },
    cuts: [
      { en: ['Medium, 35mm, low angle on deck, slow push-in', 'Rain streams off the young captain’s hat. He looks up at the kraken, swallows once, then sets his jaw and grabs the cannon’s firing cord with both hands. The kraken roars, tentacles curling high, eyes narrowed in a grumpy cartoon frown.'],
        fr: ['Plan moyen, 35 mm, contre-plongée sur le pont, lent travelling avant', 'La pluie ruisselle du chapeau du jeune capitaine. Il lève les yeux vers le kraken, déglutit une fois, puis serre les mâchoires et saisit à deux mains le cordon de mise à feu du canon. Le kraken rugit, tentacules dressés et enroulés, yeux plissés en une moue grognonne de dessin animé.'] },
      { en: ['Wide, 24mm, low over the waves, drift right following the ball', 'He pulls the cord. The cannon fires with a burst of orange flame and white smoke and recoils thirty centimetres. The cannonball arcs across the storm sky toward the kraken.'],
        fr: ['Plan large, 24 mm, au ras des vagues, dérive vers la droite qui suit le boulet', 'Il tire le cordon. Le canon fait feu dans une gerbe de flammes orange et de fumée blanche et recule de trente centimètres. Le boulet décrit une courbe dans le ciel d’orage vers le kraken.'] },
      { en: ['Medium on the kraken, 50mm, static, then wide 35mm', 'The cannonball bounces off the kraken’s hat in a burst of golden sparkles; a lightning flash lights everything blue-white. The kraken’s eyes go wide in comic surprise, it wobbles and sinks backward into a tall spray of white water; its hat spins on the surface. On deck, the young captain throws both fists in the air and shouts in French: "Touché !"'],
        fr: ['Plan moyen sur le kraken, 50 mm, fixe, puis plan large, 35 mm', 'Le boulet rebondit sur le chapeau du kraken dans une gerbe d’étincelles dorées ; un éclair illumine tout en blanc bleuté. Les yeux du kraken s’écarquillent de surprise comique, il vacille et s’enfonce en arrière dans une haute gerbe d’eau blanche ; son chapeau tournoie à la surface. Sur le pont, le jeune capitaine lève les deux poings en l’air et crie en français : « Touché ! »'] },
    ] },
  { n: 4, fr: 'Pi t’explique : dans la cabine, Pi rassure après une erreur et montre la solution.', en: 'Pi explains: in the cabin, Pi reassures after a mistake and shows the way.',
    use: 'Juste après le screencast « erreur-pi » : l’erreur devient un moment rassurant.',
    refs: ['piHmm', 'piRead', 'piShow'],
    ch: [CH.pi(1)],
    scene: { en: 'The captain’s cabin at dusk: a big wooden desk covered with a parchment sea chart, a brass compass and an inkwell with a quill, a lantern glowing at frame left, a round porthole behind with a golden sunset sea. Pi stands on the desk, on the chart, centre frame. His poses match @image1 (thinking), @image2 (reading a scroll) and @image3 (pointing with his wing).',
      fr: 'La cabine du capitaine au crépuscule : un grand bureau en bois couvert d’une carte marine sur parchemin, une boussole de laiton et un encrier avec une plume, une lanterne qui luit à gauche de l’image, un hublot rond derrière avec la mer dorée du couchant. Pi se tient sur le bureau, sur la carte, au centre de l’image. Ses poses correspondent à @image1 (il réfléchit), @image2 (il lit un parchemin) et @image3 (il montre de l’aile).' },
    cuts: [
      { en: ['Medium close-up, 50mm, desk height, static', 'Pi taps his beak with the tip of his wing, thinking, head tilted, as in @image1. Then he looks straight at the lens with a kind, reassuring smile and says in French, softly: "Raté de peu ! On regarde ensemble ?"'],
        fr: ['Plan rapproché, 50 mm, à hauteur du bureau, fixe', 'Pi se tapote le bec du bout de l’aile en réfléchissant, la tête penchée, comme sur @image1. Puis il regarde droit dans l’objectif avec un sourire gentil et rassurant et dit en français, doucement : « Raté de peu ! On regarde ensemble ? »'] },
      { en: ['Medium, 35mm, slow arc to the left', 'Pi unrolls a small parchment scroll with both wings, as in @image2, and reads it with exaggerated concentration, eyes moving left to right. The scroll shows only faint inked doodles of ships and stars, no readable writing. Lantern light flickers warm on his feathers.'],
        fr: ['Plan moyen, 35 mm, lent arc de caméra vers la gauche', 'Pi déroule un petit parchemin à deux ailes, comme sur @image2, et le lit avec une concentration exagérée, les yeux qui vont de gauche à droite. Le parchemin ne montre que de légers croquis à l’encre de navires et d’étoiles, aucune écriture lisible. La lumière de la lanterne vacille, chaude, sur ses plumes.'] },
      { en: ['Medium close-up, 50mm, gentle push-in', 'Pi’s eyes light up. He drops the scroll, spreads his right wing and points proudly to the side, as in @image3, then hops twice on the chart with a happy squawk and gives a little nod to the lens.'],
        fr: ['Plan rapproché, 50 mm, léger travelling avant', 'Les yeux de Pi s’illuminent. Il lâche le parchemin, déploie l’aile droite et montre fièrement le côté, comme sur @image3, puis sautille deux fois sur la carte avec un petit cri joyeux et adresse un petit signe de tête à l’objectif.'] },
    ] },
  { n: 5, fr: 'Le coffre : sur la plage d’une île, le jeune capitaine ouvre le trésor, Pi applaudit.', en: 'The chest: on an island beach, the young captain opens the treasure while Pi cheers.',
    use: 'Avec le screencast « coffre » : la récompense du niveau 5.',
    refs: ['capt', 'body', 'chestC', 'chestO', 'piBravo', 'victory'],
    ch: [CH.kid(1, 2), CH.chest(3, 4), CH.pi(5)],
    scene: { en: 'A small tropical beach at golden hour, white sand, palm trees at frame left, turquoise water behind. The closed treasure chest sits half-buried in the sand, centre frame. The young captain kneels in front of it, facing the lens across the chest. Pi perches on a palm frond above at frame right. For the final jump, his pose matches @image6.',
      fr: 'Une petite plage tropicale à l’heure dorée, sable blanc, palmiers à gauche de l’image, eau turquoise derrière. Le coffre au trésor fermé est à moitié enfoui dans le sable, au centre de l’image. Le jeune capitaine est agenouillé devant, face à l’objectif, de l’autre côté du coffre. Pi est perché sur une palme au-dessus, à droite de l’image. Pour le saut final, sa pose correspond à @image6.' },
    cuts: [
      { en: ['Medium, 35mm, low angle across the chest, slow push-in', 'The young captain brushes sand off the lid with both hands, glances up at Pi with an excited grin, then grips the lid. A thin line of golden light already glows through the gap.'],
        fr: ['Plan moyen, 35 mm, contre-plongée par-dessus le coffre, lent travelling avant', 'Le jeune capitaine chasse le sable du couvercle à deux mains, lève les yeux vers Pi avec un sourire excité, puis agrippe le couvercle. Un mince trait de lumière dorée filtre déjà par la fente.'] },
      { en: ['Close-up on the chest, 50mm, static', 'He flips the lid open. A burst of warm golden light lights his face from below; gold doubloons and red and blue gems spill over the edge as in @image4, coins bouncing and rolling in the sand. His mouth opens wide in delight.'],
        fr: ['Gros plan sur le coffre, 50 mm, fixe', 'Il rabat le couvercle d’un coup. Une gerbe de lumière dorée et chaude éclaire son visage par en dessous ; des doublons d’or et des pierres rouges et bleues débordent comme sur @image4, des pièces rebondissent et roulent dans le sable. Sa bouche s’ouvre grand de joie.'] },
      { en: ['Wide, 24mm, eye level, static', 'The young captain jumps high in the air, one fist raised, coat flaring, as in @image6. Pi flaps down beside him, wings spread wide like @image5, squawking with joy. Golden sparkles drift up from the open chest. Small waves roll onto the beach.'],
        fr: ['Plan large, 24 mm, à hauteur d’yeux, fixe', 'Le jeune capitaine saute haut en l’air, un poing levé, le manteau qui s’évase, comme sur @image6. Pi descend à côté de lui en battant des ailes, ailes grandes ouvertes comme sur @image5, en criant de joie. Des étincelles dorées montent du coffre ouvert. De petites vagues roulent sur la plage.'] },
    ] },
  { n: 6, fr: 'Plan final : le navire file vers l’archipel, Barbe-Grise et le jeune capitaine saluent, ciel libre pour le titre.', en: 'Final shot: the ship sails toward the archipelago, Greybeard and the young captain wave, open sky for the title.',
    use: 'Fin de la vidéo : le haut de l’image reste libre pour le titre et « Gratuit · sans pub · sans achat ».',
    refs: ['ship', 'barbe', 'capt', 'body', 'golden', 'horloge'],
    ch: [CH.ship(1), CH.barbe(2), CH.pi(2), CH.kid(3, 4)],
    scene: { en: 'Open golden sea at sunset like @image5, small tropical islands scattered toward the horizon, one with a stone clock tower like @image6. The red-sailed ship sails from frame right toward the islands. Greybeard and the young captain stand side by side at the bow rail, Pi on Greybeard’s shoulder. The upper third of the frame stays clear warm sky.',
      fr: 'Mer dorée au coucher du soleil comme @image5, petites îles tropicales éparpillées vers l’horizon, dont une avec une tour d’horloge en pierre comme @image6. Le navire aux voiles rouges vogue de la droite de l’image vers les îles. Barbe-Grise et le jeune capitaine se tiennent côte à côte au bastingage de la proue, Pi sur l’épaule de Barbe-Grise. Le tiers supérieur de l’image reste un ciel chaud et dégagé.' },
    cuts: [
      { en: ['Medium two-shot from the bow, 35mm, slow pull-back', 'Greybeard and the young captain lean on the bow rail and wave at the lens together, big smiles, the wind in their coats and feathers. Pi flaps his wings on the captain’s shoulder.'],
        fr: ['Plan moyen à deux depuis la proue, 35 mm, lent travelling arrière', 'Barbe-Grise et le jeune capitaine s’appuient au bastingage de la proue et saluent ensemble l’objectif, grands sourires, le vent dans leurs manteaux et leurs plumes. Pi bat des ailes sur l’épaule du capitaine.'] },
      { en: ['Wide aerial, 24mm, continuous crane up and back', 'The camera keeps pulling back and rising until the whole ship is small in the lower third of the frame, cutting a white wake toward the scattered islands. Pi flies off and crosses the frame in front of the sun. The upper third stays clean glowing sky, no birds, no clouds crossing it, ready for a title.'],
        fr: ['Plan large aérien, 24 mm, grue continue qui monte et recule', 'La caméra continue de reculer et de monter jusqu’à ce que tout le navire soit petit dans le tiers inférieur de l’image, traçant un sillage blanc vers les îles éparpillées. Pi s’envole et traverse l’image devant le soleil. Le tiers supérieur reste un ciel lumineux et dégagé, sans oiseau ni nuage qui le traverse, prêt à recevoir un titre.'] },
    ] },
];

const MONTAGE = [
  ['0–4 s', 'Plan 1 (Barbe-Grise : « Ohé, moussaillon ! Prêt à conquérir l’archipel ? »)', '—'],
  ['4–7 s', 'Screencast carte', 'Du CP au CM2'],
  ['7–10 s', 'Plan 2 (le jeune capitaine à la barre)', '15 îles à explorer'],
  ['10–14 s', 'Screencast bonne-reponse', 'Chaque bonne réponse charge ton canon'],
  ['14–18 s', 'Plan 3 (le Kraken coule) puis screencast boss', 'Bats les boss'],
  ['18–22 s', 'Screencast erreur-pi', '—'],
  ['22–25 s', 'Plan 4 (Pi : « Raté de peu ! On regarde ensemble ? »)', 'Pi t’explique tes erreurs'],
  ['25–29 s', 'Screencast coffre puis plan 5 (le trésor)', 'Gagne des trésors'],
  ['29–34 s', 'Plan 6 (le navire file vers l’archipel)', 'Moussaillon, l’école pirate · Gratuit · sans pub · sans achat'],
];

/* ---------- Assemblage ---------- */
const L = { en: { refs: 'References', ch: 'Characters', sc: 'Scene', cut: 'CUT' }, fr: { refs: 'Références', ch: 'Personnages', sc: 'Scène', cut: 'PLAN' } };
const promptText = (s, lang) => [
  PREFIX[lang], '',
  `${L[lang].refs}${lang === 'fr' ? ' :' : ':'}`, ...s.refs.map((r, k) => `@image${k + 1} — ${lang === 'fr' ? REF[r][1] : EN_REF[r]}`), '',
  `${L[lang].ch}${lang === 'fr' ? ' :' : ':'}`, ...s.ch.filter((c, k, a) => a.findIndex(x => x[lang] === c[lang]) === k).map(c => c[lang]), '',
  `${L[lang].sc}${lang === 'fr' ? ' :' : ':'}`, s.scene[lang], '',
  ...s.cuts.flatMap((c, k) => [`${L[lang].cut} ${k + 1} — ${c[lang][0]}${lang === 'fr' ? ' :' : ':'}`, c[lang][1], '']),
].join('\n').trim();
const EN_REF = { barbe: 'Captain Greybeard with Pi on his shoulder', capt: 'young captain, face and tricorne', body: 'young captain, full body', victory: 'young captain, victory jump',
  piHmm: 'Pi thinking', piShow: 'Pi pointing with his wing', piRead: 'Pi reading a scroll', piBravo: 'Pi cheering, wings open', ship: 'the red-sailed ship', kraken: 'the kraken',
  storm: 'stormy sea', port: 'harbour at dusk', golden: 'golden sea', horloge: 'clock-tower island', chestC: 'closed chest', chestO: 'open chest full of gold' };

const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const rel = p => relative(dirname(OUT), p).replace(/\\/g, '/');
const fileUrl = p => 'file:///' + encodeURI(p);
const missing = Object.entries(REF).filter(([, [p]]) => !existsSync(p)).map(([k]) => k);
if (missing.length) console.warn('Références introuvables :', missing.join(', '));

const sceneHTML = s => `<section class="scene" id="plan-${s.n}">
  <div class="scene-header"><input type="checkbox" data-scene="${s.n}" aria-label="Plan ${s.n} tourné"><div class="scene-num">${s.n}.</div>
    <div><div class="scene-desc">${esc(s.fr)}</div><div class="use">${esc(s.use)}</div></div></div>
  <div class="refs">${s.refs.map((r, k) => `<a class="ref" href="${esc(fileUrl(REF[r][0]))}" target="_blank" rel="noopener" title="${esc(REF[r][0].replace(/\//g, '\\'))}">
    <img src="${esc(/^[A-Z]:/.test(REF[r][0]) && !REF[r][0].startsWith(ROOT.replace(/\\/g, '/')) ? fileUrl(REF[r][0]) : rel(REF[r][0]))}" alt="" loading="lazy"><b>@image${k + 1}</b><span>${esc(REF[r][1])}</span><code>${esc(REF[r][0].replace(/\//g, '\\'))}</code></a>`).join('')}</div>
  <div class="prompt-block">
    <div class="prompt-label"><span>Prompt ${s.n} · 15 s · 9:16</span><button class="copy-btn" type="button">Copier EN</button></div>
    <pre class="prompt-fr">${esc(promptText(s, 'fr'))}</pre>
    <pre class="prompt-en" hidden>${esc(promptText(s, 'en'))}</pre>
  </div>
</section>`;

const html = `<!doctype html>
<html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Plans Seedance Moussaillon</title>
<style>
:root{--bg:#0b2230;--panel:#12303f;--panel-2:#0f2836;--border:rgba(243,213,140,.2);--text:#e9f3ee;--dim:#a9c2c5;--accent:#f3d58c;--done:#5cbf86}
*{box-sizing:border-box}
body{margin:0;background:var(--bg);color:var(--text);font:15px/1.55 system-ui,-apple-system,'Segoe UI',sans-serif;padding:28px 16px 80px}
.container{max-width:1000px;margin:0 auto}
h1{font:600 30px/1.1 Georgia,serif;margin:0 0 4px;color:var(--accent)}
h2{font:600 20px Georgia,serif;color:var(--accent);margin:28px 0 10px}
.subtitle{color:var(--dim);font-size:14px;margin-bottom:24px}
.howto,details.style-prefix,.montage{background:var(--panel);border:1px solid var(--border);border-radius:10px;padding:14px 18px;font-size:14px;color:var(--dim);margin-bottom:20px}
.howto p{margin:0 0 6px}
details.style-prefix summary{cursor:pointer;font-weight:600;color:var(--accent)}
pre{margin:12px 0 0;padding:14px;background:var(--panel-2);border-radius:6px;font:12.5px/1.5 Consolas,'SF Mono',monospace;white-space:pre-wrap;color:var(--text);overflow-wrap:anywhere}
table{width:100%;border-collapse:collapse;font-size:14px;color:var(--text)}
td,th{border-bottom:1px solid var(--border);padding:6px 8px;text-align:left;vertical-align:top}
th{color:var(--accent);font-weight:600}
td:first-child{white-space:nowrap;color:var(--dim)}
.scene{background:var(--panel);border:1px solid var(--border);border-radius:12px;padding:18px 20px;margin-bottom:18px}
.scene-header{display:flex;gap:12px;align-items:flex-start;margin-bottom:12px}
.scene-header input{width:20px;height:20px;margin-top:3px;accent-color:var(--done);flex:none;cursor:pointer}
.scene-num{font-size:20px;font-weight:700;color:var(--accent);min-width:30px}
.scene-desc{font-size:16px}
.use{font-size:13px;color:var(--dim)}
.scene.done .scene-desc{text-decoration:line-through;color:var(--dim)}
.refs{display:grid;grid-template-columns:repeat(auto-fill,minmax(130px,1fr));gap:8px;margin-bottom:12px}
.ref{display:flex;flex-direction:column;gap:2px;background:var(--panel-2);border:1px solid var(--border);border-radius:8px;padding:6px;color:var(--text);text-decoration:none;font-size:12px;min-width:0}
.ref img{width:100%;aspect-ratio:1;object-fit:contain;background:repeating-conic-gradient(#1d4152 0 25%,#173847 0 50%) 0 0/16px 16px;border-radius:4px}
.ref b{color:var(--accent)}
.ref code{font-size:10px;color:var(--dim);overflow-wrap:anywhere}
.prompt-block{background:var(--panel-2);border:1px solid var(--border);border-radius:8px;overflow:hidden}
.prompt-label{display:flex;justify-content:space-between;align-items:center;padding:8px 14px;border-bottom:1px solid var(--border);font-size:12px;color:var(--dim);text-transform:uppercase;letter-spacing:.05em}
.copy-btn{background:var(--accent);color:var(--bg);border:0;border-radius:5px;padding:6px 12px;font:600 12px system-ui,sans-serif;cursor:pointer}
.copy-btn.copied{background:var(--done)}
.prompt-block pre{margin:0;border-radius:0}
</style></head><body><div class="container">
<h1>Moussaillon : plans Seedance</h1>
<div class="subtitle">Shotlist des plans générés par IA pour les vidéos réseaux (9:16) · Seedance 2.0 · ${SCENES.length} plans de 15 s</div>
<div class="howto">
<p>Chaque prompt est affiché en <b>français</b> pour validation ; le bouton <b>« Copier EN »</b> copie la version <b>anglaise</b> complète (style compris), à coller telle quelle dans Seedance. Joins les images de référence dans l’ordre <code>@image1</code>, <code>@image2</code>… (clique sur une vignette pour ouvrir l’original en pleine définition).</p>
<p>Coche un plan quand il est tourné : la case reste cochée dans ce navigateur. Pour changer un plan, demande à Claude : la page est générée par <code>node tools/shotlist-seedance.mjs</code>.</p>
<p>Le son : Seedance ne produit que les répliques et une ambiance discrète (ni musique ni bruitage). Les bruitages se posent au montage avec la skill <b>real-sfx</b>, la musique du jeu (<code>assets/audio/mus-*</code>) en fond. Les plans 3 et 4 de <code>design/video-reseaux.md</code> (le port qui se construit, l’île qui sort de la brume) restent utilisables en complément.</p>
</div>
<details class="style-prefix"><summary>Préfixe de style commun (inclus dans chaque prompt)</summary><pre>${esc(PREFIX.fr)}</pre></details>
<div class="montage"><h2 style="margin-top:0">Montage proposé (≈ 34 s)</h2>
<table><thead><tr><th>Temps</th><th>Image</th><th>Texte à l’écran</th></tr></thead><tbody>
${MONTAGE.map(r => `<tr>${r.map(c => `<td>${esc(c)}</td>`).join('')}</tr>`).join('\n')}
</tbody></table>
<p style="margin:10px 0 0">Les screencasts sont dans <code>design/com/screencasts/9x16/</code> (relancer : <code>node tools/screencast.mjs</code>). De chaque plan Seedance de 15 s, on ne garde que 3 à 5 s.</p></div>
${SCENES.map(sceneHTML).join('\n')}
</div>
<script>
document.querySelectorAll('.scene input[type="checkbox"]').forEach(cb => {
  const key = 'moussaillon-seedance-plan-' + cb.dataset.scene;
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
console.log(`shotlist : ${SCENES.length} plans → ${relative(ROOT, OUT)}`);
