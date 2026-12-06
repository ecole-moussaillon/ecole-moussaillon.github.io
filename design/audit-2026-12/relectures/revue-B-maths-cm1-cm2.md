# Revue B : générateurs de maths CM1 et CM2 (`src/app.html`, lignes 2438 à 2812)

Relecture en lecture seule. Aucun fichier du dépôt n'a été modifié.

## Méthode

- Lecture complète des lignes 2438 à 2812, et des utilitaires appelés depuis la zone : `opts` (l. 1795), `hm` / `dur` (l. 1871-1872), `dch` (l. 2439), `labN` (l. 2508), `fch` (l. 2584), `nch` (l. 2586), `hms` / `durS` (l. 2783-2784), `diagnose` (l. 6294-6329), limites d'interface (l. 6109, 6795, 6862).
- Tirages : `node tools/audit-jeu/tirage.js` pour la lecture, puis scripts Node du scratchpad (dossier `revB`) : 3 000 tirages par classe, île et niveau (16 îles-niveaux de maths x 2 classes) avec contrôles automatiques (une seule proposition égale à `answer`, pas de doublon affiché, au moins 2 pièges, pas de « undefined » ni « NaN », pas de point décimal, réponse au pavé entière, positive et de longueur admise, graduation sur la droite, somme payable en 30 pièces au plus), et 20 000 tirages pour l'égalité de valeur entre propositions fractionnaires et décimales.
- Relecture à l'oeil de 20 à 60 questions par île, classe et niveau (énoncé, propositions, explication, indice, journal parents).
- Fréquences mesurées, pas estimées, sauf mention contraire.

