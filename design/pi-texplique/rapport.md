# « Pi t'explique » : les 40 écrans refaits en maquette

Rapport du 6 décembre 2026. Les maquettes ont ensuite été intégrées au jeu le même jour (voir « Intégration dans le jeu ») ; rien n'est commité ni publié.

## En bref

- Les 10 leçons du jeu (4 étapes chacune, soit 40 écrans) sont refaites en maquette dans [lecons.html](lecons.html), avec un téléphone cliquable en haut de page pour les dérouler.
- Chaque leçon garde un seul décor du début à la fin : **le pont du navire** pour 6 leçons, **le carnet de Pi** pour 4.
- Les 40 phrases de Pi sont celles du jeu, au mot près (comparaison automatique : 0 écart). Les voix déjà enregistrées restent donc valables.
- Chaque flèche, étiquette ou annotation est accrochée à ce qu'elle nomme. L'erreur relevée sur « on ne l'entend pas ! » est corrigée, et les 40 écrans ont été relus un par un avec cette règle.
- En refaisant les leçons, 6 défauts sont apparus dans les leçons actuelles du jeu (liste plus bas). Le plus net : Pi dit « la tarte » et le jeu montre une pizza.

Planches d'ensemble : [lecons-pont.jpg](lecons-pont.jpg) et [lecons-carnet.jpg](lecons-carnet.jpg). État des lieux d'origine : [index.html](index.html).

## Le système retenu

| | Pont du navire | Carnet de Pi |
|---|---|---|
| Quand | on compte ou on manipule des objets | on trace, on écrit, on repère un mot |
| Fond | bois sombre, objets peints du jeu, plaques de parchemin | page de parchemin reliée, annotations à la main |
| Pi | pose « montre » | pose « lit » |
| Fin de leçon | grande plaque avec le résultat | sceau de cire « à retenir » |
| Leçons | multiplication, passer par le 10, dizaines et centaines, fractions, monnaie, heure | droite graduée, angle droit, accord du pluriel, présent des verbes en -er |

Ce qui ne change jamais d'une leçon à l'autre : le titre en haut, la croix pour fermer, la barre de progression en 4 segments, Pi et sa bulle au même endroit, les boutons « Retour » et « Suite ». Les nombres clés gardent leur code couleur : tuile dorée, pastille rouge, tuile bleue.

Le choix de l'heure sur le pont se discute : l'horloge est un objet du navire (pont), mais on y lit un tracé (carnet). Je l'ai laissée sur le pont pour l'objet en laiton.

## Les 10 leçons, et le détail vérifié sur chacune

| Leçon | Décor | Ce que montrent les 4 écrans | Détail vérifié |
|---|---|---|---|
| La multiplication | pont | 12 boulets en 3 rangées ; une rangée entourée, « 4 » à côté, rangées numérotées 1-2-3 ; « 4 + 4 + 4 = 12 » ; « 3 × 4 = 12 » | le halo entoure une seule rangée, celle dont Pi parle ; le 3 de « 3 × 4 » a la couleur des numéros de rangée, le 4 celle de la rangée |
| Passer par le 10 | pont | un plateau de 10 cases ; 7 billes et 3 cases vides ; 8 billes, 2 dorées qui complètent le plateau, 3 qui restent à côté ; « 10 + 3 = 13 » | les 3 cases vides sont bien 3 ; les 2 billes « prises » sont dans le plateau, les 3 « qui restent » en dehors |
| Dizaines et centaines | pont | 235 avec 2 plaques, 3 barres, 5 cubes ; 200 + 30 + 5 ; 10 unités = 1 dizaine, 10 dizaines = 1 centaine ; un 3 suivi de deux cases = 3 plaques = 300 | chaque chiffre est au-dessus de son paquet ; le nombre de plaques, barres et cubes dessinés est exact |
| Les fractions | pont | une tarte coupée en 4 ; 1 part en lumière, 1/4 ; 3 parts, 3/4 ; 4 parts, 4/4 | le nombre de parts en lumière égale le numérateur ; c'est une tarte, comme dans la phrase |
| Payer et rendre la monnaie | pont | billet de 5 €, pièces de 2 €, 1 € et 50 c avec leur valeur ; 2 € + 1 € = 3 € ; 5 € − 3 € = 2 € avec l'étiquette de prix ; 1 € = 100 c, 1 € + 50 c = 150 c | couleurs du jeu respectées (billet de 5 € vert, pièces en euros bicolores, centimes dorés) ; chaque pièce porte sa valeur |
| Lire l'heure | pont | petite aiguille rouge sur le 3 ; grande aiguille bleue sur le 12 ; grande aiguille sur le 6 ; 5, 10, 15 écrits en face du 1, du 2 et du 3 | le chiffre entouré est celui que nomme Pi ; à 3 h 30 la petite aiguille est entre le 3 et le 4 ; à 4 h 15 elle a dépassé le 4 |
| La droite graduée | carnet | droite de 0 à 10, tous les nombres écrits ; « le départ : zéro » avec la flèche sur le 0 ; 7 sauts numérotés ; un saut = 1, le 7 entouré | la note « zéro » est tracée à l'aplomb exact du trait 0 ; il y a 7 sauts, pas 6 ni 8 |
| L'angle droit | carnet | angle droit, coin d'un carré et d'une feuille ; angle aigu avec l'angle droit en pointillé ; angle obtus de même ; l'équerre posée sur l'angle | le pointillé permet de voir « plus fermé » et « plus ouvert » ; l'équerre est posée sur le sommet, le trait « l'équerre » part de l'équerre |
| L'accord du pluriel | carnet | le chat / les chats ; les chats noirs ; ils jouent ; les, des, mes | la note du nom est sous le « s » de chats ; celle du verbe sous « ent » ; « le nom » et « l'adjectif » sont chacun sous leur mot |
| Le présent des verbes en -er | carnet | tableau radical / terminaison qui se remplit : je, tu ; il, elle ; nous, vous ; ils, elles | « on ne l'entend pas ! » pointe « ent », et non plus « chant » qui est justement ce qu'on entend ; la colonne s'appelle « la terminaison », le mot que dit Pi (et non « la fin ») |

