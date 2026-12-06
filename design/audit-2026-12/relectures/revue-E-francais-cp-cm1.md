# Revue E : français du CP au CM1 (`src/app.html`)

Zone relue : lignes 2089 à 2223 (CP, banque `CPL` comprise), 2384 à 2429 (CE1), 4090 à 4613 (CE2 et CM1 : conjugaison, grammaire, accords et homophones, vocabulaire). Lecture seule, aucun fichier du dépôt modifié.

## Résumé

Aucun constat bloquant. Je n'ai trouvé **aucune bonne réponse fausse** dans la zone : les 45 tables de conjugaison sont justes, les 37 phrases étiquetées de la banque de grammaire aussi, de même que les pluriels, les homophones et les banques de vocabulaire. Les défauts trouvés sont de trois sortes :

- deux réponses défendables pour une même question (constats 1 à 5) ;
- explications ou messages de piège qui ne correspondent pas à la question tirée (constats 6 à 9) ;
- groupes nominaux fabriqués par combinaison qui deviennent absurdes (constat 10), et détails de forme (11 à 13).

| N° | Gravité | Classe, île, niveau | Sujet | Fréquence mesurée |
|---|---|---|---|---|
| 1 | majeur | CP, grammaire, 4 et 5 | « Quelle phrase veut dire quelque chose ? » : un piège est une vraie phrase | 1,6 % des questions du niveau 4 |
| 2 | majeur | CM1 (et CM2), accords, 5 | « Le capitaine range ___ cartes. » : « ces » est juste aussi | environ 3 % du niveau 5 (estimation) |
| 3 | mineur | CP accords 1, 2, 5 ; CE1 et CE2 accords 1 | « voile » : « le voile » existe | 6 % au CP, 1 à 1,5 % en CE1 et CE2 |
| 4 | mineur | CP, vocabulaire, 1 et 2 | « kiwi » proposé comme non-animal | 4 % du niveau 1 |
| 5 | mineur | CM1, vocabulaire, 3 et 5 | « déshonnête » donné comme mot faux | 10 % du niveau 3 |
| 6 | mineur | CE2 et CM1, accords, 2 (et 4, 5) | explication sur le féminin pour un nom masculin | 22 % (CE2) et 50 % (CM1) des accords d'adjectif |
| 7 | mineur | CE1 à CM1, accords | « rouge » : 2 choix, et message de piège inexact | 10 % du niveau 2 en CE2 |
| 8 | mineur | CM1, conjugaison, 4 et 5 | « voir » et « pouvoir » : « il se termine par -ir » | 2,6 % du niveau 4 |
| 9 | mineur | CE1 et CE2, conjugaison, 1 | « la terminaison « suis » » | toutes les questions de pronom sur être et avoir |
| 10 | mineur | CM1, accords, 2 et 5 | « la nouvelle corde ancienne », « des vagues neuves » | 0,2 à 0,6 % et 2 à 3 % |
| 11 | mineur | CM1, grammaire, 5 | « Sur l’ île » avec une espace | 0,4 % |
| 12 | mineur | CP, grammaire, 1 | indice qui ne départage pas les mots | selon la phrase |
| 13 | mineur | CE2 et CM1, conjugaison | sujet « je » et pièges à voyelle | rare |

---

## Constats

### 1. Une « mauvaise » phrase mélangée est une vraie phrase — majeur

- **Où** : CP, île grammaire, niveau 4 (toutes les questions) et niveau 5 (une sur deux). `cpGram`, lignes 2181 à 2187.
- **Exemple reproduit** (`node tools/audit-jeu/tirage.js cp gram 4 1 "Un pirate a le chapeau"`) :
  ```
  [choices] Quelle phrase veut dire quelque chose ?
     choix : ✔ Le pirate a un chapeau.  |  Un pirate chapeau le a.  |  Un pirate a le chapeau.
  ```
  Autres tirages obtenus : `✔ Le pirate a un chapeau. | Le chapeau a un pirate.`, `✔ Lila lit un livre. | Lila livre un lit.`, `✔ Tom pêche un gros poisson. | Gros Tom pêche un poisson.`, `✔ Tom pêche un gros poisson. | Tom pêche un poisson gros.`, `✔ Le vent souffle fort. | Le fort vent souffle.`
