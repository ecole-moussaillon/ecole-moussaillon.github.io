# Revue C : Île des Formes (`src/app.html`, lignes 2813 à 3475)

Relecture en lecture seule, le 05/12/2026. Aucun fichier du dépôt n'a été modifié.

## Bilan

**Aucun défaut bloquant ni majeur dans cette zone.** Sur toutes les figures tirées, la réponse attendue correspond à la figure dessinée : je n'ai trouvé aucun cas où le jeu compte faux, nomme mal une figure ou désigne le mauvais dessin. Les « questions et réponses qui ne concordent pas » signalées par les utilisateurs ne viennent donc probablement pas de l'île des Formes, sauf par les cinq ambiguïtés mineures ci-dessous (constats 1 à 5), où un enfant peut donner une réponse défendable et se la voir refuser.

9 constats, tous mineurs : 5 touchent le contenu (ambiguïté), 4 sont de présentation ou de formulation.

## Méthode

- Lecture intégrale des lignes 2813 à 3475.
- Recalcul chiffré : le JS du jeu est chargé dans Node (même principe que `tools/audit-jeu/tirage.js`), les coordonnées sont extraites du SVG de `prompt` (attributs `d`, `x`, `y`, `cx`, `cy`, `r`) et la réponse est recalculée indépendamment (longueurs, angles, produits scalaires, comptage de carreaux, pliage du patron en 3D, réflexion par rapport à l'axe, simulation du programme de déplacement).
- Balayage général : 4 000 questions par classe et par niveau (80 000 en tout) avec contrôles de structure : réponse présente une seule fois dans les choix, pas de choix en double, pas de piège sans `why`, réponse au pavé entière, `dg.m` ne contenant jamais la bonne réponse, `answerText` cohérent avec la réponse, unité de la zone de saisie égale à celle de la réponse affichée, tracés et textes dans le cadre. **Résultat : 0 anomalie.**
- Contrôle visuel : 37 figures rendues avec la feuille de style du jeu dans Chrome sans fenêtre (captures `vis1.png` à `vis3.png`).
- Scripts, sorties et captures : `C:\Users\P9C13~1.ROU\AppData\Local\Temp\claude\s\894747861918\scratchpad\revC\` (`load.js`, `util.js`, `t0.js` à `t5b.js`, `t0.out` à `t4.out`, `vis.js`).

---

## Constats

### 1. Polygone à 8 côtés dont un sommet est presque plat : il paraît n'avoir que 7 côtés

- **Gravité** : mineur. **Certitude** : certain (mesuré et vu sur capture).
- **Classe, niveau** : CE1, niveau 1. **Fonction** : `gCotes`, ligne 3276.
- **Exemple reproduit** : « Combien de sommets a ce polygone ? », réponse attendue 8. Sommets tirés : `102,117 100,84 103,47 149,28 189,55 200,94 193,130 145,142`, angles intérieurs `124 170 117 123 141 152 115 137`. Le deuxième sommet (170°) est sur une ligne presque droite : on voit un heptagone avec un point au milieu d'un côté (capture `vis1.png`, première vignette).
- **Fréquence** (60 000 tirages, environ 10 000 par nombre de côtés) : pour les octogones, un angle dépasse 160° dans 18,5 % des tirages, 165° dans 6,0 %, 170° dans 1,45 % (maximum mesuré : 176°). Pour 7 côtés : 0,9 % au-dessus de 160°. Rien de 3 à 6 côtés. Aucun polygone non convexe.
- **Pourquoi** : le rayon varie de 0,80 à 1,00 et l'angle de ± 9°. Avec 8 sommets, un sommet à 0,80 entre deux voisins à 1,00 tombe sur la corde qui les relie (cos 36° = 0,809).
- **Correctif proposé** : rayon fixe (`r = 1`) à partir de 7 côtés. Les angles intérieurs restent alors entre 126° et 144° pour l'octogone. Autre solution : retirer tout tirage dont un angle intérieur dépasse 155°.

### 2. « Est-ce un rectangle ? » sur le pentagone : deux propositions « non » sont vraies

- **Gravité** : mineur. **Certitude** : certain pour le fait, probable pour la gêne.
- **Classe, niveau** : CE1, niveau 2. **Fonction** : `gRectOuPas('rect')`, lignes 3290 (figure) et 3297 à 3301 (choix et messages).
- **Exemple reproduit** (`node tools/audit-jeu/tirage.js ce1 formes 2`) :
  > Cette figure est-elle un rectangle ? ‖ [figure : maison à 5 côtés]
  > choix : oui | ✔ non, il n'a pas 4 côtés | non, ses 4 angles ne sont pas tous droits ⟨Ce n'est pas la bonne raison. Cette figure a 5 côtés. Un rectangle a 4 côtés et 4 angles droits.⟩
- **Fréquence** : 801 sur 4 000 tirages de `gRectOuPas('rect')`, soit 20 % (10 % des questions du niveau 2 de CE1).
- **Pourquoi** : la « maison » a 2 angles droits sur 5. Ses angles ne sont donc pas tous droits : l'enfant qui choisit cette raison dit quelque chose de vrai (seul le « 4 » de la formulation est inexact) et reçoit « Ce n'est pas la bonne raison ».
- **Correctif proposé** : remplacer la maison par une figure en L (6 côtés qui suivent tous le quadrillage, que des coins droits). La seule raison possible devient alors le nombre de côtés.

### 3. Triangle « quelconque » avec un angle de 82°, alors que « triangle rectangle » est proposé

- **Gravité** : mineur. **Certitude** : certain pour la mesure, probable pour la gêne.
- **Classe, niveau** : CE1 niveau 1 et CE2 niveau 1. **Fonction** : `gFigName`, type `tri`, ligne 2901.
- **Exemple reproduit** : sommets `[0, 1.4] [2.6, 1.4] [1.8, 0]`, angles 38° / 60° / 82°. Choix : ✔ triangle | triangle rectangle ⟨Un triangle rectangle a un angle droit : il n'y en a pas ici.⟩ | rectangle. Capture `vis1.png`, troisième vignette : l'angle du haut paraît droit à l'œil.
- **Fréquence** (20 000 tirages) : angle de 82° dans 19,8 % des triangles (abscisse 1,8), 80° dans 20 %, 78° dans 20 %. Le piège « triangle rectangle » est proposé dans 100 % des tirages.
- **Pourquoi** : le commentaire de la ligne 2901 dit « l'angle en B reste ≤ 74°, jamais droit ni presque droit ». C'est vrai pour B, mais l'angle au troisième sommet va de 73,5° à 82°. La figure n'a pas de codage d'angle droit, donc la réponse attendue reste défendable, mais un enfant qui juge à l'œil ou à l'équerre sur l'écran peut hésiter.
- Remarque : à l'abscisse 2,2 (20 % des tirages), deux côtés mesurent 2,600 et 2,608 : le triangle paraît isocèle. Sans conséquence aujourd'hui, car « triangle isocèle » n'est pas proposé en CE1 ni en CE2.
- **Correctif proposé** : un triangle nettement obtus, par exemple troisième sommet `[rnd(31, 35) / 10, 0]` : angles d'environ 23° / 110 à 123° / 36 à 46°, trois côtés bien différents, aucun angle à moins de 19° de l'angle droit. Corriger aussi le commentaire.

### 4. « Trois côtés de même longueur » : « isocèle » est refusé alors que le message reconnaît qu'il est juste

- **Gravité** : mineur. **Certitude** : certain (lecture et tirage).
- **Classe, niveau** : CM1, niveau 2. **Fonction** : `gProps`, donnée `GPROP.cm1`, ligne 3408.
- **Exemple** : « Un triangle qui a trois côtés de même longueur est un triangle : » ✔ équilatéral | isocèle ⟨Il est bien isocèle, mais avec trois côtés de même longueur, le nom le plus précis est « équilatéral ».⟩ | rectangle.
- **Fréquence** : 127 sur 4 000 questions du niveau 2 de CM1 (3,2 %).
- **Pourquoi** : contrairement à `gFigName`, la consigne ne demande pas « le nom le plus précis ». Le message du piège admet lui-même que la réponse est vraie.
- **Correctif proposé** : écrire la consigne « Un triangle qui a trois côtés de même longueur est un triangle (nom le plus précis) : », ou remplacer le piège « isocèle » par « quelconque ».

### 5. « Un morceau de sucre » et « Un dé à jouer » : le piège « pavé droit » est contestable

- **Gravité** : mineur. **Certitude** : probable.
- **Classe, niveau** : CE1, niveau 3. **Fonction** : `gSolObjet`, données `GOBJ` lignes 3436 et 3437, pièges ligne 3441.
- **Exemple reproduit** (`node tools/audit-jeu/tirage.js ce1 formes 3 300 sucre`) :
  > Un morceau de sucre a la forme : ✔ d'un cube | d'un cône | d'un pavé droit ⟨Un pavé droit a 6 faces rectangulaires.⟩
- **Fréquence** : le piège « pavé droit » sort dans 2 tirages sur 5 (40 %) quand la réponse est « cube » ; les deux objets représentent 2 des 12 objets.
- **Pourquoi** : les morceaux de sucre courants en France sont des pavés, pas des cubes. Et un cube est un pavé droit particulier : ailleurs (`GSOL.cube`, ligne 3164), le message le dit (« Un cube est bien un pavé droit particulier, mais… »), pas ici.
- **Correctif proposé** : ne jamais tirer `pave` comme piège quand la réponse est `cube`, et remplacer « Un morceau de sucre » par un objet sans débat (par exemple « Un glaçon en forme de dé » ou un second dé).

### 6. Cercle : les lettres E et F recouvrent leur point en haut et en bas du cadre

- **Gravité** : mineur (présentation). **Certitude** : certain.
- **Classe, niveau** : CE2 niveau 1, CM1 niveau 1, CM2 niveau 1. **Fonction** : `gCercle`, ligne 2952, et `gLab`, ligne 2836.
- **Mesure** : 873 étiquettes sur 9 628 (9 %) sont à moins de 9 px de leur point (minimum 5 px, au lieu des 14 px prévus). Capture `vis1.png`, vignette « extrémité en haut ».
- **Pourquoi** : le cercle va de y = 17 à y = 153 dans un cadre de 170 ; `gLab` ramène l'étiquette dans le cadre, donc sur le point.
- **Conséquence** : aucune sur la réponse (la question ne cite ni E ni F).
- **Correctif proposé** : rayon de 60 au lieu de 68, ou supprimer les lettres E et F, qui ne servent pas.

### 7. Comparaison d'angles : la lettre touche les côtés d'un angle étroit

- **Gravité** : mineur (présentation). **Certitude** : certain.
- **Classe, niveau** : CM1 niveau 3, CM2 niveau 2. **Fonction** : `gAngleCmp`, ligne 3006.
- **Mesure** : l'étiquette est à 36 px du sommet ; pour un angle de 25°, il reste 15,5 px entre les côtés pour une lettre de 16 px. Capture `vis1.png`, vignette `gAngleCmp`.
- **Conséquence** : aucune sur la réponse. **Correctif proposé** : placer l'étiquette à 50 px du sommet quand l'angle est inférieur à 35°, ou à l'extérieur de l'angle.

### 8. Patron : six carrés en ligne expliqués par « cinq carrés en ligne »

- **Gravité** : mineur. **Certitude** : certain. **Classe** : CE2, CM1, CM2, niveau 5. **Fonction** : `gPatron`, lignes 3208 et 3211.
- **Fréquence** : 6 sur 4 000 tirages. La réponse (« non ») est juste ; seule l'explication parle de cinq carrés pour une bande de six.
- **Correctif proposé** : « avec cinq carrés ou plus en ligne ».

### 9. Lettres N, S et Z : message peu clair

- **Gravité** : mineur (formulation). **Certitude** : certain. **Classe** : CE2 niveau 3, CM1 niveau 5. **Fonction** : `gLettre`, ligne 3432.
- **Exemple reproduit** : « Essaie de plier la lettre Z : aucun pli ne fait se superposer les deux moitiés. Elle se retrouve à l'envers si on la tourne, mais ce n'est pas une symétrie par pliage. »
- **Pourquoi** : « elle se retrouve à l'envers » dit le contraire de ce qu'on veut dire : après un demi-tour, la lettre est de nouveau identique.
- **Correctif proposé** : « Elle reste la même si on lui fait faire un demi-tour, mais ce n'est pas une symétrie par pliage. »

### Points regardés et écartés (pas des défauts)

- `gDroites` : dans 11 % des figures de droites sécantes, une étiquette est presque aussi près de l'autre droite que de la sienne. Sans conséquence : la question est la même si l'on échange (d) et (d').
- `gFigName`, trapèze : un angle non codé peut atteindre 83,8°. Sans conséquence : « trapèze rectangle » n'est pas proposé comme piège du trapèze.
- `gPatron` : la liste des patrons est juste (voir ci-dessous).

---

## Fonctions contrôlées sans défaut

### Par recalcul chiffré (coordonnées extraites du SVG)

| Fonction | Tirages | Ce qui a été recalculé | Résultat |
|---|---|---|---|
| `gFigName` (carré, rectangle, losange, trapèze, trapèze rectangle, triangle rectangle, isocèle, équilatéral) | 12 000 (4 classes) | angles, longueurs, parallélisme, nombre de codages, étiquettes A à D sur le bon sommet, pièges vrais annoncés comme « moins précis » | conforme ; rectangle jamais carré (rapport 1,6 à 2,4), losange jamais carré (angle le plus proche de 90° : 67°), isocèle jamais rectangle ni équilatéral |
| `gPolyName` | 3 000 | nombre de sommets, convexité, angle maximal (128° au plus), côté minimal 43 px | conforme |
| `gCercle` | 9 000 | rayon, diamètre ou corde d'après les distances au centre ; calculs rayon et diamètre | conforme ; corde à 31 px au moins du centre |
| `gLine`, `gDroites` | 14 000 | angle entre les droites, intersection dans le tracé, codage de l'angle droit | conforme ; sécantes entre 30° et 60°, parallèles écartées de 36 à 50 px |
| `gAngleType` | 3 000 | mesure de l'angle, côté de l'arc | conforme (aigu 25 à 65°, droit 90°, obtus 115 à 160°) |
| `gAngleCmp` | 8 000 | les deux mesures, écart (25° au moins), messages « côtés plus longs », débordement | conforme ; marge minimale 10,8 px |
| `gAngleNom` | 3 000 | sommet marqué = lettre du milieu, étiquettes sur le bon sommet, pas de piège de même sommet | conforme |
| `gPolyo`, `gHole`, `gShape`, `gCarreaux` | 4 000 | aire, périmètre, connexité, trous, coins qui se touchent | conforme ; aucun trou, aucun pincement |
| `gDemi` | 4 000 | aire par la formule des lacets, demi-carreaux dans des cases vides distinctes, explication | conforme |
| `gCmpAB` | 4 000 | aires et périmètres des deux figures, messages et explication | conforme |
| `gRectFig`, `gRectMes` | 4 000 | aire, périmètre, côté manquant, proportions du dessin, cotes, unités cm et cm² | conforme |
| `gConv` | 4 000 | conversions m², dm², cm² | conforme |
| `gQuelRect` | 4 000 | une seule proposition d'aire juste, messages des pièges | conforme |
| `gPoly3`, `gSolCompte` | 12 000 | faces, arêtes, sommets ; arêtes pleines et pointillées dessinées | conforme (cube et pavé 6/12/8, pyramide 5/8/5, prisme 5/9/6) |
| `gNet` | 216 hexaminos fixes | comparaison avec un pliage en 3D écrit à part | **35 formes libres, exactement 11 patrons**, 0 désaccord, résultat indépendant de la case de départ |
| `gPatron` | 4 000 | réponse d'après la liste des 11 patrons, cohérence de l'explication | conforme (sauf constat 8) |
| `gSym` | 8 000 (CE2 et CM2) | réflexion de la figure bleue par rapport à l'axe dessiné, pour les trois cases | exactement une case juste, toujours celle de la réponse ; jamais deux cases identiques ; messages des pièges exacts |
| `gDepl` | 12 000 (CE1, CM1, CM2) | simulation du programme depuis la position et le sens de la flèche | arrivée toujours sur le point annoncé, trajet toujours dans le quadrillage, trois points distincts |
| `gRectOuPas` | 8 000 | angles droits et longueurs des côtés sur le quadrillage | conforme (sauf constat 2) |
| `gPos` | 4 000 | position relative des formes, forme du milieu | conforme |
| `gRegle` | 4 000 | longueur du segment au millimètre, départ décalé, une seule proposition juste, messages | conforme |
| `gConvL` | 8 000 (CE1 et CE2) | conversions de longueurs | conforme |
| `gPerimPoly` | 4 000 | somme des cotes, cote posée sur le bon côté, pas de chevauchement, ordre des longueurs | conforme |
| `gfit`, `genFormes` | 80 000 | cadre, structure des questions, aiguillage par classe et par niveau | 0 anomalie |

### Par lecture et tirages, sans recalcul (contenu fixe, sans figure calculée)

`gq`, `gDegres` et `GDEG`, `gSolNom` et `GSOL`, `gSolFaces`, `gRound` (vérifié sur capture), `gUnite` et `GUNIT`, `gProps` et `GPROP` (sauf constat 4), `gLettre` (listes de lettres vérifiées pour la police Lexend ; sauf constat 9), `gSolObjet` (sauf constat 5).

---

Niveau de confiance : **élevé** pour l'absence de défaut bloquant ou majeur (recalcul indépendant sur plusieurs milliers de tirages par fonction) ; **moyen** pour l'appréciation de la gêne réelle des constats 2, 3 et 5, qui dépend de la façon dont un enfant lit la figure.
