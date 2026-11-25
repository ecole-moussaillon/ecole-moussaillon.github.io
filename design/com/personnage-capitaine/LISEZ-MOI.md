# Personnage du capitaine : fichiers pour l'animation

Ce sont des copies des originaux PNG en pleine définition, sur fond transparent avec un détourage net. Les originaux restent dans `C:\Users\p.rouby\Documents\Codex\2026-10-14\referenced-chatgpt-conversation-this-is-an\outputs\` (lots `archipel-*`). Les PNG ne vont pas dans git (voir `.gitignore`) : seule cette fiche y est versionnée. Pour retrouver le dossier sur un autre poste, relance la copie depuis la galerie (`design/com/galerie-images.html`).

`planche-capitaine.png` montre les six poses côte à côte sur fond parchemin.

## 1. Le capitaine Barbe-Grise (`1-barbe-grise/`)

| Fichier | Taille | Contenu |
|---|---|---|
| `barbe-grise-buste-avec-pi.png` | 1254 × 1254 | Vieux capitaine en buste qui salue de la main droite, Pi sur l'épaule gauche. Tricorne bleu à plume rouge, barbe grise tressée avec des perles dorées, manteau bleu marine à boutons de laiton, ceinture rouge. |

Il guide l'enfant dans le jeu (accueil, « Test du capitaine », bulles « Comment jouer »).
**Limite** : il n'existe qu'**en buste, dans une seule pose**, et Pi est fondu dans la même image. Pour l'animer en pied, il faut d'abord générer une planche de personnage (face, trois-quarts, profil, dos, en pied, sans Pi) à partir de cette image.

## 2. Le jeune capitaine, avatar de l'enfant (`2-jeune-capitaine/`)

- `tetes/capt-a…d.png` (1254 × 1254) : les quatre portraits au choix, en buste avec le tricorne.
  - a : cheveux bruns, manteau bleu marine
  - b : cheveux bouclés, peau foncée, manteau bleu canard
  - c : cheveux roux, manteau bordeaux
  - d : tresse brune, manteau moutarde
- `corps/capt-body-a…d.png` (1024 × 1536) : les mêmes en pied, **tête nue**, mains sur les hanches. C'est la meilleure base pour un découpage en pantin (tête, buste, bras, jambes).
- `corps/capt-victory.png` (1024 × 1536) : portrait a qui saute, longue-vue levée, cape au vent.
- `garde-robe/` : cinq chapeaux (`hat-*`), quatre accessoires (`acc-patch`, `acc-spyglass`, `acc-compass`, `acc-monkey`) et trois sabres (`wpn-*`), chacun détouré à part.

### Points d'ancrage relevés dans le jeu (px de l'image 1024 × 1536)

Repris de `src/app.html` (`BODY`) : ils servent à poser chapeaux et objets sur les corps.

| Corps | Centre de la tête, bas du chapeau, largeur de la tête | Œil gauche | Main droite | Ceinture | Épaule gauche | Centre du visage |
|---|---|---|---|---|---|---|
| a | 540, 175, 420 | 620, 272 | 300, 920 | 520, 752 | 705, 525 | 577, 262 |
| b | 537, 140, 420 | 632, 238 | 300, 882 | 520, 702 | 700, 495 | 581, 222 |
| c | 531, 150, 410 | 632, 244 | 296, 882 | 530, 716 | 690, 540 | 582, 230 |
| d | 552, 160, 420 | 652, 256 | 322, 892 | 540, 730 | 700, 560 | 600, 240 |

## 3. Pi le perroquet (`3-pi-perroquet/`)

Pi accompagne le capitaine. Quatre poses de guide (`bravo`, `hmm`, `lit`, `montre`) et la carte d'équipage `crew-perroquet`.

## Palette et style

Peinture numérique chaleureuse, contours dorés, lumière chaude. Couleurs dominantes (relevées à l'œil, approximatives) : bleu marine `#1f3550`, rouge plume et ceinture `#c8281e`, laiton `#c9973f`, chemise crème `#f4e8cc`, cuir brun `#5a3a22`. Polices du jeu : IM Fell English SC (titres) et Lexend (texte).
