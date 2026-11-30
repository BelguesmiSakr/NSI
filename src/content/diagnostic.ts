// Échauffement (internal id: diagnostic). Not graded: short mini-games built on
// everyday situations that explain programming ideas. Tags are station ids so
// that unfamiliar ideas map to the stations that teach them.
import type { Exercise } from '../domain/types.ts'
import { py } from './helpers.ts'

export const DIAG_UNKNOWN = 'Je ne sais pas encore'

/** Labels for tags that are not station ids. */
export const EXTRA_TAG_LABELS: Record<string, string> = {
  representation: 'Représentation des données (Première)',
}

export const DIAGNOSTIC_QUESTIONS: Exercise[] = [
  {
    kind: 'order', id: 'recette', title: 'En cuisine : la recette des crêpes',
    prompt: 'Une recette est un **algorithme** : une suite d’étapes à suivre dans l’ordre. Remets les étapes dans le bon ordre.',
    items: [
      'Casser les œufs dans un saladier',
      'Ajouter la farine et le lait, puis mélanger',
      'Laisser reposer la pâte',
      'Verser une louche de pâte dans la poêle chaude',
      'Retourner la crêpe quand elle est dorée',
    ],
    tags: ['python-bases'],
    explanation: 'Un ordinateur exécute un programme exactement comme tu suis une recette : **une instruction après l’autre, dans l’ordre**. Si tu inverses deux étapes, le résultat change… même si chaque étape est juste.',
  },
  {
    kind: 'qcm', id: 'machine-jus', title: 'La machine à jus',
    prompt: 'Une machine à jus reçoit des oranges et rend un verre de jus. On peut s’en servir autant de fois qu’on veut, avec d’autres fruits. En programmation, c’est :',
    options: ['une variable', 'une boucle', 'une **fonction**', 'un bug'],
    answer: 2,
    tags: ['python-bases'],
    explanation: 'Une **fonction** reçoit des données (les **paramètres** : les oranges), fait un travail, et **renvoie** un résultat (`return` : le jus). On l’écrit une fois, on l’utilise autant de fois qu’on veut.',
  },
  {
    kind: 'qcm', id: 'feu', title: 'Au feu tricolore',
    prompt: 'Le feu est orange. Que vaut `action` à la fin de ce programme ?',
    code: py`
feu = "orange"
if feu == "vert":
    action = "je passe"
elif feu == "orange":
    action = "je ralentis"
else:
    action = "je m'arrête"
`,
    options: ['`"je passe"`', '`"je ralentis"`', '`"je m\'arrête"`', 'Les trois, l’une après l’autre'],
    answer: 1,
    tags: ['python-bases'],
    explanation: 'C’est une **condition** : `if` (si), `elif` (sinon, si), `else` (sinon). Comme un conducteur, le programme ne choisit **qu’une seule** branche : la première dont la condition est vraie.',
  },
  {
    kind: 'qcm', id: 'liste-courses', title: 'La liste de courses',
    prompt: 'Que vaut `courses[1]` ?',
    code: py`
courses = ["pain", "lait", "oeufs"]
`,
    options: ['`"pain"`', '`"lait"`', '`"oeufs"`', 'Une erreur'],
    answer: 1,
    tags: ['python-bases'],
    explanation: 'Dans une **liste**, les cases sont numérotées **à partir de 0**, comme les étages d’un immeuble : le rez-de-chaussée est l’étage 0. Donc `courses[0]` est `"pain"` et `courses[1]` est `"lait"`.',
  },
  {
    kind: 'match', id: 'vie-code', title: 'Du quotidien au code',
    prompt: 'Relie chaque situation de la vie courante à l’idée de programmation qui lui ressemble.',
    columns: ['Dans la vie', 'En programmation'],
    pairs: [
      ['Une boîte avec l’étiquette « âge » qui contient 17', 'Une **variable**'],
      ['S’il pleut, je prends un parapluie ; sinon, des lunettes de soleil', 'Une **condition** (`if` / `else`)'],
      ['Faire exactement 10 pompes', 'Une boucle **`for`** (nombre de tours connu)'],
      ['Remuer la pâte **tant qu’**il reste des grumeaux', 'Une boucle **`while`** (on s’arrête quand c’est bon)'],
    ],
    tags: ['python-bases'],
    explanation: 'Une **variable** est une boîte qui porte un nom et contient une valeur. Une **condition** choisit entre plusieurs chemins. `for` répète un nombre de fois connu à l’avance ; `while` répète **tant qu’**une condition est vraie.',
  },
  {
    kind: 'qcm', id: 'repertoire', title: 'Le répertoire du téléphone',
    prompt: 'Dans ton téléphone, tu cherches un contact **par son nom** pour obtenir son numéro. Quelle structure Python fonctionne de la même façon ?',
    options: [
      'Une liste : on retrouve une valeur grâce à sa position',
      'Un **dictionnaire** : on retrouve une valeur grâce à sa clé',
      'Un nombre entier',
      'Une boucle `while`',
    ],
    answer: 1,
    tags: ['tables-dicts'],
    explanation: 'Un **dictionnaire** associe des **clés** (les noms) à des **valeurs** (les numéros) : `contacts["Léa"]` donne directement le numéro de Léa, sans parcourir tout le répertoire.',
  },
  {
    kind: 'qcm', id: 'crash-test', title: 'Le crash-test',
    prompt: 'Avant de vendre une voiture, on la teste aussi dans des situations extrêmes. Un programme calcule le prix d’un billet : **tarif enfant pour les moins de 12 ans**. Quels âges tester en priorité ?',
    options: ['25, 30 et 35', 'Seulement 40', '11, 12 et 13 : autour de la limite', 'Aucun : si le code est bien écrit, inutile de tester'],
    answer: 2,
    tags: ['python-tests'],
    explanation: 'Les bugs se cachent souvent **aux limites** : a-t-on écrit `< 12` ou `<= 12` ? Un bon jeu de **tests** vérifie les cas normaux **et** les cas limites, comme un crash-test.',
  },
  {
    kind: 'qcm', id: 'plus-ou-moins', title: 'Le jeu du « plus ou moins »',
    prompt: 'Je pense à un nombre entre 1 et 100. À chaque essai, je te dis « plus grand » ou « plus petit ». Quelle stratégie trouve le nombre le plus vite ?',
    options: [
      'Proposer 1, puis 2, puis 3…',
      'Proposer des nombres au hasard',
      'Proposer toujours le **milieu** de ce qui reste (50, puis 25 ou 75…)',
      'Proposer 100, puis descendre un par un',
    ],
    answer: 2,
    tags: ['recherche-tri'],
    explanation: 'En visant le milieu, chaque réponse élimine **la moitié** des possibilités : 7 essais suffisent toujours pour 100 nombres. C’est la **recherche dichotomique**, utilisée pour chercher dans un tableau **trié**.',
  },
  {
    kind: 'sort', id: 'pile-file', title: 'Pile d’assiettes ou file d’attente ?',
    prompt: 'Dans une **pile**, le dernier arrivé sort en premier (comme une pile d’assiettes). Dans une **file**, le premier arrivé sort en premier (comme la queue à la boulangerie). Range chaque situation.',
    boxes: ['Pile : dernier arrivé, premier sorti', 'File : premier arrivé, premier sorti'],
    items: [
      { text: 'Les assiettes empilées à laver', box: 0 },
      { text: 'Le bouton « Retour » du navigateur', box: 0 },
      { text: 'Ctrl+Z pour annuler la dernière action', box: 0 },
      { text: 'La queue à la boulangerie', box: 1 },
      { text: 'Les documents envoyés à l’imprimante', box: 1 },
      { text: 'Les appels en attente d’un service client', box: 1 },
    ],
    tags: ['piles-files'],
    explanation: '« Retour » et Ctrl+Z défont **la dernière** action : c’est une **pile**. L’imprimante et le service client traitent les demandes **dans leur ordre d’arrivée** : c’est une **file**. Ces deux structures sont au programme de Terminale.',
  },
  {
    kind: 'qcm', id: 'poupees', title: 'Les poupées russes',
    prompt: 'Pour ouvrir des poupées russes, on ouvre la grande, puis celle qu’elle contient, et ainsi de suite… jusqu’à la plus petite, qui ne s’ouvre pas. Une fonction qui fait pareil (elle s’appelle elle-même sur un problème plus petit) est **récursive**. La plus petite poupée correspond :',
    options: [
      'à une variable',
      'à une erreur du programme',
      'à la plus grande poupée',
      'au **cas de base** : le moment où l’on s’arrête',
    ],
    answer: 3,
    tags: ['recursivite'],
    explanation: 'Une fonction **récursive** a toujours un **cas de base** où elle s’arrête (la plus petite poupée). Sans lui, elle s’appellerait à l’infini.',
  },
  {
    kind: 'match', id: 'structures', title: 'Organiser l’information',
    prompt: 'Relie chaque exemple à la façon dont l’information est organisée.',
    columns: ['Exemple', 'Organisation'],
    pairs: [
      ['Les dossiers et sous-dossiers de ton ordinateur', 'Un **arbre** : une racine qui se ramifie'],
      ['Le plan du métro : des stations reliées entre elles', 'Un **graphe** : des points reliés par des liens'],
      ['Ta playlist, chanson après chanson', 'Une **liste** : des éléments les uns après les autres'],
    ],
    tags: ['arbres', 'graphes'],
    explanation: 'Un **arbre** part d’une racine et se divise en branches (dossiers, arbre généalogique). Un **graphe** relie des points sans hiérarchie (métro, réseau d’amis, GPS). Une **liste** aligne des éléments dans un ordre.',
  },
  {
    kind: 'qcm', id: 'numero-unique', title: 'Le numéro d’élève',
    prompt: 'Deux élèves peuvent avoir le même nom, mais **jamais** le même numéro d’élève. Dans une base de données, une colonne qui identifie chaque ligne de façon unique s’appelle :',
    options: ['un mot de passe', 'une **clé primaire**', 'une boucle', 'un fichier'],
    answer: 1,
    tags: ['modele-relationnel'],
    explanation: 'Une **clé primaire** identifie chaque ligne d’une table sans ambiguïté, comme un numéro d’élève ou une plaque d’immatriculation.',
  },
  {
    kind: 'qcm', id: 'recommande', title: 'La lettre recommandée',
    prompt: 'Quand tu envoies une lettre recommandée, tu reçois un **accusé de réception**. Si tu ne le reçois pas, tu renvoies la lettre. Sur Internet, quel protocole fonctionne ainsi ?',
    options: ['HTML', 'Le Wi-Fi', '**TCP**', 'L’USB'],
    answer: 2,
    tags: ['reseaux'],
    explanation: 'Sur Internet, les données voyagent en petits **paquets**. **TCP** attend un accusé de réception pour chaque envoi et renvoie ce qui s’est perdu : c’est ce qui rend la transmission fiable.',
  },
  {
    kind: 'qcm', id: 'cuisinier', title: 'Le livre et le cuisinier',
    prompt: 'Un livre de recettes rangé sur l’étagère, c’est comme un **programme** enregistré sur le disque. Le cuisinier **en train de suivre** une recette, avec ses ingrédients sur le plan de travail, c’est comme :',
    options: ['un fichier', 'un **processus** : un programme en cours d’exécution', 'un câble réseau', 'une clé USB'],
    answer: 1,
    tags: ['os-processus'],
    explanation: 'Un **processus** est un programme **en train de s’exécuter**, avec sa mémoire et son état. Le système d’exploitation fait travailler plusieurs « cuisiniers » à tour de rôle.',
  },
  {
    kind: 'qcm', id: 'cadenas', title: 'Les cadenas ouverts',
    prompt: 'Tu distribues à tout le monde des **cadenas ouverts**. N’importe qui peut fermer une boîte avec, mais **toi seul** as la clé pour l’ouvrir. C’est l’idée du chiffrement :',
    options: [
      'symétrique : tout le monde partage la même clé',
      '**asymétrique** : le cadenas est la clé publique, ta clé est la clé privée',
      'ce n’est pas du chiffrement',
      'par mot de passe affiché à l’écran',
    ],
    answer: 1,
    tags: ['securisation'],
    explanation: 'Dans le chiffrement **asymétrique**, la **clé publique** (le cadenas) peut être donnée à tous pour chiffrer ; seule la **clé privée** (ta clé) permet de déchiffrer. HTTPS s’en sert pour sécuriser les sites web.',
  },
]