- **Pourquoi c'est faux** : le filtre de la ligne 2184 considère qu'une phrase est « cassée » dès qu'un déterminant n'est plus suivi du mot qui le suivait dans la phrase d'origine. Quand deux noms ont le même genre (« le pirate », « un chapeau »), échanger les déterminants donne une phrase correcte : « Un pirate a le chapeau. » est du bon français et « veut dire quelque chose ». Même chose pour « un gros » (le mot retenu après « un » est l'adjectif, pas le nom) et pour « Lila livre un lit. » (« livre » se lit comme le verbe livrer).
- **Fréquence** : 324 questions sur 20 000 au niveau 4 (1,6 %), 138 sur 10 044 questions de ce type au niveau 5. Trois phrases sources sont en cause sur 19 : « Le pirate a un chapeau. », « Tom pêche un gros poisson. », « Lila lit un livre. » (et, à la marge, « Le vent souffle fort. »).
- **Correctif proposé** : le plus simple est de retirer ces trois phrases du tirage de l'ordre des mots (les ajouter au filtre `/ce matin|près du|sur le mât/` de la ligne 2181), ou de n'accepter comme piège qu'une phrase où le verbe n'est pas en deuxième position de groupe (par exemple : le dernier mot est un déterminant, ou le premier mot est le verbe). Plus sûr encore : écrire à la main deux mauvaises phrases par phrase source.
- **Certitude** : certain pour « Un pirate a le chapeau. », « Le chapeau a un pirate. », « Gros Tom pêche un poisson. », « Lila livre un lit. » ; probable pour « Tom pêche un poisson gros. » et « Le fort vent souffle. » (tournures correctes mais peu naturelles).

### 2. « Le capitaine range ___ cartes. » : « ses » et « ces » sont tous les deux justes — majeur

- **Où** : CM1, île accords, niveau 5 (aussi tirée en CM2) ; banque `HOMO`, ligne 4486 ; `qHomo`, ligne 4503.
- **Exemple reproduit** :
  ```
  [choices] Complète avec le bon mot : ‖ Le capitaine range ___ cartes.
     choix : ✔ ses  |  ces
     explication : « ses » veut dire « à lui » : on peut dire « mes cartes ».
  ```
- **Pourquoi c'est faux** : « Le capitaine range ces cartes. » est une phrase correcte. Rien dans la phrase n'impose le possessif. L'enfant qui choisit « ces » est compté faux sans raison. L'autre phrase de la paire (« Regarde ___ baleines, là-bas ! ») est bien verrouillée par « là-bas ».
- **Fréquence** : une phrase sur treize ou quatorze dans le tirage des homophones du CM1 (10 phrases de niveau 4, plus 12 de niveau 2 tirées trois fois moins souvent), et les homophones font 45 % du niveau 5 : environ 3 % des questions du niveau (estimation par le calcul, non mesurée).
- **Correctif proposé** : verrouiller le sens par le contexte, par exemple « Le capitaine a des cartes. Il range ___ cartes dans sa cabine. » → « ses », ou « Le capitaine range ___ propres cartes. ».
- **Certitude** : certain.

### 3. « voile » est aussi un nom masculin — mineur

- **Où** : CP, accords, niveaux 1, 2 et 5 (`cpAccords`, lignes 2190 et 2196 à 2198) ; CE1 accords niveau 1 et CE2 accords niveau 1 (`qDet`, lignes 4450 à 4454, nom tiré dans `GNN`, ligne 4410).
- **Exemple reproduit** :
  ```
  Choisis le bon petit mot : le ou la ? ‖ ___ voile → le | ✔la
     piège « le » : « le » va avec les mots masculins. « voile » est un mot féminin.
  Choisis le bon déterminant : ‖ ___ voile → le | ✔la | les
     piège « le » : « le » va avec un nom masculin, mais « voile » est féminin.
  ```
