import type { Lesson } from '../../domain/types.ts'
import { py } from '../helpers.ts'

// Pas de support du lycée pour ce chapitre : le contenu suit le programme officiel
// (« Listes, piles, files : structures linéaires », « interface et implémentation ») et les
// deux ressources Eduscol de juillet 2021 « Types abstraits de données — Présentation » et
// « — Implantations et propositions de mise en œuvre ». Les noms des méthodes suivent
// l'usage des sujets de bac (est_vide, empiler, depiler, sommet, enfiler, defiler).

const PILE_FOURNIE = py`
class Pile:
    """Classe fournie : ne pas la modifier."""
    def __init__(self):
        self.contenu = []
    def est_vide(self):
        return self.contenu == []
    def empiler(self, x):
        self.contenu.append(x)
    def depiler(self):
        assert not self.est_vide(), "pile vide"
        return self.contenu.pop()
`

export const pilesFiles: Lesson = {
  id: 'piles-files',

  objectives: [
    'Distinguer l’**interface** d’une structure (ce qu’elle permet de faire) de son **implémentation** (comment elle est programmée).',
    'Connaître les modes **LIFO** (pile) et **FIFO** (file) et leurs opérations : `empiler`, `depiler`, `sommet`, `enfiler`, `defiler`, `est_vide`.',
    'Utiliser une pile ou une file **seulement à travers son interface**, comme dans les sujets de bac.',
    'Implémenter une pile avec une liste Python, une file avec une liste puis avec **deux piles**, et comparer les coûts.',
    'Choisir la structure adaptée à une situation (annuler, imprimer, vérifier des parenthèses…).',
  ],

  intro: [
    { t: 'p', text: '**Tu utilises une télécommande sans savoir ce qu’il y a dedans.** Tu connais les boutons (allumer, chaîne suivante, volume) : c’est tout ce dont tu as besoin.' },
    { t: 'cards', cols: 2, items: [
      { icon: 'Tv', title: 'Les boutons → l’interface', text: 'Ce que tu peux faire. C’est le **mode d’emploi**.', tone: 'signal' },
      { icon: 'Microchip', title: 'L’électronique → l’implémentation', text: 'Comment c’est fait à l’intérieur. Tu n’as pas besoin de le savoir.', tone: 'violet' },
      { icon: 'Layers', title: 'La pile d’assiettes', text: 'On pose et on reprend **en haut** : le dernier posé sort le premier.', tone: 'violet' },
      { icon: 'Ticket', title: 'La file au cinéma', text: 'On arrive **au bout**, on sort **devant** : le premier arrivé sort le premier.', tone: 'ok' },
    ] },
    { t: 'key', text: 'Une structure de données, c’est **des données + des opérations**. On peut changer la façon de la programmer sans changer la façon de s’en servir.' },
    { t: 'callout', tone: 'info', title: 'Au bac', text: 'L’énoncé te **donne l’interface** (une classe `Pile` ou `File` et ses méthodes) et te demande de t’en servir : vérifier des parenthèses, calculer une taille sans détruire la pile, faire une file avec deux piles… Ce chapitre tombe très souvent, à l’écrit comme à la pratique.' },
  ],

  course: [
    { t: 'h', text: '1. Interface ou implémentation ?' },
    { t: 'versus',
      left: { title: 'Interface', subtitle: 'le QUOI', icon: 'Tv', tone: 'signal', items: [
        'La **liste des opérations** et ce qu’elles font',
        'Exemple : `empiler(x)` met `x` au sommet',
        'C’est tout ce que l’**utilisateur** doit connaître',
      ] },
      right: { title: 'Implémentation', subtitle: 'le COMMENT', icon: 'Wrench', tone: 'violet', items: [
        'Le **code** qui réalise ces opérations',
        'Exemple : une liste Python, ou des cellules chaînées',
        'L’affaire du **concepteur**, cachée à l’utilisateur',
      ] },
    },
    { t: 'flow', steps: [
      { icon: 'FileCode', title: 'Ton programme', text: 'n’appelle que l’interface', tone: 'ok' },
      { icon: 'Tv', title: 'Interface', text: '`empiler`, `depiler`, `est_vide`…', tone: 'signal' },
      { icon: 'Wrench', title: 'Implémentation', text: 'liste Python ? cellules ? on s’en moque', tone: 'violet' },
    ], caption: 'On peut remplacer l’implémentation (pour aller plus vite, par exemple) **sans toucher une ligne** du programme qui l’utilise.' },
    { t: 'p', text: 'Une structure décrite seulement par son interface s’appelle un **type abstrait de données**. Tu en connais déjà : `list`, `dict` et `tuple` s’utilisent sans savoir comment Python les programme.' },
    { t: 'key', text: 'L’interface dit **quoi**, l’implémentation dit **comment**. Au bac : n’utilise **que** les méthodes de l’interface donnée.' },

    { t: 'h', text: '2. La pile : dernier arrivé, premier sorti (LIFO)' },
    { t: 'cards', cols: 2, items: [
      { icon: 'Layers', title: 'Pile d’assiettes', text: 'On pose et on prend **au sommet**.', tone: 'violet' },
      { icon: 'Undo2', title: 'Ctrl+Z', text: 'Annule la **dernière** action faite.', tone: 'violet' },
      { icon: 'Globe', title: 'Bouton « Retour »', text: 'Revient à la **dernière** page visitée.', tone: 'violet' },
      { icon: 'Repeat', title: 'Pile d’appels', text: 'La fonction appelée en dernier se termine en premier (récursivité).', tone: 'violet' },
    ] },
    { t: 'mapping', head: ['Opération', 'Effet'], rows: [
      ['`Pile()`', 'crée une pile vide'],
      ['`p.est_vide()`', 'renvoie `True` si la pile est vide'],
      ['`p.empiler(x)`', 'pose `x` au sommet'],
      ['`p.depiler()`', '**retire** le sommet et le renvoie'],
      ['`p.sommet()`', 'renvoie le sommet **sans le retirer**'],
    ] },
    { t: 'callout', tone: 'warn', title: 'Le piège n°1', text: '`depiler()` sur une pile vide est une erreur. Toujours tester `est_vide()` avant, ou le préciser en précondition (`assert`).' },
    { t: 'key', text: 'LIFO = **L**ast **I**n, **F**irst **O**ut. On ne touche **qu’au sommet** : pas d’accès au milieu, pas d’indice.' },

    { t: 'h', text: '3. La file : premier arrivé, premier sorti (FIFO)' },
    { t: 'cards', cols: 2, items: [
      { icon: 'ShoppingCart', title: 'Caisse du supermarché', text: 'On rejoint la file **au bout**, on paie **devant**.', tone: 'ok' },
      { icon: 'Printer', title: 'Imprimante', text: 'Les documents sortent dans l’ordre d’envoi.', tone: 'ok' },
      { icon: 'Cpu', title: 'Processus prêts', text: 'Le tourniquet du chapitre « Processus » range les prêts dans une **file**.', tone: 'ok' },
      { icon: 'Waypoints', title: 'Parcours en largeur', text: 'Plus tard : explorer un graphe niveau par niveau.', tone: 'ok' },
    ] },
    { t: 'mapping', head: ['Opération', 'Effet'], rows: [
      ['`File()`', 'crée une file vide'],
      ['`f.est_vide()`', 'renvoie `True` si la file est vide'],
      ['`f.enfiler(x)`', 'ajoute `x` **en queue** (au bout)'],
      ['`f.defiler()`', '**retire** l’élément de **tête** et le renvoie'],
    ] },
    { t: 'visual', id: 'pile-vs-file', caption: 'Ajoute les mêmes objets aux deux structures, puis retire-les : qui sort en premier ?' },
    { t: 'key', text: 'FIFO = **F**irst **I**n, **F**irst **O**ut. On ajoute d’un côté (la queue), on retire de l’autre (la tête).' },
    { t: 'callout', tone: 'tip', title: 'Les noms changent selon les sujets', text: 'Tu peux lire `pileEmpiler(p, x)`, `ajouter`, `retirer_tete`, `ajoute_queue`… Ne retiens pas les noms par cœur : **lis l’interface donnée** et reconnais le comportement (LIFO ou FIFO).' },

    { t: 'h', text: '4. Implémenter une pile avec une liste Python' },
    { t: 'p', text: 'Le sommet est **la fin** de la liste : `append` et `pop()` y travaillent en temps constant.' },
    { t: 'code', code: py`
class Pile:
    def __init__(self):
        self.contenu = []            # le sommet est à la fin

    def est_vide(self):
        return self.contenu == []

    def empiler(self, x):
        self.contenu.append(x)

    def depiler(self):
        assert not self.est_vide(), "pile vide"
        return self.contenu.pop()   # retire et renvoie le dernier

    def sommet(self):
        assert not self.est_vide(), "pile vide"
        return self.contenu[-1]
`, caption: 'L’utilisateur ne voit que `empiler`, `depiler`… L’attribut `contenu` est un détail d’implémentation.' },
    { t: 'key', text: 'Pile en liste Python : sommet = **fin** de la liste. `append` et `pop()` : **coût constant**.' },

    { t: 'h', text: '5. Implémenter une file : deux idées' },
    { t: 'versus',
      left: { title: 'Avec une liste', subtitle: 'simple mais lent', icon: 'ListOrdered', tone: 'warn', items: [
        '`enfiler` : `append(x)` en fin, coût constant',
        '`defiler` : `pop(0)` en tête…',
        '… qui **décale tous** les autres éléments : coût **linéaire**',
      ] },
      right: { title: 'Avec deux piles', subtitle: 'classique du bac', icon: 'Layers', tone: 'ok', items: [
        '`enfiler` : empiler sur la pile d’**entrée**',
        '`defiler` : dépiler la pile de **sortie**',
        'Sortie vide ? on y **transvase** toute l’entrée (l’ordre s’inverse)',
      ] },
    },
    { t: 'p', text: 'Avec deux piles, chaque élément est déplacé **une seule fois** d’une pile à l’autre : en moyenne, `defiler` coûte un temps constant. Déroule le transvasement pas à pas dans les **Exemples visuels**.' },
    { t: 'callout', tone: 'info', title: 'En vrai', text: 'Python propose `deque` (module `collections`) : `append` et `popleft` en temps constant. Au bac, on te demandera plutôt de **programmer** la structure toi-même.' },

    { t: 'h', text: '6. Choisir la bonne structure' },
    { t: 'cards', cols: 3, items: [
      { icon: 'Undo2', title: 'Revenir en arrière', text: 'annuler, retour, parenthèses, pile d’appels → **pile**', tone: 'violet' },
      { icon: 'Ticket', title: 'Servir dans l’ordre', text: 'impression, clients, processus, messages → **file**', tone: 'ok' },
      { icon: 'Search', title: 'Accès au milieu', text: 'lire le 5e élément → ni l’une ni l’autre : un **tableau**', tone: 'signal' },
    ] },
    { t: 'key', text: 'Question à se poser : « qui doit sortir en premier, le **plus récent** (pile) ou le **plus ancien** (file) ? »' },
  ],

  definitions: [
    { term: 'Interface', def: 'Ensemble des opérations qu’on peut faire sur une structure, avec leur effet. C’est le mode d’emploi.' },
    { term: 'Implémentation', def: 'Code qui réalise ces opérations dans un langage donné. Elle peut changer sans changer l’interface.' },
    { term: 'Type abstrait de données', def: 'Structure décrite uniquement par ses données et ses opérations, sans dire comment elle est programmée.' },
    { term: 'Pile', def: 'Structure linéaire LIFO (dernier entré, premier sorti) : on empile et on dépile au sommet.' },
    { term: 'File', def: 'Structure linéaire FIFO (premier entré, premier sorti) : on enfile en queue et on défile en tête.' },
    { term: 'Sommet', def: 'Dernier élément empilé : le seul accessible dans une pile.' },
    { term: 'Tête / queue d’une file', def: 'La tête est l’élément qui sortira en premier ; la queue est l’endroit où l’on ajoute.' },
    { term: 'Primitive', def: 'Opération de base de l’interface (par exemple `empiler` ou `est_vide`).' },
  ],

  retenir: [
    'L’interface dit **quoi** (le mode d’emploi), l’implémentation dit **comment** (le code). On change l’une sans toucher aux programmes qui utilisent l’autre.',
    '**Pile = LIFO** : `empiler`, `depiler`, `sommet`, `est_vide`. Tout se passe au sommet.',
    '**File = FIFO** : `enfiler` en queue, `defiler` en tête, `est_vide`.',
    'Pile en liste Python : sommet = fin de la liste, `append` / `pop()` à coût constant.',
    'File en liste Python : `pop(0)` décale tout, **coût linéaire**. Mieux : **deux piles** (entrée / sortie, transvaser seulement quand la sortie est vide).',
    'Annuler, retour, parenthèses → pile. Imprimer, servir, ordonnancer → file.',
  ],

  visuals: [
    { t: 'h', text: 'Une file avec deux piles' },
    { t: 'p', text: 'Avant de cliquer, prédis : après `enfiler 1, 2, 3` puis un `defiler`, que contient la pile de sortie ?' },
    { t: 'visual', id: 'file-deux-piles', caption: 'Le transvasement inverse l’ordre : le plus ancien se retrouve au sommet de la pile de sortie. Le 4 attend dans l’entrée tant que la sortie n’est pas vide.' },
    { t: 'h', text: 'Le chapitre en un coup d’œil' },
    { t: 'cards', cols: 2, items: [
      { icon: 'Tv', title: 'Interface / implémentation', text: 'Le quoi / le comment. Au bac : seulement l’interface.', tone: 'signal' },
      { icon: 'Layers', title: 'Pile (LIFO)', text: '`empiler`, `depiler`, `sommet`. Liste Python : sommet en fin.', tone: 'violet' },
      { icon: 'Ticket', title: 'File (FIFO)', text: '`enfiler` en queue, `defiler` en tête. Attention à `pop(0)`.', tone: 'ok' },
      { icon: 'ArrowLeftRight', title: 'File = 2 piles', text: 'Entrée, sortie, transvaser quand la sortie est vide.', tone: 'warn' },
    ] },
  ],

  guided: [
    {
      kind: 'sort', id: 'lifo-fifo', title: 'Pile ou file ?',
      prompt: 'Range chaque situation dans la bonne boîte.',
      boxes: ['Pile (LIFO)', 'File (FIFO)'],
      items: [
        { text: 'Le raccourci Ctrl+Z (annuler)', box: 0 },
        { text: 'Le bouton « Retour » du navigateur', box: 0 },
        { text: 'Une pile d’assiettes à laver', box: 0 },
        { text: 'Les appels d’une fonction récursive', box: 0 },
        { text: 'Les documents envoyés à l’imprimante', box: 1 },
        { text: 'Les clients à la caisse', box: 1 },
        { text: 'Les processus prêts du tourniquet', box: 1 },
        { text: 'Les messages d’une discussion, à afficher dans l’ordre', box: 1 },
      ],
      tags: ['pile', 'file'],
      hints: ['Demande-toi : qui sort en premier, le plus récent ou le plus ancien ?'],
      explanation: 'Annuler, revenir en arrière, finir l’appel le plus récent : on reprend le **dernier** arrivé, c’est une **pile**. Imprimer, servir, ordonnancer, afficher dans l’ordre : le **premier** arrivé passe d’abord, c’est une **file**.',
    },
    {
      kind: 'qcm', id: 'trace-pile', title: 'Suivre une pile',
      prompt: 'On exécute :',
      code: `p = Pile()
p.empiler(4)
p.empiler(7)
p.empiler(2)
p.depiler()
p.empiler(9)
x = p.depiler()`,
      options: [
        '`x` vaut 9 et la pile contient 4 puis 7 (sommet : 7)',
        '`x` vaut 4 et la pile contient 7 puis 9',
        '`x` vaut 2 et la pile contient 4 puis 7',
        '`x` vaut 9 et la pile contient 4, 7 puis 2',
      ],
      answer: 0,
      tags: ['pile'],
      hints: ['Dessine la pile verticalement et mets-la à jour ligne par ligne.', 'Le premier `depiler()` retire 2 (sa valeur n’est pas gardée).'],
      explanation: 'Après les trois `empiler` : 4, 7, 2 (sommet 2). `depiler()` retire 2. `empiler(9)` : 4, 7, 9. `depiler()` retire et renvoie **9**. Il reste 4 puis 7, avec 7 au sommet.',
    },
    {
      kind: 'short', id: 'trace-file', title: 'Suivre une file',
      prompt: 'On exécute le code ci-dessous. Que renvoie le **dernier** `defiler()` ?',
      code: `f = File()
f.enfiler("A")
f.enfiler("B")
f.enfiler("C")
f.defiler()
f.enfiler("D")
f.defiler()
f.defiler()`,
      accept: ['C', '"C"', "'C'"],
      placeholder: 'une lettre',
      tags: ['file'],
      hints: ['Écris la file horizontalement : tête à gauche, queue à droite.', 'Les deux premiers `defiler()` font sortir A puis B.'],
      explanation: 'File : A B C. `defiler` → A sort. `enfiler("D")` → B C D. `defiler` → B sort. `defiler` → **C** sort. D, arrivé en dernier, attend toujours.',
    },
    {
      kind: 'match', id: 'vocabulaire', title: 'Le vocabulaire',
      prompt: 'Relie chaque mot à sa définition.',
      columns: ['Mot', 'Définition'],
      pairs: [
        ['Interface', 'Ce que la structure permet de faire (le mode d’emploi)'],
        ['Implémentation', 'La façon dont les opérations sont programmées'],
        ['Primitive', 'Une opération de base, comme `empiler` ou `est_vide`'],
        ['Type abstrait', 'Des données et des opérations, sans dire comment elles sont codées'],
      ],
      tags: ['interface'],
      hints: ['Pense à la télécommande : les boutons d’un côté, l’électronique de l’autre.'],
      explanation: 'L’**interface** est la liste des **primitives** et de leur effet ; l’**implémentation** est le code caché derrière. Une structure décrite seulement par son interface est un **type abstrait** de données.',
    },
    {
      kind: 'code', id: 'classe-pile', title: 'Programmer la classe Pile',
      prompt: 'Complète la classe `Pile`, implémentée avec une liste Python `self.contenu` dont **la fin est le sommet**.\n\n- `empiler(x)` pose `x` au sommet ;\n- `depiler()` retire le sommet et le renvoie (précondition : pile non vide, à vérifier avec `assert`) ;\n- `sommet()` renvoie le sommet **sans le retirer**.',
      starter: py`
class Pile:
    def __init__(self):
        self.contenu = []

    def est_vide(self):
        return self.contenu == []

    def empiler(self, x):
        pass

    def depiler(self):
        pass

    def sommet(self):
        pass
`,
      solution: py`
class Pile:
    def __init__(self):
        self.contenu = []

    def est_vide(self):
        return self.contenu == []

    def empiler(self, x):
        self.contenu.append(x)

    def depiler(self):
        assert not self.est_vide(), "pile vide"
        return self.contenu.pop()

    def sommet(self):
        assert not self.est_vide(), "pile vide"
        return self.contenu[-1]
`,
      tests: [
        { label: 'empiler 1, 2, 3 puis depiler renvoie 3', setup: 'p = Pile()\np.empiler(1)\np.empiler(2)\np.empiler(3)', expr: 'p.depiler()', expected: '3' },
        { label: 'après un depiler, le sommet est 2', setup: 'p = Pile()\np.empiler(1)\np.empiler(2)\np.empiler(3)\np.depiler()', expr: 'p.sommet()', expected: '2' },
        { label: 'sommet ne retire rien', setup: 'p = Pile()\np.empiler("a")\np.sommet()', expr: '(p.sommet(), p.est_vide())', expected: '("a", False)' },
        { label: 'empiler puis depiler : la pile redevient vide', setup: 'p = Pile()\np.empiler(5)\np.depiler()', expr: 'p.est_vide()', expected: 'True' },
        { label: 'depiler une pile vide déclenche AssertionError', expr: 'Pile().depiler()', raises: 'AssertionError' },
      ],
      tags: ['pile', 'implementation', 'python'],
      hints: ['`append` ajoute à la fin, `pop()` retire et renvoie le dernier élément.', 'Le dernier élément d’une liste : `self.contenu[-1]`.', '`assert not self.est_vide(), "pile vide"` en première ligne de `depiler`.'],
      explanation: 'Le sommet est la fin de la liste : `append` pour empiler, `pop()` pour dépiler, `[-1]` pour lire le sommet. Ces trois opérations ont un **coût constant**. L’`assert` transforme une erreur silencieuse en message clair.',
    },
    {
      kind: 'qcm', id: 'cout-pop0', title: 'Le coût caché de pop(0)',
      prompt: 'Une file est implémentée par une liste Python de `n` éléments, et `defiler` fait `self.contenu.pop(0)`. Quel est le coût de `defiler` ?',
      options: [
        'Constant : on retire un seul élément',
        'Linéaire : les `n − 1` éléments restants sont tous décalés d’une case',
        'Logarithmique, comme la dichotomie',
        'Quadratique : chaque élément est comparé aux autres',
      ],
      answer: 1,
      tags: ['file', 'cout'],
      hints: ['Une liste Python range ses éléments dans des cases consécutives numérotées 0, 1, 2…', 'Après `pop(0)`, l’ancien élément 1 doit devenir l’élément 0.'],
      explanation: 'Les cases d’une liste Python sont consécutives : retirer la case 0 oblige à **décaler** toutes les autres. Coût proportionnel à `n` (linéaire). `pop()` en fin de liste, lui, ne décale rien : coût constant. D’où l’idée des deux piles.',
    },
    {
      kind: 'short', id: 'deux-piles-trace', title: 'Dans la pile de sortie',
      prompt: 'Une file est faite de deux piles (entrée et sortie). On fait `enfiler(1)`, `enfiler(2)`, `enfiler(3)` puis `defiler()`.\n\nQue contient alors la **pile de sortie**, du bas vers le sommet ? (réponds par exemple `5, 4`)',
      accept: ['3, 2', '3,2', '[3, 2]', '3 2'],
      placeholder: 'du bas vers le sommet',
      tags: ['file', 'implementation'],
      hints: ['Au moment du `defiler`, la sortie est vide : on transvase 3, puis 2, puis 1.', 'Ensuite on dépile le sommet de la sortie, qui est 1.'],
      explanation: 'Entrée : 1, 2, 3 (sommet 3). Transvasement : 3 puis 2 puis 1 passent sur la sortie, qui devient 3, 2, 1 (sommet **1**, le plus ancien). `defiler` retire 1. Il reste **3, 2** : le prochain à sortir est 2, l’ordre FIFO est respecté.',
    },
  ],

  playground: {
    starter: py`
# Un éditeur de texte avec « Annuler » (Ctrl+Z) : deux piles
historique = []   # pile des mots tapés (sommet = fin)
annules = []      # pile des mots annulés

def taper(texte, mot):
    historique.append(mot)
    annules.clear()          # une nouvelle frappe efface les « rétablir »
    return texte + mot

def annuler(texte):
    if historique == []:
        return texte
    mot = historique.pop()
    annules.append(mot)
    return texte[:len(texte) - len(mot)]

texte = ""
texte = taper(texte, "Bonjour")
texte = taper(texte, " tout")
texte = taper(texte, " le monde")
print(texte)
texte = annuler(texte)
print(texte)
texte = annuler(texte)
print(texte)
print("historique :", historique, " annulés :", annules)
`,
    ideas: [
      'Lance le programme : quels mots disparaissent, et dans quel ordre ?',
      'Écris `retablir(texte)` (Ctrl+Y) : il dépile `annules` et remet le mot dans `historique`.',
      'Que se passe-t-il si on tape un mot après avoir annulé ? Pourquoi vide-t-on `annules` ?',
      'Défi : remplace les deux listes par deux objets `Pile` (copie la classe du cours).',
    ],
  },

  challenges: [
    {
      kind: 'code', id: 'parentheses', title: 'Parenthèses bien formées',
      prompt: 'Écris `bien_parenthesee(expr)` qui renvoie `True` si les parenthèses `()`, crochets `[]` et accolades `{}` de la chaîne `expr` sont bien formés, `False` sinon. Les autres caractères sont ignorés.\n\nMéthode : on parcourt la chaîne avec une **pile** (ici une liste Python : `append` pour empiler, `pop()` pour dépiler).\n\n- ouvrant : on l’empile ;\n- fermant : la pile doit être non vide **et** son sommet doit être l’ouvrant correspondant, qu’on dépile ;\n- à la fin, la pile doit être vide.',
      starter: py`
def bien_parenthesee(expr):
    """Renvoie True si les (), [] et {} de expr sont bien formés."""
    pile = []
    paires = {")": "(", "]": "[", "}": "{"}
    for c in expr:
        if c in "([{":
            pile.append(c)
    return True
`,
      solution: py`
def bien_parenthesee(expr):
    """Renvoie True si les (), [] et {} de expr sont bien formés."""
    pile = []
    paires = {")": "(", "]": "[", "}": "{"}
    for c in expr:
        if c in "([{":
            pile.append(c)
        elif c in paires:
            if pile == [] or pile.pop() != paires[c]:
                return False
    return pile == []
`,
      tests: [
        { label: '"(a+b)*[c-d]"', expr: 'bien_parenthesee("(a+b)*[c-d]")', expected: 'True' },
        { label: '"{[()]}"', expr: 'bien_parenthesee("{[()]}")', expected: 'True' },
        { label: '"([)]" (croisés)', expr: 'bien_parenthesee("([)]")', expected: 'False' },
        { label: '"((" (pas refermés)', expr: 'bien_parenthesee("((")', expected: 'False' },
        { label: '"())" (fermant en trop)', expr: 'bien_parenthesee("())")', expected: 'False' },
        { label: 'chaîne vide', expr: 'bien_parenthesee("")', expected: 'True' },
      ],
      tags: ['pile', 'python'],
      hints: ['Quand tu lis un fermant, le dictionnaire `paires` te donne l’ouvrant attendu : `paires[")"]` vaut `"("`.', 'Deux cas d’échec immédiat : la pile est vide, ou le sommet dépilé n’est pas le bon ouvrant.', 'Ne renvoie pas `True` à la fin sans vérifier que la pile est vide.'],
      explanation: 'Le dernier ouvrant rencontré doit être le **premier** refermé : c’est exactement le mode LIFO. Trois façons d’échouer : fermant sans ouvrant (pile vide), mauvais ouvrant au sommet (`([)]`), ouvrants restants à la fin (`((`). C’est un grand classique du bac.',
    },
    {
      kind: 'code', id: 'taille-pile', title: 'Mesurer sans casser',
      prompt: 'La classe `Pile` ci-dessous est fournie : tu n’as droit qu’à `est_vide`, `empiler` et `depiler` (pas à `contenu`, pas à `len`).\n\nÉcris `taille(p)` qui renvoie le nombre d’éléments de `p`. **À la fin, `p` doit être exactement comme au départ.**',
      starter: PILE_FOURNIE + py`

def taille(p):
    """Renvoie le nombre d'éléments de p, sans la modifier."""
    n = 0
    while not p.est_vide():
        p.depiler()
        n = n + 1
    return n
`,
      solution: PILE_FOURNIE + py`

def taille(p):
    """Renvoie le nombre d'éléments de p, sans la modifier."""
    aux = Pile()
    n = 0
    while not p.est_vide():
        aux.empiler(p.depiler())
        n = n + 1
    while not aux.est_vide():
        p.empiler(aux.depiler())
    return n
`,
      tests: [
        { label: 'une pile de 3 éléments', setup: 'p = Pile()\nfor x in [10, 20, 30]:\n    p.empiler(x)', expr: 'taille(p)', expected: '3' },
        { label: 'la pile est intacte après taille (même ordre)', setup: 'p = Pile()\nfor x in [10, 20, 30]:\n    p.empiler(x)\ntaille(p)', expr: '[p.depiler(), p.depiler(), p.depiler(), p.est_vide()]', expected: '[30, 20, 10, True]' },
        { label: 'pile vide', expr: 'taille(Pile())', expected: '0' },
      ],
      tags: ['pile', 'interface', 'python'],
      hints: ['Le code de départ compte bien… mais vide la pile. Où mettre les éléments dépilés ?', 'Dépile dans une pile auxiliaire `aux`, puis remets tout dans `p`.', 'Dépiler `aux` dans `p` remet les éléments dans l’ordre d’origine (deux inversions s’annulent).'],
      explanation: 'Avec seulement l’interface, on ne peut voir que le sommet : pour compter, il faut tout dépiler. On range donc les éléments dans une pile auxiliaire, puis on les remet. Deux inversions successives rendent l’ordre de départ. Ce « ne pas détruire la pile » est demandé dans de nombreux sujets.',
    },
    {
      kind: 'code', id: 'file-deux-piles', title: 'Une file avec deux piles',
      prompt: 'Complète la classe `File` implémentée avec **deux piles** : `self.entree` et `self.sortie` (des listes Python utilisées **uniquement** comme piles : `append` et `pop()` sans argument).\n\n- `enfiler(x)` : empile `x` sur l’entrée ;\n- `defiler()` : si la sortie est vide, y transvaser toute l’entrée ; puis dépiler la sortie (précondition : file non vide).',
      starter: py`
class File:
    def __init__(self):
        self.entree = []
        self.sortie = []

    def est_vide(self):
        return self.entree == [] and self.sortie == []

    def enfiler(self, x):
        self.entree.append(x)

    def defiler(self):
        assert not self.est_vide(), "file vide"
        return self.entree.pop()
`,
      solution: py`
class File:
    def __init__(self):
        self.entree = []
        self.sortie = []

    def est_vide(self):
        return self.entree == [] and self.sortie == []

    def enfiler(self, x):
        self.entree.append(x)

    def defiler(self):
        assert not self.est_vide(), "file vide"
        if self.sortie == []:
            while self.entree != []:
                self.sortie.append(self.entree.pop())
        return self.sortie.pop()
`,
      tests: [
        { label: 'enfiler 1, 2, 3 : le premier défilé est 1', setup: 'f = File()\nfor x in [1, 2, 3]:\n    f.enfiler(x)', expr: 'f.defiler()', expected: '1' },
        { label: 'ajouts et retraits mélangés', setup: 'f = File()\nf.enfiler(1)\nf.enfiler(2)\nf.defiler()\nf.enfiler(3)', expr: '[f.defiler(), f.defiler(), f.est_vide()]', expected: '[2, 3, True]' },
        { label: 'le 4 attend dans l’entrée tant que la sortie n’est pas vide', setup: 'f = File()\nfor x in [1, 2, 3]:\n    f.enfiler(x)\nf.defiler()\nf.enfiler(4)', expr: '(f.sortie, f.entree)', expected: '([3, 2], [4])' },
        { label: 'défiler une file vide déclenche AssertionError', expr: 'File().defiler()', raises: 'AssertionError' },
      ],
      tags: ['file', 'implementation', 'python'],
      hints: ['Le code de départ dépile l’entrée : il se comporte comme une pile (LIFO).', 'Transvaser : `while self.entree != []: self.sortie.append(self.entree.pop())`.', 'On ne transvase **que** si la sortie est vide, sinon l’ordre serait mélangé.'],
      explanation: 'Le transvasement inverse l’ordre : le plus ancien arrive au sommet de la sortie. On ne le fait que lorsque la sortie est vide ; sinon des éléments récents passeraient devant des anciens. Chaque élément change de pile une seule fois, d’où un coût moyen constant par opération.',
    },
    {
      kind: 'code', id: 'file-qui-empile', title: 'La file qui se prenait pour une pile', debug: true,
      prompt: 'Cette file implémentée par une liste Python ne respecte pas l’ordre FIFO. Trouve la ligne fautive et corrige-la (les éléments sont ajoutés en fin de liste).',
      starter: py`
class File:
    def __init__(self):
        self.contenu = []

    def est_vide(self):
        return self.contenu == []

    def enfiler(self, x):
        self.contenu.append(x)

    def defiler(self):
        assert not self.est_vide(), "file vide"
        return self.contenu.pop()
`,
      solution: py`
class File:
    def __init__(self):
        self.contenu = []

    def est_vide(self):
        return self.contenu == []

    def enfiler(self, x):
        self.contenu.append(x)

    def defiler(self):
        assert not self.est_vide(), "file vide"
        return self.contenu.pop(0)
`,
      tests: [
        { label: 'premier arrivé, premier servi', setup: 'f = File()\nfor x in ["Ana", "Bilal", "Chloé"]:\n    f.enfiler(x)', expr: '[f.defiler(), f.defiler()]', expected: '["Ana", "Bilal"]' },
        { label: 'un seul élément', setup: 'f = File()\nf.enfiler(7)', expr: 'f.defiler()', expected: '7' },
      ],
      tags: ['file', 'implementation', 'python'],
      hints: ['Les éléments entrent par la fin de la liste. Par où doivent-ils sortir ?', '`pop()` retire le dernier, `pop(0)` retire le premier.'],
      explanation: '`pop()` retire le **dernier** élément ajouté : c’est un comportement de pile. Pour une file, on retire la **tête**, c’est-à-dire l’indice 0 : `pop(0)`. Cela marche, mais coûte un temps linéaire (décalage) : c’est pourquoi on préfère deux piles ou `deque`.',
    },
    {
      kind: 'code', id: 'npi', title: 'La calculatrice polonaise',
      prompt: 'En **notation polonaise inversée** (NPI), l’opérateur vient **après** ses deux opérandes : `3 4 +` vaut 7, et `3 4 + 2 *` vaut (3 + 4) × 2 = 14.\n\nÉcris `evaluer_npi(expr)` : les éléments sont séparés par des espaces, les nombres sont des entiers, les opérateurs sont `+`, `-` et `*`.\n\nMéthode : un nombre → on l’empile ; un opérateur → on dépile **b** (le sommet) puis **a**, et on empile `a op b`. À la fin, le résultat est le seul élément de la pile.',
      starter: py`
def evaluer_npi(expr):
    """Évalue une expression en notation polonaise inversée."""
    pile = []
    for jeton in expr.split():
        if jeton in "+-*":
            a = pile.pop()
            b = pile.pop()
            if jeton == "+":
                pile.append(a + b)
            elif jeton == "-":
                pile.append(a - b)
            else:
                pile.append(a * b)
        else:
            pile.append(int(jeton))
    return pile.pop()
`,
      solution: py`
def evaluer_npi(expr):
    """Évalue une expression en notation polonaise inversée."""
    pile = []
    for jeton in expr.split():
        if jeton in "+-*":
            b = pile.pop()
            a = pile.pop()
            if jeton == "+":
                pile.append(a + b)
            elif jeton == "-":
                pile.append(a - b)
            else:
                pile.append(a * b)
        else:
            pile.append(int(jeton))
    return pile.pop()
`,
      tests: [
        { label: '"3 4 + 2 *"', expr: 'evaluer_npi("3 4 + 2 *")', expected: '14' },
        { label: '"10 2 -" (l’ordre compte !)', expr: 'evaluer_npi("10 2 -")', expected: '8' },
        { label: '"5 1 2 + 4 * + 3 -"', expr: 'evaluer_npi("5 1 2 + 4 * + 3 -")', expected: '14' },
        { label: '"7" (un seul nombre)', expr: 'evaluer_npi("7")', expected: '7' },
      ],
      tags: ['pile', 'python'],
      hints: ['Le code de départ marche pour `+` et `*`… essaie-le sur `10 2 -`.', 'Le sommet est le **deuxième** opérande : on dépile `b` d’abord, puis `a`.'],
      explanation: 'Le dernier nombre empilé est le **second** opérande : `10 2 -` empile 10 puis 2, donc le premier `pop()` donne 2 (= b) et le second 10 (= a), et on calcule 10 − 2 = 8. Avec `+` et `*` l’erreur ne se voit pas, car ces opérations sont commutatives : c’est pour ça qu’un bon jeu de tests contient une soustraction.',
    },
  ],

  assessment: [
    {
      kind: 'qcm', id: 'eval-lifo', title: 'LIFO',
      prompt: 'Que signifie LIFO ?',
      options: ['Le premier entré est le premier sorti', 'Le dernier entré est le premier sorti', 'Les éléments sortent dans l’ordre croissant', 'On peut retirer n’importe quel élément'],
      answer: 1,
      tags: ['pile'],
      explanation: 'LIFO = Last In, First Out : le **dernier entré** est le premier sorti. C’est le mode de la pile.',
    },
    {
      kind: 'qcm', id: 'eval-imprimante', title: 'Choisir',
      prompt: 'Quelle structure utiliser pour gérer les documents en attente d’impression ?',
      options: ['Une pile', 'Une file', 'Un dictionnaire', 'Un tuple'],
      answer: 1,
      tags: ['file'],
      explanation: 'Les documents doivent sortir dans l’ordre d’envoi : premier arrivé, premier servi. C’est une **file**.',
    },
    {
      kind: 'short', id: 'eval-sommet', title: 'Le sommet',
      prompt: 'On part d’une pile vide et on fait : `empiler(3)`, `empiler(8)`, `depiler()`, `empiler(5)`, `empiler(1)`, `depiler()`. Quelle valeur est au sommet ?',
      accept: ['5'],
      placeholder: 'un nombre',
      tags: ['pile'],
      explanation: '3 → 3, 8 → 3 (8 retiré) → 3, 5 → 3, 5, 1 → 3, 5 (1 retiré). Le sommet est **5**.',
    },
    {
      kind: 'short', id: 'eval-tete', title: 'La tête',
      prompt: 'On part d’une file vide et on fait : `enfiler(5)`, `enfiler(8)`, `enfiler(1)`, `defiler()`, `defiler()`. Quel élément est maintenant en tête ?',
      accept: ['1'],
      placeholder: 'un nombre',
      tags: ['file'],
      explanation: 'La file contient 5, 8, 1. Les deux `defiler()` font sortir 5 puis 8. Il reste **1**, en tête.',
    },
    {
      kind: 'qcm', id: 'eval-interface', title: 'Changer l’implémentation',
      prompt: 'On remplace l’implémentation de la classe `Pile` (liste Python → cellules chaînées) **sans changer son interface**. Que faut-il modifier dans les programmes qui utilisent cette pile ?',
      options: ['Toutes les lignes qui empilent', 'Les lignes qui accèdent à `contenu`, c’est-à-dire toutes', 'Rien, s’ils n’utilisent que les méthodes de l’interface', 'Il faut tout réécrire'],
      answer: 2,
      tags: ['interface'],
      explanation: 'C’est tout l’intérêt de l’interface : un programme qui n’utilise que `empiler`, `depiler`, `est_vide`… continue de marcher **sans modification**.',
    },
    {
      kind: 'qcm', id: 'eval-cout', title: 'Le coût',
      prompt: 'Avec une liste Python `t` de `n` éléments, quelle opération a un coût **linéaire** ?',
      options: ['`t.append(x)`', '`t.pop()`', '`t.pop(0)`', '`t[-1]`'],
      answer: 2,
      tags: ['cout'],
      explanation: '`t.pop(0)` retire le premier élément et **décale** tous les autres : coût proportionnel à `n`. Les trois autres opérations travaillent en fin de liste, en temps constant.',
    },
    {
      kind: 'qcm', id: 'eval-parentheses', title: 'Vérifier des parenthèses',
      prompt: 'Dans l’algorithme de vérification des parenthèses avec une pile, que fait-on quand on lit `)` ?',
      options: [
        'On l’empile',
        'On dépile, après avoir vérifié que la pile n’est pas vide et que le sommet est `(`',
        'On vide toute la pile',
        'On l’ignore',
      ],
      answer: 1,
      tags: ['pile'],
      explanation: 'Un fermant doit correspondre au **dernier** ouvrant encore ouvert, c’est-à-dire au sommet. Pile vide ou mauvais sommet : l’expression est mal formée.',
    },
    {
      kind: 'qcm', id: 'eval-deux-piles', title: 'Deux piles',
      prompt: 'Une file est implémentée avec une pile d’entrée et une pile de sortie. Quand transvase-t-on l’entrée dans la sortie ?',
      options: [
        'À chaque `enfiler`',
        'À chaque `defiler`',
        'Seulement lors d’un `defiler` quand la pile de sortie est vide',
        'Jamais',
      ],
      answer: 2,
      tags: ['file', 'implementation'],
      explanation: 'On transvase **seulement quand la sortie est vide** : sinon des éléments récents passeraient au-dessus d’éléments plus anciens et l’ordre FIFO serait cassé.',
    },
  ],

  history: 'En 1946, dans son projet d’ordinateur ACE, Alan Turing décrit déjà deux instructions BURY et UNBURY pour ranger et retrouver les adresses de retour des sous-programmes : c’est une pile. En 1957, Friedrich L. Bauer et Klaus Samelson déposent en Allemagne un brevet sur le « principe de la cave » (Kellerprinzip), une pile utilisée pour évaluer les expressions. La notation polonaise doit son nom au logicien Jan Łukasiewicz (années 1920) ; sa version inversée, qui s’évalue avec une pile, équipe la calculatrice HP-35 de Hewlett-Packard en 1972.',
}
