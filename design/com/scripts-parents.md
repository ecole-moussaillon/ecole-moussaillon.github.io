# Vidéos pour les parents : argumentaire et 4 scripts

Cible : les parents d'enfants du CP au CM2 (6 à 10 ans). Ce sont eux qui téléchargent et paient. L'enfant n'apparaît que comme bénéficiaire.
Format : 9:16 pour Instagram et Facebook (Reels, Stories), où se trouvent la plupart de ces parents. Une version 16:9 est possible pour YouTube.
Règle pour toutes les vidéos : **tout passe aussi par le texte à l'écran**, car ces vidéos sont souvent regardées sans le son.

---

## 1. Argumentaire, par ordre de priorité

Ce classement est mon jugement de ce qui fait hésiter un parent, puis acheter. Ce n'est pas une enquête : à confirmer avec les retours des parents testeurs.

| # | Ce que pense le parent | Réponse de Moussaillon | Preuve dans l'appli (vérifiée) |
|---|---|---|---|
| 1 | « Est-ce que ça sert vraiment, ou c'est juste un jeu ? » | Les questions suivent le **programme officiel de sa classe**, du CP au CM2 : maths, français, anglais (du CE2 au CM2) et culture générale. | Générateurs écrits d'après les programmes de 2024 (cycle 2) et de 2025 (cycle 3) ; classe choisie par le parent ; fiche App Store. |
| 2 | « Encore un écran… » | Un écran **actif et court** : l'enfant réfléchit et répond, il ne fait pas défiler des vidéos. Les sessions durent **5 minutes par défaut**, réglables (5, 10 ou 15 min, ou sans limite), puis « le navire se repose ». Pas de notification, pas de vidéo qui s'enchaîne. | Réglage « Durée d'une session » dans l'espace parents, 5 min par défaut ; aucune notification dans le code. |
| 3 | « Quand il se trompe, il clique au hasard. » | Chaque erreur est **expliquée** par Pi : la bonne réponse, et la cause précise quand l'erreur est classique (« Tu as additionné au lieu de multiplier »). La question revient deux questions plus tard, puis le lendemain, puis à 3 et à 7 jours. | Fiche « Pas tout à fait ! » ; diagnostic des erreurs ; révisions espacées (1, 3, 7 jours). |
| 4 | « Encore une appli pleine de pubs et d'achats. » | **Aucune publicité, aucun achat intégré, aucun abonnement.** Les coffres et les équipiers se gagnent en jouant, jamais avec de l'argent. | Fiche App Store ; catégorie Enfants de l'App Store. |
| 5 | « Et le prix ? » | **4,99 €, une seule fois**, puis tout est débloqué, pour toujours : pas d'essai qui expire, pas d'abonnement. | Prix retenu par Pierre le 02/12/2026 pour tous les stores (voir « Décisions »). |
| 6 | « Qu'est-ce qu'ils font de ses données ? » | **Aucun compte, aucune donnée collectée**, rien n'est envoyé à un serveur. La progression reste sur l'appareil. | Politique de confidentialité ; aucun appel réseau sortant dans le code. |
| 7 | « Je ne sais pas ce qu'il fait dessus. » | Un **espace parents**, protégé par une question réservée aux adultes : réussite par notion, compétences « Je sais… », dernières erreurs (sa réponse et la bonne), minutes de jeu des 7 derniers jours. | Espace parents. |
| 8 | « Il n'aime pas réviser. » | C'est une aventure : il veut y revenir pour son navire, ses coffres, ses boss. Les révisions ne sont plus une bataille. | Navire, port, équipage, saga. |
| 9 | Questions pratiques | **Hors ligne** (voiture, vacances). **Plusieurs enfants** sur le même appareil, chacun avec sa progression. Les consignes sont **lues à voix haute** (utile pour un CP qui lit encore peu). Un **test** trouve le bon niveau de départ. | Profils, lecture à voix haute, « Test du capitaine ». |

**Phrases à éviter** (fausses, ou risquées) :
- « Approuvé par l'Éducation nationale » ou « Teacher Approved » : ce n'est pas obtenu. On dit « suit les programmes officiels ».
- « Limite le temps d'écran par jour » : la limite compte par session. Si l'enfant ferme puis rouvre l'appli, le compteur repart à zéro (voir « Décisions »).
- Les chiffres sur les écrans ou sur la concurrence : aucun n'est vérifié ici.
- Un faux témoignage de parent : interdit, à la fois par les règles des plateformes et par le droit de la consommation.

---

## 2. Les 4 scripts

