# Revue F : français du CM2 et lecture-compréhension (CE1 au CM2)

Fichier relu : `src/app.html`, lignes 4614 à 4831 (français du CM2) et 4832 à 5166 (lecture), plus les tables et aides des lignes 4090 à 4613 dont ces fonctions dépendent. Travail en lecture seule : aucun fichier du dépôt modifié.

## En bref

- **Aucune bonne réponse fausse trouvée** dans la zone : ni en conjugaison (toutes les formes du passé simple et du plus-que-parfait des 39 verbes relues d'un bloc), ni en grammaire, ni en accords, ni en vocabulaire, ni dans les 234 questions de lecture.
- **Aucune désynchronisation texte / question** en lecture : 57 000 tirages contrôlés par script, 0 anomalie.
- Les défauts trouvés sont de second ordre : 1 item à deux réponses défendables (ses / ces), 1 comportement de tirage qui change de texte à chaque question, et une dizaine de défauts mineurs (formes ambiguës, explications inexactes, phrases absurdes, contenu jamais tiré).
- La plainte « questions et réponses qui ne concordent pas » ne s'explique donc probablement pas par cette zone.

## Méthode

- Lecture intégrale du code de la zone, texte par texte et question par question (57 textes, 234 questions de lecture).
- Tirages réels avec `tools/audit-jeu/tirage.js` : 400 questions par île et par niveau au CM2 (conjug, gram, accords, vocab, niveaux 1 à 5, soit 8 000 questions, dédoublonnées puis relues), 150 par classe et par niveau en lecture.
- Scripts d'appoint dans le dossier `scratchpad\F` : liste de toutes les formes verbales du CM2, contrôle automatique des choix (doublons, réponse absente, `undefined`), contrôle d'appartenance question / texte, simulation d'escales de lecture avec `startEscale` et `nextQ`.

---

## Constats

### 1. « Le capitaine range ___ cartes. » : « ces » est aussi correct

- **Gravité** : majeur (une réponse défendable est comptée fausse). **Certitude** : probable (affaire de jugement : l'exercice est classique, mais la phrase ne tranche pas).
- **Classe, île, niveau** : CM2, accords, niveau 5 (aussi CM1, accords, niveau 5).
- **Code** : table `HOMO`, ligne 4486 ; tirée au CM2 par `qHomo(true, false, true)`, ligne 4789.
- **Exemple tiré** (`node tools/audit-jeu/tirage.js cm2 accords 5 1 "range cartes"`) :
  > Complète avec le bon mot : « Le capitaine range ___ cartes. » Choix : ces | **ses**. Explication : « ses » veut dire « à lui » : on peut dire « mes cartes ».
- **Pourquoi** : « Le capitaine range ces cartes » est une phrase correcte. Rien dans l'énoncé n'impose le possessif, et le test proposé (« mes cartes ») marche aussi bien que « ces cartes-là ».
- **Correctif** : lever l'ambiguïté dans la phrase, par exemple « Le capitaine range ___ propres cartes. » ou « Le capitaine a perdu ___ lunettes. ».
- **Fréquence** : faible (de l'ordre de 0,7 % des questions du niveau 5, estimation d'après les probabilités du code).

### 2. Lecture : un nouveau texte à lire à chaque question, et des textes d'un autre niveau, dès que la banque du niveau est épuisée

- **Gravité** : majeur pour le confort de lecture ; ce n'est pas une erreur de contenu (chaque question reste posée sur son propre texte). **Certitude** : certain dans le code, reproduit en simulation d'escales sous Node (pas sur appareil).
- **Classe, île, niveau** : CE2, CM1, CM2, lecture, tous niveaux (CE1 probable, même code).
- **Code** : `pickQ`, lignes 6034 à 6046 (60 essais au niveau demandé, puis niveaux voisins, et retour de la question vue il y a le plus longtemps) ; `genLecture`, lignes 5160 à 5162 (`R.rt` est réécrit à chaque essai) ; `RECENT = 80`, ligne 6029.
- **Mécanisme** : la banque de lecture est petite (CM2 : 16 questions au niveau 1, 12 au niveau 2, 12 d'inférence au niveau 3 puis les 12 du niveau 2, 17 au niveau 4, 21 au niveau 5 ; 78 questions tirables par classe, moins que les 80 gardées en mémoire). Dès que le niveau demandé n'a plus de question « neuve », `pickQ` appelle `genLecture` 60 fois au niveau demandé, ce qui écrase `R.rt`, puis prend une question d'un niveau voisin. La règle « on reste sur le même texte » (commentaire ligne 5159) ne joue plus.
- **Exemple simulé** (CM2, 8 escales de suite au niveau 1) :
  > escale 1 : 2 textes pour 6 questions, niveaux servis 1 1 1 1 1 1
  > escale 3 : 4 textes pour 6 questions, niveaux servis 1 1 1 1 2 2
  > escale 6 : 6 textes pour 6 questions, niveaux servis 3 3 3 3 3 3
  
  Au niveau 3 demandé, les escales 8 à 13 servent des questions des niveaux 1 puis 5 ; ensuite 4 à 6 textes différents pour 6 questions, niveaux mêlés de 1 à 5.
- **Conséquence** : l'enfant qui rejoue l'île (rangs argent et or, ou simplement après une douzaine d'escales) doit lire un texte entier pour une seule question, et reçoit au niveau « inférence » des questions de repérage du niveau 1 ou les longs textes du niveau 5.
- **Correctif** : dans `genLecture`, ne pas toucher à `R.rt` pendant les essais de `pickQ` (le fixer seulement quand la question est retenue) ; et, quand tout le niveau est « récent », reprendre la question la plus ancienne du texte en cours plutôt que changer de niveau. À terme, étoffer la banque (surtout CM2 niveau 1 : 5 textes).

### 3. « À quel temps est conjugué le verbe ? » : forme identique au présent

- **Gravité** : mineur (le présent n'est pas proposé, donc une seule réponse reste possible, mais la question est trompeuse). **Certitude** : certain, reproduit.
- **Classe, île, niveau** : CM2, conjug, niveau 5. **Code** : `qTense2`, lignes 4650 à 4655.
- **Exemples tirés** :
  > « Lila obéit aux ordres. » Choix : plus-que-parfait | passé composé | **passé simple**. Explication : « Lila obéit » est au passé simple.
  > « Elle bondit sur le pont. » → passé simple.
- **Pourquoi** : au singulier, les verbes du 2e groupe et « dire » ont la même forme au présent et au passé simple (il finit, il obéit, il dit). Sans contexte, la phrase se lit d'abord au présent ; l'explication affirme pourtant que c'est du passé simple.
- **Correctif** : quand `t === 'ps'` et que le verbe est du 2e groupe ou « dire », imposer la 3e personne du pluriel (ils finirent, ils dirent) ; ou ajouter l'amorce « Ce jour-là, ».

### 4. Explication du passé simple qui oublie la marque « -è- »

- **Gravité** : mineur. **Certitude** : certain, reproduit.
- **Classe, île, niveau** : CM2, conjug, niveau 5. **Code** : `qTense2`, table `W`, ligne 4653.
- **Exemple tiré** :
  > « Les matelots appelèrent les matelots. » → passé simple. Explication : « C'est un temps simple du récit : marque -a-, -i-, -u- ou -in- (il chanta, il finit, il voulut, il vint). »
- **Pourquoi** : la forme montrée (appelèrent, crièrent, restèrent) ne porte aucune des quatre marques citées. La question « marque du temps » du même jeu (ligne 4666) enseigne pourtant « chant-è-rent ».
- **Correctif** : « marque -a- ou -è-, -i-, -u-, -in- (il chanta, ils chantèrent, il finit, il voulut, il vint) ».

### 5. Phrase absurde : « Les matelots appelèrent les matelots. »

- **Gravité** : mineur. **Certitude** : certain, reproduit (voir l'exemple du constat 4 ; aussi « Les matelots ont appelé les matelots. », « Les matelots appelaient les matelots. »).
- **Classe, île, niveau** : CM2, conjug, niveaux 1 à 5 (et CM1). **Code** : complément de « appeler » ligne 4117 (`x: 'les matelots'`), sujet « les matelots » ligne 4147 ; touche `qFill`, `qFill2`, `qTense2`, `qNeg3`.
- **Correctif** : changer le complément de « appeler » (« les mouettes », « son perroquet »…) ou exclure ce sujet pour ce verbe.

### 6. Lecture, « Le procès de Pi » : l'explication prête à Pi une réplique de Tom

- **Gravité** : mineur (la bonne réponse est juste, l'explication est inexacte). **Certitude** : certain, reproduit.
- **Classe, île, niveau** : CM2, lecture, niveau 5. **Code** : ligne 5139.
- **Exemple tiré** :
  > « Pourquoi Tom éclate-t-il de rire ? » Explication : « Pi a du sucre sur le bec et parle d'un sable « qui sent bon » : son excuse ne tient pas, Tom se moque de lui. »
- **Pourquoi** : dans le texte, Pi dit seulement « Du sable très doux. » ; c'est Tom qui répond « Du sable qui sent la fleur d'oranger ? ». Les mots cités « qui sent bon » ne figurent nulle part dans le texte.
- **Correctif** : « Pi a du sucre sur le bec et prétend que c'est du sable « très doux » : son excuse ne tient pas. Tom se moque de lui en parlant d'un sable « qui sent la fleur d'oranger ». »

### 7. Lecture : le titre affiché donne la réponse

- **Gravité** : mineur. **Certitude** : certain ; cas (a) reproduit en simulation d'escales, cas (b) reproduit par tirage.
- **Code** : lignes 5160 (on reste sur le même texte) et 5163-5164 (titre masqué seulement pour la question « titre »).
- **(a) Questions « Quel titre convient le mieux ? »** : CE2 niveau 5, « La mer qui brille » (ligne 4926) ; CM1 niveau 5, « Une nuit dans la tempête » (ligne 5025). La bonne réponse est mot pour mot le titre du texte. Le titre est bien masqué pendant cette question, mais il était affiché au-dessus du même texte aux questions précédentes. Simulation : sur 131 questions « titre » posées, 29 l'ont été après affichage du titre exact dans la même escale.
  > titre affiché « La mer qui brille » · Que veut dire « rassuré » ? […] puis : Quel titre convient le mieux à ce texte ? → La mer qui brille
- **(b) CM2 niveau 5, « Journal de bord »** (lignes 5123-5124) : le titre « Journal de bord » est affiché, et la question est « Ce texte est : » → « un journal de bord, écrit jour après jour ».
- **Correctif** : (a) masquer le titre pour toutes les questions d'un texte qui possède une question « titre », ou choisir une bonne réponse différente du titre (comme pour « Le message de la tortue » → « Un message pour sauver Jo ») ; (b) renommer le texte (« Calme plat ») ou masquer le titre pour cette question.

### 8. Lecture : 9 questions sur le genre du texte ne sont jamais posées

- **Gravité** : mineur (contenu mort, pas d'erreur). **Certitude** : certain (0 apparition sur 57 000 tirages).
- **Code** : filtre `types` de la ligne 5156 (niveau 2 : `e` ; niveau 3 : `i`, `e` ; niveau 4 : `a`, `v`). Les questions `g` des textes de la série `p` n'entrent dans aucun niveau.
- **Questions concernées** : lignes 4892 (Le jus du capitaine : une recette), 4898 (Le phare), 4917 (La baleine bleue), 4984 (Les marées), 5012 (La sirène et le pêcheur : un conte), 5018 (L'albatros), 5070 (La lettre de Zoé : une lettre), 5077 (Les coraux), 5103 (La chanson de Pi : un poème).
- **Conséquence** : recette, lettre, poème et conte ne sont jamais interrogés comme genres ; seuls les textes du niveau 5 posent une question de ce type.
- **Correctif** : ajouter `g` aux types du niveau 2 ou du niveau 4.

### 9. Indice inexact sur le COD

- **Gravité** : mineur. **Certitude** : certain.
- **Classe, île, niveau** : CM2, gram, niveaux 2 et 5. **Code** : `qG6`, ligne 4734.
- **Exemple tiré** : « Le capitaine regarde [la carte]. » Indice : « Après être, sembler, devenir, paraître, rester : le groupe dit comment est le sujet (attribut). Sinon, c'est ce que fait le sujet (COD). »
- **Pourquoi** : le COD n'est pas « ce que fait le sujet » (c'est le verbe qui le dit) ; « la carte » est ce que le capitaine regarde. L'explication de la même question le dit d'ailleurs correctement.
- **Correctif** : « Sinon, le groupe désigne autre chose que le sujet : ce que le sujet regarde, porte, prépare… (COD). »

### 10. Indice « aller est irrégulier » au passé simple

- **Gravité** : mineur. **Certitude** : certain, reproduit.
- **Classe, île, niveau** : CM2, conjug, niveaux 3 et 5. **Code** : `qFill2`, ligne 4644 (branche `V.ps`).
- **Exemple tiré** : « Ce jour-là, Lila ___ sur l'île. » → alla. Indice : « aller » est irrégulier : il alla, ils allèrent.
- **Pourquoi** : au passé simple, « aller » se conjugue exactement comme les verbes en -er (allai, allas, alla…). L'indice laisse croire le contraire.
- **Correctif** : pour « aller », donner l'indice des verbes en -er (« -ai, -as, -a, -âmes, -âtes, -èrent »).

### 11. Piège expliqué « va avec je » alors que la forme va aussi avec « tu »

- **Gravité** : mineur (incomplet, pas faux). **Certitude** : certain, reproduit.
- **Classe, île, niveau** : CM2, conjug, niveaux 2 à 5. **Code** : `qFill2`, ligne 4639.
- **Exemple tiré** : « La veille, elle ___ sur le pont. » Piège « avais bondi » : « avais bondi » va avec « je », pas avec « elle ».
- **Pourquoi** : au plus-que-parfait, et au passé simple des verbes du 2e groupe et de plusieurs irréguliers, la forme est la même pour « je » et « tu ». `qFill` (ligne 4187) traite ce cas (« va avec « je » ou « tu » »), `qFill2` ne garde que la première personne trouvée.
- **Correctif** : reprendre la logique de `qFill` (lister toutes les personnes qui portent cette forme).

### 12. Accord de l'attribut : règle du féminin ajoutée même quand le sujet est masculin

- **Gravité** : mineur. **Certitude** : certain, reproduit.
- **Classe, île, niveau** : CM2, accords, niveaux 3 et 5. **Code** : `qAttr`, ligne 4766.
- **Exemple tiré** : « Le capitaine semble ___. » → courageux. Explication : « […] il s'accorde avec le sujet, masculin singulier. -eux devient -euse au féminin. »
- **Pourquoi** : la règle citée est sans rapport avec la réponse (masculin). Pour « Les pirates sont courageux », l'explication ne dit pas pourquoi le pluriel ne change rien (-eux reste -eux). La phrase ajoutée commence aussi par une minuscule.
- **Correctif** : n'ajouter la règle que si le sujet est féminin ; pour les adjectifs en -eux ou en -x au masculin pluriel, ajouter « au masculin pluriel, il ne change pas ».

### 13. Groupes nominaux contradictoires (aide du CM1 tirée au CM2)

- **Gravité** : mineur. **Certitude** : certain, reproduit.
- **Classe, île, niveau** : CM2, accords, niveaux 1 et 5 (et CM1). **Code** : `qGN`, ligne 4437 (seule la paire nouveau / neuf est exclue).
- **Exemples tirés** : « le nouveau bateau ancien », « une nouvelle corde ancienne », « les nouveaux navires anciens », « les gros trésors légers ».
- **Correctif** : exclure aussi les paires nouveau / ancien et gros / léger.

---

## Relu sans rien trouver

**Conjugaison du CM2 (lignes 4620 à 4681)**
- Toutes les formes produites pour les 39 verbes du programme : passé simple (dont nagea / nagèrent, lança / lancèrent, obéîmes, vînmes, eûmes, fûmes), plus-que-parfait (auxiliaire, accord avec « être » selon le sujet tiré), présent, imparfait, futur, passé composé (appelle / appelons, achèterai, nettoierai, criions, voyions…).
- `qFill2` : aucun piège identique à la bonne réponse ni acceptable ; messages `why` cohérents avec le piège (imparfait, présent, mauvais groupe, mauvais auxiliaire, infinitif, accord).
- Variante à écrire : `ans` est bien ce qu'il faut écrire dans le trou ; aucune autre graphie correcte possible ; formes avec « û » exclues du clavier ; touche espace présente pour les temps composés ; sujets au genre inconnu (je, tu, nous, vous, on) exclus avec « être ».
- `qNeg3` : place de « ne… pas », passage de un / une / des / du à « de ».
- `qMarkT` : les 12 découpages (chant-i-ons, prend-r-ez, v-in-rent, p-u-rent…).

**Grammaire du CM2 (lignes 4683 à 4743)**
- Sujet inversé (12 phrases), attribut / COD (10), COI / COD (10), compléments circonstanciels (12), complément du nom / épithète / attribut (10), nature des mots (12), phrase simple / complexe (12, nombre de verbes conjugués vérifié un par un).
- `qNature` au niveau 1 : étiquetage des 37 phrases de `GSENT` tel qu'il sort au CM2.

**Accords du CM2 (lignes 4745 à 4790)**
- `qSVI` (12 phrases), `qAttr` (toutes les combinaisons sujet, verbe d'état, adjectif), `qPPavoir` (COD avant, COD après, sans COD : accord, choix et explication), `qPPetre`, `qSV`, `qPlur`, homophones leur / leurs, la / là, l'a / la.

**Vocabulaire du CM2 (lignes 4792 à 4830)**
- `dic6`, `pol6`, `mor6`, `syn6` (43 entrées), ainsi que `gen4`, `fig4` et l'ordre alphabétique (`qAlpha`) tirés au niveau 5 et au niveau 1.

**Lecture (lignes 4832 à 5165)**
- Les 57 textes et leurs 234 questions (CE2 : 21 textes, 81 questions ; CM1 : 19 textes, 72 ; CM2 : 17 textes, 81) : réponse conforme au texte, pièges non confirmés par le texte, pronoms de reprise, sens des mots, citations des explications (hors constat 6), indices par type de question.
- Faits documentaires (baleine bleue, marées, calmar géant et photo de 2004, albatros, coraux, boussole) et calcul du partage (400 pièces, 12,5 parts).
- Association texte / question dans `genLecture` : question toujours tirée dans la liste du texte affiché ; CE1 servi avec les textes du CE2 et leurs propres questions ; texte d'un autre niveau toujours accompagné de ses propres questions ; l'écran de jeu réaffiche le texte à chaque question (ligne 6230).

## Limites

- Tirages faits sous Node avec un DOM simulé, pas sur un appareil.
- La lecture du CP (`cpLecture`, servie aussi au CE1 niveau 1) n'était pas dans ma zone.
- Les aides du CM1 (lignes 4090 à 4613) n'ont été relues que pour ce que le CM2 en tire.

**Niveau de confiance : élevé** sur l'absence de bonne réponse fausse et de désynchronisation dans la zone ; **moyen** sur le classement du constat 1 (affaire de jugement) et sur l'ampleur réelle du constat 2 en jeu (simulé, non observé sur appareil).