- **Pourquoi c'est faux** : « le voile » (tissu) et « un voile » existent. Hors contexte, « le voile » n'est pas une faute, et le message affirme une chose inexacte. Dans un jeu de pirates l'intention est claire, d'où la gravité mineure.
- **Fréquence** : 6,2 % des questions du niveau 1 au CP, 6,6 % au niveau 2, 1,9 % au niveau 5 ; 1,5 % en CE1 et 1,1 % en CE2 (niveau 1).
- **Correctif proposé** : retirer « voile » de `CPNOUNS`, et l'exclure dans `qDet` (`GNN.filter(x => !vowel(x[0]) && x[0] !== 'voile')`). Le nom reste utilisable ailleurs (accord de l'adjectif, pluriel), où le déterminant est donné.
- **Certitude** : certain.

### 4. « kiwi » proposé comme mot qui n'est pas un animal — mineur

- **Où** : CP, vocabulaire, niveaux 1 et 2 (et intrus du niveau 5) ; `CPCAT`, ligne 2209 ; `cpVocab`, ligne 2214.
- **Exemple reproduit** : `Lequel est un animal ? → ✔requin | table | kiwi`
- **Pourquoi c'est discutable** : le kiwi est aussi un oiseau. Le commentaire de la ligne 2208 dit justement « pas de mot à double sens » (« orange » a été retiré pour cette raison).
- **Fréquence** : 4,1 % des questions du niveau 1.
- **Correctif proposé** : remplacer « kiwi » par « raisin », « citron » ou « abricot ».
- **Certitude** : probable (un enfant de CP connaît surtout le fruit).

### 5. « déshonnête » donné comme mot inventé — mineur

- **Où** : CM1, vocabulaire, niveaux 3 et 5 ; banque `syn4`, ligne 4574.
- **Exemple reproduit** : `Quel est le contraire de « honnête » ? → ✔malhonnête | inhonnête | déshonnête`
- **Pourquoi c'est discutable** : « déshonnête » est un mot du dictionnaire (contraire à la bienséance, à la pudeur). Ce n'est pas le contraire usuel de « honnête », mais ce n'est pas un mot inventé comme « inhonnête ». Je ne peux pas vérifier ici la définition exacte dans un dictionnaire en ligne : à contrôler avant de corriger.
- **Fréquence** : 10,3 % du niveau 3, 1,5 % du niveau 5.
- **Correctif proposé** : remplacer par « imhonnête » ou « antihonnête ».
- **Certitude** : probable.

### 6. Accord de l'adjectif : l'explication parle du féminin alors que le nom est masculin — mineur

- **Où** : CE2 accords niveaux 2, 4 ; CM1 accords niveau 2 ; `qAdj`, ligne 4434 (texte de la règle : 8e champ de `GNA`, lignes 4413 à 4420).
- **Exemple reproduit** :
  ```
  Accorde l’adjectif « courageux » : ‖ les pirates ___ → courageuse | courageuses | ✔courageux
     explication : « pirates » est masculin pluriel, donc l’adjectif aussi : les pirates courageux. -eux devient -euse au féminin.
  Accorde l’adjectif « gros » : ‖ les ___ trésors → ✔gros
     explication : … les gros trésors. « Gros » double le s au féminin : « grosse ».
  ```
- **Pourquoi c'est faux** : la règle affichée est toujours celle du féminin, quel que soit le tirage. Pour un nom masculin elle est hors sujet, et pour le masculin pluriel de « courageux », « heureux », « peureux », « doux », « gros », elle ne dit pas la seule chose utile : ces adjectifs ne prennent pas de s au pluriel.
- **Fréquence** : 21,6 % des questions du niveau 2 en CE2 (4 317 sur 20 000), 50,2 % des accords d'adjectif du niveau 2 en CM1 (6 021 sur 11 991).
- **Correctif proposé** : n'afficher `g.a[7]` que si `g.f` ; pour le masculin pluriel d'un adjectif en -x ou -s, afficher « Il finit déjà par x (ou s) : il ne change pas au pluriel. » ; sinon « On ajoute -s. ».
- **Certitude** : certain.

