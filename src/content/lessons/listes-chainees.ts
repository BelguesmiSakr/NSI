import type { Lesson } from '../../domain/types.ts'
import { py } from '../helpers.ts'

// Pas de support du lycée pour ce chapitre : le contenu suit le programme officiel
// (« Listes, piles, files : structures linéaires ») et la ressource Eduscol de juillet 2021
// « Types abstraits de données — Implantations et propositions de mise en œuvre »
// (classe Cellule : valeur, suivant ; primitives tête / queue / ajout en tête / est vide).

const CELLULE = py`
class Cellule:
    def __init__(self, valeur, suivant):
        self.valeur = valeur
        self.suivant = suivant    # une autre Cellule, ou None à la fin
`

/** Helper defined in test setups (not shown to the student). */
const VERS_TABLEAU = 'def vers_tableau(c):\n    t = []\n    while c is not None:\n        t.append(c.valeur)\n        c = c.suivant\n    return t\n'
const L358 = 'l = Cellule(3, Cellule(5, Cellule(8, None)))'

export const listesChainees: Lesson = {
  id: 'listes-chainees',

  objectives: [
    'Ne plus confondre la **liste chaînée** (structure de données) et le type `list` de Python (un tableau dynamique).',
    'Représenter une liste chaînée avec une classe `Cellule` (`valeur`, `suivant`) et `None` pour la fin.',
    'Parcourir une liste chaînée avec une boucle `while courant is not None` : longueur, recherche, i-ème élément.',
    'Ajouter ou retirer en tête (coût constant), ajouter en fin (coût linéaire) ; comparer avec un tableau.',
    'Écrire des fonctions récursives sur les listes (tête / queue) et implémenter une pile avec des cellules.',
  ],

  intro: [
    { t: 'p', text: '**Une chasse au trésor.** Chaque indice porte un message… et l’endroit où trouver l’indice suivant. Pour lire le 5e indice, il faut d’abord trouver les 4 premiers.' },
    { t: 'cards', cols: 2, items: [
      { icon: 'ScrollText', title: 'Un indice → une cellule', text: 'Elle contient une **valeur** et un **lien** vers la suivante.', tone: 'signal' },
      { icon: 'Link', title: '« Va voir sous le banc » → `suivant`', text: 'L’adresse de la cellule d’après.', tone: 'violet' },
      { icon: 'Crown', title: 'Le premier indice → la tête', text: 'Il suffit de connaître le premier pour tout retrouver.', tone: 'ok' },
      { icon: 'Ban', title: '« Fin du jeu » → `None`', text: 'La dernière cellule ne pointe vers rien.', tone: 'bad' },
    ] },
    { t: 'key', text: 'Une liste chaînée, c’est des **cellules reliées par des liens**. On la connaît par sa **première cellule**, la tête.' },
    { t: 'callout', tone: 'info', title: 'Au bac', text: 'Une classe `Cellule` (ou `Maillon`) est donnée ; on te demande de parcourir la liste (longueur, recherche, somme…), d’ajouter ou de supprimer un élément, parfois en récursif. Les **arbres** du chapitre suivant reprennent exactement la même idée, avec deux liens au lieu d’un.' },
  ],

  course: [
    { t: 'h', text: '1. « Liste » ne veut pas dire `list`' },
    { t: 'versus',
      left: { title: 'Tableau', subtitle: 'le type list de Python', icon: 'ListOrdered', tone: 'signal', items: [
        'Cases **côte à côte** en mémoire, numérotées',
        '`t[500]` : on saute directement à la case, **coût constant**',
        'Insérer au début : il faut **décaler** toutes les cases',
      ] },
      right: { title: 'Liste chaînée', subtitle: 'des cellules et des liens', icon: 'Link', tone: 'violet', items: [
        'Cellules **éparpillées**, reliées par `suivant`',
        'Le 500e élément : suivre **500 liens**, coût linéaire',
        'Insérer au début : **une** nouvelle cellule, rien à décaler',
      ] },
    },
    { t: 'key', text: 'Python appelle `list` ce qui est en réalité un **tableau dynamique**. Pour lever l’ambiguïté, on dit **liste chaînée**.' },

    { t: 'h', text: '2. La cellule' },
    { t: 'code', code: CELLULE + py`

l = Cellule(3, Cellule(5, Cellule(8, None)))
`, caption: 'On construit de la fin vers le début : la cellule 8 d’abord (dernière, `suivant = None`), puis 5 qui pointe vers 8, puis 3 qui pointe vers 5.' },
    { t: 'flow', steps: [
      { title: '3', text: 'l.valeur', tone: 'ok' },
      { title: '5', text: 'l.suivant.valeur', tone: 'signal' },
      { title: '8', text: 'l.suivant.suivant.valeur', tone: 'signal' },
      { icon: 'Ban', title: 'None', text: 'l.suivant.suivant.suivant', tone: 'bad' },
    ], caption: 'Chaque `.suivant` fait avancer d’une cellule.' },
    { t: 'cards', cols: 3, items: [
      { icon: 'Crown', title: 'La tête', text: 'La première cellule. La variable `l` désigne toute la liste.', tone: 'ok' },
      { icon: 'Link', title: 'La queue', text: '`l.suivant` : la liste **privée de son premier élément**.', tone: 'violet' },
      { icon: 'Ban', title: 'La liste vide', text: 'C’est `None` : aucune cellule.', tone: 'bad' },
    ] },
    { t: 'callout', tone: 'warn', title: 'Le piège n°1', text: '`None.valeur` ou `None.suivant` provoque `AttributeError: \'NoneType\' object has no attribute…`. Avant de lire `.valeur` ou `.suivant`, sois sûr que la cellule n’est pas `None`.' },

    { t: 'h', text: '3. Parcourir : le motif à connaître par cœur' },
    { t: 'code', code: py`
def longueur(tete):
    n = 0
    courant = tete                 # on part de la tête
    while courant is not None:     # tant qu'il reste une cellule
        n = n + 1                  # on traite la cellule
        courant = courant.suivant  # on avance d'un cran
    return n
`, caption: 'Pour chercher une valeur, faire une somme, trouver le maximum… seule la ligne « on traite la cellule » change.' },
    { t: 'visual', id: 'liste-chainee', caption: 'Choisis une opération et avance pas à pas : regarde où pointe `courant`. Compare « ajouter en tête » et « ajouter en fin » sur une liste longue.' },
    { t: 'key', text: '`courant = tete`, puis `while courant is not None:` … `courant = courant.suivant`. **Oublier la dernière ligne = boucle infinie.**' },

    { t: 'h', text: '4. Ajouter et retirer' },
    { t: 'cards', cols: 2, items: [
      { icon: 'LogIn', title: 'Ajouter en tête', text: '`tete = Cellule(x, tete)` : une seule cellule créée. **Coût constant.**', tone: 'ok', badge: 'rapide' },
      { icon: 'LogOut', title: 'Retirer la tête', text: '`tete = tete.suivant` : l’ancienne tête est oubliée. **Coût constant.**', tone: 'ok', badge: 'rapide' },
      { icon: 'Search', title: 'Ajouter en fin', text: 'Avancer jusqu’à la **dernière** cellule (`courant.suivant is None`), puis y accrocher la nouvelle. **Coût linéaire.**', tone: 'warn', badge: 'lent' },
      { icon: 'ListOrdered', title: 'Lire le i-ème', text: 'Suivre `i` liens depuis la tête. **Coût linéaire.**', tone: 'warn', badge: 'lent' },
    ] },
    { t: 'callout', tone: 'tip', title: 'Ajouter en fin : s’arrêter SUR la dernière cellule', text: 'Pour accrocher une cellule à la fin, il faut modifier `dernier.suivant`. On boucle donc `while courant.suivant is not None` (et non `while courant is not None`, qui s’arrête **après** la fin, sur `None`).' },

    { t: 'h', text: '5. La vision récursive : tête et queue' },
    { t: 'p', text: 'Une liste chaînée est soit **vide** (`None`), soit une **tête** suivie d’une **queue**, qui est elle-même une liste. Cette définition récursive donne des fonctions très courtes.' },
    { t: 'mapping', head: ['Primitive du type abstrait', 'En Python'], rows: [
      ['créer une liste vide', '`None`'],
      ['est vide ?', '`l is None`'],
      ['ajouter `x` en tête', '`Cellule(x, l)`'],
      ['tête (premier élément)', '`l.valeur`'],
      ['queue (le reste)', '`l.suivant`'],
    ] },
    { t: 'code', code: py`
def longueur_rec(l):
    if l is None:                        # cas de base : liste vide
        return 0
    return 1 + longueur_rec(l.suivant)   # 1 (la tête) + longueur de la queue
`, caption: 'Même résultat que la version avec `while`. Revois la station « Récursivité » si besoin.' },
    { t: 'key', text: 'Cas de base : `l is None`. Cas récursif : traiter `l.valeur`, puis appeler la fonction sur `l.suivant`.' },

    { t: 'h', text: '6. Tableau ou liste chaînée ?' },
    { t: 'table', head: ['Opération', 'Tableau (list Python)', 'Liste chaînée'], rows: [
      ['Lire le i-ème élément', 'constant', 'linéaire'],
      ['Ajouter / retirer au début', 'linéaire (décalage)', 'constant'],
      ['Ajouter à la fin', 'constant (`append`)', 'linéaire (sauf si on garde un lien vers la fin)'],
      ['Chercher une valeur', 'linéaire', 'linéaire'],
    ] },
    { t: 'p', text: 'Pour une **pile**, la liste chaînée est parfaite : le sommet est la tête, et `empiler` / `depiler` sont des ajouts et retraits **en tête**. C’est la même interface que dans la station « Piles et files », avec une autre implémentation.' },
    { t: 'key', text: 'Beaucoup d’accès par indice → **tableau**. Beaucoup d’ajouts et de retraits au début → **liste chaînée**.' },
  ],

  definitions: [
    { term: 'Liste chaînée', def: 'Structure linéaire formée de cellules ; chaque cellule contient une valeur et un lien vers la cellule suivante.' },
    { term: 'Cellule (ou maillon)', def: 'Objet à deux attributs : `valeur` et `suivant` (la cellule d’après, ou `None`).' },
    { term: 'Tête', def: 'Première cellule de la liste ; elle donne accès à toutes les autres.' },
    { term: 'Queue', def: 'La liste privée de son premier élément : `l.suivant`.' },
    { term: 'Liste vide', def: 'Liste sans cellule, représentée par `None`.' },
    { term: 'Parcours', def: 'Visite des cellules une à une, de la tête jusqu’à `None`, en suivant les liens.' },
    { term: 'Tableau dynamique', def: 'Cases consécutives en mémoire, accessibles par indice en temps constant : c’est le type `list` de Python.' },
  ],

  retenir: [
    'Le type `list` de Python est un **tableau** ; une **liste chaînée** est faite de cellules `Cellule(valeur, suivant)`.',
    'La liste est désignée par sa **tête** ; la fin est marquée par `None` ; la liste vide **est** `None`.',
    'Motif de parcours : `courant = tete`, `while courant is not None:`, traiter, `courant = courant.suivant`.',
    'Ajouter / retirer **en tête** : coût **constant**. Ajouter en fin, lire le i-ème : coût **linéaire**.',
    'Pour ajouter en fin, on s’arrête **sur** la dernière cellule : `while courant.suivant is not None`.',
    'Récursif : cas de base `l is None`, sinon traiter `l.valeur` et rappeler sur `l.suivant`.',
  ],

  visuals: [
    { t: 'h', text: 'Construire une liste à la main' },
    { t: 'p', text: 'Entraîne-toi à lire du code comme une suite de flèches. Pour chaque ligne, dessine les cellules **avant** de regarder la solution.' },
    { t: 'flow', steps: [
      { icon: 'Ban', title: 'l = None', text: 'liste vide', tone: 'bad' },
      { title: 'l = Cellule(8, l)', text: '8 → None', tone: 'signal' },
      { title: 'l = Cellule(5, l)', text: '5 → 8 → None', tone: 'signal' },
      { title: 'l = Cellule(3, l)', text: '3 → 5 → 8 → None', tone: 'ok' },
    ], caption: 'Ajouter en tête trois fois : la dernière valeur ajoutée se retrouve en premier, comme dans une pile.' },
    { t: 'h', text: 'Le chapitre en un coup d’œil' },
    { t: 'cards', cols: 2, items: [
      { icon: 'Link', title: 'Cellule', text: '`valeur` + `suivant`. Fin = `None`. Liste vide = `None`.', tone: 'violet' },
      { icon: 'Repeat', title: 'Parcours', text: '`while courant is not None` … `courant = courant.suivant`.', tone: 'signal' },
      { icon: 'Zap', title: 'Coûts', text: 'En tête : constant. En fin, i-ème : linéaire.', tone: 'ok' },
      { icon: 'Layers', title: 'Récursif', text: 'Vide → cas de base. Sinon tête + appel sur la queue.', tone: 'warn' },
    ] },
  ],

  guided: [
    {
      kind: 'qcm', id: 'list-python', title: 'Le type list de Python',
      prompt: 'En Python, le type `list` est implémenté comme…',
      options: [
        'une liste chaînée de cellules',
        'un tableau dynamique : des cases consécutives accessibles par indice',
        'un dictionnaire dont les clés sont 0, 1, 2…',
        'une pile',
      ],
      answer: 1,
      tags: ['cellule'],
      hints: ['`t[1000]` est-il plus lent que `t[0]` ?'],
      explanation: 'Une `list` Python est un **tableau dynamique** : `t[i]` est immédiat quel que soit `i`. Une liste chaînée, au contraire, oblige à suivre les liens un par un.',
    },
    {
      kind: 'qcm', id: 'lire-chaine', title: 'Lire une chaîne',
      prompt: 'Que vaut `l.suivant.valeur` ?',
      code: 'l = Cellule(3, Cellule(5, Cellule(8, None)))',
      options: ['3', '5', '8', 'None'],
      answer: 1,
      tags: ['cellule'],
      hints: ['`l` est la cellule 3. `l.suivant` est la cellule d’après.'],
      explanation: '`l` est la cellule de valeur 3 ; `l.suivant` est la cellule de valeur **5** ; `l.suivant.suivant` celle de valeur 8.',
    },
    {
      kind: 'short', id: 'fin-de-chaine', title: 'Au bout de la chaîne',
      prompt: 'Avec la même liste, que vaut `l.suivant.suivant.suivant` ?',
      code: 'l = Cellule(3, Cellule(5, Cellule(8, None)))',
      accept: ['None'],
      placeholder: 'une valeur Python',
      tags: ['cellule'],
      hints: ['Compte les `.suivant` : 3 → 5 → 8 → ?'],
      explanation: 'Trois liens depuis la cellule 3 : 5, 8, puis **None**. La cellule 8 est la dernière, son `suivant` vaut `None`.',
    },
    {
      kind: 'order', id: 'ordre-longueur', title: 'Remettre le parcours en ordre',
      prompt: 'Remets les lignes de la fonction `longueur` dans l’ordre.',
      items: [
        'def longueur(tete):',
        '    n = 0',
        '    courant = tete',
        '    while courant is not None:',
        '        n = n + 1',
        '        courant = courant.suivant',
        '    return n',
      ],
      mono: true,
      tags: ['parcours'],
      hints: ['On initialise le compteur et `courant` avant la boucle.', 'Le `return` est après la boucle, au même niveau que `while`.'],
      explanation: 'Initialiser (`n = 0`, `courant = tete`), boucler tant qu’il reste une cellule, compter puis avancer, et renvoyer à la fin. Ce motif sert pour presque toutes les fonctions sur les listes chaînées.',
    },
    {
      kind: 'code', id: 'somme', title: 'La somme des valeurs',
      prompt: 'Écris `somme(tete)` qui renvoie la somme des valeurs de la liste chaînée (0 pour la liste vide).',
      starter: CELLULE + py`

def somme(tete):
    """Renvoie la somme des valeurs de la liste."""
    total = 0
    courant = tete
    # à compléter
    return total
`,
      solution: CELLULE + py`

def somme(tete):
    """Renvoie la somme des valeurs de la liste."""
    total = 0
    courant = tete
    while courant is not None:
        total = total + courant.valeur
        courant = courant.suivant
    return total
`,
      tests: [
        { label: '3 → 5 → 8', setup: L358, expr: 'somme(l)', expected: '16' },
        { label: 'une seule cellule', expr: 'somme(Cellule(7, None))', expected: '7' },
        { label: 'liste vide', expr: 'somme(None)', expected: '0' },
      ],
      tags: ['parcours', 'python'],
      hints: ['Reprends le motif de `longueur` : seule la ligne qui « traite la cellule » change.', 'Ajoute `courant.valeur` à `total`, puis avance avec `courant = courant.suivant`.'],
      explanation: 'C’est le motif de parcours : on part de la tête et on avance jusqu’à `None`, en ajoutant chaque valeur. La liste vide (`None`) ne rentre pas dans la boucle : on renvoie 0.',
    },
    {
      kind: 'code', id: 'contient', title: 'Chercher une valeur',
      prompt: 'Écris `contient(tete, x)` qui renvoie `True` si `x` est une des valeurs de la liste, `False` sinon. Arrête-toi dès que tu l’as trouvée.',
      starter: CELLULE + py`

def contient(tete, x):
    """Renvoie True si x est dans la liste chaînée."""
    return False
`,
      solution: CELLULE + py`

def contient(tete, x):
    """Renvoie True si x est dans la liste chaînée."""
    courant = tete
    while courant is not None:
        if courant.valeur == x:
            return True
        courant = courant.suivant
    return False
`,
      tests: [
        { label: '5 est dans 3 → 5 → 8', setup: L358, expr: 'contient(l, 5)', expected: 'True' },
        { label: '8 (la dernière cellule)', setup: L358, expr: 'contient(l, 8)', expected: 'True' },
        { label: '4 n’y est pas', setup: L358, expr: 'contient(l, 4)', expected: 'False' },
        { label: 'liste vide', expr: 'contient(None, 1)', expected: 'False' },
      ],
      tags: ['parcours', 'python'],
      hints: ['Même motif que `longueur`, avec un `if courant.valeur == x: return True` dans la boucle.', 'Le `return False` vient **après** la boucle : on a tout parcouru sans trouver.'],
      explanation: 'Dès qu’on trouve `x`, `return True` sort de la fonction. Si la boucle se termine, toutes les cellules ont été vues : `return False`. Dans le pire cas (absent), on visite les `n` cellules : coût linéaire, comme pour un tableau.',
    },
    {
      kind: 'sort', id: 'couts', title: 'Rapide ou lent ?',
      prompt: 'Pour une liste chaînée de `n` cellules dont on ne connaît que la tête, range chaque opération selon son coût.',
      boxes: ['Coût constant', 'Coût linéaire (proportionnel à n)'],
      items: [
        { text: 'Ajouter une valeur en tête', box: 0 },
        { text: 'Retirer la tête', box: 0 },
        { text: 'Lire la valeur de tête', box: 0 },
        { text: 'Calculer la longueur', box: 1 },
        { text: 'Lire le i-ème élément', box: 1 },
        { text: 'Ajouter une valeur à la fin', box: 1 },
        { text: 'Chercher si une valeur est présente', box: 1 },
      ],
      tags: ['cout'],
      hints: ['Une opération est rapide si elle ne touche qu’à la tête, quelle que soit la longueur.'],
      explanation: 'Tout ce qui se passe **en tête** est immédiat. Tout ce qui oblige à **avancer** dans la liste (longueur, i-ème, fin, recherche) demande jusqu’à `n` étapes. On peut rendre l’ajout en fin constant en gardant aussi un lien vers la dernière cellule.',
    },
  ],

  playground: {
    starter: CELLULE + py`

def afficher(tete):
    """Affiche la liste sous la forme 3 -> 5 -> 8 -> None"""
    texte = ""
    courant = tete
    while courant is not None:
        texte = texte + str(courant.valeur) + " -> "
        courant = courant.suivant
    print(texte + "None")

l = None
for x in [8, 5, 3]:
    l = Cellule(x, l)     # ajout en tête
afficher(l)

l.suivant = Cellule(4, l.suivant)   # insérer 4 après la tête
afficher(l)
`,
    ideas: [
      'Lance le programme. Pourquoi la boucle `for` ajoute-t-elle 8, 5, 3 et obtient-elle 3 → 5 → 8 ?',
      'Écris `maximum(tete)` qui renvoie la plus grande valeur (précondition : liste non vide).',
      'Supprime la cellule 4 en une seule instruction (indice : modifie `l.suivant`).',
      'Défi : écris `compter(tete, x)` qui renvoie le nombre de cellules de valeur `x`.',
    ],
  },

  challenges: [
    {
      kind: 'code', id: 'depuis-tableau', title: 'Du tableau à la liste chaînée',
      prompt: 'Écris `depuis_tableau(t)` qui renvoie la liste chaînée contenant les éléments du tableau `t` **dans le même ordre** (et `None` si `t` est vide).\n\nExemple : `depuis_tableau([3, 5, 8])` renvoie `Cellule(3, Cellule(5, Cellule(8, None)))`.',
      starter: CELLULE + py`

def depuis_tableau(t):
    """Renvoie la liste chaînée des éléments de t, dans le même ordre."""
    l = None
    for x in t:
        l = Cellule(x, l)
    return l
`,
      solution: CELLULE + py`

def depuis_tableau(t):
    """Renvoie la liste chaînée des éléments de t, dans le même ordre."""
    l = None
    for i in range(len(t) - 1, -1, -1):
        l = Cellule(t[i], l)
    return l
`,
      tests: [
        { label: '[3, 5, 8]', setup: VERS_TABLEAU, expr: 'vers_tableau(depuis_tableau([3, 5, 8]))', expected: '[3, 5, 8]' },
        { label: 'un seul élément', setup: VERS_TABLEAU, expr: 'vers_tableau(depuis_tableau(["a"]))', expected: '["a"]' },
        { label: 'tableau vide → None', expr: 'depuis_tableau([])', expected: 'None' },
      ],
      tags: ['cellule', 'python'],
      hints: ['Le code de départ ajoute en tête dans l’ordre du tableau : il obtient la liste **à l’envers**.', 'Parcours le tableau **de la fin vers le début** : `for i in range(len(t) - 1, -1, -1)`.'],
      explanation: 'Ajouter en tête inverse l’ordre (comme une pile). En parcourant le tableau à l’envers, le dernier élément est ajouté en premier et le premier élément termine en tête. Chaque ajout en tête coûte un temps constant : la construction est linéaire.',
    },
    {
      kind: 'code', id: 'longueur-rec', title: 'La longueur, en récursif',
      prompt: 'Écris `longueur_rec(l)` **sans boucle**, en utilisant la définition récursive : une liste est vide (`None`), ou une tête suivie d’une queue.',
      starter: CELLULE + py`

def longueur_rec(l):
    """Renvoie le nombre de cellules de l (version récursive)."""
    return 0
`,
      solution: CELLULE + py`

def longueur_rec(l):
    """Renvoie le nombre de cellules de l (version récursive)."""
    if l is None:
        return 0
    return 1 + longueur_rec(l.suivant)
`,
      tests: [
        { label: '3 → 5 → 8', setup: L358, expr: 'longueur_rec(l)', expected: '3' },
        { label: 'liste vide', expr: 'longueur_rec(None)', expected: '0' },
        { label: '50 cellules', setup: 'l = None\nfor i in range(50):\n    l = Cellule(i, l)', expr: 'longueur_rec(l)', expected: '50' },
      ],
      tags: ['recursivite', 'python'],
      hints: ['Cas de base : si `l is None`, la longueur vaut 0.', 'Sinon : 1 (pour la tête) + la longueur de la queue `l.suivant`.'],
      explanation: 'La longueur d’une liste vide est 0 ; sinon c’est 1 + la longueur de sa queue. Chaque appel avance d’une cellule et se rapproche du cas de base `None` : la récursion termine. Attention, Python limite la profondeur (environ 1000 appels) : pour de très longues listes, la boucle `while` est plus sûre.',
    },
    {
      kind: 'code', id: 'ajouter-fin', title: 'Accrocher le dernier wagon', debug: true,
      prompt: '`ajouter_fin(tete, x)` doit accrocher une nouvelle cellule de valeur `x` **à la fin** d’une liste non vide (la liste est modifiée en place, rien n’est renvoyé).\n\nCe code plante avec `AttributeError: \'NoneType\' object has no attribute \'suivant\'`. Corrige-le.',
      starter: CELLULE + py`

def ajouter_fin(tete, x):
    """Ajoute x à la fin de la liste tete (non vide)."""
    courant = tete
    while courant is not None:
        courant = courant.suivant
    courant.suivant = Cellule(x, None)
`,
      solution: CELLULE + py`

def ajouter_fin(tete, x):
    """Ajoute x à la fin de la liste tete (non vide)."""
    courant = tete
    while courant.suivant is not None:
        courant = courant.suivant
    courant.suivant = Cellule(x, None)
`,
      tests: [
        { label: '1 → 2, on ajoute 3', setup: VERS_TABLEAU + 'l = Cellule(1, Cellule(2, None))\najouter_fin(l, 3)', expr: 'vers_tableau(l)', expected: '[1, 2, 3]' },
        { label: 'une seule cellule', setup: VERS_TABLEAU + 'l = Cellule("a", None)\najouter_fin(l, "b")', expr: 'vers_tableau(l)', expected: '["a", "b"]' },
        { label: 'deux ajouts de suite', setup: VERS_TABLEAU + 'l = Cellule(0, None)\najouter_fin(l, 1)\najouter_fin(l, 2)', expr: 'vers_tableau(l)', expected: '[0, 1, 2]' },
      ],
      tags: ['parcours', 'python'],
      hints: ['À la sortie de la boucle, que vaut `courant` ? Peut-on écrire `None.suivant` ?', 'Il faut s’arrêter **sur** la dernière cellule : celle dont le `suivant` est `None`.'],
      explanation: 'Avec `while courant is not None`, la boucle s’arrête quand `courant` vaut `None` : on est allé **trop loin**, et `None.suivant` plante. La condition `while courant.suivant is not None` s’arrête sur la dernière cellule, qu’on peut alors modifier. C’est un bug classique de « dépassement d’un cran ».',
    },
    {
      kind: 'code', id: 'ieme', title: 'Le i-ème élément',
      prompt: 'Écris `ieme(tete, i)` qui renvoie la valeur de la cellule d’indice `i` (la tête a l’indice 0). Si cette cellule n’existe pas, lève une `IndexError` avec `raise IndexError("indice trop grand")`.',
      starter: CELLULE + py`

def ieme(tete, i):
    """Renvoie la valeur d'indice i (la tête a l'indice 0)."""
    courant = tete
    for _ in range(i):
        courant = courant.suivant
    return courant.valeur
`,
      solution: CELLULE + py`

def ieme(tete, i):
    """Renvoie la valeur d'indice i (la tête a l'indice 0)."""
    courant = tete
    for _ in range(i):
        if courant is None:
            raise IndexError("indice trop grand")
        courant = courant.suivant
    if courant is None:
        raise IndexError("indice trop grand")
    return courant.valeur
`,
      tests: [
        { label: 'indice 0 de 3 → 5 → 8', setup: L358, expr: 'ieme(l, 0)', expected: '3' },
        { label: 'indice 2', setup: L358, expr: 'ieme(l, 2)', expected: '8' },
        { label: 'indice 3 : IndexError', setup: L358, expr: 'ieme(l, 3)', raises: 'IndexError' },
        { label: 'indice 7 : IndexError', setup: L358, expr: 'ieme(l, 7)', raises: 'IndexError' },
        { label: 'liste vide : IndexError', expr: 'ieme(None, 0)', raises: 'IndexError' },
      ],
      tags: ['parcours', 'python'],
      hints: ['Le code de départ marche pour les bons indices, mais plante avec `AttributeError` sinon.', 'Avant chaque `courant.suivant` (et avant `courant.valeur`), vérifie que `courant` n’est pas `None`.'],
      explanation: 'Pour atteindre l’indice `i`, il faut suivre `i` liens : coût linéaire, alors que `t[i]` est immédiat dans un tableau. Si on rencontre `None` en chemin ou à l’arrivée, l’indice n’existe pas : on lève une `IndexError`, la même erreur que Python pour `t[10]` sur une liste trop courte.',
    },
    {
      kind: 'code', id: 'inverser', title: 'Retourner la liste',
      prompt: 'Écris `inverser(tete)` qui renvoie une **nouvelle** liste chaînée contenant les mêmes valeurs dans l’ordre inverse. La liste de départ ne doit pas être modifiée.',
      starter: CELLULE + py`

def inverser(tete):
    """Renvoie une nouvelle liste avec les valeurs dans l'ordre inverse."""
    return tete
`,
      solution: CELLULE + py`

def inverser(tete):
    """Renvoie une nouvelle liste avec les valeurs dans l'ordre inverse."""
    resultat = None
    courant = tete
    while courant is not None:
        resultat = Cellule(courant.valeur, resultat)
        courant = courant.suivant
    return resultat
`,
      tests: [
        { label: '3 → 5 → 8 devient 8 → 5 → 3', setup: VERS_TABLEAU + L358, expr: 'vers_tableau(inverser(l))', expected: '[8, 5, 3]' },
        { label: 'la liste de départ est intacte', setup: VERS_TABLEAU + L358 + '\ninverser(l)', expr: 'vers_tableau(l)', expected: '[3, 5, 8]' },
        { label: 'liste vide', expr: 'inverser(None)', expected: 'None' },
      ],
      tags: ['parcours', 'python'],
      hints: ['Ajouter en tête inverse l’ordre : c’est justement ce qu’on veut ici.', 'Parcours la liste et ajoute chaque valeur en tête d’une nouvelle liste `resultat`, qui part de `None`.'],
      explanation: 'On parcourt la liste une seule fois et on ajoute chaque valeur **en tête** du résultat : la première valeur lue finit en dernier. On crée de nouvelles cellules, donc l’original n’est pas touché. Coût linéaire.',
    },
    {
      kind: 'code', id: 'pile-chainee', title: 'Une pile en cellules',
      prompt: 'Implémente la classe `Pile` avec des **cellules** : l’attribut `self.tete` désigne le sommet (`None` si la pile est vide). L’interface est la même que dans la station « Piles et files » : `est_vide`, `empiler`, `depiler` (précondition : pile non vide).',
      starter: CELLULE + py`

class Pile:
    def __init__(self):
        self.tete = None

    def est_vide(self):
        return self.tete is None

    def empiler(self, x):
        pass

    def depiler(self):
        pass
`,
      solution: CELLULE + py`

class Pile:
    def __init__(self):
        self.tete = None

    def est_vide(self):
        return self.tete is None

    def empiler(self, x):
        self.tete = Cellule(x, self.tete)

    def depiler(self):
        assert not self.est_vide(), "pile vide"
        valeur = self.tete.valeur
        self.tete = self.tete.suivant
        return valeur
`,
      tests: [
        { label: 'LIFO : empiler 1, 2, 3 puis dépiler deux fois', setup: 'p = Pile()\nfor x in [1, 2, 3]:\n    p.empiler(x)', expr: '[p.depiler(), p.depiler()]', expected: '[3, 2]' },
        { label: 'le sommet est bien la tête de la chaîne', setup: 'p = Pile()\np.empiler("a")\np.empiler("b")', expr: '(p.tete.valeur, p.tete.suivant.valeur)', expected: '("b", "a")' },
        { label: 'la pile redevient vide', setup: 'p = Pile()\np.empiler(5)\np.depiler()', expr: 'p.est_vide()', expected: 'True' },
        { label: 'dépiler une pile vide déclenche AssertionError', expr: 'Pile().depiler()', raises: 'AssertionError' },
      ],
      tags: ['interface', 'implementation', 'python'],
      hints: ['Empiler = ajouter en tête : `self.tete = Cellule(x, self.tete)`.', 'Dépiler = retenir `self.tete.valeur`, puis `self.tete = self.tete.suivant`, puis renvoyer la valeur retenue.'],
      explanation: 'Même interface, autre implémentation : un programme qui utilisait la `Pile` en liste Python marche sans changement avec celle-ci. Empiler et dépiler ne touchent qu’à la tête : coût constant, sans dépendre d’une liste Python.',
    },
  ],

  assessment: [
    {
      kind: 'qcm', id: 'eval-cellule', title: 'Une cellule',
      prompt: 'Que contient une cellule d’une liste chaînée ?',
      options: ['Une valeur et son indice', 'Une valeur et un lien vers la cellule suivante', 'Toutes les valeurs de la liste', 'Un lien vers la première cellule'],
      answer: 1,
      tags: ['cellule'],
      explanation: 'Une cellule a deux attributs : sa **valeur** et **suivant**, le lien vers la cellule d’après (ou `None`).',
    },
    {
      kind: 'qcm', id: 'eval-vide', title: 'La liste vide',
      prompt: 'Avec la classe `Cellule` du cours, comment représente-t-on une liste chaînée vide ?',
      options: ['`Cellule(None, None)`', '`[]`', '`None`', '`0`'],
      answer: 2,
      tags: ['cellule'],
      explanation: 'La liste vide ne contient aucune cellule : c’est `None`. `Cellule(None, None)` serait une liste d’**un** élément (de valeur `None`).',
    },
    {
      kind: 'short', id: 'eval-lecture', title: 'Lire le code',
      prompt: 'Que vaut l’expression suivante ?',
      code: 'Cellule(1, Cellule(2, Cellule(4, None))).suivant.suivant.valeur',
      accept: ['4'],
      placeholder: 'une valeur',
      tags: ['cellule'],
      explanation: 'Deux `.suivant` depuis la cellule 1 : 2, puis **4**.',
    },
    {
      kind: 'qcm', id: 'eval-condition', title: 'La condition de boucle',
      prompt: 'Dans la fonction `longueur`, quelle condition permet de visiter **toutes** les cellules ?',
      code: `def longueur(tete):
    n = 0
    courant = tete
    while ........:
        n = n + 1
        courant = courant.suivant
    return n`,
      options: ['`courant.suivant is not None`', '`courant is not None`', '`courant.valeur is not None`', '`n < len(tete)`'],
      answer: 1,
      tags: ['parcours'],
      explanation: '`while courant is not None` visite chaque cellule, la dernière comprise. Avec `courant.suivant is not None`, la dernière cellule ne serait pas comptée (et la liste vide planterait).',
    },
    {
      kind: 'qcm', id: 'eval-cout-tete', title: 'Ajouter en tête',
      prompt: 'Quel est le coût de l’ajout d’un élément en tête d’une liste chaînée de `n` cellules ?',
      options: ['Constant', 'Logarithmique', 'Linéaire', 'Quadratique'],
      answer: 0,
      tags: ['cout'],
      explanation: '`Cellule(x, tete)` crée une seule cellule et un seul lien, quelle que soit la longueur : coût **constant**.',
    },
    {
      kind: 'qcm', id: 'eval-acces', title: 'Le 1000e élément',
      prompt: 'Pourquoi lire le 1000e élément est-il plus lent dans une liste chaînée que dans un tableau ?',
      options: [
        'Parce que les valeurs d’une liste chaînée sont triées',
        'Parce qu’il faut suivre les liens un par un depuis la tête',
        'Parce qu’une liste chaînée ne peut pas dépasser 999 éléments',
        'Ce n’est pas plus lent',
      ],
      answer: 1,
      tags: ['cout'],
      explanation: 'Dans un tableau, on calcule directement l’emplacement de la case. Dans une liste chaînée, il faut partir de la tête et suivre **999 liens** : coût linéaire.',
    },
    {
      kind: 'qcm', id: 'eval-choix', title: 'Choisir la structure',
      prompt: 'Un programme ajoute et retire sans arrêt des éléments **au début** d’une collection, et ne lit jamais d’élément par son indice. Quelle structure choisir ?',
      options: ['Un tableau (list Python), car `insert(0, x)` existe', 'Une liste chaînée', 'Un tuple', 'Peu importe, les coûts sont les mêmes'],
      answer: 1,
      tags: ['cout'],
      explanation: 'Ajouter ou retirer au début coûte un temps **constant** dans une liste chaînée, mais **linéaire** dans un tableau (décalage de toutes les cases). `insert(0, x)` existe, mais il est lent.',
    },
    {
      kind: 'short', id: 'eval-mystere', title: 'Fonction mystère',
      prompt: 'Que renvoie `mystere(l)` pour la liste `l` = 4 → 1 → 6 → None ?',
      code: `def mystere(l):
    if l is None:
        return 0
    return l.valeur + mystere(l.suivant)`,
      accept: ['11'],
      placeholder: 'un nombre',
      tags: ['recursivite'],
      explanation: 'C’est la somme récursive : 4 + (1 + (6 + 0)) = **11**.',
    },
  ],

  history: 'Les listes chaînées apparaissent en 1955-1956 avec le langage IPL (Information Processing Language) d’Allen Newell, Cliff Shaw et Herbert Simon, à la RAND Corporation : ils en avaient besoin pour leur programme « Logic Theorist », qui démontrait des théorèmes de logique. En 1958, John McCarthy crée LISP (« LISt Processing »), un langage bâti entièrement sur des cellules à deux cases : sa fonction `car` donne la tête d’une liste, `cdr` la queue.',
}
