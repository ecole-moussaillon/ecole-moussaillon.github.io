# Revue D : Île des Perroquets (anglais) et Île des Curiosités (culture)

Zone relue : `src/app.html`, lignes 3476 à 4089, en entier (lecture seule, aucun fichier du dépôt modifié).

## Méthode

- Lecture ligne à ligne des listes de vocabulaire, des 22 générateurs d'anglais, de `genAnglais` et des 250 questions de culture (5 classes × 5 thèmes × 10 questions).
- Tirages réels relus : 60 à 70 questions par classe et par niveau d'anglais (15 cases, environ 950 questions), avec les messages de piège (`why`) et les indices sur un échantillon de chaque générateur.
- Contrôles automatiques sur 60 000 tirages d'anglais (4 000 par case) : exactement une bonne réponse par question, aucun choix en double, aucun `undefined`, aucun « a + voyelle ». Résultat : 0 anomalie de structure.
- Culture : les 250 entrées sortent bien au tirage, chacune avec 3 choix distincts et une seule bonne réponse.
- Scripts de contrôle dans `C:\Users\P9C13~1.ROU\AppData\Local\Temp\claude\s\894747861918\scratchpad\revD\` (hors dépôt).

Échelle utilisée : **bloquant** = la bonne réponse est fausse ; **majeur** = deux réponses défendables, l'enfant qui sait peut être compté faux ; **mineur** = formulation, indice ou explication qui ne colle pas.

## Résultat d'ensemble

**Aucun constat bloquant** : je n'ai trouvé aucune bonne réponse fausse, ni en anglais (grammaire, traductions, heures, dates, prix, prépositions, gauche/droite), ni en culture (dates, noms, nombres). Les défauts trouvés sont des questions à deux réponses défendables (5 constats majeurs, dont 4 rares) et des formulations ou indices qui ne concordent pas (constats mineurs).

---

## Constats majeurs

### M1. Mots de liaison : « and » est aussi juste que « or » dans deux phrases sur dix
- **Classe, île, niveau** : CM2, anglais, niveau 5.
- **Fonction, ligne** : `ENLINK`, lignes 3776-3777 ; `enLink`, ligne 3779.
- **Question** : « Lis et complète avec le bon mot. » `Do you want juice … milk?` et `Is your bag red … blue?`, choix `and | but | or`, réponse attendue `or`.
- **Pourquoi** : « Do you want juice and milk? » et « Is your bag red and blue? » sont des phrases anglaises correctes et plausibles. L'enfant qui choisit « and » est compté faux, avec le message « Ici, il faut "or" ».
- **Fréquence** : 2 entrées sur 10, soit environ 8 % des questions du niveau 5 de CM2 (enLink = 40 % du niveau).
- **Correctif proposé** : remplacer par des phrases où « and » est impossible, sur le modèle de `Is it a cat … a dog?` (déjà dans la liste, sans ambiguïté). Exemples : `Is it Monday … Tuesday today?`, `Is he nine … ten?`.
- **Certitude** : certain.
- **À noter aussi (mineur)** : dans les quatre phrases en « but » (`I like apples … I don't like bananas.`, `I like tea … I don't like coffee.`, `She can swim … she can't ride a bike.`, `He's got a bike … he hasn't got a car.`), « and » reste grammatical, même si « but » est la réponse naturelle. Probable.

