// Contenu original de Plume — règles et exercices rédigés pour cette application.
// Aucun texte, visuel ou élément de marque n'est repris d'une application existante.

export const CATS = ["Accords", "Conjugaison", "Homophones", "Orthographe", "Lexique", "Syntaxe"];

export const RULES = [
  {
    id: "pp-etre", cat: "Accords", title: "Participe passé avec être",
    test: "Avec être, le participe passé s'accorde avec le sujet : demandez « qui est-ce qui ? ».",
    why: "Le participe passé se comporte comme un adjectif attribué au sujet.",
    examples: ["Elles sont parties tôt.", "Il est resté debout."],
    piege: "On oublie le -s ou le -e quand le sujet est loin du verbe."
  },
  {
    id: "pp-avoir", cat: "Accords", title: "Participe passé avec avoir",
    test: "Avec avoir, pas d'accord avec le sujet ; l'accord ne se fait que si le complément d'objet direct est placé avant le verbe.",
    why: "Le participe reste invariable sauf si le COD précède : « les lettres que j'ai écrites » (que = lettres).",
    examples: ["Elles ont mangé leur soupe.", "Les lettres que j'ai écrites sont parties."],
    piege: "Accorder avec le sujet dès qu'on voit « avoir » est l'erreur la plus fréquente."
  },
  {
    id: "pp-pronominal", cat: "Accords", title: "Participe passé des verbes pronominaux",
    test: "Si le « se » est le COD, le participe s'accorde avec le sujet (« elle s'est lavée »). S'il y a un COD après le verbe (« elle s'est lavé les mains »), ou dans une expression figée (« elle s'est rendu compte »), il reste invariable.",
    why: "On applique la règle du participe passé avec avoir : le pronom réfléchi tient la place du COD, et l'accord ne se fait que si ce COD précède.",
    examples: ["Elle s'est levée tôt.", "Elle s'est lavé les mains.", "Ils se sont rendu compte de l'erreur."],
    piege: "« Se rendre compte » ne s'accorde jamais : rendu, jamais rendue ni rendus."
  },
  {
    id: "sujet-verbe", cat: "Accords", title: "Accord sujet-verbe",
    test: "Trouvez le vrai sujet, même s'il est loin ou placé après le verbe : « la liste des courses est ».",
    why: "Le verbe s'accorde avec son sujet, pas avec le nom qui le précède. Avec « la plupart des », « beaucoup de », le pluriel est admis et souvent préféré.",
    examples: ["La liste des courses est sur la table.", "La plupart des invités sont arrivés."],
    piege: "Le nom juste avant le verbe n'est pas toujours le sujet."
  },
  {
    id: "accord-adjectif", cat: "Accords", title: "Accord de l'adjectif qualificatif",
    test: "L'adjectif s'accorde en genre et en nombre avec le nom qu'il qualifie : « une bourse supérieure ».",
    why: "L'adjectif épithète se rattache au nom, pas au sens général de la phrase.",
    examples: ["Une bourse supérieure à la moyenne.", "Des résultats excellents."],
    piege: "On le laisse au masculin singulier quand le nom est loin."
  },
  {
    id: "adj-couleur", cat: "Accords", title: "Adjectifs de couleur",
    test: "Un adjectif de couleur venu d'un nom (marron, orange, cerise) ou composé (bleu pâle) reste invariable.",
    why: "Les couleurs formées sur un nom sont des noms mis en apposition ; les couleurs composées s'écrivent sans accord.",
    examples: ["Des chaussures marron.", "Des yeux bleu clair."],
    piege: "Rose, mauve et fauve s'écrivent avec un -s au pluriel : ce sont des adjectifs, pas des noms."
  },
  {
    id: "tout-accord", cat: "Accords", title: "« Tout » : déterminant ou adverbe",
    test: "Devant un nom, « tout » s'accorde (tous les livres, toutes les règles). Devant un adjectif masculin ou un verbe, il est invariable (« tout étonné »).",
    why: "Adverbe, il signifie « entièrement » et ne s'accorde pas ; déterminant, il forme le pluriel de « tout ».",
    examples: ["Tous les documents sont signés.", "Il est tout étonné."],
    piege: "Écrire « tout les élèves » pour « tous les élèves »."
  },
  {
    id: "pp-irreguliers", cat: "Orthographe", title: "Participe passé : pris, mis, appris",
    test: "Les participes passés en -is s'écrivent avec un -s : pris, mis, assis, appris, compris.",
    why: "Le participe passé masculin singulier se termine par -s même quand on ne l'entend pas.",
    examples: ["Ils ont pris le train.", "Elle a mis son manteau."],
    piege: "Écrire « prix » ou « apris »."
  },
  {
    id: "imparfait", cat: "Conjugaison", title: "Imparfait : -ais, -ait, -ions, -iez, -aient",
    test: "Prenez « nous » au présent, gardez le radical, ajoutez la terminaison : nous étonnons → vous étonniez.",
    why: "Les terminaisons de l'imparfait ne changent jamais ; le radical vient presque toujours du présent avec « nous ».",
    examples: ["Vous criiez quand nous sommes arrivés.", "Vous étonniez tout le monde."],
    piege: "Écrire « -iez » avec un -r final, ou « vous étonnez » (présent) à la place de l'imparfait."
  },
  {
    id: "futur-conditionnel", cat: "Conjugaison", title: "Futur ou conditionnel",
    test: "Futur : action certaine (« demain, je viendrai »). Conditionnel : hypothèse ou politesse (« si j'avais le temps, je viendrais »).",
    why: "Le conditionnel a le même radical que le futur, avec un -s en plus à la première personne.",
    examples: ["Demain, je serai là.", "Si j'étais toi, je partirais."],
    piege: "Après « si » d'hypothèse, jamais de conditionnel : « si j'aurais » est incorrect."
  },
  {
    id: "subjonctif", cat: "Conjugaison", title: "Subjonctif après « il faut que »",
    test: "Après « il faut que », « bien que », « pour que », ou « avant que », le verbe se met au subjonctif : que je fasse, qu'il soit, que nous réussissions.",
    why: "Ces locutions expriment le souhait, une hypothèse ou une nécessité, pas un fait constaté.",
    examples: ["Il faut que tu fasses cet effort.", "Bien qu'il soit malade, il est venu."],
    piege: "Mettre le futur ou le présent : « il faut qu'il fera », « bien qu'il est malade »."
  },
  {
    id: "apres-que", cat: "Conjugaison", title: "« Après que » : indicatif",
    test: "« Après que » introduit un fait accompli, donc l'indicatif (« après qu'il a payé »). Seuls « avant que », « bien que », « pour que » appellent le subjonctif.",
    why: "« Après que » marque une postériorité constatée, pas un souhait.",
    examples: ["Après qu'il a payé, il est parti.", "Avant qu'il ait payé, il est parti."],
    piege: "Calquer « avant que » et écrire « après qu'il ait payé »."
  },
  {
    id: "er-e-ais", cat: "Conjugaison", title: "Infinitif -er, participe -é, imparfait -ais",
    test: "Remplacez par « prendre » : si on peut dire « prendre », écrivez -er ; si on peut dire « pris », écrivez -é ; si on peut dire « prenais », écrivez -ais.",
    why: "Le son final est le même, seul le rôle du mot change : verbe à l'infinitif, participe passé ou verbe conjugué.",
    examples: ["Il va enfiler son manteau (-er).", "Il a enfilé son manteau (-é).", "Il enfilait son manteau (-ais)."],
    piege: "Écrire « il a manger » ou « il va mangé »."
  },
  {
    id: "du-accent", cat: "Orthographe", title: "« Dû » et « due »",
    test: "Le participe passé masculin singulier de « devoir » porte un accent : dû. Le masculin pluriel et le féminin perdent l'accent : dus, due, dues.",
    why: "L'accent distingue le participe du déterminant « du ».",
    examples: ["Il a dû partir plus tôt.", "Une somme due à son client."],
    piege: "Écrire « il a du partir » ou « une somme dûe »."
  },
  {
    id: "pluriel-ou", cat: "Orthographe", title: "Pluriel des noms en -ou",
    test: "Sept noms prennent un -x : bijou, caillou, chou, genou, hibou, joujou, pou. Les autres prennent un -s : trous, clous, coupons.",
    why: "C'est une liste fermée, à connaître par cœur ou à vérifier au dictionnaire.",
    examples: ["Des bijoux, des genoux.", "Des trous, des clous."],
    piege: "Écrire « des genous » ou « des troux »."
  },
  {
    id: "genre-noms", cat: "Orthographe", title: "Le genre des noms",
    test: "Après un nom, choisissez l'article qui sonne juste : un astérisque, une apostrophe, un problème, une aquarelle, un acrostiche.",
    why: "Le genre d'un nom ne se devine pas toujours : on l'apprend avec son article.",
    examples: ["Un astérisque signale une note.", "Une apostrophe marque l'élision."],
    piege: "Écrire « une astérisque » ou « un apostrophe »."
  },
  {
    id: "et-est", cat: "Homophones", title: "« Et » ou « est »",
    test: "Remplacez par « et puis » : si ça tient, c'est « et ». Remplacez par « était » : si ça tient, c'est « est ».",
    why: "« et » relie deux éléments, « est » est le verbe être.",
    examples: ["Il est parti hier.", "Paul et Marie arrivent demain."],
    piege: "Écrire « il et parti »."
  },
  {
    id: "a-a", cat: "Homophones", title: "« A » ou « à »",
    test: "Remplacez par « avait » : si ça tient, c'est « a » sans accent. Sinon, c'est la préposition « à ».",
    why: "« a » est le verbe avoir, « à » est une préposition.",
    examples: ["Il a rendez-vous chez le médecin.", "Je vais à la gare.", "Il y a à faire."],
    piege: "Oublier l'accent sur la préposition quand le verbe avoir est proche."
  },
  {
    id: "son-sont", cat: "Homophones", title: "« Son » ou « sont »",
    test: "Remplacez par « étaient » : si ça tient, c'est « sont » (verbe être). Sinon, c'est « son » (déterminant possessif).",
    why: "« sont » est le verbe être au pluriel, « son » indique la possession.",
    examples: ["Ils sont en retard.", "Son frère arrive."],
    piege: "Écrire « son en retard »."
  },
  {
    id: "ces-ses", cat: "Homophones", title: "« Ces » ou « ses »",
    test: "« Ces » montre du doigt (ces livres-là). « Ses » dit à qui cela appartient (les livres de Paul → ses livres).",
    why: "Démonstratif ou possessif : le sens de la phrase tranche.",
    examples: ["Regarde ces nuages.", "Paul a rangé ses papiers dans son sac."],
    piege: "Choisir « ses » simplement parce que le nom est au pluriel."
  },
  {
    id: "c-est-s-est", cat: "Homophones", title: "« C'est » ou « s'est »",
    test: "Devant un nom ou un adjectif, c'est « c'est » (cela est). Devant un participe passé de verbe pronominal, c'est « s'est ».",
    why: "« s'est » fait partie du verbe pronominal (elle s'est levée = elle a été levée par elle-même).",
    examples: ["C'est un vrai plaisir.", "Elle s'est levée à six heures."],
    piege: "Écrire « elle c'est levée »."
  },
  {
    id: "ce-se", cat: "Homophones", title: "« Ce » ou « se »",
    test: "Devant un nom, c'est « ce » (démonstratif). Devant un verbe, c'est « se » (pronom réfléchi).",
    why: "Le démonstratif accompagne un nom, le pronom accompagne un verbe.",
    examples: ["Ce livre est excellent.", "Il se demande pourquoi."],
    piege: "Écrire « se livre » ou « il ce demande »."
  },
  {
    id: "ou-où", cat: "Homophones", title: "« Ou » ou « où »",
    test: "Remplacez par « ou bien » : si ça tient, pas d'accent. Sinon, « où » indique le lieu ou le temps (« l'endroit où »).",
    why: "« ou » est une conjonction de choix, « où » un adverbe de lieu ou de temps.",
    examples: ["Viens avec ton frère ou ta sœur.", "Où vas-tu ce week-end ?"],
    piege: "Oublier l'accent dans « le jour où »."
  },
  {
    id: "la-là", cat: "Homophones", title: "« La » ou « là »",
    test: "« La » accompagne un nom ou remplace un nom. « Là » indique un endroit (« ici, là »).",
    why: "Accent = lieu.",
    examples: ["Pose le livre là.", "Je la vois tous les jours."],
    piege: "Écrire « pose le livre la »."
  },
  {
    id: "leur-accord", cat: "Homophones", title: "« Leur » ou « leurs »",
    test: "Devant un verbe, c'est le pronom « leur » (invariable). Devant un nom, c'est le déterminant « leurs » : il prend un -s si chaque personne a plusieurs choses.",
    why: "Le pronom ne s'accorde jamais ; le déterminant suit le nom qu'il accompagne.",
    examples: ["Je leur ai parlé.", "Leurs enfants jouent."],
    piege: "Écrire « je leurs ai parlé »."
  },
  {
    id: "quoique", cat: "Homophones", title: "« Quoique » ou « quoi que »",
    test: "« Quoique » = bien que (opposition). « Quoi que » = quelle que soit la chose que (« quoi que tu fasses »).",
    why: "On peut remplacer « quoique » par « bien que » ; pour « quoi que », on peut dire « quelle que soit la chose que ».",
    examples: ["Quoique fatigué, il continue.", "Quoi que tu dises, je reste."],
    piege: "Écrire « quoi qu'il soit malade » pour « quoiqu'il soit malade »."
  },
  {
    id: "quelque-que", cat: "Homophones", title: "« Quelque » ou « quel que »",
    test: "Devant un nom, « quelque » est un déterminant (« quelques livres »). Devant le verbe être, on écrit « quel que » en deux mots : « quel que soit le prix ».",
    why: "Dans « quel que soit », « quel » s'accorde avec le sujet (quels que soient), et « que » reste séparé.",
    examples: ["J'ai quelques livres à te prêter.", "Quel que soit le prix, je l'achète."],
    piege: "Écrire « quelques soit »."
  },
  {
    id: "pléonasme", cat: "Syntaxe", title: "Éviter les pléonasmes",
    test: "Chassez le mot qui répète une idée déjà présente : collaborer ensemble, prévoir à l'avance, au jour d'aujourd'hui.",
    why: "Un pléonasme alourdit la phrase sans rien ajouter.",
    examples: ["Nous avons prévu la réunion de demain.", "Ils ont collaboré sur ce projet."],
    piege: "Croire qu'un mot en plus rend la phrase plus soutenue."
  },
  {
    id: "expressions", cat: "Syntaxe", title: "Expressions à ne plus écrire",
    test: "On écrit « quand même », « voire », « malgré tout ». « Comme même » n'existe pas.",
    why: "Ces formes viennent d'une déformation orale ; la forme correcte est fixée par l'usage.",
    examples: ["C'est quand même étrange.", "Il est fâché, voire furieux."],
    piege: "Écrire « comme même » ou confondre « voir » et « voire »."
  },
  {
    id: "lexique-precis", cat: "Lexique", title: "Un mot précis vaut mieux qu'un mot vague",
    test: "Remplacez le mot passe-partout par le terme exact : minutieux, assidu, notoire, véhément, probité, fastidieux, lapidaire.",
    why: "Le mot précis dit la nuance : « notoire » = connu de tous (souvent en mal), « assidu » = régulier et persévérant.",
    examples: ["Un travail minutieux.", "Un élève assidu."],
    piege: "Employer « notoire » pour dire « bien »."
  }
];

