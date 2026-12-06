# Revue G : Baie des Défis, « Pi t'explique », « Je sais… », quêtes, histoire

Zone relue dans `src/app.html` : lignes 5167-5357 (SKILLS, quêtes, SAGA), 5358-5685 (Baie des Défis), 5686-5770 (LESSONS, openLesson). Dépôt non modifié.

## Méthode

- Lecture complète des trois plages, plus les appels qui s'y rattachent (l.1795 `opts`, l.5970, 6342, 6374, 6439-6491, 6853).
- Scripts Node dans `C:\Users\P9C13~1.ROU\AppData\Local\Temp\claude\s\894747861918\scratchpad\G\` (le jeu est chargé avec un DOM simulé, comme `tools/audit-jeu/tirage.js`) :
  - `enig.js` : 3 000 problèmes par classe et par niveau (75 000 en tout), regroupés par modèle d'énoncé, avec contrôles automatiques (réponse entière et positive, trois choix distincts, une seule bonne réponse, `answerText` égal à la réponse, égalités de l'explication recalculées, « 1 + pluriel », `undefined`/`NaN`).
  - `solve.js` : 500 000 problèmes recalculés de façon indépendante à partir des seuls nombres de l'énoncé affiché, et contrôle des schémas en barres (segments, total, part cherchée).
  - `skills.js`, `bylog.js`, `verif.js` : pour chaque classe, île et niveau, comparaison du libellé « Je sais… » avec ce que le générateur pose réellement (200 à 400 tirages par case).
  - `quest.js` : simulation des événements de quêtes.
- Les exemples ci-dessous sortent de `node tools/audit-jeu/tirage.js <classe> <île> <niveau>`.

## Résultat d'ensemble

**Aucun constat bloquant.** Dans la Baie des Défis, je n'ai trouvé aucune bonne réponse fausse : 0 écart sur 500 000 problèmes recalculés, toutes les égalités des explications sont justes, les schémas en barres portent les bons nombres, aucun choix en double ni négatif, jamais deux propositions justes.

Les défauts « question et réponse qui ne concordent pas » de cette zone viennent d'ailleurs : la leçon « Pi t'explique » (une seule par île, la même du CP au CM2), des libellés « Je sais… » qui ne décrivent pas ce qui est posé, et des énoncés absurdes par tirage malheureux.

---

## MAJEUR

### M1. « Pi t'explique » : une seule leçon par île, identique pour toutes les classes et tous les niveaux

- **Classe / niveau** : toutes les classes, tous les niveaux, 10 îles (canons, stade, mine, cuisine, horloge, jungle, marche, formes, accords, conjug).
- **Code** : `LESSONS` l.5696-5747 (une entrée par île) ; `openLesson` l.5751-5752 (`const L = LESSONS[id]`, aucun test de classe ni de niveau) ; bouton sur l'écran de l'île l.5970 (`LESSONS[i.id] ? … data-a="lesson"`) ; bouton « La leçon » sur la carte d'erreur l.6374 (`LESSONS[qi.id] ? …`).
- **Pourquoi c'est faux** : après une erreur, l'enfant touche « La leçon » et reçoit une explication sans rapport avec la question qu'il vient de rater, parfois contradictoire avec elle. C'est le défaut le plus visible de la zone. Certitude : **certain**.

Cas reproduits :

| Île | Leçon (ligne) | Ce que la leçon dit | Question réellement posée (tirage) |
|---|---|---|---|
| jungle | « La droite graduée » l.5722-5726 | l.5724 « On part toujours de zéro, tout à gauche. » ; l.5726 « Chaque petit trait vaut 1. » | CE1 niveau 3 : « Quel nombre montre la flèche ? » réponse 400, explication « Chaque trait avance de 100 ». CM1 niveau 3 : « Quel nombre indique la flèche ? » réponse 597 000, explication « Chaque graduation avance de 1 000. En partant de 590 000… ». La leçon contredit l'explication de la question. Les deux phrases ne sont vraies qu'au CP niveau 1. |
| canons | « La multiplication » l.5697-5701 | 3 × 4 = 12, paquets égaux | CP niveau 1 : « 2 + 1 = » (tout le CP canons est en additions et compléments, ainsi que le CE1 niveau 1). |
| conjug | « Le présent des verbes en -er » l.5742-5746 | je joue, tu joues… | CP niveau 2 : « Quel mot rime avec « château » ? » (le CP conjug porte sur les lettres, les rimes, les syllabes). CM2 niveau 3 : « Conjugue « aller » au passé simple : Ce jour-là, Lila … sur l'île. » |
| horloge | « Lire l'heure » l.5717-5721 | petite aiguille, demie, « chaque chiffre vaut 5 minutes » | CP niveau 1 : « Quel moment vient juste après le matin ? » (CP niveaux 1, 2 et 4 : jours, mois, moments). CM1 et CM2 niveaux 2 à 5 : conversions et durées. |
| cuisine | « Les fractions » l.5712-5716 | quart, trois quarts | CP niveau 1 : « Pi a 4 biscuits. Son ami en a autant. Combien en ont-ils en tout ? » (moitiés, doubles, petits problèmes). |
| mine | l.5707-5711 | décomposition de 235 en centaines, dizaines, unités | CP : nombres jusqu'à 99 seulement. |
| marche | l.5731 | « 1 € = 100 c » | CP : prix en euros entiers. |
| stade | « Passer par le 10 » l.5702-5706 | 8 + 5 = 8 + 2 + 3 | CM1 et CM2 : × et ÷ par 10, 100, 1 000, décimaux, fractions. |
| formes | « L'angle droit » | angle droit, aigu, obtus | ne couvre qu'un niveau sur cinq (les autres : figures, solides, mesures, aires, symétrie). |

- **Correctif proposé** : indexer `LESSONS` par classe (et si possible par niveau ou par type de question, par exemple une clé posée par le générateur), et n'afficher le bouton que si une leçon existe pour la question ratée. À défaut, masquer le bouton pour les couples classe/île où la leçon ne correspond pas (CP canons, CP conjug, CP horloge niveaux 1-2-4, CP cuisine, CM1-CM2 stade et horloge, jungle hors CP niveau 1) et retirer de la leçon jungle « toujours de zéro » et « vaut 1 ».

---

## MINEUR

### m1. Leçon « accords » : règle trop générale

- **Code** : l.5740 `'Avec ils ou elles, le verbe prend -ent. On ne l'entend pas, mais il s'écrit !'`
- **Pourquoi** : faux pour « ils sont, ils ont, ils vont, ils font », que le jeu pose par ailleurs en conjugaison. Proposer « Avec ils ou elles, le verbe se termine par -nt (souvent -ent) ». Certitude : **probable** (simplification discutable plutôt qu'erreur nette).
- Autre détail de la leçon cuisine (l.5712-5716) : le texte parle de « tarte » sur l'image `food-pizza`. Certain, sans gravité.

### m2. Libellés « Je sais… » qui ne décrivent pas ce qui est posé

Affichés dans le carnet « Je sais… » et dans le message du boss (l.6057, « vise ton point faible : … »). Code : `SKILLS` l.5169-5246, `skillName` l.5247. Tous comptés sur 200 à 400 tirages. Certitude : **certain** pour les comptages.

| Classe, île, niveau (ligne) | Libellé | Ce qui est posé |
|---|---|---|
| CM1 formes 5 (l.5223) | « solides, patrons, symétrie et déplacements » | Pas de verbe : l'écran affiche « Je sais solides, patrons, symétrie et déplacements ». Proposer « reconnaître les solides et leurs patrons, la symétrie et les déplacements ». |
| CE2 cuisine 1 (l.5205) | « colorier des demis et des quarts » | Sur 400 tirages : 1/2 128, 1/3 75, 2/3 58, 3/4 52, 2/4 48, 1/4 39. Un tiers des questions porte sur des tiers. |
| CP cuisine 1 et 2 (l.5176) | « trouver la moitié de 2, 4 ou 6 parts » ; « la moitié de 8, 10 ou 12 » | Niveau 1 : 30 % de doubles (« Pi a 4 biscuits. Son ami en a autant… »), et des moitiés de 8 et 10. Niveau 2 : 29,5 % de doubles, moitiés de 14 à 20. |
| CP enigmes 2 (l.5170) | « trouver ce qui manque dans une petite histoire » | 35,7 % de « combien en manque-t-il », 32,6 % de retraits, 31,8 % d'ajouts. |
| CM2 enigmes 2 (l.5231) | « résoudre un problème d'achat en deux étapes » | 53,9 % d'achats, 23,2 % de ventes, 22,9 % de chargements. |
| CE1 formes 1 (l.5192) | « reconnaître carré, rectangle, triangle et cercle » | Environ 27 % de « Combien de côtés / de sommets a ce polygone ? » (jusqu'à 8) et « triangle rectangle ». |
| CE2 formes 2 (l.5207) | « connaître les propriétés du carré, du rectangle, du losange » | 29,8 % de « Cet angle est : aigu / obtus ». |
| CM2 stade 2 (l.5233) | « ajouter un entier à un décimal, ajouter 9, 19… 99 » | 46,8 % de soustractions (13,2 − 3 ; 831 − 99). |
| CM2 stade 5 (l.5233) | « écrire 1/2, 1/4, 3/4 en décimal » | Aussi 3/2, 5/2, 1/10, 1/5, et 34,5 % d'autres types (« Combien de centièmes font un quart ? »). |
| CM2 vocab 4 (l.5246) | « synonymes et antonymes précis » | Environ 36 % de vocabulaire marin (proue, poupe, bâbord, tribord). |
| CP culture 3 (l.5182) | « distinguer le vivant du non-vivant » | 2 questions sur 10 seulement. |

- Tournures « Je sais connaître… / Je sais savoir… » : CP horloge 1, 2 et 4, CP vocab 4, CE2 formes 2, CM1 anglais 3 (« Je sais savoir qui parle et de qui on parle »).
- **Correctif** : réécrire ces libellés d'après ce que le générateur tire (ou resserrer le générateur), et commencer chaque libellé par un verbe autre que « connaître » ou « savoir ».

### m3. Baie des Défis : énoncés absurdes ou contradictoires selon le tirage

Les calculs sont justes ; c'est l'histoire qui ne tient pas, parce que l'objet, le lieu, le prix ou la donnée inutile sont tirés indépendamment du contexte. Certitude : **certain** (exemples collés tels que tirés).

| Classe, niveau, ligne | Exemple tiré | Défaut |
|---|---|---|
| CM2 niveau 3, `cm2Enig` l.5652 (`x = rnd(5, 30)`) | « Le voyage dure 5 jours. Le cuistot embarque 40 biscuits, et l'équipage en mange 33 la première semaine. Combien de biscuits reste-t-il ? » | Voyage de 5 ou 6 jours et « première semaine » : contradiction. La donnée dite inutile sème le doute sur l'énoncé lui-même. |
| CM2 niveau 3, l.5646 (`x = rnd(8, 40)`) | « Le capitaine a 8 ans. Il range 53 boulets dans son coffre, puis en ajoute 50. » | Capitaine de 8 ou 9 ans. |
| CE1 niveau 2, `ce1Enig` l.5457 | « Le cuistot avait 84 perles. Il en a utilisé 33 pour la soupe. » ; « … 45 coquillages … pour la soupe » | Objets non comestibles (aussi boulets, doublons, rubans). |
| CP niveaux 2, 4, 5, `cpEnig` l.5410 | « Il faut 10 coquillages pour le grand banquet des pirates. » (aussi boulets) | Idem. |
| CP niveaux 2, 4, 5, l.5412 | « Pour décorer le navire, il faut 20 boulets. » (aussi sardines, doublons) | Idem. |
| CP niveaux 1 à 5, l.5403 | « Tom garde 10 boulets au marché du port. Une vague en emporte 8. » ; « Le capitaine garde 16 noisettes dans son coffre. Une vague en emporte 2. » | Vague au marché ou dans un coffre, boulets emportés par une vague. |
| CP niveau 5, l.5419 | « Pendant la nuit, 4 rubans roulent hors du coffre. » (aussi sardines) | Objets qui ne roulent pas. |
| CE1 niveau 1, `ce1Enig` l.5441 | « Le mousse a 27 perles dans son coffre. Les mouettes en emportent 2. » | Mouettes dans un coffre. |
| CE1 niveau 3, l.5462 | « Il faut 80 rubans pour remplir le grand tonneau. Pi en a déjà versé 75. » | On ne « verse » pas des rubans. |
| CE2 niveau 3, `ce2Enig` l.5515-5525 | « Lila achète des bananes à 13 € et un poisson à 4 € » puis, sur un autre tirage, « un poisson à 46 € » ; « une voile neuve à 11 € » | Prix sans lien avec l'objet (4 à 45 € pour tout). |
| CM2 niveau 4, `cm2Enig` l.5660 | « Le capitaine commande 6 tonneaux de jus à 8 doublons pièce et un coffre à 23 doublons. Il paye avec 500 doublons. » réponse 429 | `pick([200, 300, 500].filter(v => v > tot + 5))` : 500 pour payer 71. |
| CM2 niveaux 1 et 5, l.5617 | « Pour 6 pirates, le cuistot prévoit 48 rubans. » | Le cuistot prévoit des rubans, des boulets. |
| CM2 niveau 2, l.5626 | « Le capitaine paye 7 filets de poudre à 23 doublons pièce… » | Poudre vendue en filets, en paniers. |

- **Correctif** : une liste d'objets par contexte (comestibles pour la soupe, le banquet et le cuistot ; objets ronds pour « roulent » ; pas de vague dans un coffre), des bornes pour les données inutiles (`x ≥ 7` jours, âge du capitaine `≥ 25`), le billet le plus proche au-dessus du total (`[200, 300, 500].find(v => v > tot + 5)`), une fourchette de prix par objet en CE2.

### m4. Baie des Défis : piège « 0 » sans intérêt

- **Classe / niveau** : CP niveaux 1 et 2, CE1 niveau 1, CM2 niveau 3. 241 cas sur 75 000 tirages.
- **Code** : pièges `a − b` l.5399 (`cpEnig`), l.5435 (`ce1Enig`), l.5649 (`cm2Enig`) quand a = b.
- **Exemple** : « Tom pose 5 rubans dans la cale, et Lila en pose 5 à côté. Combien y en a-t-il en tout ? » choix : 0 (« Tu as enlevé… ») / 10 / 11.
- **Pourquoi** : la bonne réponse reste unique, mais 0 n'est pas un piège crédible ; il ne reste qu'un vrai distracteur.
- **Correctif** : tirer a ≠ b pour ces modèles, ou remplacer le piège quand `a − b < 1`. Certitude : **certain**.

### m5. Baie des Défis, CE1 niveau 5 : pronom ambigu

- **Code** : `ce1Enig` l.5487.
- **Exemple** : « Lila a 38 noisettes. Elle en gagne 16 au jeu du port, puis en donne 16 à Tom. Combien lui en reste-t-il ? »
- **Pourquoi** : « lui » suit immédiatement « Tom » ; un lecteur de CE1 peut hésiter. Proposer « Combien de noisettes reste-t-il à Lila ? ». Certitude : **probable**.

### m6. Quêtes : une quête n'est pas comptée quand deux se terminent sur la même réponse

- **Code** : l.6342 `const qDone = questEv('answers').length || (R.combo === 6 && questEv('combo').length) || (R.q.rev && questEv('rev').length);`
- **Pourquoi** : les `||` court-circuitent. Dès que `questEv('answers')` termine une quête, `questEv('combo')` et `questEv('rev')` ne sont pas appelés.
- **Reproduit (`quest.js`)** : la 50e bonne réponse est aussi la 6e de suite. Avant : `answers n:49, combo n:0`. Après : `answers n:50 (terminée), combo n:0` alors que `R.combo = 6`. Même chose pour une revanche réussie au moment où la quête d'enchaînement se termine (`combo n:1 terminée, rev n:0`).
- **Conséquence** : la quête « Enchaîne 6 bonnes réponses de suite » ou la quête de revanche reste à 0 alors que l'enfant l'a faite.
- **Correctif** : appeler les trois `questEv` dans trois variables, puis combiner les résultats. Certitude : **certain**.

### m7. Histoire : « chaque coffre cache un morceau »

- **Code** : prologue l.5307 (« Chaque île cache un coffre, et chaque coffre cache un morceau ») et carnet l.5334 (« Chaque coffre d'île cache un morceau et un chapitre »).
- **Reproduit** (îles jouables contre chapitres de `SAGA`) : 12 chapitres dans toutes les classes pour 14 îles au CP, 15 au CE1, 16 du CE2 au CM2. Coffres sans morceau ni chapitre : enigmes et culture (toutes classes), formes (dès le CE1), anglais (dès le CE2). Le chapitre est cherché par `SAGA.find(x => x.id === R.i.id)` (l.6472).
- **Pourquoi** : la phrase promet un morceau à chaque coffre ; l'enfant qui ouvre le coffre de la Baie des Défis n'en reçoit pas.
- **Correctif** : écrire « douze îles cachent un morceau », ou ajouter un chapitre aux îles manquantes. Certitude : **certain**.

---

## Relu sans rien trouver

- **`probBar`** : segments, accolade et total justes sur 500 000 schémas. Seule remarque : schéma de 335 px de large en CM1 niveau 5 (9 parts et un reste), sans conséquence (`max-width:100%`).
- **`cpEnig`, `ce1Enig`, `ce2Enig`, `cm1Enig`, `cm2Enig`, `genEnigmes`** : réponses, explications, indices, textes `why` des pièges, `answerText` (dont le « € » en CE2 niveau 3), accords singulier/pluriel (`enN`), pronoms il/elle, divisions avec reste en CM1, proportionnalité et problèmes à trois étapes en CM2. Aucun choix en double, négatif ou non entier ; jamais deux bonnes réponses.
- **`opts`** (l.1795) : filtre bien doublons, négatifs et valeurs égales à la réponse.
- **Contenu des leçons** : calculs et faits justes (3 × 4 = 12 ; 8 + 5 = 8 + 2 + 3 = 13 ; 235 = 200 + 30 + 5 ; quarts ; 3 h, 3 h 30, 4 h 15 ; 5 € − 3 € = 2 € ; angles de 90°, 50°, 135° ; présent de « jouer »). Le défaut est leur rattachement, pas leur contenu.
- **Libellés « Je sais… »** : toutes les autres cases (5 classes, 14 à 16 îles, 5 niveaux) correspondent à ce qui est posé ; chaque île jouable a ses 5 libellés, aucun libellé orphelin.
- **Quêtes** (`QUESTS` l.5272-5276, `quests`, `questEv`) : hors court-circuit m6, les quêtes isle, perfect, days, tide, mix et answers comptent bien ce qu'elles annoncent.
- **SAGA** : noms des îles et des boss, « 12 morceaux », parts de tarte 1/2 + 1/4 + 1/4, midi, 3 heures pile, « naviguais / navigue / naviguerai », 500 doublons : cohérents.

## Non vérifié

- Les voix `assets/audio/vo-l-*.mp3` des leçons (40 fichiers présents) : je n'ai pas pu les écouter, donc je ne peux pas vérifier qu'elles disent le texte affiché.
- Le rendu à l'écran (largeur réelle des schémas, coupures de ligne) : contrôlé par le code seulement, pas dans un navigateur.

Niveau de confiance : **élevé** pour l'absence de réponse fausse dans la Baie des Défis et pour M1, m2, m3, m4, m6, m7 ; **moyen** pour m1 et m5 (appréciation de formulation).
