# Cartographie des voix du jeu (17/12/2026)

Relevé fait dans le code (`src/app.html`), les fichiers de `assets/audio` et les outils `tools/vo-*.mjs`. Rien n'a été écouté ni testé sur iPhone.

## 1. Ce qui a déjà une voix enregistrée

| Zone | Fichiers | État |
|---|---|---|
| Réactions et annonces de Pi (accueil, départ, bravo, coffre, boss, port…) | 73 `vo-*` | Complet : aucun fichier déclaré ne manque |
| Consigne de chaque île par son capitaine | 16 `vo-cap-*` | Complet, 16 îles sur 16 |
| Tutoriels des types de questions | 26 `vo-tuto-*` | 9 types sur 10 : le type « compare » (<, =, >) n'a pas de tutoriel |
| Boss (entrée, milieu, défaite, revanche) | 64 `vo-b-*` | Complet, 16 boss × 4 |
| Histoire racontée | 14 `vo-saga-*` | Complet, 14 chapitres sur 14 |
| Code de l'espace parents | 5 `vo-code-*` | Complet |
| Leçons « Pi t'explique » d'origine | 40 `vo-l-*` | 10 leçons sur 277 |
| Île d'anglais, phrases à écouter | 1 389 `en/en-*` (voix George) | Complet sur le web depuis le 12/12 ; pas dans l'appli iOS avant le prochain build |

## 2. Ce qui n'a pas de voix enregistrée

Tout ce qui suit passe aujourd'hui par la voix de synthèse du téléphone (bouton haut-parleur), ou reste muet.

| Priorité | Zone | Volume | Aujourd'hui |
|---|---|---|---|
| **Vital** | CP : consignes et choix de réponse (l'enfant ne lit pas encore) | 565 textes, 15 200 caractères | Synthèse, seulement si l'enfant touche le haut-parleur |
| **Vital** | CP : 62 leçons « Pi t'explique » conçues pour être écoutées | 248 phrases, 24 000 caractères | Muettes |
| **Vital** | Anglais : bouton haut-parleur (consigne en français puis phrase anglaise) et explication après une erreur | même liste que les clips George | Synthèse : la phrase anglaise n'utilise pas le clip |
| Important | Consignes des autres classes (CE1 à CM2) | 822 textes, 40 000 caractères | Synthèse |
| Important | Indices de Pi | 484 textes, 30 000 caractères | Jamais lus : le jeu ne les dit que s'ils sont enregistrés |
| Important | Tutoriel du type « compare » | 2 ou 3 phrases | Absent |
| Qualité | Explications après une erreur | 1 803 textes, 160 000 caractères | Synthèse |
| Qualité | Leçons du CE1 au CM2 | 205 leçons, 820 phrases | Muettes par décision du 06/12 |
| Qualité | Anglais : questions de lecture (« Lis le mot… ») | à relever | Pas de voix : entendre le mot après la réponse aiderait la prononciation |

Total du corpus lu par le bouton haut-parleur : 3 985 textes, 248 600 caractères (`node tools/vo-fixe.mjs --etat`, corpus du 22/11/2026, à régénérer : des questions ont changé depuis). Aucun n'est enregistré (`assets/audio/fixe/idx.json` est vide).

Répartition du corpus par île (textes) : conjugaison 843, culture 686, lecture 572, vocabulaire 449, grammaire 425, accords 397, formes 249, horloge 119, mine 57, anglais 54, cuisine 43, stade 41, marché 28, énigmes 21, canons 14, jungle 8.

## 3. Bugs et fragilités techniques

1. **Île d'anglais sans voix et musique qui disparaît** (signalé le 17/12). La version du site joue les clips George ; l'appli iOS (build 28) n'a pas cette correction. À confirmer : où le test a été fait. Cause probable de la musique coupée, non reproduite : sur iPhone, la voix de synthèse prend la main sur le son et le moteur audio du jeu reste interrompu ensuite. Le jeu ne le relance qu'au prochain retour dans l'appli.
2. Le bouton haut-parleur des questions d'anglais passe encore par la synthèse, même quand le clip existe.
3. Les clips anglais ne baissent pas la musique pendant qu'ils jouent, contrairement aux autres voix.
4. Sur le web hors connexion, un clip anglais jamais écouté n'est pas disponible (repli : synthèse, puis texte).
5. Au CP, rien n'est lu tout seul : l'enfant doit toucher le haut-parleur à chaque question.

## 4. Pistes de déploiement (à décider)

- Voix française : la voix de Pi est faite avec ElevenLabs (payant ; 75 $ HT pour tout le corpus d'après l'outil, 24 000 caractères pour les leçons du CP). Kokoro n'a qu'une voix française, de qualité à juger.
- Poids : tout enregistrer ferait plusieurs dizaines de Mo dans l'appli iOS. Charger à la demande, comme l'histoire et les boss, limite le cache du web mais pas l'appli.
- Ordre proposé : bugs du point 3, puis le CP (consignes, choix, leçons), puis les indices et les consignes des autres classes, les explications en dernier.