### 7. « rouge » : deux choix seulement, et un message de piège inexact — mineur

- **Où** : CE1 accords niveau 3, CE2 accords niveaux 2 et 4, CM1 accords niveau 2 ; `qAdj`, lignes 4431 et 4432.
- **Exemple reproduit** :
  ```
  Accorde l’adjectif « rouge » : ‖ une carte ___ → rouges | ✔rouge
     piège « rouges » : « rouges » est masculin pluriel, mais « carte » est féminin singulier.
  ```
- **Pourquoi c'est faux** : `g.a.indexOf(x)` renvoie la première case où la forme apparaît. « rouges » est aussi le féminin pluriel : le message fait croire à une erreur de genre alors que seule la marque du pluriel est en cause. De plus la question n'a que deux propositions (une chance sur deux).
- **Fréquence** : 10,1 % du niveau 2 en CE2, 1,9 % en CM1.
- **Correctif proposé** : dans `why`, comparer le nombre seulement quand la forme est commune aux deux genres (« « rouges » est au pluriel, mais « carte » est au singulier »). Pour avoir trois choix, ajouter un piège comme « rougee » ou « rougent ».
- **Certitude** : certain.

### 8. « voir » et « pouvoir » : « il se termine par -ir » — mineur

- **Où** : CM1, conjugaison, niveaux 4 et 5 ; `qGroup`, ligne 4218.
- **Exemple reproduit** : `« pouvoir » est un verbe du… → explication : « pouvoir » est du 3e groupe. Il se termine par -ir, mais avec « nous » on dit « nous pouvons », pas « -issons » : il est du 3e groupe.`
- **Pourquoi c'est faux** : ces verbes se terminent par -oir. Le test `/ir$/` les range avec les verbes en -ir.
- **Fréquence** : 2,6 % du niveau 4, 0,8 % du niveau 5.
- **Correctif proposé** : tester `/oir$/` avant `/ir$/` et afficher « Il se termine par -oir : les verbes en -oir sont du 3e groupe. ».
- **Certitude** : certain.

### 9. « La terminaison « suis » va avec « je » » — mineur

- **Où** : CE1 conjugaison niveau 1, CE2 conjugaison niveau 1 ; `qPron`, lignes 4200 et 4201.
- **Exemple reproduit** : `Quel pronom convient ? ‖ ___ suis sur le pont. → ✔Je` ; explication : « La terminaison « suis » va avec « je ». » ; indice : « Regarde la fin du verbe : -ons va avec nous, -ez avec vous, -ent ou -ont avec ils. »
- **Pourquoi c'est faux** : le texte appelle « terminaison » la forme entière du verbe (« suis », « es », « a », « avons »). Pour être et avoir, l'indice sur -ons, -ez, -ent n'aide pas (« êtes », « sommes », « es »).
- **Correctif proposé** : écrire « La forme « suis » va avec « je ». » et, pour un verbe qui a une table `pr`, l'indice « Récite la conjugaison du verbe dans ta tête. ».
- **Certitude** : certain.

### 10. Groupes nominaux absurdes fabriqués par combinaison — mineur

- **Où** : CM1, accords, niveaux 2 et 5 ; `gnPick` (ligne 4425), `qGN` (ligne 4437), catégories de `GNA` et `GNN` (lignes 4409 à 4420).
- **Exemples reproduits** :
  ```
  Quel groupe nominal est bien accordé ? → ✔la nouvelle corde ancienne | la nouvelle corde ancien | la nouveau corde ancienne
  Quel groupe nominal est bien accordé ? → ✔les nouvelles voiles anciennes | …
  Accorde l’adjectif « ancien » : ‖ des vagues ___ → ✔anciennes
  Quel groupe nominal est bien accordé ? → ✔une vague neuve | une vagues neuve | une vague neuf
  ```
