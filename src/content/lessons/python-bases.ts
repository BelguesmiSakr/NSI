import type { Lesson } from '../../domain/types.ts'
import { py } from '../helpers.ts'

// Partie 1 (séance 1) : volontairement courte. La spécification, les tests et
// les bugs sont dans la partie 2 (python-tests.ts).
export const pythonBases: Lesson = {
  id: 'python-bases',

  objectives: [
    'Écrire une fonction avec des paramètres et une valeur de retour, et distinguer `return` de `print`.',
    'Choisir une branche avec `if` / `elif` / `else`.',
    'Répéter avec `for` (nombre de tours connu) ou `while` (tant qu’une condition est vraie).',
    'Lire et parcourir une liste : indices, `len`, parcours par valeur ou par indice.',
  ],

  intro: [
    { t: 'p', text: 'Une fonction, c’est une **recette** : elle a des **ingrédients** (les paramètres), une **suite d’étapes** (le corps) et un **plat final** (la valeur renvoyée par `return`).' },
    { t: 'p', text: 'Pour écrire les étapes, on n’a besoin que de trois outils : **choisir** (les conditions), **répéter** (les boucles) et **ranger** des valeurs (les listes). C’est tout le contenu de cette première partie.' },
    { t: 'callout', tone: 'info', title: 'Deux parties courtes', text: 'Cette station couvre les constructions de base. La partie 2, « Spécifier, tester, déboguer », vient ensuite : elle apprend à vérifier qu’une fonction est juste.' },
  ],

  course: [
    { t: 'h', text: '1. Définir une fonction : `def` et `return`' },
    { t: 'code', code: py`
def aire_rectangle(longueur, largeur):
    return longueur * largeur

a = aire_rectangle(3, 4)   # a vaut 12
`, caption: '`longueur` et `largeur` sont les paramètres ; 3 et 4 sont les arguments de l’appel.' },
    { t: 'p', text: '`return` **renvoie** une valeur à l’appelant et **termine** la fonction immédiatement. `print` se contente d’**afficher** du texte à l’écran : la valeur n’est pas récupérable.' },
    { t: 'code', code: py`
def double_affiche(x):
    print(2 * x)       # affiche, mais renvoie None

def double(x):
    return 2 * x       # renvoie la valeur

y = double_affiche(5)  # affiche 10, mais y vaut None
z = double(5)          # n'affiche rien, z vaut 10
` },
    { t: 'callout', tone: 'warn', title: 'Piège classique', text: 'Une fonction sans `return` renvoie `None`. Si tu écris `resultat = f(x)` puis `resultat + 1`, tu obtiens `TypeError: unsupported operand type(s) for +: \'NoneType\' and \'int\'`.' },

    { t: 'h', text: '2. Booléens et conditions' },
    { t: 'p', text: 'Une comparaison (`==`, `!=`, `<`, `<=`, `>`, `>=`) produit un booléen `True` ou `False`. On les combine avec `and`, `or`, `not`.' },
    { t: 'code', code: py`
def categorie(age):
    if age < 12:
        return 'enfant'
    elif age < 18:
        return 'adolescent'
    else:
        return 'adulte'
`, caption: 'Les conditions sont testées dans l’ordre : on n’arrive au `elif` que si `age < 12` est faux.' },
    { t: 'p', text: 'Une conditionnelle est **exhaustive** quand toutes les valeurs possibles mènent à un `return`. Le `else` final garantit qu’aucun cas n’est oublié.' },
    { t: 'p', text: 'Une fonction qui renvoie un booléen peut souvent renvoyer directement la comparaison : `return n % 2 == 0` plutôt que `if n % 2 == 0: return True else: return False`.' },

    { t: 'h', text: '3. Boucles `for` et `while`' },
    { t: 'p', text: '`for` parcourt une séquence connue à l’avance ; `while` répète **tant qu’**une condition est vraie (nombre de tours inconnu à l’avance).' },
    { t: 'code', code: py`
for i in range(5):          # i prend 0, 1, 2, 3, 4  (5 est exclu)
    print(i)

for i in range(2, 10, 3):   # 2, 5, 8
    print(i)

n = 100
etapes = 0
while n > 1:                # on ne sait pas d'avance combien de tours
    n = n // 2
    etapes = etapes + 1
` },
    { t: 'callout', tone: 'tip', title: 'Bornes de range', text: '`range(a, b)` va de `a` inclus à `b` **exclu**. `range(len(t))` donne exactement les indices valides de `t`, de 0 à `len(t) - 1`.' },
    { t: 'p', text: 'Avec `while`, il faut s’assurer que la boucle **s’arrête** : une quantité doit progresser vers la condition d’arrêt à chaque tour (ici `n` diminue).' },

    { t: 'h', text: '4. Listes (tableaux)' },
    { t: 'code', code: py`
t = [12, 7, 15]
t[0]            # 12 : premier élément
t[len(t) - 1]   # 15 : dernier élément (ou t[-1])
t.append(9)     # t devient [12, 7, 15, 9]
len(t)          # 4

for x in t:                 # parcours par valeur
    print(x)
for i in range(len(t)):     # parcours par indice
    print(i, t[i])
` },
    { t: 'p', text: 'Accéder à `t[len(t)]` provoque `IndexError` : c’est un **débordement** de tableau.' },

  ],

  definitions: [
    { term: 'Fonction', def: 'Bloc d’instructions nommé, paramétré, qui peut renvoyer une valeur avec `return`.' },
    { term: 'Paramètre', def: 'Variable déclarée dans l’en-tête de la fonction (`def f(x):` → `x`).' },
    { term: 'Argument', def: 'Valeur effectivement transmise lors d’un appel (`f(3)` → `3`).' },
    { term: 'Valeur de retour', def: 'Valeur transmise à l’appelant par `return`. Sans `return`, la fonction renvoie `None`.' },
    { term: 'Booléen', def: 'Valeur `True` ou `False`, produite par exemple par une comparaison.' },
    { term: 'Boucle', def: 'Instruction qui répète un bloc : `for` sur une séquence connue, `while` tant qu’une condition est vraie.' },
    { term: 'Liste', def: 'Suite ordonnée de valeurs (`[12, 7, 15]`), dont les cases sont numérotées à partir de 0.' },
    { term: 'Indice', def: 'Numéro d’une case d’une liste : de 0 à `len(t) - 1`.' },
  ],

  retenir: [
    '`return` renvoie une valeur et termine la fonction ; `print` ne fait qu’afficher. Sans `return`, une fonction renvoie `None`.',
    'Avec `if` / `elif` / `else`, une seule branche est exécutée : la première dont la condition est vraie.',
    '`range(a, b)` va de `a` inclus à `b` exclu ; les indices de `t` vont de 0 à `len(t) - 1`.',
    'Une boucle `while` doit progresser vers sa condition d’arrêt à chaque tour.',
  ],

  visuals: [
    { t: 'p', text: 'Avance pas à pas dans l’exécution : la ligne active est surlignée et le tableau montre la valeur de chaque variable. Modifie l’entrée pour voir le parcours changer.' },
    { t: 'visual', id: 'trace-somme', caption: 'Trace d’une boucle d’accumulation : la variable `s` grossit à chaque tour.' },
  ],

  guided: [
    {
      kind: 'qcm', id: 'print-return', title: 'print ou return ?',
      prompt: 'Que vaut `r` après l’exécution de ce programme ?',
      code: py`
def triple(x):
    print(3 * x)

r = triple(4)
`,
      options: ['12', '`None`', '`"12"`', 'Le programme provoque une erreur'],
      answer: 1,
      tags: ['fonctions'],
      hints: ['Que renvoie une fonction qui ne contient aucun `return` ?'],
      explanation: '`triple` affiche 12 mais ne contient pas de `return` : elle renvoie `None`. Donc `r` vaut `None`. Pour récupérer la valeur, il faut écrire `return 3 * x`.',
    },
    {
      kind: 'match', id: 'vocabulaire', title: 'Le vocabulaire de Python',
      prompt: 'Relie chaque élément de Python à ce qu’il fait.',
      columns: ['Python', 'Ce que ça fait'],
      pairs: [
        ['`def`', 'commence la définition d’une fonction'],
        ['`return`', 'renvoie un résultat et termine la fonction'],
        ['`print`', 'affiche du texte à l’écran'],
        ['`range(5)`', 'les entiers 0, 1, 2, 3, 4'],
        ['`len(t)`', 'le nombre d’éléments de la liste `t`'],
      ],
      tags: ['fonctions', 'boucles', 'listes'],
      hints: ['Commence par ceux que tu es sûr de connaître : les autres se déduisent.'],
      explanation: '`def` définit, `return` renvoie, `print` affiche. `range(5)` s’arrête **avant** 5 et `len(t)` compte les éléments : ce sont les deux sources d’erreurs d’indice les plus fréquentes.',
    },
    {
      kind: 'code', id: 'carre', title: 'Fonction carre',
      prompt: 'Écris une fonction `carre(x)` qui **renvoie** le carré du nombre `x`.',
      starter: py`
def carre(x):
    """Renvoie x au carré."""
    pass
`,
      solution: py`
def carre(x):
    """Renvoie x au carré."""
    return x * x
`,
      tests: [
        { label: 'carre(3) vaut 9', expr: 'carre(3)', expected: '9' },
        { label: 'carre(0) vaut 0', expr: 'carre(0)', expected: '0' },
        { label: 'carre(-5) vaut 25', expr: 'carre(-5)', expected: '25' },
        { label: 'carre(1.5) vaut 2.25', expr: 'carre(1.5)', expected: '2.25' },
      ],
      tags: ['fonctions'],
      hints: ['Remplace `pass` par une instruction `return`.', '`x * x` ou `x ** 2` calculent le carré.'],
      explanation: '`return x * x` renvoie la valeur. Un `print(x * x)` afficherait le résultat mais la fonction renverrait `None` et les tests échoueraient.',
    },
    {
      kind: 'code', id: 'est-pair', title: 'Fonction est_pair',
      prompt: 'Écris `est_pair(n)` qui renvoie `True` si l’entier `n` est pair, `False` sinon.',
      starter: py`
def est_pair(n):
    """Renvoie True si l'entier n est pair, False sinon."""
    pass
`,
      solution: py`
def est_pair(n):
    """Renvoie True si l'entier n est pair, False sinon."""
    return n % 2 == 0
`,
      tests: [
        { label: 'est_pair(4) vaut True', expr: 'est_pair(4)', expected: 'True' },
        { label: 'est_pair(7) vaut False', expr: 'est_pair(7)', expected: 'False' },
        { label: 'est_pair(0) vaut True', expr: 'est_pair(0)', expected: 'True' },
        { label: 'est_pair(-3) vaut False', expr: 'est_pair(-3)', expected: 'False' },
      ],
      tags: ['fonctions', 'conditions'],
      hints: ['`n % 2` donne le reste de la division de `n` par 2.', 'Une comparaison est déjà un booléen : tu peux renvoyer `n % 2 == 0` directement.'],
      explanation: 'Un entier est pair si le reste de sa division par 2 est nul : `return n % 2 == 0`. Le test `0` est un cas limite (0 est pair) et `-3` vérifie les négatifs (en Python, `-3 % 2` vaut 1).',
    },
    {
      kind: 'order', id: 'compte-a-rebours', title: 'Remettre un programme dans l’ordre',
      prompt: 'Remets les lignes dans l’ordre pour que `compte_a_rebours(3)` affiche `3`, `2`, `1` puis `Décollage !`. L’indentation (le décalage à gauche) est déjà correcte : elle t’aide.',
      mono: true,
      items: [
        'def compte_a_rebours(n):',
        '    while n > 0:',
        '        print(n)',
        '        n = n - 1',
        '    print("Décollage !")',
      ],
      tags: ['boucles'],
      hints: ['Une ligne décalée de 8 espaces est dans la boucle ; une ligne décalée de 4 est dans la fonction, après la boucle.', 'Si on retire 1 avant d’afficher, on affiche 2, 1, 0.'],
      explanation: 'La boucle affiche `n` **puis** le diminue : on obtient 3, 2, 1. Quand `n` vaut 0, la condition `n > 0` est fausse : on sort de la boucle et on affiche « Décollage ! ». La ligne `n = n - 1` garantit que la boucle s’arrête.',
    },
    {
      kind: 'code', id: 'somme-liste', title: 'Somme d’une liste',
      prompt: 'Écris `somme_liste(t)` qui renvoie la somme des éléments de la liste de nombres `t`, **sans utiliser** la fonction `sum`. La somme d’une liste vide vaut 0.',
      starter: py`
def somme_liste(t):
    """Renvoie la somme des nombres de la liste t."""
    s = 0
    # à compléter
    return s
`,
      solution: py`
def somme_liste(t):
    """Renvoie la somme des nombres de la liste t."""
    s = 0
    for x in t:
        s = s + x
    return s
`,
      tests: [
        { label: 'somme_liste([3, 5, 2]) vaut 10', expr: 'somme_liste([3, 5, 2])', expected: '10' },
        { label: 'liste vide', expr: 'somme_liste([])', expected: '0' },
        { label: 'un seul élément', expr: 'somme_liste([42])', expected: '42' },
        { label: 'avec des négatifs', expr: 'somme_liste([-1, -2, 3])', expected: '0' },
      ],
      tags: ['boucles', 'listes'],
      hints: ['Parcours la liste avec `for x in t:`.', 'À chaque tour, ajoute `x` à l’accumulateur `s`.'],
      explanation: 'C’est le schéma de l’**accumulateur** : on initialise `s` à 0 (élément neutre de l’addition), puis on ajoute chaque élément. Ce schéma sert pour les sommes, les comptages, les produits (en partant de 1)…',
    },
  ],

  playground: {
    starter: py`
# Atelier libre : écris, exécute, observe.
def aire_rectangle(longueur, largeur):
    """Renvoie l'aire d'un rectangle."""
    return longueur * largeur

print(aire_rectangle(3, 4))

for i in range(1, 4):
    print("tour", i)
`,
    ideas: [
      'Écris `perimetre_rectangle(longueur, largeur)` et affiche le périmètre d’un rectangle 3 × 4.',
      'Modifie la boucle pour afficher les nombres pairs de 0 à 20.',
      'Écris une boucle `while` qui compte combien de fois on peut diviser 1000 par 2 avant d’atteindre 1.',
      'Crée une liste de trois prénoms et affiche chacun avec son indice.',
    ],
  },

  challenges: [
    {
      kind: 'code', id: 'debug-moyenne', title: 'Débogage : moyenne', debug: true,
      prompt: 'Cette fonction devrait renvoyer la moyenne d’une liste non vide de nombres, mais elle donne des résultats faux. Lance les tests, trouve le bug et corrige-le.',
      starter: py`
def moyenne(t):
    """Renvoie la moyenne de la liste non vide de nombres t."""
    s = 0
    for i in range(1, len(t)):
        s = s + t[i]
    return s / len(t)
`,
      solution: py`
def moyenne(t):
    """Renvoie la moyenne de la liste non vide de nombres t."""
    s = 0
    for i in range(0, len(t)):
        s = s + t[i]
    return s / len(t)
`,
      tests: [
        { label: 'moyenne([10, 20]) vaut 15', expr: 'moyenne([10, 20])', expected: '15' },
        { label: 'moyenne([4, 4, 4]) vaut 4', expr: 'moyenne([4, 4, 4])', expected: '4' },
        { label: 'moyenne([7]) vaut 7', expr: 'moyenne([7])', expected: '7' },
      ],
      tags: ['bugs', 'boucles'],
      hints: ['Quels indices prend `i` avec `range(1, len(t))` ?', 'Le premier élément d’une liste est à l’indice 0.'],
      explanation: '`range(1, len(t))` commence à 1 : le premier élément `t[0]` est oublié. C’est une erreur « de un » (off-by-one). Avec `range(len(t))` (ou `for x in t`), tous les éléments sont additionnés.',
    },
    {
      kind: 'code', id: 'compter-voyelles', title: 'Compter les voyelles',
      prompt: 'Écris `compter_voyelles(mot)` qui renvoie le nombre de voyelles de la chaîne `mot`. On considère comme voyelles les lettres de `"aeiouyAEIOUY"` (sans accents).',
      starter: py`
def compter_voyelles(mot):
    """Renvoie le nombre de lettres de mot appartenant à 'aeiouyAEIOUY'."""
    pass
`,
      solution: py`
def compter_voyelles(mot):
    """Renvoie le nombre de lettres de mot appartenant à 'aeiouyAEIOUY'."""
    voyelles = "aeiouyAEIOUY"
    n = 0
    for lettre in mot:
        if lettre in voyelles:
            n = n + 1
    return n
`,
      tests: [
        { label: '"python" contient 2 voyelles', expr: 'compter_voyelles("python")', expected: '2' },
        { label: '"NSI" contient 1 voyelle', expr: 'compter_voyelles("NSI")', expected: '1' },
        { label: 'chaîne vide', expr: 'compter_voyelles("")', expected: '0' },
        { label: '"rythme" contient 2 voyelles', expr: 'compter_voyelles("rythme")', expected: '2' },
        { label: '"Bac 2027" contient 1 voyelle', expr: 'compter_voyelles("Bac 2027")', expected: '1' },
      ],
      tags: ['boucles', 'conditions'],
      hints: ['On peut parcourir une chaîne caractère par caractère avec `for lettre in mot:`.', 'L’opérateur `in` teste si un caractère appartient à une chaîne : `"a" in "aeiou"`.'],
      explanation: 'On parcourt la chaîne et on incrémente un compteur pour chaque caractère présent dans la chaîne des voyelles. Les tests couvrent les majuscules, la chaîne vide, le « y » et les caractères qui ne sont pas des lettres.',
    },
  ],

  assessment: [
    {
      kind: 'qcm', id: 'eval-none', title: 'Valeur renvoyée',
      prompt: 'Que renvoie l’appel `f(5)` ?',
      code: py`
def f(n):
    if n > 10:
        return "grand"
`,
      options: ['`"grand"`', '`"petit"`', '`None`', 'Une erreur'],
      answer: 2,
      tags: ['fonctions'],
      explanation: '5 n’est pas supérieur à 10 : aucun `return` n’est exécuté, la fonction renvoie `None`.',
    },
    {
      kind: 'short', id: 'eval-range', title: 'Bornes de range',
      prompt: 'Quelle liste obtient-on avec `list(range(2, 9, 3))` ? Écris-la comme Python l’afficherait.',
      accept: ['[2, 5, 8]'],
      placeholder: '[…]',
      tags: ['boucles'],
      explanation: 'On part de 2, on avance de 3, et on s’arrête avant 9 (exclu) : `[2, 5, 8]`.',
    },
    {
      kind: 'short', id: 'eval-while', title: 'Trace d’une boucle while',
      prompt: 'Que vaut `k` à la fin de ce programme ?',
      code: py`
n = 10
k = 0
while n > 1:
    n = n // 2
    k = k + 1
`,
      accept: ['3'],
      tags: ['boucles'],
      explanation: '`n` prend les valeurs 10 → 5 → 2 → 1. La boucle fait 3 tours, donc `k` vaut 3.',
    },
    {
      kind: 'sort', id: 'eval-for-while', title: '`for` ou `while` ?',
      prompt: 'Pour chaque tâche, quelle boucle est la plus naturelle ?',
      boxes: ['`for` : le nombre de tours est connu', '`while` : on répète tant qu’une condition est vraie'],
      items: [
        { text: 'Afficher les entiers de 1 à 10', box: 0 },
        { text: 'Additionner tous les éléments d’une liste', box: 0 },
        { text: 'Dessiner 7 fois le même motif', box: 0 },
        { text: 'Redemander un mot de passe jusqu’à ce qu’il soit bon', box: 1 },
        { text: 'Lancer un dé jusqu’à obtenir 6', box: 1 },
        { text: 'Diviser n par 2 jusqu’à atteindre 1', box: 1 },
      ],
      tags: ['boucles'],
      explanation: 'Quand on sait à l’avance combien de tours faire (10 entiers, chaque élément d’une liste, 7 motifs), `for` convient. Quand on ne le sait pas (le mot de passe, le dé, les divisions), on répète **tant qu’**une condition est vraie : `while`.',
    },
    {
      kind: 'code', id: 'eval-occurrences', title: 'Nombre d’occurrences',
      prompt: 'Écris `nb_occurrences(t, x)` qui renvoie le nombre de fois où la valeur `x` apparaît dans la liste `t` (sans utiliser `count`).',
      starter: py`
def nb_occurrences(t, x):
    """Renvoie le nombre d'éléments de t égaux à x."""
    pass
`,
      solution: py`
def nb_occurrences(t, x):
    """Renvoie le nombre d'éléments de t égaux à x."""
    n = 0
    for v in t:
        if v == x:
            n = n + 1
    return n
`,
      tests: [
        { label: 'nb_occurrences([1, 2, 1, 3, 1], 1) vaut 3', expr: 'nb_occurrences([1, 2, 1, 3, 1], 1)', expected: '3' },
        { label: 'valeur absente', expr: 'nb_occurrences([1, 2, 3], 9)', expected: '0' },
        { label: 'liste vide', expr: 'nb_occurrences([], 4)', expected: '0' },
        { label: 'avec des chaînes', expr: 'nb_occurrences(["a", "b", "a"], "a")', expected: '2' },
      ],
      tags: ['boucles', 'listes'],
      explanation: 'Schéma du compteur : on part de 0 et on ajoute 1 à chaque élément égal à `x`.',
    },
  ],

  history: 'En 1843, Ada Lovelace publie, dans ses notes sur la machine analytique de Charles Babbage, une méthode détaillée pour calculer les nombres de Bernoulli : on la considère souvent comme le premier programme publié destiné à une machine. Le langage Python, lui, a été créé par Guido van Rossum ; sa première version publique date de 1991.',
}