Bilan : aucune bonne réponse fausse dans le cas général. Un cas limite rare donne une question à deux réponses défendables (constat 1). Aucun défaut « bloquant » (question infaisable avec l'interface). Le défaut le plus visible pour l'enfant est le message de diagnostic générique, faux sur une grande partie des QCM de la zone (constat 2).

---

## Constats

### 1. Encadrement d'un nombre « décimal » qui est en fait un entier

- Gravité : majeur (rare).
- Classe, île, niveau : CM2, mine, niveau 5.
- Fonction et lignes : `cm2Mine`, type `enc`, lignes 2705-2707.
- Exemple reproduit :
  - « Entre quels nombres entiers consécutifs se trouve 26 ? » : propositions « entre 26 et 27 » (comptée juste), « entre 0 et 1 », « entre 25 et 26 ». Explication : « La partie entière de 26 est 26 : 26 < 26 < 27. »
  - « Entre quels nombres entiers consécutifs se trouve 16 ? » : « entre 17 et 18 », « entre 16 et 17 » (comptée juste), « entre 15 et 16 ».
- Pourquoi c'est faux : `n = rnd(1001, 29999)` peut tomber sur un multiple de 1 000, donc sur un entier. 26 n'est pas strictement entre 26 et 27 ; « entre 25 et 26 » est tout aussi défendable, et l'explication écrit « 26 < 26 », ce qui est faux.
- Fréquence : 66 cas sur 66 906 encadrements tirés (0,099 % du type, environ 0,033 % du niveau).
- Correctif proposé : `do { n = rnd(1001, 29999); } while (n % 1000 === 0);`
- Certitude : certain (code et reproduction).

### 2. Messages « pourquoi » génériques faux ou hors sujet sur les QCM numériques sans `why`

- Gravité : majeur (fréquent).
- Classe, île, niveau : CM1 et CM2, plusieurs îles (détail ci-dessous).
- Fonction et lignes : repli générique de `diagnose`, lignes 6323-6329 (hors zone), appliqué aux questions de la zone dont les pièges n'ont pas de `why`.
- Exemples reproduits (bonne réponse, proposition choisie, message affiché) :
  - Droite graduée en lecture, `cm1Chasse` l. 2516 (niveaux 4-5), `cm2Chasse` l. 2716 et 2724 (niveaux 3-5) : « Quel nombre indique la flèche ? » bonne 1,3, choisi 1,2 : « Tu es à 1 près : il en manque un. » ; bonne 2,25, choisi 2,26 : « Tu es à 1 près : un de trop. » ; bonne 2,575, choisi 2,574 : même message ; bonne 11/10, choisi 12/10 : « Tu es à 1 près ». L'écart réel est d'un dixième, d'un centième ou d'un millième. Environ la moitié des mauvais choix de ces niveaux reçoivent ce message.
  - Position d'un chiffre, `cm1Mine` niveau 3 (l. 2490-2492), `cm2Mine` niveau 2 (l. 2677-2678) et niveau 4 type `chif` (l. 2692-2693) : « Quel est le chiffre des unités ? 237 700 » bonne 0, choisi 1 : « Tu es à 1 près : un de trop. »
  - Multiples et diviseurs, `cm2Canon` niveaux 1-2 (l. 2590-2612) : « Quel nombre est un multiple de 8 ? » bonne 32, choisi 33 : « Tu es à 1 près : un de trop. » ; bonne 56, choisi 65 : « Tu as inversé des chiffres… » ; « diviseur commun à 4 et à 6 » bonne 2, choisi 3 : « Tu es à 1 près ».
  - Conversions, `cm2Horloge` niveaux 2-3 (l. 2794 et 2798) : « Combien de secondes dans 9 min 50 s ? » bonne 590 s, choisi 950 s : « Tu as inversé des chiffres » (le piège vient de « 1 min = 100 s ») ; « 3 jours et 12 h » bonne 84 h, choisi 48 h : « Tu as inversé des chiffres » (le piège vient de « 1 jour = 12 h »).
  - Autres : arrondi `cm2Mine` niveau 5 (72,6 : bonne 73, choisi 72 : « Tu es à 1 près ») ; `cm2Cuisine` niveau 1 (« 4/6 de 30 grammes » : bonne 20 g, choisi 10 g : « Tu t'es trompé d'une dizaine ») ; `cm1Horloge` niveau 3 (bonne 55 min, choisi 1 h 05 : « Tu t'es trompé d'une dizaine ») ; aussi CM1 cuisine niveau 2 et CM2 stade niveau 5.
- Pourquoi c'est faux : le repli compare les nombres lus dans la bonne et la mauvaise proposition comme des entiers d'un calcul posé. Sur une lecture de graduation, une question de numération, un critère de divisibilité ou une conversion, il annonce une cause qui n'est pas la bonne, parfois un écart faux (« à 1 près » pour un écart de 0,01).
- Correctif proposé : (a) donner un `why` aux pièges dont on connaît l'origine, par exemple `[m * 100 + s, 'Une minute, c'est 60 secondes, pas 100.']` ; (b) restreindre le repli des lignes 6323-6329 aux questions de calcul (par exemple `q.kind === 'keypad'`, ou un drapeau posé par les générateurs de calcul), et le couper pour les décimaux, les fractions et les réponses avec unité.
- Certitude : certain (messages reproduits par appel direct de `diagnose` sur 1 500 tirages par niveau).

### 3. Multiple commun : un seul piège

- Gravité : mineur.
- Classe, île, niveau : CM2, canons, niveau 2.
- Fonction et lignes : `cm2Canon`, type `mul`, lignes 2608-2611.
- Exemple reproduit : « Quel nombre est un multiple commun de 6 et de 4 ? » : « 30 », « 24 » (juste), deux propositions seulement ; « …de 7 et de 3 ? » : « 42 » (juste), « 28 ».
- Pourquoi c'est faux : `[a*rnd(2,9), b*rnd(2,9), a*b+a].filter(x => x % a || x % b)` retire les candidats qui sont eux-mêmes des multiples communs, puis `nch` dédoublonne ; il peut ne rester qu'un piège.
- Fréquence : 56 sur 3 000 tirages du niveau (1,9 %, environ 5,6 % du type).
- Correctif proposé : compléter la liste tant qu'elle a moins de 2 éléments distincts, avec d'autres non-multiples communs (par exemple `a*b - a`, `a*b + b`, `a*(b+1)` filtrés par la même condition).
- Certitude : certain.

### 4. Écriture décimale : un seul piège quand les trois chiffres sont égaux

- Gravité : mineur (très rare).
- Classe, île, niveau : CM1, mine, niveau 5.
- Fonction et lignes : `cm1Mine`, type `ecr`, lignes 2500-2502.
- Exemple reproduit : « 7 unités, 7 dixièmes et 7 centièmes » : « 7,77 » (juste), « 77,7 », deux propositions seulement.
- Pourquoi c'est faux : quand a = d = c, deux des pièges (permutations de chiffres) redonnent la bonne réponse et sont retirés.
- Fréquence : 4 sur 3 000 (0,13 %).
- Correctif proposé : retirer si `a === d && d === c`, ou ajouter un piège de secours (`${a},0${c}`).
- Certitude : certain.

### 5. Multiplication par 10 : deux pièges de même valeur

- Gravité : mineur.
- Classe, île, niveau : CM2, stade, niveau 1.
- Fonction et lignes : `cm2Foot`, lignes 2638-2639 (cas f = 10).
- Exemple reproduit : « 94,18 × 10 = ? » : « 94,18 », « 941,8 » (juste), « 94,180 » ; « 4,01 × 10 » : « 40,1 » (juste), « 4,01 », « 4,010 ».
- Pourquoi c'est faux : pour f = 10, `D(r / 10)` redonne le nombre de départ, et le piège « on ajoute un zéro » (`${D(v)}${z}`) vaut ce même nombre. Les deux pièges sont le même nombre écrit de deux façons : la question se réduit à un choix à deux réponses.
- Fréquence : 184 sur 3 000 (6 % du niveau).
- Correctif proposé : pour f = 10, remplacer `D(r / 10)` par `D(r * 10)` (virgule décalée d'un rang de trop).
- Certitude : certain.

### 6. Pluriels et phrases répétées

- Gravité : mineur.
- a) CM1 horloge niveau 1, et CM2 horloge niveau 1 par renvoi (l. 2791) : `cm1Horloge`, ligne 2559. « La grande aiguille montre 1 minutes » quand m = 1. Fréquence : 52 et 55 sur 3 000 (1,7 %). Correctif : `${m} minute${m > 1 ? 's' : ''}`.
- b) CM2 marché niveau 3 : `cm2Marche`, ligne 2736, journal des parents. « 1 lanternes (4 pour 11,20 €) », « 1 sacs de riz (3 pour 11,40 €) ». Fréquence : 1 013 sur 3 000 (toutes les questions où n = 1). L'énoncé vu par l'enfant est correct (« Paye 1 lanterne »). Correctif : choisir le singulier dans `log` quand n = 1, comme dans l'énoncé.
- c) CM1 horloge niveau 2 : `cm1Horloge`, ligne 2561. Quand h = 1, l'explication dit « 1 h = 60 min. 1 h = 60 min, et 60 + 5 = 65 min. » Les lignes 2794 et 2797 de `cm2Horloge` ont la garde `> 1` qui manque ici. Correctif : même garde.
- d) CM2 horloge niveau 3, type `jh` : `cm2Horloge`, ligne 2798. Quand j = 1 : « 1 jour = 24 h. 1 jour = 24 h, et 24 + 7 = 31 h. » Correctif : garde `j > 1`.
- Certitude : certain (reproduit).

### 7. Explications et indices maladroits ou hors sujet

- Gravité : mineur.
- a) CM1 stade niveau 2, type `c1000` : `cm1Foot`, ligne 2467. Pour a de 910 à 990 : « 990 + 10 = 1000, puis 1 000 + 0 = 1 000. Donc 10 + 0 = 10. » Étape à zéro inutile, et « 1000 » écrit sans espace à côté de « 1 000 ». Environ 9 % du type. Correctif : quand la centaine supérieure vaut 1 000, écrire directement « a + ans = 1 000 ».
- b) CM2 marché niveaux 1 à 3 : `cm2Marche`, ligne 2745. Indice commun : « Pas besoin de chercher le prix d'un seul objet : regarde combien de fois plus (ou moins) tu en achètes. » Hors sujet au niveau 2, où l'on additionne deux lots (« 5 sacs de riz coûtent 7,25 € et 1 sac de riz coûte 1,45 €. Paye 6 sacs de riz ») ; contradictoire au niveau 3 quand n = 1 (« 4 lanternes coûtent 11,20 €. Paye 1 lanterne » : on cherche justement le prix d'un objet). Correctif : un indice par niveau.
- c) CM2 mine niveau 5, type `arr` : `cm2Mine`, ligne 2704. « 92,5 est entre 92 et 93. Avec 5 dixièmes, il est plus près de 93 (avec 5 dixièmes, on arrondit à l'entier supérieur). » 92,5 est à égale distance de 92 et de 93. Correctif : pour le chiffre 5, ne garder que la règle (« il est juste au milieu : par convention, on arrondit à l'entier supérieur »).
- d) Faux décimaux : `cm2Foot` niveau 2 type `subI` (l. 2645), `cm1Foot` niveau 4 (l. 2475-2476), `cm2Foot` niveau 4 (l. 2656). Quand le nombre tiré est un multiple de 10 (dixièmes nuls), l'énoncé devient entier (« 11 − 5 », « 9 × 10 = ? », « 20 ÷ 10 », « 3 × 5 = ? ») alors que l'explication et l'indice parlent des dixièmes (« Les dixièmes ne changent pas », « le chiffre des dixièmes devient celui des unités »). Environ 10 % des tirages de ces types. Le résultat reste juste. Correctif : retirer tant que `x % 10 === 0`.
- e) CM1 canons, type `d100` : `cm1Canon`, ligne 2453. L'énoncé et le journal affichent « 4 × 1000 » sans espace quand b = 10, alors que l'explication écrit « 1 000 ». Correctif : `fmt` sur le facteur.
- Certitude : certain (reproduit), sauf la fréquence de a) et d), estimée d'après les bornes de tirage.

---

## Relu sans rien trouver

Vérifié par lecture du code, contrôles automatiques sur 3 000 tirages par niveau et relecture d'échantillons. Les réserves déjà listées plus haut ne sont pas répétées.

- `dch` (l. 2439), `fch` (l. 2584) : jamais de piège égal à la bonne réponse. Sur 20 000 tirages par niveau (CM1 cuisine 2, 4, 5 ; CM2 cuisine 2, 4, 5 ; CM2 jungle 5 ; CM2 stade 5), aucune proposition de même valeur que la bonne réponse, aucun couple de pièges de même valeur.
- `cm1Canon` niveaux 1 à 5 : produits, quotients, restes, multiplications à deux chiffres.
- `cm1Foot` niveaux 1, 3 et 5 ; niveaux 2 et 4 hors remarques 7a et 7d.
- `cm1Mine` niveaux 1 à 4 (dont l'écriture en lettres) ; niveau 5 hors constat 4.
- `cm1Chasse` niveaux 1 à 5 : valeurs justes, graduation cible toujours entre 1 et 9, donc sur la droite et jamais sur une étiquette affichée.
- `cm1Marche` niveaux 1 à 5 : sommes payables (12 pièces au plus dans la solution la plus courte), rendus de monnaie justes.
- `cm1Cuisine` niveaux 1 à 5 : parts de pizza, fraction d'une quantité, comparaisons, passage fraction-décimal, sommes.
- `cm1Horloge` niveaux 3 à 5 et `durSteps` : durées et heures de fin justes, aucun passage de minuit (heure maximale 20 h 49).
- `cm2Canon` niveaux 1, 3, 4 et 5 (7 chiffres au plus, avec `big`) ; niveau 2 hors constat 3.
- `cm2Foot` niveaux 3 et 5 (tables de fractions et de pourcentages justes) ; niveaux 1, 2 et 4 hors constats 5 et 7d.
- `cm2Mine` niveau 1 et `wordsBig` : orthographe rectifiée correcte sur 40 cas limites (« cinq-cents millions », « quatre-vingts millions », « quatre-vingt-mille », « un million ») ; niveaux 2, 3 et 4.
- `cm2Chasse` niveaux 1 à 5.
- `cm2Marche` niveaux 1 à 5 : calculs de proportionnalité et monnaie justes.
- `cm2Cuisine` niveaux 1 à 5 : comparaisons vérifiées par produit en croix sur 3 000 tirages.
- `cm2Horloge` niveaux 2, 4 et 5, et `stepsS` : heure maximale 23 h 09, aucun passage de minuit.
- Sur l'ensemble : aucun texte « undefined » ou « NaN », aucun point décimal à la place d'une virgule, aucune réponse au pavé non entière, négative ou trop longue (6 chiffres, 9 avec `big`), aucune `answer` sans exactement une proposition correspondante, aucune proposition affichée en double, aucun paiement au-delà de 30 pièces.

Niveau de confiance : élevé pour les constats 1 à 7 (lus dans le code et reproduits). Moyen pour l'absence d'autres défauts rares : un cas à moins de 1 sur 3 000 par niveau, non détectable par mes contrôles automatiques, peut m'avoir échappé.