- **Pourquoi c'est faux** : l'accord est juste, mais la « bonne réponse » est un groupe qui se contredit (nouvelle et ancienne) ou qui n'a pas de sens (une vague neuve). Le filtre de la ligne 4437 n'écarte que le couple nouveau + neuf.
- **Fréquence** : « nouveau … ancien » : 0,2 % du niveau 2, 0,6 % des groupes nominaux du niveau 5. « vague » + neuf, ancien ou léger : 2,1 % du niveau 2, 2,8 % du niveau 5.
- **Correctif proposé** : ajouter « ancien » à la liste d'exclusion de la ligne 4437 (`['nouveau', 'neuf', 'ancien']`) ; donner à « vague » une catégorie à part (par exemple `'v'`) et ne la laisser qu'aux adjectifs de taille et de couleur.
- **Certitude** : certain.

### 11. « Sur l’ île » avec une espace après l'apostrophe — mineur

- **Où** : CM1, grammaire, niveau 5 ; `qFonction`, lignes 4367 et 4368 (`join(' ')` sur les mots du groupe).
- **Exemple reproduit** : explication « « Sur l’ île » est complément de phrase. … »
- **Correctif proposé** : utiliser `sentTxt(g.i.map(j => sp.T[j]))`, comme `qWords` le fait déjà.
- **Certitude** : certain. Fréquence : 0,4 % du niveau 5.

### 12. Indice qui ne départage pas les mots — mineur

- **Où** : CP, grammaire, niveau 1 ; `cpGram`, ligne 2172.
- **Exemple (lu dans le code)** : phrase « Lila lit un livre. », consigne « Touche le mot « livre ». », indice « Cherche le mot qui commence par la lettre « l ». » : trois mots commencent par l. Même cas pour « Pi chante une chanson. », « Le chien court vite. », « Tom pêche un gros poisson. ».
- **Correctif proposé** : donner les deux premières lettres, ou la dernière lettre, quand plusieurs mots partagent l'initiale.
- **Certitude** : certain (non reproduit par tirage, lu dans le code).

### 13. Sujet « je » avec des pièges qui commencent par une voyelle — mineur

- **Où** : CE2 et CM1, conjugaison ; `qFill`, lignes 4182 à 4185. `pickSubj` écarte « je » quand la bonne réponse commence par une voyelle, pas quand c'est un piège.
- **Exemple reproduit** : `Aujourd’hui, je ___ sur le pont. → est | ✔suis | étais`
- **Pourquoi c'est gênant** : « je étais » n'existe pas, l'élision élimine le piège sans que l'enfant ait à connaître le temps. La bonne réponse reste juste.
- **Correctif proposé** : écarter « je » dès qu'une des trois formes (présent, futur, imparfait) du verbe commence par une voyelle, soit pour être et aller (avec avoir, « je » ne sort déjà jamais).
- **Certitude** : certain.

---

## Relu sans rien trouver

**Méthode.** Les banques ont été lues entrée par entrée dans le source. Les générateurs ont été lus en entier, puis contrôlés par tirage : 1 500 tirages par niveau au CP, 2 500 par niveau en CE1, CE2 et CM1, sur les îles lecture (CP), conjug, gram, accords, vocab, regroupés par énoncé avec la liste de tous les pièges vus. Contrôle automatique sur les quelque 18 600 énoncés distincts obtenus (comptés par niveau) : une et une seule proposition égale à la réponse, aucun doublon dans les propositions (aucune anomalie). Tout n'a pas été relu à l'œil : j'ai lu en entier les questions « touche les mots » de grammaire (environ 230), les négations, les syllabes et l'ordre des mots du CP, l'accord sujet-verbe, et des échantillons de 6 à 28 questions pour chacun des autres générateurs. Scripts : `C:\Users\P9C13~1.ROU\AppData\Local\Temp\claude\s\894747861918\scratchpad\revE\` (`load.js`, `dump2.js`, `conj.js`, `chk1.js`, `chk2.js`, `freq.js`).