## Ce que les maquettes font apparaître dans le jeu actuel

Classé par gravité. Ces points sont réglés par l'intégration des nouveaux dessins.

**À corriger**

1. **Fractions : Pi dit « la tarte », le jeu montre une pizza** (`food-pizza`, étapes 2 et 4). La maquette utilise la tarte qui existe déjà dans le jeu (`food-cake`).
2. **Monnaie, étape 1 : pièces sans valeur.** Le billet bleu (20 € selon la convention du jeu) et les deux pièces sont montrés sans chiffre : l'enfant ne peut rien « assembler ». Les étapes 2 à 4 n'ont aucune image, seulement une égalité.
3. **Conjugaison et accords : 8 écrans sur 8 sont du texte seul.** Rien ne montre où se trouve la terminaison ni ce qui ne s'entend pas. C'est là que la maquette apporte le plus.

**À améliorer**

4. **Trois leçons répètent la même image deux fois** alors que la phrase change : l'heure (étapes 1 et 2), la droite graduée (3 et 4), l'angle droit (1 et 4). L'enfant ne voit pas ce que la nouvelle phrase ajoute.
5. **Passer par le 10 : Pi parle de billes, le jeu montre des ronds bleus à plat**, et l'étape « 8 + 5 » n'a pas d'image. Il n'existe pas d'image de bille dans le jeu (billes dessinées en CSS dans la maquette).
6. **Dizaines et centaines : la notation « 3__ → 300 »** se lit mal pour un enfant de CE1. La maquette la remplace par trois cases, dont deux vides.

Vue d'ensemble de l'existant : sur 40 écrans, 18 sont du texte seul, 13 des formes plates, 9 seulement sont illustrés.

À noter : la remarque de l'audit sur « la même leçon du CP au CM2 » est déjà traitée dans le code par la session d'audit (table `LFOR` : chaque leçon n'est proposée que pour les classes et niveaux qu'elle concerne). Il reste 5 îles sans leçon : lecture, anglais, culture, grammaire, vocabulaire.

## Intégration dans le jeu (6 décembre 2026)

Faite dans `src/app.html` et `index.html`, après le commit de l'audit (`15b8923`). Non commitée.

- **Plein écran** : la leçon n'est plus une fenêtre. Elle est dessinée sur une toile de 390 px de large, agrandie ou réduite d'un bloc selon l'écran (`fitLesson`). Mêmes proportions partout.
- **Dessins** : repris des maquettes sans retouche. Leurs classes CSS reçoivent un préfixe (`lz-`) pour ne jamais croiser celles du jeu.
- **Phrases et voix** : inchangées. Les passages en gras de la bulle sont ajoutés à l'affichage, le texte lu reste le même.
- **Voix de la première étape** : elle restait muette à la première ouverture d'une leçon (le fichier n'était pas encore chargé). Elle est maintenant lue dès qu'elle arrive.
- **Défauts de la liste ci-dessus** : les six sont réglés par les nouveaux dessins (tarte, monnaie chiffrée, conjugaison et accords illustrés, une image par phrase, billes, trois cases).

Contrôle des 40 écrans dans le jeu, par `node tools/lecons-captures.mjs` (captures dans `jeu/<taille>/`) :

| Écran | Échelle | Texte de la bulle | Défauts |
|---|---|---|---|
| 320 × 568 (petit téléphone) | 0,72 | 12,3 px | 0 |
| 360 × 640 | 0,81 | 13,8 px | 0 |
| 375 × 667 | 0,85 | 14,4 px | 0 |
| 390 × 844 | 1 | 17 px | 0 |
| 412 × 915 | 1,06 | 18 px | 0 |
| 768 × 1024 (tablette) | 0,95 | 16,1 px | 0 |
| 1024 × 768 (tablette couchée) | 0,94 | 16 px | 0 |
| 1440 × 900 (ordinateur) | 0,94 | 16 px | 0 |

Chaque étape est contrôlée : boutons atteignables et d'au moins 40 px, dessin et bulle dans l'écran sans se recouvrir, images chargées, aucune erreur JS. Gestes vérifiés : « Suite » jusqu'à « J'ai compris ! », « Retour », la croix, la touche Échap, l'ouverture par la pastille de l'île. Les 40 voix se lancent.

Reste ouvert :

- **Police manuscrite du carnet** : le jeu utilise celle du système (Segoe Print sur Windows, Bradley Hand ou Noteworthy sur iPhone, iPad et Mac). Android n'en a pas : les annotations y sont en Lexend, la police du jeu. Pour un rendu identique partout, il faut embarquer une police libre.
- **Petits téléphones** : à 320 × 568, le texte de la bulle fait 12 px. Lisible, mais petit.
- **iOS** : l'appli de l'App Store n'aura les nouvelles leçons qu'avec une nouvelle compilation et une soumission.

## Limites

- Contrôles faits dans Chrome sans écran (émulation des tailles), pas sur de vrais appareils ni dans Safari.
- Aucun test avec des enfants.
- Pas d'animation maquettée entre les étapes (apparition des billes, sauts sur la droite).
- Rien n'est commité : `src/app.html`, `index.html` et `CLAUDE.md` sont modifiés ; le dossier `design/pi-texplique/` et `tools/lecons-captures.mjs` sont nouveaux.
