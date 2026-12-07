// « Défi du jour » : 30 questions tirées des générateurs du jeu (window.__arch.ISLES[i].gen, le 05/12/2026),
// 6 par classe, choisies pour piéger les parents autant que les enfants. Les explications reprennent celles de Pi
// dans le jeu, reformulées pour se lire seules. rep = index de la bonne réponse dans choix (null : réponse en commentaire).
window.DEFIS = [
 { n: 1, classe: 'CM1', isl: 'vocab', q: 'Quel mot vient en premier dans le dictionnaire ?', choix: ['étoile', 'épée', 'équipage'], rep: 1,
   expl: 'Même première lettre ? On regarde la deuxième : é-p, é-q, é-t. Dans l’alphabet, p vient avant q, puis t. Donc : épée, équipage, étoile.', tags: '#vocabulaire #dictionnaire' },
 { n: 2, classe: 'CP', isl: 'culture', q: 'L’araignée est-elle un insecte ?', choix: ['non', 'oui', 'seulement quand elle est petite'], rep: 0,
   expl: 'Non ! L’araignée a 8 pattes, alors qu’un insecte en a 6. L’araignée fait partie des arachnides.', tags: '#sciences #questionnerlemonde' },
 { n: 3, classe: 'CE2', isl: 'vocab', q: '« Tomber dans les pommes » veut dire :', choix: ['tomber d’un pommier', 's’évanouir', 'aimer les pommes'], rep: 1,
   expl: 'C’est une expression : on ne parle pas de vraies pommes. « Tomber dans les pommes », c’est perdre connaissance.', tags: '#expressions #vocabulaire' },
 { n: 4, classe: 'CM2', isl: 'stade', q: 'Quelle est l’écriture décimale de cette fraction ?', phrase: '3/2', choix: ['0,32', '3,2', '1,5'], rep: 2,
   expl: '3/2, c’est 2/2 + 1/2, donc 1 + 0,5 = 1,5. Le piège classique : écrire 3,2 !', tags: '#fractions #decimaux #maths' },
 { n: 5, classe: 'CE1', isl: 'conjug', q: 'Conjugue « chercher » au passé composé :', phrase: 'Hier, tu ___ le trésor.', choix: ['as cherché', 'es cherché', 'ont cherché'], rep: 0,
   expl: 'Passé composé = auxiliaire au présent + participe passé. « Chercher » se conjugue avec « avoir » : tu as cherché.', tags: '#conjugaison #passecompose' },
 { n: 6, classe: 'CM1', isl: 'stade', q: 'Calcule de tête :', phrase: '203 − 198 = ?', choix: ['5', '15', '105'], rep: 0,
   expl: 'Les nombres sont proches : de 198 à 200, +2 ; de 200 à 203, +3. L’écart est de 5. Pas besoin de poser l’opération !', tags: '#calculmental #maths' },
 { n: 7, classe: 'CP', isl: 'cuisine', q: 'Lila donne 4 pommes à un ami. Il lui en reste 7. Combien en avait-elle au début ?', choix: [], rep: null, rep_txt: '11 pommes',
   expl: 'Au début, Lila avait les 7 pommes qui restent et les 4 qu’elle a données : 7 + 4 = 11.', tags: '#problemes #maths' },
 { n: 8, classe: 'CE2', isl: 'conjug', q: 'Conjugue « avoir » au passé composé :', phrase: 'Hier, tu ___ une longue-vue.', choix: ['as eu', 'es eu', 'avons eu'], rep: 0,
   expl: 'Le verbe « avoir » se conjugue… avec l’auxiliaire « avoir » : tu as eu. « Avons » va avec « nous », pas avec « tu ».', tags: '#conjugaison #passecompose' },
 { n: 9, classe: 'CM2', isl: 'conjug', q: 'Conjugue « pouvoir » au passé simple :', phrase: 'Ce jour-là, le capitaine ___ nager.', choix: ['pouvait', 'put', 'peut'], rep: 1,
   expl: 'Passé simple : je pus, tu pus, il put, nous pûmes, vous pûtes, ils purent. « Pouvait » est à l’imparfait, « peut » au présent.', tags: '#conjugaison #passesimple' },
 { n: 10, classe: 'CE1', isl: 'culture', q: 'Que porte souvent Marianne sur la tête ?', choix: ['une couronne', 'un bonnet phrygien', 'un casque'], rep: 1,
   expl: 'Marianne porte souvent le bonnet phrygien, un bonnet rouge devenu symbole de liberté pendant la Révolution.', tags: '#emc #republique' },
 { n: 11, classe: 'CM1', isl: 'conjug', q: 'Conjugue « tomber » au passé composé :', phrase: 'Hier, elles ___ dans l’eau.', choix: ['sont tomber', 'sont tombées', 'suis tombées'], rep: 1,
   expl: 'Avec l’auxiliaire « être », le participe passé s’accorde avec le sujet. « Elles » est au féminin pluriel : sont tombées, on ajoute e et s.', tags: '#conjugaison #accords' },
 { n: 12, classe: 'CE2', isl: 'horloge', q: 'Le bateau part à 14 h 30 et arrive à 15 h 15. Combien de temps dure le voyage ?', choix: ['30 min', '45 min', '1 h'], rep: 1,
   expl: 'De 14 h 30 à 15 h, il y a 30 min. De 15 h à 15 h 15, encore 15 min. 30 + 15 = 45 min.', tags: '#durees #heures #maths' },
 { n: 13, classe: 'CP', isl: 'culture', q: 'Combien de pattes a un insecte ?', choix: ['4', '6', '8'], rep: 1,
   expl: 'Un insecte a 6 pattes : la fourmi, l’abeille, le papillon… Avec 8 pattes, ce n’est pas un insecte : c’est l’araignée !', tags: '#sciences #questionnerlemonde' },
 { n: 14, classe: 'CM2', isl: 'gram', q: 'Le complément circonstanciel surligné indique :', phrase: 'Le navire reste au port [à cause de la tempête].', choix: ['le temps', 'le lieu', 'la cause'], rep: 2,
   expl: '« À cause de la tempête » répond à la question « pourquoi ? » : c’est un complément circonstanciel de cause. On peut le déplacer ou le supprimer.', tags: '#grammaire' },
 { n: 15, classe: 'CE1', isl: 'cuisine', q: 'Le cuistot coupe un gâteau en 6 parts égales. Pi en mange 1. Quelle part du gâteau a-t-il mangée ?', choix: ['6/1', '5/6', '1/6'], rep: 2,
   expl: '1 part sur 6, c’est 1/6. En bas, en combien de parts on coupe ; en haut, combien on en prend. 5/6, c’est ce qui reste !', tags: '#fractions #maths' },
 { n: 16, classe: 'CM1', isl: 'culture', q: 'Pendant la nuit du 4 août 1789, les députés abolissent :', choix: ['l’école', 'la monnaie', 'les privilèges'], rep: 2,
   expl: 'Dans la nuit du 4 août 1789, les députés suppriment les privilèges des nobles et du clergé.', tags: '#histoire #revolutionfrancaise' },
 { n: 17, classe: 'CE2', isl: 'vocab', q: '« Poser un lapin » à quelqu’un veut dire :', choix: ['ne pas venir au rendez-vous', 'courir très vite', 'lui offrir un lapin'], rep: 0,
   expl: 'C’est une expression : « poser un lapin », c’est ne pas venir à un rendez-vous. L’autre attend pour rien.', tags: '#expressions #vocabulaire' },
 { n: 18, classe: 'CP', isl: 'vocab', q: 'Quel mot n’est pas un meuble ?', choix: ['jupe', 'table', 'buffet'], rep: 0,
   expl: 'La table et le buffet sont des meubles. La jupe, elle, se range… dans un meuble !', tags: '#vocabulaire' },
 { n: 19, classe: 'CM2', isl: 'cuisine', q: 'Quel nombre décimal est égal à cette fraction ?', phrase: '542/1000', choix: ['54,2', '0,542', '5,42'], rep: 1,
   expl: '542/1000, ce sont 542 millièmes : le dernier chiffre tombe au troisième rang après la virgule. 542/1000 = 0,542.', tags: '#fractions #decimaux #maths' },
 { n: 20, classe: 'CE1', isl: 'horloge', q: 'Une heure et demie de l’après-midi, c’est :', choix: ['13 h 30', '11 h 30', '13 h'], rep: 0,
   expl: 'L’après-midi, on ajoute 12 aux heures : 1 + 12 = 13. Et « et demie », c’est 30 minutes : 13 h 30.', tags: '#heures #maths' },
 { n: 21, classe: 'CM1', isl: 'horloge', q: 'Le bateau arrive à 12 h 34 après 1 h 40 de voyage. À quelle heure est-il parti ?', choix: ['10 h 54', '9 h 54', '10 h 34'], rep: 0,
   expl: 'On recule depuis 12 h 34 : moins 1 h, 11 h 34 ; moins 40 min, 10 h 54. On vérifie : 10 h 54 + 1 h 40 = 12 h 34.', tags: '#durees #heures #maths' },
 { n: 22, classe: 'CE2', isl: 'stade', q: 'Complète :', phrase: '77 + … = 100', choix: ['23', '13', '33'], rep: 0,
   expl: '77 + 3 = 80, puis 80 + 20 = 100. On a ajouté 3 + 20 = 23.', tags: '#calculmental #maths' },
 { n: 23, classe: 'CP', isl: 'canons', q: 'Complète :', phrase: '7 + ___ = 15', choix: [], rep: null, rep_txt: '8',
   expl: 'De 7 à 10, il y a 3. De 10 à 15, il y a 5. 3 + 5 = 8, donc 7 + 8 = 15.', tags: '#calculmental #maths' },
 { n: 24, classe: 'CM2', isl: 'vocab', q: '« Il a une mémoire d’éléphant » veut dire :', choix: ['il oublie tout', 'il a de grandes oreilles', 'il se souvient de tout'], rep: 2,
   expl: 'C’est une expression au sens figuré : avoir une mémoire d’éléphant, c’est se souvenir de tout.', tags: '#expressions #vocabulaire' },
 { n: 25, classe: 'CE1', isl: 'accords', q: 'Quel groupe nominal est bien accordé ?', choix: ['des vague noires', 'des vagues noir', 'des vagues noires'], rep: 2,
   expl: 'Dans le groupe nominal, tout s’accorde avec le nom « vagues », au féminin pluriel : des vagues noires.', tags: '#orthographe #accords' },
 { n: 26, classe: 'CM1', isl: 'cuisine', q: 'Combien font :', phrase: '1/3 + 1/6', choix: ['2/6', '3/6', '2/9'], rep: 1,
   expl: '1/3 = 2/6 (on coupe chaque tiers en deux). 2/6 + 1/6 = 3/6, c’est-à-dire la moitié ! Le piège : additionner les nombres du bas.', tags: '#fractions #maths' },
 { n: 27, classe: 'CE2', isl: 'conjug', q: 'Conjugue « prendre » au présent :', phrase: 'Aujourd’hui, je ___ la barre.', choix: ['prendrai', 'prend', 'prends'], rep: 2,
   expl: 'Je prends, tu prends, il prend. Avec « je », on écrit -ds. « Prendrai », c’est le futur.', tags: '#conjugaison #present' },
 { n: 28, classe: 'CP', isl: 'culture', q: 'Quel instrument permet de trouver l’objet le plus lourd ?', choix: ['la montre', 'le thermomètre', 'la balance'], rep: 2,
   expl: 'La balance compare les masses : le côté le plus lourd descend.', tags: '#sciences #questionnerlemonde' },
 { n: 29, classe: 'CM2', isl: 'horloge', q: 'Le feu d’artifice commence à 22 h 35 min 24 s et dure 6 min 40 s. À quelle heure finit-il ?', choix: ['22 h 43 min 4 s', '22 h 42 min 4 s', '22 h 42 min 44 s'], rep: 1,
   expl: 'Secondes : 24 + 40 = 64 s, soit 1 min 4 s. Minutes : 35 + 6 + 1 = 42. Il finit à 22 h 42 min 4 s.', tags: '#durees #heures #maths' },
 { n: 30, classe: 'CE1', isl: 'cuisine', q: 'Deux pirates se partagent 34 doublons en parts égales. Combien chacun en a-t-il ?', choix: ['19', '34', '17'], rep: 2,
   expl: 'Partager en deux parts égales, c’est prendre la moitié. Moitié de 30 : 15. Moitié de 4 : 2. 15 + 2 = 17.', tags: '#partage #maths' },
];