### M2. Culture CM2 : le piège « elle est la seule à avoir une lune » est défendable
- **Classe, île, thème** : CM2, culture, thème 4 (système solaire).
- **Ligne** : 4063.
- **Question** : « Qu'a la Terre de particulier dans le système solaire ? » Choix : `elle est la seule à avoir de l'eau liquide à sa surface` (attendue) | `elle est la seule à avoir des anneaux` | `elle est la seule à avoir une lune`.
- **Pourquoi** : lue au pied de la lettre, la troisième proposition est vraie : la Terre est la seule planète à avoir une seule lune (Mercure et Vénus n'en ont pas, Mars en a deux, les autres en ont beaucoup). L'explication dit « D'autres planètes ont des anneaux ou des lunes », ce qui ne contredit pas cette lecture.
- **Correctif proposé** : `elle est la seule à avoir des lunes`, ou un piège sans double lecture (`elle est la plus grosse planète`).
- **Certitude** : le fait est certain ; le risque de double lecture par un enfant est probable.

### M3. Images d'animaux : un mot général et un mot précis proposés ensemble (bird / parrot, owl, duck ; fish / shark)
- **Classe, île, niveau** : CE2 niveaux 1 et 5, CM1 niveau 2.
- **Fonction, ligne** : `ENV.ani`, ligne 3484 ; `enPick`, ligne 3519 ; `enPicWord`, ligne 3535 ; `enListenPic`, ligne 3521 ; `enReadPic`, ligne 3528.
- **Question** : les deux pièges sont tirés au hasard dans la même liste que la bonne réponse. Tirages obtenus : image 🦈, choix `pig | shark | fish` (attendue : shark) ; mot `owl`, images `🐮 | 🐦 | 🦉` ; « bird » entendu, images `🐦 | 🦜 | 🐙`.
- **Pourquoi** : un perroquet, un hibou et un canard sont des oiseaux, un requin est un poisson. Devant 🦜, « bird » est juste ; le jeu répond « "bird" veut dire "oiseau". L'image montre : perroquet ». Le cas le plus gênant est l'image précise avec le mot général en piège.
- **Fréquence** : rare, moins de 0,5 % des tirages des niveaux concernés (mesuré sur 30 000 tirages par niveau).
- **Correctif proposé** : dans `enPick`, refuser les couples incompatibles (`bird` avec `parrot`, `owl`, `duck` ; `fish` avec `shark`) et retirer.
- **Certitude** : certain.

### M4. Consignes de classe : deux gestes qui se confondent
- **Classe, île, niveau** : CE2 niveau 2, CM1 niveau 2.
- **Fonction, ligne** : `ENCMD`, lignes 3565-3566 ; `enCommand`, ligne 3567.
- **Question** : « Écoute la consigne et touche le bon geste. »
  - `Draw a picture!` a pour image 🎨 (palette de peinture), et `Write your name!` ✍️ (main qui tient un stylo). Tirage obtenu : « Draw a picture! », choix `🎨 | 👋 | ✍️`. La main au stylo représente « dessiner » au moins aussi bien que la palette.
  - `Raise your hand!` 🙋 et `Wave goodbye!` 👋 : 👋 est une main levée, 🙋 sert couramment à dire bonjour. Tirage obtenu : « Raise your hand! », choix `🚪 | 👋 | 🙋`.
- **Fréquence** : pour chaque couple, l'une des deux consignes est demandée avec l'autre en piège dans environ 1,6 % des tirages de CE2 niveau 2 et 0,9 % de CM1 niveau 2 (mesuré sur 30 000 tirages).
- **Correctif proposé** : image 🖍️ ou 🖼️ pour « Draw a picture! », et ne jamais proposer ensemble les deux membres de chaque couple.
- **Certitude** : probable (dépend du dessin des émojis sur l'appareil).

### M5. Météo : l'image d'orage montre aussi la pluie
- **Classe, île, niveau** : CE2 niveau 3 (`enSentence`), CM1 et CM2 niveau 5 (`enText`, carte postale).
- **Fonction, ligne** : `ENV.weather`, ligne 3490 ; `enSentence`, ligne 3587 ; `enText`, ligne 3700.
- **Question** : « It's rainy today. » / « Quel temps fait-il ? ». Tirages obtenus : `🌨️ | 🌧️ | ⛈️` (carte postale, CM1), `🌨️ | 💨 | 🌧️` (CE2).
- **Pourquoi** : ⛈️ (stormy) est un nuage avec éclair et pluie : pour « rainy », il est défendable. 🌧️ (rainy) et 🌨️ (snowy) sont deux nuages presque identiques en petit.
- **Fréquence** : « rainy » demandé avec ⛈️ ou 🌨️ parmi les pièges : environ 1,5 % des tirages de CE2 niveau 3 et de CM1 niveau 5, 0,6 % de CM2 niveau 5 (mesuré sur 30 000 tirages).
- **Correctif proposé** : image d'orage sans pluie (🌩️) et flocon pour la neige (❄️), ou exclure ces couples du tirage.
- **Certitude** : probable (dépend du dessin des émojis).

---

## Constats mineurs

### m1. Carte postale : la question parle de « l'enfant », les réponses disent « ma maman »
- **Classe, niveau** : CM1 niveau 5 (environ 12 % des tirages), CM2 niveau 5 (environ 5 %).
- **Fonction, ligne** : `enText`, lignes 3705-3707 (`ans = avec ${ENMY[p[0]]}`).
- **Question** : « Lis la carte postale. Avec qui est l'enfant ? » Choix : `avec ma maman | avec mon papa | avec mon frère`.
- **Pourquoi** : la question est à la 3e personne, les réponses à la 1re. Ailleurs (`enWho`, ligne 3674), le jeu dit bien « sa sœur », « son papa ».
- **Correctif** : `avec ${p[1]}` (`ENKIN` contient déjà « sa sœur », « son frère », « sa maman », « son papa »), même chose dans `why` et `answerText`.
- **Certitude** : certain. Systématique sur cette question.

### m2. Échanges : « Écoute la question » alors que ce n'est pas une question
- **Classe, niveau** : CE2 niveau 4, CM1 niveau 4, CM2 niveau 4.
- **Fonction, ligne** : `ENQA`, lignes 3606 (`Good morning!`) et 3609 (`Thank you!`) ; `enQA`, lignes 3618-3620.
- **Constat** : la consigne dit « Écoute la question et choisis la bonne réponse », le message de piège dit « Cette réponse ne va pas avec la question "Good morning!" », et l'indice dit « Écoute bien le premier mot de la question : how, what, where, can, do… ». Pour ces deux entrées, rien de cela ne correspond.
- **Correctif** : consigne neutre (« Écoute et choisis la bonne réponse ») et indice propre à ces deux entrées.
- **Certitude** : certain.

### m3. « Qu'a le garçon ? » : l'explication met un émoji à la place du mot français
- **Classe, niveau** : CM1 niveau 3.
- **Fonction, ligne** : `enWho`, branche `got`, lignes 3668-3672.
- **Constat** : explication affichée « "He's got a bike" : il a 🚲. » (`x[1]` est l'émoji). Le mot français n'est jamais donné, et la voix qui lit l'explication n'a rien à dire à cet endroit. « scooter » (🛴, la trottinette) est un faux ami jamais traduit.
- **Correctif** : ajouter le français dans la liste (un vélo, une trottinette, un skateboard, un cerf-volant, un ballon).
- **Certitude** : certain.

### m4. Présent simple : phrases bancales au pluriel
- **Classe, niveau** : CM2 niveau 5.
- **Fonction, ligne** : `ENVB`, ligne 3679 ; `enPresent`, ligne 3681.
- **Tirages obtenus** : « They eat an apple every day. », « My friends eat an apple every day. », « My friends read a book every evening. »
- **Pourquoi** : grammaticalement juste, mais plusieurs personnes pour une seule pomme ou un seul livre.
- **Correctif** : compléments au pluriel pour les sujets pluriels (`apples`, `books`).
- **Certitude** : certain.

### m5. Mots de liaison : explication qui se termine par « , mais. »
- **Fonction, ligne** : `enLink`, ligne 3783.
- **Constat** : « "I like apples but I don't like bananas." : les deux idées s'opposent, on dit "but", mais. » La phrase semble inachevée (de même « on dit "or", ou. » et « on dit "and", et. »).
- **Correctif** : « on dit "but" (mais). »
- **Certitude** : certain.

### m6. Possessif : « My » est grammaticalement possible
- **Classe, niveau** : CM1 niveau 3.
- **Fonction, ligne** : `enWho`, branche `his`, lignes 3663-3666.
- **Question** : `This is Lucy. … cat is black.`, choix `His | Her | My`.
- **Pourquoi** : « This is Lucy. My cat is black. » est correct en anglais, seulement incohérent. Le message de piège l'explique bien (« Ici, on parle de quelqu'un d'autre »).
- **Correctif éventuel** : une amorce qui ferme la porte, par exemple `Lucy has got a cat. … cat is black.`
- **Certitude** : probable (gêne faible).

### m7. Famille : un émoji ne dit pas le lien de parenté
- **Classe, niveau** : CE2 niveaux 2, 3 et 5, CM1 niveau 2.
- **Fonction, ligne** : `ENV.family`, ligne 3489.
- **Constat** : 👩 = mum, 👧 = sister, 👨 = dad, 👦 = brother. Devant 👩, « sister » est défendable (une grande sœur) ; devant 👨, « brother » aussi. Tirage obtenu : image 👨, choix `baby | brother | dad`.
- **Correctif éventuel** : ne pas proposer ensemble `mum` et `sister`, ni `dad` et `brother`, dans le sens image vers mot (`enPicWord`).
- **Certitude** : probable.

### m8. Maison : images peu parlantes
- **Fonction, ligne** : `ENV.rooms`, ligne 3494.
- **Constat** : `kitchen` = 🍳 (un œuf dans une poêle), `garden` = 🌳 (un arbre). L'enfant trouve par élimination, mais l'image ne montre pas la pièce.
- **Certitude** : certain pour le constat, gêne faible.

### m9. Portrait : le message de piège ne dit pas ce qui est faux
- **Classe, niveau** : CM2 niveau 3.
- **Fonction, ligne** : `enPortrait`, ligne 3744.
- **Constat** : le `why` se limite à « On a entendu "She's got long black hair and brown eyes." », sans dire si l'erreur porte sur les cheveux, les yeux ou les lunettes, alors que les autres générateurs le précisent.
- **Certitude** : certain.

### m10. Culture : un seul indice par thème, donc souvent hors sujet ou trop bavard
- **Fonction, ligne** : `CULTH`, lignes 4077-4082 ; `genCulture`, ligne 4087.
- **Indices qui donnent la réponse mot pour mot** :
  - CE2 thème 1, « Rappelle-toi l'ordre : Préhistoire, Antiquité, Moyen Âge, Temps modernes, époque contemporaine » : donne la réponse de « Quelle est la période la plus ancienne ? », « Quelle période vient juste après l'Antiquité ? » et « Dans quelle période vivons-nous ? » (lignes 3920, 3921, 3923).
  - CE2 thème 3, « …la Lune tourne autour de la Terre » : réponse de « Qu'est-ce qui tourne autour de la Terre ? » (ligne 3942).
  - CE2 thème 4, « L'eau peut être solide, liquide ou gazeuse » : réponse de « Quels sont les trois états de l'eau ? » (ligne 3950).
  - CE2 thème 5, « Pense à la mairie, au maire… » : réponses de « Qui est à la tête de la commune ? » et « Le maire travaille : » (lignes 3960-3961).
  - CM2 thème 1, « …et de l'Union européenne » : réponse de « "Unie dans la diversité" est la devise : » (ligne 4033).
- **Indices sans rapport avec la question** :
  - CP thème 5, « Pense à l'eau : est-elle dure comme un glaçon ou est-ce qu'elle coule ? » sort aussi pour le thermomètre, la balance, la gomme, la laine et l'argile (lignes 3860-3865).
  - CE2 thème 1, le même indice sur l'ordre des périodes sort pour « Un millénaire, c'est : » et « Nous vivons au : ».
  - CE2 thème 2, « À quelle époque ce monument… » sort pour l'archéologue et le fossile.
  - CM1 thème 4, « Comment naît cet animal ? Qui mange qui ? » sort pour les végétaux verts et l'écosystème.
  - CM2 thème 5, « Pense au trajet des aliments et aux énergies » sort pour les dents, la levure et le yaourt.
- **Correctif** : un indice par question (cinquième champ de chaque entrée), ou à défaut réécrire les cinq indices qui donnent la réponse.
- **Certitude** : certain.

### m11. Culture CP : la réponse est dans la question
- **Ligne** : 3844.
- **Question** : « Qui fabrique la toile d'araignée ? », choix `l'araignée | la mouche | le papillon`.
- **Correctif** : « Avec quoi l'araignée fabrique-t-elle sa toile ? » (un fil de soie).
- **Certitude** : certain.

