# Revue A : générateurs de maths CP, CE1, CE2

Fichier relu : `src/app.html`, lignes 1793-2133, 2224-2383 et 2430-2437 (lues en entier), plus le code qui affiche ces questions (lignes 6047-6067, 6102-6181, 6243-6331, 6369-6374 et 6708), lu pour comprendre ce que l'enfant voit après une erreur.

## Résultat d'ensemble

**Aucune bonne réponse fausse trouvée dans cette zone.** Les défauts trouvés sont tous dans ce qui entoure la réponse : message affiché après une erreur, indice, libellé de la réponse de l'enfant, accords.

Ce qui a été mesuré :

- **420 000 questions tirées** (4 000 par classe, île et niveau : 3 classes, 7 îles, 5 niveaux) et contrôlées par script : bonne réponse présente une seule fois dans les choix, aucun doublon de valeur ni de libellé, au moins 2 pièges, aucun choix négatif, réponse au pavé entière et inférieure à 1 000 000, blocs à 19 au plus par colonne, graduation sur la droite, somme payable avec les pièces proposées (30 pièces au plus), nombre entier de parts de pizza, et toutes les égalités « a + b = c », « a − b = c », « a × b = c », « a ÷ b = c » écrites dans les explications, les indices et les « pourquoi ». Seule anomalie de structure : une question à 2 choix (constat 6).
- **Environ 143 000 questions recalculées à partir de leur seul énoncé** (durées, monnaie à rendre, sommes de deux prix, problèmes du CP et du CE1, groupes et partages, gâteau, sommes et comparaisons de fractions, heures de l'après-midi) : aucune incohérence entre l'énoncé, `answer` et `answerText`.
- **Relecture à l'œil d'un exemple de chaque gabarit de phrase** produit par 2 000 à 3 000 tirages par niveau.
- **Trois défauts reproduits dans le vrai jeu** (Chrome sans fenêtre, sur `index.html` servi en local, clic sur un mauvais choix puis lecture de la fiche d'erreur).

Scripts de mesure : `C:\Users\P9C13~1.ROU\AppData\Local\Temp\claude\s\894747861918\scratchpad\revA\` (`t1.js` contrôles, `t2.js` gabarits, `t3.js` diagnostics, `t4.js` recalcul, `t5.js` fréquences, `b1.mjs` navigateur). Le dépôt n'a pas été modifié.

Limite : la reproduction dans le navigateur porte sur `index.html` tel qu'il est dans le dépôt ; je n'ai pas vérifié qu'il est à jour par rapport à `src/app.html`, mais le code en cause est identique dans la source.

---

## Constats majeurs

### 1. CE2, cuisine, niveau 4 : le message d'erreur dit « les parts ont la même taille » alors qu'elles ne l'ont pas

- **Gravité** : majeur. **Certitude** : certain (code et jeu réel).
- **Où** : `ce2Cuisine`, ligne 1918 (la question ne transmet pas son type) ; message choisi ligne 6308.
- **Exemple reproduit dans le jeu** : `5/9 ? 5/8`, l'enfant touche `=`. Fiche d'erreur : « Ta réponse : =. **Les parts ont la même taille : il suffit de comparer le nombre de parts, en haut.** On prend 5 parts dans les deux cas. Plus on coupe en beaucoup de parts, plus chaque part est petite. Donc 5/9 < 5/8. » Même message pour `5/6 ? 9/12` (bonne réponse `>`).
- **Pourquoi c'est faux** : le générateur tire trois types (`sameD`, `sameN`, `mult`) mais ne renvoie pas `ct`. `diagnose` prend alors le message par défaut, valable seulement pour deux dénominateurs égaux. Le message contredit l'explication qui le suit, et son conseil mène à l'erreur : comparer les nombres du haut donne un signe faux dans 49 % des questions du niveau (mesure sur 20 000 tirages ; 67 % des questions ont deux dénominateurs différents).
- **Correctif** : ajouter `ct: t` à l'objet renvoyé ligne 1918, comme le fait le CM1 ligne 2538. Les messages `sameN` et `mult` existent déjà lignes 6305-6306.

### 2. CE2, cuisine, niveau 3 : l'indice contredit l'énoncé et mène à la mauvaise réponse

- **Gravité** : majeur. **Certitude** : certain. Touche aussi le CM1, cuisine niveau 1, qui appelle `ce2Cuisine(pick([2, 3]))` (ligne 2530, hors de ma zone).
- **Où** : `ce2Cuisine`, ligne 1912 (même indice pour les niveaux 1 à 3).
- **Exemple** (`node tools/audit-jeu/tirage.js ce2 cuisine 3`) : « Le cuistot a coupé la pizza en 8 parts égales. Colorie : 3/4 ». Bonne réponse : 6 parts sur 8. Indice : « Le nombre du bas dit en combien de parts on coupe, celui du haut combien on en prend. »
- **Pourquoi c'est faux** : au niveau 3, la pizza est toujours coupée en 2 à 6 fois plus de parts que le dénominateur. La pizza est coupée en 8 et non en 4, et il faut colorier 6 parts et non 3. L'enfant qui suit l'indice colorie 3 parts, et la fiche d'erreur lui répond que « les parts sont 2 fois plus petites, il en faut 6 ». C'est le cas pour 100 % des questions du niveau.
- **Correctif** : quand `parts !== d`, un indice propre, par exemple « La pizza est coupée en 8, pas en 4 : chaque quart fait 2 petites parts. »

### 3. Horloge, toutes classes : la réponse de l'enfant s'affiche « 9:0 » au lieu de « 9 h »

- **Gravité** : majeur par sa fréquence (chaque erreur de lecture d'heure), sans erreur de fond. **Certitude** : certain (code et jeu réel).
- **Où** : valeurs internes `h:m` des choix, lignes 1889 et 1899 (`ce2Horloge`), 2067 (`cpClock`), 2357 (`ce1Half`), 2376 (heures de l'après-midi) ; durées en minutes lignes 1905 et 2365. Le libellé vient de la ligne 6279, qui affiche la valeur interne du choix ; il sert à la fiche d'erreur (ligne 6374) et au journal des parents (lignes 6370 et 6708).
- **Exemples reproduits dans le jeu** :
  - CP, horloge 3 : l'enfant touche « 9 h », la fiche affiche « **Ta réponse : 9:0.** La petite aiguille montre l'heure : elle est sur le 3, pas sur le 9. »
  - CE2, horloge 2 : l'enfant touche « 6 h 30 », la fiche affiche « **Ta réponse : 6:30.** »
- **Portée** : la fiche d'erreur est touchée dès que le piège a un « pourquoi » (CP horloge 3 et 5, CE1 horloge 1 à 5, CE2 horloge 1 à 4). Le journal des parents l'est pour toutes les questions d'heure (« a répondu 4:5, bonne réponse 4 h 05 ») et pour les durées, où un choix « 1 h 15 » est noté « 75 » à côté de « bonne réponse 1 h 30 » (lecture du code, non reproduit à l'écran).
- **Correctif** : ligne 6279, afficher le libellé du choix plutôt que sa valeur (par exemple un champ `txt` posé par ces générateurs : `hm(a, b)` et `dur(v)`).

---

## Constats mineurs

### 4. CP, cuisine, niveaux 1 et 2 : messages d'erreur de fractions sur une question sans fraction

- **Certitude** : certain (jeu réel). **Où** : `cpCuisine` ligne 2050 (question codée `n: 1, d: 2`) et `diagnose` lignes 6300-6304.
- **Exemple reproduit** : « Le cuistot a coupé la pizza en 6 parts. Pi en mange la moitié. » L'enfant colorie 2 parts. Fiche : « Ta réponse : 2 parts sur 6. **Le nombre du bas dit en combien de parts on coupe, pas combien on en colorie.** » Il n'y a aucun « nombre du bas » à l'écran : l'énoncé dit « la moitié de 6 ».
- Avec 1 part coloriée : « Tu as colorié 1 part, mais la pizza est coupée en 6 : les parts sont 3 fois plus petites, il en faut 3 » (plus petites que quoi ?). Pizza coupée en 2, toute coloriée : même message sur le « nombre du bas ».
- **Correctif** : un drapeau sur la question du CP pour ne garder que « Il manque N parts » ou « N parts de trop ».

### 5. Messages d'erreur génériques hors sujet sur des pièges sans « pourquoi »

- **Certitude** : certain (appel de `diagnose` sur 1 500 tirages par niveau). **Cause** : les pièges sans `why` tombent sur les règles générales des lignes 6323-6329 (chiffres inversés, à 1 près, une dizaine d'écart).
- **Exemples** :
  - CE1, mine 4 (ligne 2267) : « Dans 354, quel est le chiffre des centaines ? », choix 4, message « **Tu es à 1 près : un de trop.** » L'enfant a confondu deux rangs. Même chose au CP, mine 4 (ligne 1980) : « Dans 68, combien y a-t-il d'unités ? », choix 7.
  - CP et CE1, mine 5 (lignes 1991 et 2274) : « Quel est le plus grand nombre ? », bonne réponse 84, choix 83, message « Tu es à 1 près : il en manque un. »
  - CE1, stade 3 (ligne 2251) : « 223 − 10 = ? », choix 123 (une centaine enlevée au lieu d'une dizaine), message « **Tu as inversé des chiffres** ». Même faux diagnostic au CP, stade 4 (ligne 1965 : 33 − 10, choix 32) et au CE2, stade 3 (ligne 1824 : 44 − 20, choix 42).
  - CE1, horloge 5 (ligne 2378) : minutes dans un quart d'heure, choix 25, message « Tu t'es trompé d'une dizaine : une de trop. »
  - CP cuisine 2 et 3, CE1 cuisine 3 (lignes 2045, 2053, 2350) : partage de 20 en deux, choix 20, message « Tu t'es trompé d'une dizaine ».
- **Correctif** : donner un `why` à ces pièges (« Tu as enlevé une centaine au lieu d'une dizaine », « 4, c'est le chiffre des unités »), ou couper les règles générales pour ces questions.

### 6. CE1, cuisine, niveaux 1 et 2 : question à deux choix seulement

- **Certitude** : certain. **Où** : `ce1UnitFr`, lignes 2311-2314.
- **Exemple** : « Deux pizzas pareilles : l'une est coupée en 4 parts égales, l'autre en 3. Quelle part est la plus grosse ? » Choix : un quart, un tiers. Un seul piège, une chance sur deux au hasard. Environ 17 % des questions de ces deux niveaux.
- **Correctif** : ajouter « elles sont pareilles ».

### 7. Indices qui ne vont pas avec la question tirée

- **CE1, cuisine 1 et 2** (ligne 2310) : « Chaque part de la tarte est un quart de la tarte. Combien faut-il de parts… ? » Indice : « Le nombre du bas dit en combien de parts égales on a coupé la tarte. » Aucune fraction en chiffres n'est affichée. Certain.
- **CE1, stade 1** (ligne 2244) : indice unique « Passe par 10 : c'est plus facile. », y compris pour « 5 + 4 = ? » ou « 9 − 5 = ? ». 25 % des questions du niveau ne passent pas par 10. Certain.
- **CE2, stade, tous niveaux** (ligne 1837) : indice unique « Pi dit : coupe le calcul en deux petits calculs faciles. », y compris pour « 6 + 2 = ? », « Le double de 7 ? » ou « 51 × 100 = ? ». Certain.
- **CE1, cuisine 5** (ligne 2330) : « En haut : combien de parts **il** a mangées » quand la question parle de Lila. Certain.

### 8. CE2, canons : l'indice donne la réponse quand le multiplicateur vaut 1, 2 ou 3

- **Certitude** : certain. **Où** : `ce2Canon`, ligne 1809.
- **Exemple** : « 2 × 10 = », indice « Compte de 10 en 10, 2 fois : **10, 20**… ». L'indice liste les trois premiers résultats, donc la réponse elle-même. Fréquence : 31 % des questions au niveau 1, 23 % au niveau 2, 15 % au niveau 3, 6 % aux niveaux 4 et 5.
- **Correctif** : s'arrêter avant le dernier bond.

### 9. CE2, stade, niveau 5 : explication « puis 0 »

- **Certitude** : certain. **Où** : ligne 1835.
- **Exemple** : « 46 − 30 = ? », explication « On enlève 30 puis 0 : 46 − 30 = 16, puis 16 − 0 = 16. » 2 % des questions du niveau (quand le nombre retiré est une dizaine entière).
- **Correctif** : si `b % 10 === 0`, écrire « On enlève 3 dizaines : 46 − 30 = 16. »

### 10. Monnaie à rendre de moins de 1 € : « 0,92 € » d'un côté, « 92 c » de l'autre

- **Certitude** : certain. **Où** : `answerText: fmtE(target)`, lignes 2297 (CE1, marché 5) et 1869 (CE2, marché 4).
- **Exemple** : « Un client achète des bananes à 4,08 € et paye avec un billet de 5 € », bonne réponse affichée « **0,92 €** », explication « On rend **92 c** », pièces étiquetées en « c ». 25 % des questions au CE1, 22 % au CE2.
- **Correctif** : `fmtC(target)`.

### 11. Accords et pluriels

- **CP, cuisine 5** (`cpProbleme`, ligne 2025) : « Lila donne 6 billes à un ami… », explication « Lila avait les 14 qui restent et **les 6 donnés** ». Avec « billes » ou « pommes », il faut « données ». 12,5 % des questions du niveau. Certain.
- **CE1, cuisine 5** (ligne 2329) : libellé du journal des parents « **1 parts** sur 6 » (6 % des questions du niveau). Certain.

### 12. Remarques (aucune réponse fausse)

- **CP, horloge 2** (ligne 2082) : « Combien y a-t-il de jours dans une semaine ? » sort dans 40 % des tirages et le niveau n'a que 8 questions différentes, donc des répétitions dans une escale de 6 questions.
- **CE1, horloge 5** (ligne 2374) : « 6 heures et quart de l'après-midi, c'est 18 h 15 ». On dit plutôt « du soir ». La réponse est juste.

---

## Relu sans rien trouver

- **`opts`** (lignes 1795-1796) : toujours 3 choix distincts, jamais de négatif, la bonne réponse jamais doublée.
- **CE2** : `ce2Canon` (résultats, facteur caché, division : réponse unique) ; `ce2Foot` niveaux 1 à 5 pour les réponses et les pièges ; `ce2Mine` (nombres en lettres vérifiés sur les cas à risque : 80, 200, 71, 81, 91, 1 001, 1 100 ; colonnes de 10 à 19 blocs ; quatre formes de décomposition) ; `ce2Chasse` ; `ce2Marche` niveaux 1 à 5 (sommes payables, monnaie juste) ; `ce2Horloge` (lecture à l'heure, à la demie, au quart, à 5 minutes, à la minute, durées ; cas 12 h et aiguilles échangées sans doublon) ; `ce2Cuisine` pour les réponses (pizzas, comparaisons, gâteau).
- **CP** : `cpCanon`, `cpFoot`, `cpMine` (construction, lecture, dizaines et unités, comparaison, plus grand nombre), `cpChasse`, `cpMarche` (5 niveaux), `cpProbleme` (4 types, accords il/elle et verbe/objet), `cpGroupes` (singulier de panier, seau, assiette, boîte), `cpCuisine` pour les réponses, `cpSuite` (jours et mois, passage dimanche/lundi et décembre/janvier), `cpClock`, `WEEK`, `MOMENTS`, `cpHorloge`.
- **CE1** : `ce1Canon`, `ce1Foot` pour les réponses (retenues à la dizaine et à la centaine), `ce1Mine`, `ce1Chasse`, `ce1Marche` (5 niveaux), `ce1UnitFr` pour les réponses et les noms de fractions, `ce1Pizza`, `ce1Fractions` (somme inférieure à l'unité, pièges distincts), `ce1Compare`, `ce1Probleme`, `ce1Half`, `ce1Duree`, `ce1Horloge` (après-midi, minutes dans une heure).
- **Aiguillages** `genCanon` à `genCuisine` (lignes 2430-2436).
- **Mélange des choix** : plusieurs générateurs rendent la bonne réponse en premier, mais l'affichage remélange tous les choix (ligne 6060) : pas de défaut.
- **Rappel libre au Stade** (ligne 6248, CE1 et CE2) : la transformation des QCM en saisie au pavé garde le bon énoncé et la bonne réponse pour toutes les formes produites (« = ? », « … = 100 ? », « Le double de N ? »), à la lecture du code.

## Niveau de confiance

**Élevé** pour l'absence de bonne réponse fausse et pour les constats 1 à 4 (reproduits). **Élevé** pour les constats 5 à 11 (lus dans le code et tirés). **Moyen** pour la portée exacte du constat 3 dans le journal des parents (lue dans le code, non affichée à l'écran).