const q = (id, rule, prompt, text, choices, answer, explain = "") => ({ id, rule, type: "qcm", prompt, text, choices, answer, explain });
const c = (id, rule, prompt, words, bad, fix, explain = "") => ({ id, rule, type: "clic", prompt, text: words.join(" "), words, bad, fix, explain });
const d = (id, rule, text, explain = "") => ({ id, rule, type: "dictee", prompt: "Écoute la phrase et écris-la sans faute.", text, explain });

export const QUESTIONS = [
  // --- Accords : participe passé avec être ---
  q("pp-etre-1", "pp-etre", "Complète la phrase", "Elles sont ___ tôt ce matin.", ["parties", "partis", "partie"], 0, "Sujet « elles » : féminin pluriel."),
  q("pp-etre-2", "pp-etre", "Complète la phrase", "Les enfants sont ___ au parc.", ["allés", "allé", "aller"], 0, "Sujet « les enfants » : masculin pluriel."),
  q("pp-etre-3", "pp-etre", "Complète la phrase", "Ma sœur est ___ hier soir.", ["arrivée", "arrivé", "arriver"], 0, "Sujet « ma sœur » : féminin singulier."),
  // --- Accords : participe passé avec avoir ---
  q("pp-avoir-1", "pp-avoir", "Complète la phrase", "Les fleurs que j'ai ___ sont fanées.", ["cueillies", "cueilli", "cueillie"], 0, "COD « que » (les fleurs) placé avant le verbe : accord au féminin pluriel."),
  q("pp-avoir-2", "pp-avoir", "Complète la phrase", "Elles ont ___ leur repas sans un mot.", ["terminé", "terminées", "terminés"], 0, "Avec avoir, le COD « leur repas » est après le verbe : pas d'accord."),
  q("pp-avoir-3", "pp-avoir", "Complète la phrase", "Les documents que vous avez ___ sont signés.", ["transmis", "transmises", "transmits"], 0, "COD « que » (les documents) avant le verbe : accord au masculin pluriel, transmis."),
  q("pp-avoir-4", "pp-avoir", "Complète la phrase", "Cette lettre, je l'ai ___ ce matin.", ["écrite", "écrit", "écrits"], 0, "COD « l' » (la lettre) placé avant : féminin singulier."),
  // --- Accords : pronominaux ---
  q("pp-pro-1", "pp-pronominal", "Complète la phrase", "Elle s'est ___ avant de sortir.", ["lavée", "lavé", "laver"], 0, "Le « se » est COD : accord avec le sujet « elle »."),
  q("pp-pro-2", "pp-pronominal", "Complète la phrase", "Ils se sont ___ compte de leur erreur.", ["rendu", "rendus", "rendues"], 0, "« Se rendre compte » est figé : le participe reste invariable."),
  q("pp-pro-3", "pp-pronominal", "Complète la phrase", "Elle s'est ___ les mains avant de manger.", ["lavé", "lavée", "lavés"], 0, "Le COD est « les mains », placé après le verbe : pas d'accord."),
  q("pp-pro-4", "pp-pronominal", "Complète la phrase", "Elles se sont ___ sur place pour constater les dégâts.", ["rendues", "rendu", "rendus"], 0, "Ici « se rendre » signifie aller : le « se » est COD, accord avec le sujet."),
  // --- Accord sujet-verbe ---
  q("sujet-1", "sujet-verbe", "Complète la phrase", "La liste des courses ___ sur la table.", ["est", "sont"], 0, "Le sujet est « la liste », pas « les courses »."),
  q("sujet-2", "sujet-verbe", "Complète la phrase", "La plupart des invités ___ arrivés.", ["sont", "est"], 0, "Avec « la plupart des », le verbe se met au pluriel."),
  q("sujet-3", "sujet-verbe", "Complète la phrase", "Le directeur, avec ses adjoints, ___ signé l'accord.", ["a", "ont"], 0, "Le sujet est « le directeur » ; « avec ses adjoints » ne le rend pas pluriel."),
  // --- Adjectif ---
  q("adj-1", "accord-adjectif", "Complète la phrase", "Il a obtenu une bourse ___ à la moyenne.", ["supérieure", "supérieur", "supérieurs"], 0, "« Bourse » est féminin singulier."),
  q("adj-2", "accord-adjectif", "Complète la phrase", "Des résultats ___ ont été obtenus.", ["excellents", "excellent", "excellentes"], 0, "« Résultats » est masculin pluriel."),
  q("adj-couleur-1", "adj-couleur", "Complète la phrase", "Des chaussures ___ étaient exposées.", ["marron", "marrons", "marronnes"], 0, "« Marron » est un nom employé comme couleur : invariable."),
  q("adj-couleur-2", "adj-couleur", "Complète la phrase", "Des yeux ___ clair.", ["bleu", "bleus", "bleues"], 0, "Une couleur composée reste invariable."),
  q("adj-couleur-3", "adj-couleur", "Complète la phrase", "Elle porte des jupes ___.", ["roses", "rose", "rosée"], 0, "« Rose » est un adjectif de couleur : il s'accorde."),
  // --- Tout ---
  q("tout-1", "tout-accord", "Complète la phrase", "___ les documents sont signés.", ["Tous", "Tout", "Toutes"], 0, "Devant un nom masculin pluriel, « tout » devient « tous »."),
  q("tout-2", "tout-accord", "Complète la phrase", "Il était ___ étonné de nous voir.", ["tout", "tous", "toute"], 0, "Adverbe devant un adjectif masculin : invariable."),
  q("tout-3", "tout-accord", "Complète la phrase", "___ les règles ont été revues.", ["Toutes", "Tous", "Tout"], 0, "Devant un nom féminin pluriel : « toutes »."),
  // --- Participe passé irréguliers ---
  q("ppirr-1", "pp-irreguliers", "Complète la phrase", "Ils ont ___ le train de huit heures.", ["pris", "prix", "prisx"], 0, "Le participe passé de prendre est « pris »."),
  q("ppirr-2", "pp-irreguliers", "Complète la phrase", "Elle a ___ son manteau et elle est sortie.", ["mis", "mit", "mise"], 0, "Avec avoir, le participe « mis » reste invariable."),
  q("ppirr-3", "pp-irreguliers", "Complète la phrase", "Nous avons ___ la leçon en une heure.", ["appris", "appri", "apris"], 0, "« Appris » se termine par -s."),
  // --- Imparfait ---
  q("imp-1", "imparfait", "Complète la phrase", "Vous ___ tout le monde, autrefois.", ["étonniez", "étonnez", "étonnier"], 0, "Imparfait : nous étonnons → radical étonn- + -iez."),
  q("imp-2", "imparfait", "Complète la phrase", "Vous ___ quand nous sommes arrivés.", ["criiez", "criez", "criiez pas"], 0, "Imparfait de crier : nous criions → vous criiez."),
  q("imp-3", "imparfait", "Complète la phrase", "Vous ___ bien que j'avais raison.", ["voyiez", "voyez", "voiller"], 0, "Imparfait de voir : vous voyiez."),
  // --- Futur / conditionnel ---
  q("fut-1", "futur-conditionnel", "Complète la phrase", "Demain, je ___ plus tôt.", ["viendrai", "viendrais", "viendrez"], 0, "Action certaine au futur simple : viendrai."),
  q("fut-2", "futur-conditionnel", "Complète la phrase", "Si j'avais le temps, je ___ avec toi.", ["viendrais", "viendrai", "viendrait"], 0, "Hypothèse au conditionnel présent : je viendrais."),
  q("fut-3", "futur-conditionnel", "Complète la phrase", "Si tu veux, nous ___ la semaine prochaine.", ["partirons", "partirions", "partirons tous"], 0, "Après « si » + présent, le futur simple est possible dans la principale."),
  // --- Subjonctif ---
  q("subj-1", "subjonctif", "Complète la phrase", "Il faut que tu ___ ce choix.", ["fasses", "feras", "fais"], 0, "Après « il faut que » : subjonctif présent, que tu fasses."),
  q("subj-2", "subjonctif", "Complète la phrase", "Bien qu'il ___ malade, il est venu.", ["soit", "est", "sera"], 0, "« Bien que » appelle le subjonctif."),
  q("subj-3", "subjonctif", "Complète la phrase", "Pour que nous ___ réussir, il faut travailler.", ["réussissions", "réussirons", "réussissons"], 0, "« Pour que » appelle le subjonctif : que nous réussissions."),
  // --- Après que ---
  q("apres-1", "apres-que", "Complète la phrase", "Après qu'il ___ payé, il est parti.", ["a", "ait", "aura"], 0, "« Après que » appelle l'indicatif, car le fait est constaté."),
  q("apres-2", "apres-que", "Complète la phrase", "Avant qu'il ___ payé, il est parti.", ["ait", "a", "avait"], 0, "« Avant que » appelle le subjonctif."),
  // --- -er / -é / -ais ---
  q("er-1", "er-e-ais", "Complète la phrase", "Il va ___ son manteau.", ["enfiler", "enfilé", "enfilait"], 0, "Après « aller », l'infinitif se termine par -er."),
  q("er-2", "er-e-ais", "Complète la phrase", "Il a ___ son manteau.", ["enfilé", "enfiler", "enfilait"], 0, "Participe passé avec avoir : -é."),
  q("er-3", "er-e-ais", "Complète la phrase", "Chaque matin, il ___ son manteau.", ["enfilait", "enfilé", "enfiler"], 0, "Action habituelle dans le passé : imparfait en -ait."),
  // --- Dû ---
  q("du-1", "du-accent", "Complète la phrase", "J'ai ___ partir plus tôt.", ["dû", "du", "dus"], 0, "Participe passé masculin singulier : dû, avec accent."),
  q("du-2", "du-accent", "Complète la phrase", "Une somme ___ à son client.", ["due", "dûe", "dû"], 0, "Au féminin, l'accent disparaît : due."),
  q("du-3", "du-accent", "Complète la phrase", "Trois euros ___ lui seront remboursés.", ["dus", "dûs", "dû"], 0, "Masculin pluriel : dus, sans accent."),
  // --- Pluriel en -ou ---
  q("plou-1", "pluriel-ou", "Complète la phrase", "Les ___ sont douloureux.", ["genoux", "genous", "genouxe"], 0, "« Genou » fait partie des sept noms en -ou qui prennent un -x."),
  q("plou-2", "pluriel-ou", "Complète la phrase", "Il a quatre ___ dans sa poche.", ["cailloux", "caillous", "caillouxs"], 0, "« Caillou » prend un -x au pluriel."),
  q("plou-3", "pluriel-ou", "Complète la phrase", "Des ___ en bois ont été creusés.", ["trous", "troux", "trousx"], 0, "« Trou » ne fait pas partie des sept exceptions : -s."),
  // --- Genre ---
  q("genre-1", "genre-noms", "Complète la phrase", "___ astérisque signale une note de bas de page.", ["Un", "Une"], 0, "Astérisque est masculin."),
  q("genre-2", "genre-noms", "Complète la phrase", "___ apostrophe manque dans cette phrase.", ["Une", "Un"], 0, "Apostrophe est féminin."),
  q("genre-3", "genre-noms", "Complète la phrase", "Il m'a posé ___ problème difficile.", ["un", "une"], 0, "Problème est masculin."),
  // --- Homophones ---
  q("et-1", "et-est", "Complète la phrase", "Il ___ parti sans rien dire.", ["est", "et"], 0, "On peut dire « il était parti » : verbe être."),
  q("et-2", "et-est", "Complète la phrase", "Paul ___ Marie arrivent demain.", ["et", "est"], 0, "On peut dire « et puis » : conjonction."),
  q("aa-1", "a-a", "Complète la phrase", "Il ___ rendez-vous chez le médecin.", ["a", "à"], 0, "On peut dire « il avait rendez-vous »."),
  q("aa-2", "a-a", "Complète la phrase", "Je vais ___ la gare.", ["à", "a"], 0, "Préposition : on ne peut pas dire « avait »."),
  q("aa-3", "a-a", "Complète la phrase", "Il y a ___ faire avant ce soir.", ["à", "a"], 0, "« Avoir à faire » : la préposition garde l'accent."),
  q("sonsont-1", "son-sont", "Complète la phrase", "Ils ___ en retard.", ["sont", "son"], 0, "On peut dire « ils étaient en retard »."),
  q("sonsont-2", "son-sont", "Complète la phrase", "___ frère arrive cet après-midi.", ["Son", "Sont"], 0, "Déterminant possessif devant un nom."),
  q("cesses-1", "ces-ses", "Complète la phrase", "Paul a rangé ___ papiers dans son sac.", ["ses", "ces"], 0, "Les papiers appartiennent à Paul : possessif."),
  q("cesses-2", "ces-ses", "Complète la phrase", "Regarde ___ nuages, ils annoncent la pluie.", ["ces", "ses"], 0, "On les montre du doigt : démonstratif."),
  q("cest-1", "c-est-s-est", "Complète la phrase", "Elle ___ levée à six heures.", ["s'est", "c'est"], 0, "Verbe pronominal au passé composé : s'est levée."),
  q("cest-2", "c-est-s-est", "Complète la phrase", "___ un vrai plaisir de te voir.", ["C'est", "S'est"], 0, "« Cela est » : c'est."),
  q("cese-1", "ce-se", "Complète la phrase", "Il ___ demande pourquoi.", ["se", "ce"], 0, "Pronom devant un verbe."),
  q("cese-2", "ce-se", "Complète la phrase", "___ livre est excellent.", ["Ce", "Se"], 0, "Démonstratif devant un nom."),
  q("ouou-1", "ou-où", "Complète la phrase", "___ vas-tu ce week-end ?", ["Où", "Ou"], 0, "Question de lieu : où, avec accent."),
  q("ouou-2", "ou-où", "Complète la phrase", "Viens avec ton frère ___ ta sœur.", ["ou", "où"], 0, "On peut dire « ou bien » : sans accent."),
  q("lala-1", "la-là", "Complète la phrase", "Pose le livre ___.", ["là", "la"], 0, "Indication de lieu : là."),
  q("lala-2", "la-là", "Complète la phrase", "Je ___ vois tous les jours.", ["la", "là"], 0, "Pronom personnel devant le verbe : la."),
  q("leur-1", "leur-accord", "Complète la phrase", "Je ___ ai déjà expliqué la règle.", ["leur", "leurs"], 0, "Pronom devant un verbe : invariable."),
  q("leur-2", "leur-accord", "Complète la phrase", "Ils rangent ___ affaires avant de partir.", ["leurs", "leur"], 0, "Chaque personne a plusieurs affaires : leurs."),
  q("leur-3", "leur-accord", "Complète la phrase", "Les enfants ont oublié ___ téléphones sur la table.", ["leurs", "leur"], 0, "Chaque enfant a son téléphone : plusieurs objets, donc leurs."),
  q("quoique-1", "quoique", "Complète la phrase", "___ fatigué, il continue à travailler.", ["Quoique", "Quoi que"], 0, "On peut dire « bien que » : quoique, en un mot."),
  q("quoique-2", "quoique", "Complète la phrase", "___ tu dises, je reste.", ["Quoi que", "Quoique"], 0, "« Quelle que soit la chose que » : deux mots."),
  q("quelque-1", "quelque-que", "Complète la phrase", "___ soit le prix, je l'achète.", ["Quel que", "Quelque"], 0, "Devant le verbe être : deux mots, et « quel » s'accorde avec le sujet."),
  q("quelque-2", "quelque-que", "Complète la phrase", "J'ai ___ livres à te prêter.", ["quelques", "quels que"], 0, "Déterminant devant un nom : quelque, en un mot."),
  // --- Participe irrégulier ---
  q("ppirr-4", "pp-irreguliers", "Complète la phrase", "Il a ___ la vérité dès le début.", ["compris", "comprit", "comprix"], 0, "Participe passé de comprendre : compris."),
  // --- Lexique ---
  q("lex-1", "lexique-precis", "Quel mot est le synonyme le plus proche de « minutieux » ?", "Un travail ___", ["méticuleux", "hâtif", "distrait", "négligé"], 0, "Minutieux = qui fait attention aux moindres détails."),
  q("lex-2", "lexique-precis", "Quelle définition correspond à « assidu » ?", "Un élève assidu", ["régulier et persévérant", "toujours de bonne humeur", "très bavard", "souvent absent"], 0, "Assidu : qui revient régulièrement, avec constance."),
  q("lex-3", "lexique-precis", "Que veut dire « véhément » ?", "Un propos véhément", ["emporté, très passionné", "neutre et posé", "confus et vague", "ironique et léger"], 0, "Véhément : d'une violence passionnée."),
  q("lex-4", "lexique-precis", "Quel mot signifie « honnêteté, droiture » ?", "Il est d'une grande ___", ["probité", "prolixité", "probité relative", "précipitation"], 0, "Probité : honnêteté scrupuleuse."),
  q("lex-5", "lexique-precis", "Un travail fastidieux est…", "Un travail fastidieux", ["ennuyeux et long", "rapide et facile", "créatif et stimulant", "bien payé"], 0, "Fastidieux : qui cause de l'ennui par sa longueur."),
  q("lex-6", "lexique-precis", "Quel mot signifie « très bref » ?", "Une réponse ___", ["lapidaire", "loquace", "verbeuse", "diffuse"], 0, "Lapidaire : bref et tranchant, comme gravé dans la pierre."),
  q("lex-7", "lexique-precis", "Que signifie « notoire » ?", "Un fait notoire", ["connu de tous, souvent en mal", "difficile à comprendre", "totalement faux", "sans importance"], 0, "Notoire : bien connu, généralement pour un aspect négatif ou notable."),
  q("lex-8", "lexique-precis", "Un ton acerbe est…", "Un ton acerbe", ["mordant, dur", "chaleureux", "hésitant", "plaisant"], 0, "Acerbe : âpre, mordant."),
  q("lex-9", "lexique-precis", "Que sont les « prémices » ?", "Les prémices d'un projet", ["les premiers signes ou débuts", "les réticences", "les coûts imprévus", "les conclusions"], 0, "Prémices : premiers indices, débuts."),
  q("lex-10", "lexique-precis", "Une personne réticente est…", "Il reste réticent", ["hésitante, peu convaincue", "bavarde", "enthousiaste", "distraite"], 0, "Réticent : qui manifeste de la réticence, de l'hésitation."),
  // --- Syntaxe ---
  q("pleo-1", "pléonasme", "Quelle phrase contient un pléonasme ?", "Choisis la phrase fautive", ["Nous devons prévoir à l'avance la réunion de demain.", "Nous devons prévoir la réunion de demain."], 0, "« Prévoir » contient déjà l'idée d'avance."),
  q("pleo-2", "pléonasme", "Quelle phrase contient un pléonasme ?", "Choisis la phrase fautive", ["Ils ont collaboré ensemble sur ce projet.", "Ils ont collaboré sur ce projet."], 0, "« Collaborer » = travailler ensemble."),
  q("pleo-3", "pléonasme", "Quelle phrase contient un pléonasme ?", "Choisis la phrase fautive", ["Au jour d'aujourd'hui, les prix augmentent.", "Aujourd'hui, les prix augmentent."], 0, "« Au jour d'aujourd'hui » répète « aujourd'hui »."),
  q("expr-1", "expressions", "Complète la phrase", "C'est ___ étrange, tout de même.", ["quand même", "comme même", "quant même"], 0, "La forme correcte est « quand même »."),
  q("expr-2", "expressions", "Complète la phrase", "Il est fâché, ___ furieux.", ["voire", "voir", "voir même"], 0, "« Voire » signifie « et même »."),
  // --- Clic : trouver l'erreur ---
  c("clic-1", "pp-avoir", "Clique sur le mot erroné", ["Les", "élèves", "ont", "beaucoup", "travails", "cette", "semaine."], 4, "travaillé", "Avec avoir, le participe passé de travailler s'écrit « travaillé »."),
  c("clic-2", "pp-irreguliers", "Clique sur le mot erroné", ["Ils", "ont", "prix", "le", "train", "de", "huit", "heures."], 2, "pris", "Le participe passé de prendre est « pris »."),
  c("clic-3", "pp-avoir", "Clique sur le mot erroné", ["La", "voiture", "que", "j'ai", "acheter", "hier", "est", "bleue."], 4, "achetée", "COD « que » (la voiture) placé avant : achetée."),
  c("clic-4", "et-est", "Clique sur le mot erroné", ["Paul", "et", "Marie", "est", "venus", "hier", "soir."], 3, "sont", "Deux sujets : le verbe être se met au pluriel, « sont »."),
  c("clic-5", "c-est-s-est", "Clique sur le mot erroné", ["Elle", "c'est", "levée", "sans", "faire", "de", "bruit."], 1, "s'est", "Verbe pronominal : elle s'est levée."),
  c("clic-6", "pp-irreguliers", "Clique sur le mot erroné", ["Il", "y", "a", "deux", "ans,", "elle", "a", "apprendu", "l'espagnol."], 7, "appris", "Le participe passé d'apprendre est « appris »."),
  c("clic-7", "son-sont", "Clique sur le mot erroné", ["Son", "frère", "a", "sont", "rendez-vous", "chez", "le", "dentiste."], 3, "son", "Déterminant possessif devant un nom : son rendez-vous."),
  c("clic-8", "er-e-ais", "Clique sur le mot erroné", ["Il", "a", "toujours", "donner", "raison", "à", "ses", "amis."], 3, "donné", "Participe passé avec avoir : donné."),
  c("clic-9", "pp-etre", "Clique sur le mot erroné", ["Nous", "étions", "fatigués", "et", "nous", "sommes", "partit", "tôt."], 6, "partis", "Avec être, le participe s'accorde avec le sujet « nous » : partis."),
  c("clic-10", "pp-pronominal", "Clique sur le mot erroné", ["Ils", "se", "sont", "laver", "les", "mains", "avant", "de", "manger."], 3, "lavé", "Après un auxiliaire, c'est un participe passé : lavé."),
  c("clic-11", "ou-où", "Clique sur le mot erroné", ["J'ai", "vu", "ou", "se", "trouve", "la", "sortie", "du", "bâtiment."], 2, "où", "Indication de lieu : où, avec accent."),
  c("clic-12", "tout-accord", "Clique sur le mot erroné", ["Tout", "les", "documents", "sont", "signés", "par", "le", "directeur."], 0, "Tous", "Devant un nom masculin pluriel : tous les documents."),
  c("clic-13", "pp-pronominal", "Clique sur le mot erroné", ["Elle", "s'est", "rendu", "sur", "place", "pour", "constater", "les", "dégâts."], 2, "rendue", "Ici « se rendre » signifie aller : elle s'est rendue."),
  c("clic-14", "accord-adjectif", "Clique sur le mot erroné", ["Il", "a", "obtenu", "une", "allocation", "supérieur", "à", "la", "moyenne."], 5, "supérieure", "« Allocation » est féminin singulier : supérieure."),
  c("clic-15", "er-e-ais", "Clique sur le mot erroné", ["Elle", "m'a", "avouer", "son", "erreur", "sans", "hésiter."], 2, "avoué", "Participe passé avec avoir : avoué."),
  c("clic-16", "sujet-verbe", "Clique sur le mot erroné", ["Les", "enfants,", "qui", "jouent", "dans", "la", "cour,", "est", "rentrés."], 7, "sont", "Le sujet est « les enfants » : sont rentrés."),
  c("clic-17", "lexique-precis", "Clique sur le mot erroné", ["Il", "faut", "faire", "preuve", "de", "plus", "de", "rigueure", "dans", "ce", "travail."], 7, "rigueur", "« Rigueur » ne prend pas de -e final."),
  // --- Dictées ---
  d("dic-1", "pp-avoir", "Les lettres que j'ai écrites sont parties hier matin.", "COD placé avant « écrites » ; avec être, « parties » s'accorde avec « les lettres »."),
  d("dic-2", "pp-pronominal", "Elle s'est rendu compte de son erreur après la réunion.", "« Se rendre compte » : rendu reste invariable."),
  d("dic-3", "quoique", "Quoi qu'il arrive, je vous tiendrai au courant dès que possible.", "« Quoi qu'il arrive » en deux mots ; futur « tiendrai »."),
  d("dic-4", "subjonctif", "Bien qu'elle soit fatiguée, elle continue à travailler.", "« Bien que » appelle le subjonctif : soit."),
  d("dic-5", "leur-accord", "Je leur ai parlé de leurs projets respectifs.", "Pronom « leur » invariable ; déterminant « leurs » avec -s."),
  d("dic-6", "ces-ses", "Ces livres sont rangés là-bas, près de la fenêtre.", "« Ces » démonstratif, « sont » verbe être, « là-bas » avec accent."),
  d("dic-7", "du-accent", "Nous avons dû recommencer l'exercice à cause de cette erreur.", "Participe passé « dû » avec accent circonflexe."),
  d("dic-8", "pp-pronominal", "Ils se sont levés tôt pour ne pas manquer le train.", "« Se sont levés » : accord avec le sujet « ils »."),
  d("dic-9", "pp-irreguliers", "Aucun de ses amis ne l'a cru quand il a raconté cette histoire.", "« Aucun... ne » ; participe passé « cru », sans -s."),
  d("dic-10", "apres-que", "Après qu'il a payé, il a quitté la boutique.", "« Après que » appelle l'indicatif : a payé."),
  d("dic-11", "subjonctif", "Il faut que tu fasses cet effort si tu veux progresser.", "Subjonctif après « il faut que » : fasses."),
  d("dic-12", "adj-couleur", "Des chaussures marron et des gants bleu pâle étaient exposés.", "Couleurs venues d'un nom ou composées : invariables.")
];