- **CP lecture** (`CPL`, 64 textes, lignes 2089 à 2132) : questions, réponses et pièges cohérents avec chaque texte.
- **CP sons** (`cpSons`) : premières lettres, rimes (6 familles), nombre de syllabes des 24 mots, syllabe manquante (aucun piège homophone de la bonne syllabe, `sonOf` fait son travail), graphèmes ou, on, an, oi, ch (aucun piège ne contient le graphème demandé).
- **CP grammaire** : compter les mots, majuscule et point, mot à toucher (hors constats 1 et 12).
- **CP accords** : genres et pluriels des 16 noms, il ou elle (hors « voile », constat 3).
- **CP vocabulaire** : catégories, 10 paires de contraires, lettre suivante, intrus (hors « kiwi »).
- **CE1** : `ce1Inf`, `ce1Conjug`, `ce1Gram`, `ce1Plur`, `ce1Accords`, `ce1Vocab` : rien de plus que ce qui vient des générateurs communs.
- **Conjugaison** : les 45 tables produites par `vforms` au présent, à l'imparfait, au futur et au passé composé, relues d'un bloc (verbes en -ger, -cer, -yer, appeler, jeter, acheter, lever, crier, 2e groupe, 11 verbes irréguliers) : aucune forme fausse. Auxiliaire être ou avoir juste. Accord du participe passé avec être juste pour tous les sujets (en CE2 seuls des sujets masculins sont tirés ; « je, tu, nous, vous, on » ne sortent jamais avec être). Jamais de « je » devant une bonne réponse à voyelle. `qFill` : 150 tirages par verbe et par temps, tous les pièges ont un message, les 15 gabarits de message sont justes. Version « à écrire » : `ans` est exactement ce qui manque dans le trou (deux mots au passé composé, sans pronom), pas d'autre graphie possible. `qTense` : pas de forme à deux temps parmi les quatre proposés (le passé simple n'est pas proposé). `qPron` : les formes communes à deux personnes sont écartées. `qInf`, `qMark`, `qNeg` (« du, un, une, des » deviennent bien « de »), `qGroup` (hors constat 8).
- **Grammaire** : les 37 phrases de `GSENT` (natures et fonctions), `qVerb`, `qTagMulti` (noms, déterminants, adjectifs : aucun mot oublié dans `ans`), `qFn` sujet, complément du verbe, complément de phrase, `qNoyau`, `qNeg2` (21 phrases, « n’ » devant voyelle, « ne hissons » correct), `qDetType`, `qNature`, `qType` (16 phrases).
- **Accords** : `PLUR` (30 pluriels et leurs règles), `qPlur` et sa version à écrire, `qDet`, `qSV` (20 phrases, messages justes), `qPPetre`, `HOMO` (22 phrases de niveau 2 et 4, hors constat 2) et `homoHint` (le bon test pour chaque paire).
- **Vocabulaire** : `fam2`, `pre2`, `syn2`, `fig2`, `pre4`, `syn4`, `fig4`, `gen4` (hors « déshonnête ») ; `qAlpha` (ordre juste avec les accents : épée, équipage, étoile ; marin, mât, mouette ; île).
- **Mélange des propositions** : fait à l'affichage (ligne 6060), la bonne réponse n'est donc pas toujours la première au CP.

Niveau de confiance : **élevé** pour les constats 1 à 3 et 6 à 13 (vérifiés dans le code et reproduits par tirage, sauf le 12 lu dans le code) ; **moyen** pour les constats 4 et 5 (affaire de jugement, et définition de « déshonnête » non vérifiée dans un dictionnaire) ; **moyen** pour l'absence d'autres défauts dans les générateurs à forte combinatoire (accord de l'adjectif, groupes nominaux, `qFill`), relus par échantillon et par contrôle automatique plutôt qu'en entier.