### m12. Culture : pinaillages
- **CP thème 3, ligne 3838**, « Qui fabrique un nid ? » `l'oiseau | le poisson | l'escargot` : certains poissons font un nid (l'épinoche). Sans gravité au CP ; un piège plus sûr serait « le papillon ». Fait certain, gêne très faible.
- **CP thème 4, ligne 3854**, « Combien de fois par jour conseille-t-on de se brosser les dents ? » : les pièges `1 fois par semaine` et `seulement quand on a mal` ne répondent pas à « combien de fois par jour ».
- **CE1 thème 1, ligne 3869**, « Combien y a-t-il d'heures dans une journée ? » `24 | 12 | 60` : la précision « (le jour et la nuit) » n'est que dans l'explication, alors que la question équivalente de CP (ligne 3823) la met dans l'énoncé.

---

## À vérifier (non affirmé)

Aucun fait douteux à faire contrôler ailleurs : toutes les dates et tous les nombres de la banque de culture correspondent à ce que je sais avec certitude.

---

## Relu sans rien trouver

**Anglais, code et tirages :**
- Listes `ENV` (12 thèmes), `ENDAY`, `ENMON`, `EN1`, `EN10`, `ENORD` : orthographe britannique et traductions justes ; `enNum` et `enOrd` justes de 0 à 100 et du 1er au 28.
- `enListenNum` : les couples 13/30, 14/40, etc. ne sortent jamais ensemble (`teenTy`) ; aucun homophone possible, les choix sont des chiffres.
- `enListenCal`, `enListenDate` : jours, mois et dates justes (« the twenty-first of May », « 1er »).
- `enSentence` (âge et animal, like / don't like, météo, famille, émotions, transports) : phrases correctes, la réponse est toujours dans la phrase entendue.
- `enQA` : les 18 échanges sont justes, avec des pièges réellement faux (« No, I haven't » après « Have you got… ? », etc.).
- `enClock` et `enTime` : o'clock, half past, quarter past, quarter to justes, y compris 12 h 45 (« quarter to one ») ; l'aiguille des heures est bien placée (ligne 1878) ; le français affiché concorde.
- `enComplete` : suites de jours et de nombres justes, formules de salutation cohérentes.
- `enWhere` : prépositions et traductions justes (« à côté du lit », « à côté de la boîte »), « in » exclu pour la table et la chaise.
- `enWho`, branche `likes` : he/she et his/her accordés au membre de la famille.
- `enPresent` : -s à la 3e personne juste pour les 7 verbes et tous les sujets.
- `enText` : « can / can't » et invitation justes.
- `enPrice` : « five pounds fifty » = £5.50, singulier « one pound », pièges distincts.
- `enDirections` : gauche et droite justes, flèches conformes.
- `enSign` : les 8 consignes et leurs traductions.
- `enPortrait` (« red hair » = roux, « brown eyes » = marron), `enRoutine`, `enDialogue`.
- `genAnglais` : répartition par classe et par niveau sans générateur hors de sa classe.

**Culture :** les 250 questions relues une à une. Faits contrôlés sans erreur, notamment : 476-1492, édit de Nantes 1598, Versailles 1682, règne de 72 ans, 1492, Magellan 1519-1522, 14 juillet et 4 août 1789, République 1792, loi de 1880, lois Ferry 1881-1882, vote des femmes 1944, Constitution 1958, Déclaration universelle 1948 à Paris, droits de l'enfant 1989, tour Eiffel 1889, euro 2002, 12 étoiles, 9 mai, Beethoven, Strasbourg, 8 planètes, Pluton planète naine depuis 2006, 66 millions d'années, 20 dents de lait, états de l'eau, 0 °C et 100 °C, ovipare et vivipare, institutions (maire élu par le conseil municipal, président élu pour 5 ans, vote à 18 ans). Un seul doublon entre classes, voulu : « la fusion » en CE1 et en CE2.

## Niveau de confiance

Les faits de culture ont été contrôlés de mémoire, sans recherche externe : aucun ne m'a laissé de doute. **Élevé** pour l'absence de bonne réponse fausse et pour les constats marqués « certain » (vérifiés dans le code et par tirage). **Moyen** pour les constats qui dépendent du dessin des émojis sur l'appareil (M4, M5, m7), que je n'ai pas vus à l'écran.