Sources des images :
- **SC** : screencast de l'appli, dans `design/com/screencasts/9x16/`. Ceux marqués demandent une nouvelle scène dans `tools/screencast.mjs`.
- **IA** : plan Seedance de `design/com/shotlist-seedance.html`.

Durée de voix : environ 2,5 mots par seconde.

### Script A : « Le bon écran » (≈ 30 s) · réticence n° 2, puis n° 1

Accroches à tester (3 premières secondes) :
1. « Encore un écran ? On sait. »
2. « 5 minutes d'écran qui comptent vraiment. »
3. « Et si l'écran devenait un cahier de révision ? »

| Temps | Image | Voix off | Texte à l'écran |
|---|---|---|---|
| 0–3 s | IA plan 1 (Barbe-Grise sur le quai) ou SC carte | Encore un écran ? On sait. | Encore un écran ? |
| 3–9 s | SC bonne-reponse | Sur Moussaillon, votre enfant ne regarde pas : il réfléchit, il répond, il apprend. | Un écran actif, pas passif |
| 9–15 s | SC parents-duree | Une session dure cinq minutes. C'est vous qui réglez la durée, dans l'espace parents. | 5 min par session · réglable |
| 15–20 s | SC fin-session : « Le navire se repose » | Quand c'est fini, le navire se repose. Pas de vidéo suivante, pas de notification. | Pas de notification · pas de lecture auto |
| 20–26 s | SC erreur-pi | Et chaque minute compte : le programme de sa classe, du CP au CM2. | Programme officiel · CP au CM2 |
| 26–30 s | IA plan 6 + titre | Moussaillon, l'école pirate. 4,99 €, une seule fois. | Sans pub · sans abonnement · 4,99 € une fois |

### Script B : « Le programme de sa classe » (≈ 40 s) · réticences n° 1, 3 et 8

Accroches à tester :
1. « Les tables de 7, il les révise… à coups de canon. »
2. « Il dit qu'il déteste les maths ? »
3. « Ce qu'il apprend en classe, il le révise en pirate. »

| Temps | Image | Voix off | Texte à l'écran |
|---|---|---|---|
| 0–4 s | IA plan 3 (le canon et le Kraken) | Les tables de sept, il les révise… à coups de canon. | Réviser en pirate |
| 4–11 s | SC carte puis SC choix-anglais | Quinze îles : maths, français, anglais, culture générale. Chaque île suit le programme officiel de sa classe, du CP au CM2. | 15 îles · programme officiel |
| 11–17 s | SC accueil puis test-capitaine | Vous choisissez sa classe, un petit test trouve son niveau, et la difficulté s'adapte toute seule. | Le bon niveau, tout de suite |
| 17–26 s | SC erreur-pi puis IA plan 4 (Pi) | Il se trompe ? Pi lui explique. Pas seulement la bonne réponse : souvent, pourquoi la sienne était fausse. | Chaque erreur expliquée |
| 26–33 s | SC bonne-reponse | La question revient plus tard : le lendemain, puis trois jours après, puis une semaine après. C'est comme ça qu'on retient. | Révisions espacées : J+1, J+3, J+7 |
| 33–37 s | SC coffre | Et lui, il ne voit qu'une aventure. | Il en redemande |
| 37–40 s | IA plan 6 + titre | Moussaillon, l'école pirate. Du CP au CM2, 4,99 € une seule fois. | 4,99 € une fois · App Store · Google Play |

### Script C : « Zéro piège » (≈ 25 s) · réticences n° 4, 5 et 6

Rythme sec : une ligne, une coche, un son (real-sfx).

| Temps | Image | Voix off | Texte à l'écran |
|---|---|---|---|
| 0–4 s | SC carte, floutée | Les jeux pour enfants, vous connaissez : des pubs, des achats, des abonnements. | Pubs ? Achats ? Abonnement ? |
| 4–6 s | IA plan 1 (Barbe-Grise qui salue) | Moussaillon, c'est l'inverse. | — |
| 6–16 s | SC parents-tableau, puis le jeu | Aucune publicité. Aucun achat dans le jeu. Aucun abonnement. Aucun compte à créer. Aucune donnée collectée. | ✓ 0 pub · ✓ 0 achat intégré · ✓ 0 abonnement · ✓ 0 compte · ✓ 0 donnée |
| 16–22 s | SC coffre | Vous payez une fois, quatre euros quatre-vingt-dix-neuf, et tout est à vous : quinze îles, du CP au CM2, pour tous vos enfants. | 4,99 €, une seule fois · tout inclus |
| 22–25 s | IA plan 6 + titre | Moussaillon, l'école pirate. | Un seul paiement · pour toujours |