// Nom des îles dans le jeu (ISLES[].art), pour les légendes et le bandeau
window.ILES = { vocab: 'la Baie des Mots', culture: 'l’Île des Curiosités', stade: 'le Stade des Vagues', conjug: 'la Forge des Verbes',
  cuisine: 'la Cuisine du Navire', horloge: 'l’Île de l’Horloge', gram: 'le Récif des Phrases', canons: 'l’Île des Canons', accords: 'le Pont des Accords' };
window.MATIERE = { vocab: 'Vocabulaire', culture: 'Culture', stade: 'Calcul mental', conjug: 'Conjugaison', cuisine: 'Problèmes et fractions',
  horloge: 'Heures et durées', gram: 'Grammaire', canons: 'Calcul', accords: 'Accords' };

// Légende prête à coller, la même sur Instagram, Facebook et TikTok (le lien est dans la bio des trois comptes)
window.legende = d => {
  const ile = window.ILES[d.isl], cap = ile.charAt(0).toUpperCase() + ile.slice(1);
  return `Défi du jour n° ${d.n}, niveau ${d.classe}. ${d.q}${d.phrase ? ' ' + d.phrase.replace(/[\[\]]/g, '') : ''}\n\n`
    + `Testez-vous, puis testez votre enfant ! Votre réponse en commentaire, et la solution de Pi en glissant.\n\n`
    + `${cap}, c’est l’une des 16 îles de Moussaillon, l’école pirate : du CP au CM2, sans pub, sans achat intégré, sans donnée collectée. Lien en bio.\n\n`
    + `#defidujour #${d.classe} ${d.tags} #ecoleprimaire #parents #applicationeducative`;
};