« Pour tous vos enfants » vaut pour les enfants qui partagent le même appareil (jusqu'à 6 profils). Ne pas promettre plusieurs appareils : le partage familial dépend des réglages du store.

### Script D : « Vous gardez la barre » (≈ 30 s) · réticences n° 7 et 9

Accroches à tester :
1. « Vous voulez savoir ce qu'il a vraiment travaillé ? »
2. « Il a joué 10 minutes. Voici ce qu'il a appris. »

| Temps | Image | Voix off | Texte à l'écran |
|---|---|---|---|
| 0–4 s | SC bonne-reponse | Vous voulez savoir ce qu'il a vraiment travaillé ? | Ce qu'il a vraiment travaillé |
| 4–8 s | SC parents-porte : la question réservée aux adultes | L'espace parents est protégé par une question pour les grands. | Espace parents protégé |
| 8–18 s | SC parents-tableau : défilement lent | Réussite par notion, compétences acquises, ses dernières erreurs avec la bonne réponse, et ses minutes de jeu sur la semaine. | Progrès · erreurs · temps de jeu |
| 18–24 s | SC parents-enfants | Plusieurs enfants ? Chacun a son navire et sa progression. | Toute la fratrie |
| 24–27 s | IA plan 2 (le jeune capitaine à la barre) | Et ça marche même sans réseau, en voiture ou en vacances. | Fonctionne hors ligne |
| 27–30 s | IA plan 6 + titre | Moussaillon. Vous gardez la barre. | Sans pub · sans données · 4,99 € une fois |

**Fin commune à toutes les versions** : le logo, « Moussaillon, l'école pirate », « Du CP au CM2 », « 4,99 €, une seule fois », et les badges App Store et Google Play.

---

## 3. Ce qu'il reste à produire

- **Screencasts** : faits (14 scènes, en 9:16 et en 16:9). Pour les parents : `accueil` (prénom, portrait, classe), `test-capitaine`, `parents-porte`, `parents-tableau`, `parents-duree`, `parents-enfants` et `fin-session`. L'espace parents y montre un profil de démonstration (statistiques, 3 erreurs typiques, minutes de jeu, trois enfants). Dans `fin-session`, la session est raccourcie à 6 s pour la démonstration.
- **Plans IA** : les 6 plans de la shotlist suffisent pour ces scripts. Seule la réplique du plan 1 est utile ; les répliques des plans 3 et 4 peuvent rester dans la voix off.
- **Voix off** : une voix d'adulte posée, qui s'adresse aux parents, et non la voix du capitaine (à générer, par exemple avec ElevenLabs).
- **Sons** : skill real-sfx, musique du jeu en fond, bas.

## 4. Décisions pour Pierre

1. **Prix : 4,99 €, une seule fois, sur tous les stores** (décision de Pierre, 02/12/2026). Les scripts l'annoncent partout. Avant de diffuser, il faut donc :
   - **passer l'App Store en payant** : l'iOS 2.6 est gratuite aujourd'hui. Ce changement relève de la session de publication et d'App Store Connect (accord « Paid Apps », tarif). Les enfants qui l'ont déjà téléchargée la gardent ;
   - **ouvrir Google Play en production** : la fiche est déjà à 4,99 €, mais seul le test fermé est en cours ;
   - **décider du sort de la version web** (ecole-moussaillon.github.io). Elle est gratuite et complète : si elle le reste, elle concurrence l'achat. Les vidéos ne la citent donc plus.
2. **Promesse sur le temps d'écran** : le message « Le navire se repose · à demain » laisse penser à une limite quotidienne. Pourtant, le compteur de session vit en mémoire et repart à zéro quand l'appli redémarre. Pour pouvoir dire « X minutes par jour » dans les vidéos, il faudrait rendre cette limite quotidienne dans `src/app.html` (le fichier de l'autre session). En attendant, les scripts disent « par session ».
3. **Une version « créateur »** pourrait beaucoup rassurer : Pierre face caméra, « J'ai créé Moussaillon parce que… ». Elle n'a de sens que si tout ce qui y est dit est vrai (parent ou enseignant, par exemple) : à toi de dire.
4. **Google Play** : n'ajouter le badge qu'une fois l'appli publiée.

Niveau de confiance : **élevé** pour les fonctions de l'appli, vérifiées dans le code et la fiche App Store (25/11/2026), puis filmées le 02/12/2026. **Moyen** pour l'ordre des réticences, qui est un jugement et non une étude. **Moyen** pour les références des programmes (BO n° 41 du 31/10/2024 pour le cycle 2, BO n° 16 du 17/04/2025 pour le cycle 3) : elles sont citées dans le code, mais je ne les ai pas revérifiées sur education.gouv.fr dans cette session.
