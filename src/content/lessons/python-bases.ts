import type { Lesson } from '../../domain/types.ts'
import { py } from '../helpers.ts'

export const pythonBases: Lesson = {
  id: 'python-bases',

  objectives: [
    'Écrire une fonction avec des paramètres et une valeur de retour, et distinguer `return` de `print`.',
    'Utiliser conditions (`if` / `elif` / `else`) et boucles (`for`, `while`) à bon escient.',
    'Rédiger la spécification d’une fonction dans une docstring (rôle, paramètres, valeur renvoyée).',
    'Exprimer une précondition avec `assert`.',
    'Écrire un jeu de tests pertinent, cas limites compris.',
    'Repérer les bugs classiques : typage, effets de bord, débordement d’indice, conditionnelle non exhaustive, flottants, nommage.',
  ],

  intro: [
    { t: 'p', text: 'Une fonction, c’est une **recette** : elle a des **ingrédients** (les paramètres), une **suite d’étapes** (le corps) et un **plat final** (la valeur renvoyée par `return`).' },
    { t: 'p', text: 'Une bonne recette dit aussi ce qu’elle attend (« 3 œufs frais ») et ce qu’elle garantit (« un gâteau pour 6 »). En programmation, c’est la **spécification** : préconditions et postconditions.' },
    { t: 'callout', tone: 'info', title: 'Pourquoi c’est important au bac', text: 'À l’épreuve pratique, on te demande d’écrire des fonctions qui respectent une spécification et passent des tests. À l’écrit, on te demande souvent de compléter, corriger ou tester une fonction. Tout repose sur ces bases.' },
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

    { t: 'h', text: '5. Spécifier : docstring, préconditions, postconditions' },
    { t: 'p', text: 'La **spécification** décrit ce que fait la fonction, sans dire comment. On l’écrit dans une **docstring**, juste sous la ligne `def`.' },
    { t: 'code', code: py`
def moyenne(notes):
    """Renvoie la moyenne des nombres de la liste notes.
    Précondition : notes est une liste non vide de nombres.
    Postcondition : la valeur renvoyée est comprise entre
    le minimum et le maximum de notes.
    """
    assert len(notes) > 0, "la liste ne doit pas être vide"
    total = 0
    for n in notes:
        total = total + n
    return total / len(notes)
` },
    { t: 'list', items: [
      '**Précondition** : ce qui doit être vrai sur les paramètres **avant** l’appel.',
      '**Postcondition** : ce qui est garanti sur le résultat **après** l’appel.',
      '`assert condition, "message"` ne fait rien si la condition est vraie, et lève `AssertionError` sinon : le programme s’arrête au lieu de calculer n’importe quoi.',
    ] },

    { t: 'h', text: '6. Tester : construire un jeu de tests' },
    { t: 'p', text: 'Un **test** compare le résultat obtenu au résultat attendu. On les écrit souvent avec `assert`.' },
    { t: 'code', code: py`
def test_moyenne():
    assert moyenne([10, 20]) == 15          # cas général
    assert moyenne([7]) == 7                # un seul élément
    assert moyenne([-4, 4]) == 0            # valeurs négatives
    assert moyenne([12, 12, 12]) == 12      # valeurs égales
test_moyenne()
` },
    { t: 'p', text: 'Un bon jeu de tests couvre le **cas général** et les **cas limites** : liste vide (si elle est autorisée), un seul élément, valeurs négatives, égalités, valeur cherchée en première ou dernière position, valeur absente.' },
    { t: 'callout', tone: 'info', text: 'Des tests qui passent ne **prouvent** pas qu’un programme est correct : ils montrent seulement qu’il fonctionne sur ces exemples. Mais un test qui échoue prouve qu’il y a un bug.' },

    { t: 'h', text: '7. Les bugs typiques (liste du programme)' },
    { t: 'table', head: ['Cause', 'Exemple', 'Remède'], rows: [
      ['Typage', '`"3" + 4` → `TypeError`', 'Convertir : `int("3") + 4`'],
      ['Effet de bord non désiré', 'une fonction modifie la liste reçue en paramètre', 'Travailler sur une copie : `t2 = list(t)`'],
      ['Débordement de tableau', '`t[len(t)]` → `IndexError`', 'Indices de 0 à `len(t) - 1`'],
      ['Conditionnelle non exhaustive', 'aucun cas pour `x == 0` → la fonction renvoie `None`', 'Terminer par un `else`'],
      ['Choix des inégalités', '`<` au lieu de `<=` à une borne', 'Tester les valeurs **aux bornes**'],
      ['Flottants', '`0.1 + 0.2 == 0.3` vaut `False`', 'Comparer avec une tolérance : `abs(a - b) < 1e-9`'],
      ['Mauvais nommage', '`l`, `l1`, `tmp2`…', 'Des noms qui disent ce que contient la variable'],
    ] },
  ],

  definitions: [
    { term: 'Fonction', def: 'Bloc d’instructions nommé, paramétré, qui peut renvoyer une valeur avec `return`.' },
    { term: 'Paramètre', def: 'Variable déclarée dans l’en-tête de la fonction (`def f(x):` → `x`).' },
    { term: 'Argument', def: 'Valeur effectivement transmise lors d’un appel (`f(3)` → `3`).' },
    { term: 'Valeur de retour', def: 'Valeur transmise à l’appelant par `return`. Sans `return`, la fonction renvoie `None`.' },
    { term: 'Effet de bord', def: 'Modification visible en dehors de la fonction (affichage, modification d’une liste reçue, d’une variable globale).' },
    { term: 'Spécification', def: 'Description de ce que fait une fonction : rôle, paramètres, valeur renvoyée, préconditions et postconditions.' },
    { term: 'Précondition', def: 'Condition que doivent vérifier les arguments avant l’appel.' },
    { term: 'Postcondition', def: 'Propriété garantie sur le résultat après l’appel, si les préconditions étaient respectées.' },
    { term: 'Assertion', def: 'Instruction `assert condition` qui lève `AssertionError` si la condition est fausse.' },
    { term: 'Jeu de tests', def: 'Ensemble d’exemples (entrées, résultat attendu) choisis pour couvrir le cas général et les cas limites.' },
    { term: 'Cas limite', def: 'Entrée située au bord du domaine : liste vide, un seul élément, valeur égale à un seuil…' },
    { term: 'Flottant', def: 'Nombre à virgule représenté de façon approchée en binaire (`float`) ; les calculs peuvent comporter de petites erreurs d’arrondi.' },
  ],

  retenir: [
    '`return` renvoie une valeur et termine la fonction ; `print` ne fait qu’afficher. Sans `return`, une fonction renvoie `None`.',
    '`range(a, b)` va de `a` inclus à `b` exclu ; les indices de `t` vont de 0 à `len(t) - 1`.',
    'Une conditionnelle doit être exhaustive : vérifie qu’aucune valeur ne passe entre les cas (pense au `else`).',
    'Une boucle `while` doit progresser vers sa condition d’arrêt à chaque tour.',
    'La docstring donne la spécification ; `assert` vérifie les préconditions.',
    'Un bon jeu de tests contient le cas général et les cas limites (vide, un élément, négatifs, bornes).',
    'Ne compare jamais deux flottants avec `==` : utilise une tolérance.',
  ],

  visuals: [
    { t: 'p', text: 'Avance pas à pas dans l’exécution : la ligne active est surlignée et le tableau montre la valeur de chaque variable. Modifie l’entrée pour voir le parcours changer.' },
    { t: 'visual', id: 'trace-somme', caption: 'Trace d’une boucle d’accumulation : la variable `s` grossit à chaque tour.' },
    { t: 'visual', id: 'trace-bissextile', caption: 'Trace d’une décision : une seule branche est exécutée, et l’ordre des tests compte (essaie 1900, 2000, 2024, 2026).' },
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
      kind: 'code', id: 'mention', title: 'Mention au bac (conditionnelle exhaustive)',
      prompt: 'Écris `mention(note)` qui renvoie, pour une note sur 20 :\n\n- `"Très bien"` si la note est supérieure ou égale à 16 ;\n- `"Bien"` si elle est dans [14 ; 16[ ;\n- `"Assez bien"` si elle est dans [12 ; 14[ ;\n- `"Admis"` si elle est dans [10 ; 12[ ;\n- `"Non admis"` sinon.',
      starter: py`
def mention(note):
    """Renvoie la mention correspondant à note (0 <= note <= 20)."""
    if note >= 16:
        return "Très bien"
    # à compléter
`,
      solution: py`
def mention(note):
    """Renvoie la mention correspondant à note (0 <= note <= 20)."""
    if note >= 16:
        return "Très bien"
    elif note >= 14:
        return "Bien"
    elif note >= 12:
        return "Assez bien"
    elif note >= 10:
        return "Admis"
    else:
        return "Non admis"
`,
      tests: [
        { label: 'mention(17)', expr: 'mention(17)', expected: '"Très bien"' },
        { label: 'mention(16) (borne)', expr: 'mention(16)', expected: '"Très bien"' },
        { label: 'mention(14) (borne)', expr: 'mention(14)', expected: '"Bien"' },
        { label: 'mention(13.5)', expr: 'mention(13.5)', expected: '"Assez bien"' },
        { label: 'mention(10) (borne)', expr: 'mention(10)', expected: '"Admis"' },
        { label: 'mention(9.99)', expr: 'mention(9.99)', expected: '"Non admis"' },
        { label: 'mention(0)', expr: 'mention(0)', expected: '"Non admis"' },
      ],
      tags: ['conditions', 'bugs'],
      hints: ['Teste les seuils du plus grand au plus petit avec `elif`.', 'Les bornes comptent : 14 donne « Bien », donc la condition est `note >= 14`.', 'Termine par un `else` pour que tous les cas soient couverts.'],
      explanation: 'En testant du seuil le plus haut au plus bas, chaque `elif` n’est atteint que si les conditions précédentes sont fausses : `note >= 14` signifie donc « entre 14 et 16 ». Le `else` final rend la conditionnelle exhaustive. Les tests aux bornes (16, 14, 10) vérifient le choix de `>=` plutôt que `>`.',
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
    {
      kind: 'qcm', id: 'flottants', title: 'Comparer des flottants',
      prompt: 'Que vaut l’expression `0.1 + 0.2 == 0.3` en Python ?',
      options: ['`True`', '`False`', 'Une erreur `TypeError`', 'Cela dépend de l’ordinateur'],
      answer: 1,
      tags: ['flottants', 'bugs'],
      hints: ['Les flottants sont stockés en binaire, souvent de façon approchée.'],
      explanation: '0,1 et 0,2 n’ont pas de représentation binaire exacte. `0.1 + 0.2` vaut `0.30000000000000004`, donc l’égalité est fausse. On compare deux flottants avec une tolérance : `abs((0.1 + 0.2) - 0.3) < 1e-9`.',
    },
  ],

  playground: {
    starter: py`
# Atelier libre : écris, exécute, observe.
def aire_rectangle(longueur, largeur):
    """Renvoie l'aire d'un rectangle."""
    assert longueur >= 0 and largeur >= 0, "dimensions positives attendues"
    return longueur * largeur

print(aire_rectangle(3, 4))

# Tests
assert aire_rectangle(3, 4) == 12
assert aire_rectangle(0, 5) == 0
print("Tous les tests passent")
`,
    ideas: [
      'Appelle `aire_rectangle(-1, 2)` : que se passe-t-il, et pourquoi ?',
      'Écris `perimetre_rectangle` avec sa docstring et trois tests.',
      'Écris une boucle `while` qui compte combien de fois on peut diviser 1000 par 2 avant d’atteindre 1.',
      'Affiche `0.1 + 0.2` puis `round(0.1 + 0.2, 2)` : que remarques-tu ?',
    ],
  },

  challenges: [
    {
      kind: 'code', id: 'maximum', title: 'Maximum avec précondition',
      prompt: 'Écris `maximum(t)` qui renvoie le plus grand élément de la liste de nombres `t`, sans utiliser `max`.\n\nLa liste doit être non vide : vérifie cette **précondition** avec `assert`. Un appel `maximum([])` doit donc lever une `AssertionError`.',
      starter: py`
def maximum(t):
    """Renvoie le plus grand élément de t.
    Précondition : t est une liste non vide de nombres."""
    pass
`,
      solution: py`
def maximum(t):
    """Renvoie le plus grand élément de t.
    Précondition : t est une liste non vide de nombres."""
    assert len(t) > 0, "la liste ne doit pas être vide"
    m = t[0]
    for x in t:
        if x > m:
            m = x
    return m
`,
      tests: [
        { label: 'maximum([3, 9, 2]) vaut 9', expr: 'maximum([3, 9, 2])', expected: '9' },
        { label: 'maximum en première position', expr: 'maximum([10, 1, 5])', expected: '10' },
        { label: 'que des négatifs', expr: 'maximum([-7, -3, -12])', expected: '-3' },
        { label: 'un seul élément', expr: 'maximum([4])', expected: '4' },
        { label: 'liste vide : AssertionError', expr: 'maximum([])', raises: 'AssertionError' },
      ],
      tags: ['specification', 'boucles', 'tests'],
      hints: ['Commence par `assert len(t) > 0`.', 'Initialise le maximum provisoire avec `t[0]`, pas avec 0 (pense aux listes de négatifs).'],
      explanation: 'L’`assert` refuse la liste vide, pour laquelle le maximum n’a pas de sens. Initialiser avec `t[0]` (et non 0) garantit un résultat correct même si tous les nombres sont négatifs : c’est exactement ce que vérifie le test `[-7, -3, -12]`.',
    },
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
    {
      kind: 'code', id: 'debug-tarif', title: 'Débogage : conditionnelle non exhaustive', debug: true,
      prompt: 'Un cinéma applique les tarifs suivants : **5 €** pour les moins de 12 ans, **8 €** de 12 à 17 ans inclus, **12 €** à partir de 18 ans. La fonction ci-dessous renvoie parfois `None`. Trouve les âges problématiques et corrige-la.',
      starter: py`
def tarif(age):
    """Renvoie le prix du billet (en euros) pour un âge entier positif."""
    if age < 12:
        return 5
    elif age > 12 and age < 18:
        return 8
    elif age > 18:
        return 12
`,
      solution: py`
def tarif(age):
    """Renvoie le prix du billet (en euros) pour un âge entier positif."""
    if age < 12:
        return 5
    elif age < 18:
        return 8
    else:
        return 12
`,
      tests: [
        { label: 'tarif(8) vaut 5', expr: 'tarif(8)', expected: '5' },
        { label: 'tarif(12) vaut 8', expr: 'tarif(12)', expected: '8' },
        { label: 'tarif(17) vaut 8', expr: 'tarif(17)', expected: '8' },
        { label: 'tarif(18) vaut 12', expr: 'tarif(18)', expected: '12' },
        { label: 'tarif(40) vaut 12', expr: 'tarif(40)', expected: '12' },
      ],
      tags: ['conditions', 'bugs'],
      hints: ['Essaie `tarif(12)` et `tarif(18)` dans l’atelier.', 'Les valeurs exactement égales aux seuils ne vérifient ni `age > 12` ni `age < 12`.'],
      explanation: 'Pour 12 et 18, aucune condition n’est vraie : la fonction se termine sans `return` et renvoie `None`. Comme les `elif` sont testés dans l’ordre, il suffit d’écrire `elif age < 18` (on sait déjà que `age >= 12`) puis un `else` qui couvre tout le reste.',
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
      kind: 'qcm', id: 'eval-precondition', title: 'Précondition',
      prompt: 'Dans une spécification, une **précondition** est :',
      options: [
        'une condition vérifiée par le résultat après l’appel',
        'une condition que doivent vérifier les arguments avant l’appel',
        'un test écrit avant la fonction',
        'une condition qui rend la fonction plus rapide',
      ],
      answer: 1,
      tags: ['specification'],
      explanation: 'La précondition porte sur les entrées (avant l’appel) ; la postcondition porte sur le résultat (après l’appel).',
    },
    {
      kind: 'qcm', id: 'eval-assert', title: 'Effet d’un assert',
      prompt: 'Que se passe-t-il à l’exécution de `assert x > 0, "x doit être positif"` lorsque `x` vaut -1 ?',
      options: [
        'Rien, l’instruction est ignorée',
        'Le message est affiché et le programme continue',
        'Une exception `AssertionError` est levée',
        '`x` est remplacé par sa valeur absolue',
      ],
      answer: 2,
      tags: ['specification'],
      explanation: 'La condition est fausse : `assert` lève `AssertionError` avec le message, ce qui interrompt le programme (sauf si l’exception est rattrapée).',
    },
    {
      kind: 'qcm', id: 'eval-effet-bord', title: 'Effet de bord',
      prompt: 'Après ce programme, que vaut `notes` ?',
      code: py`
def ajoute_bonus(t):
    for i in range(len(t)):
        t[i] = t[i] + 1
    return t

notes = [12, 15]
autres = ajoute_bonus(notes)
`,
      options: ['`[12, 15]`', '`[13, 16]`', '`[12, 15, 1]`', '`None`'],
      answer: 1,
      tags: ['bugs', 'listes'],
      explanation: 'La liste est passée par référence : la fonction modifie la liste originale (effet de bord). `notes` et `autres` désignent la même liste `[13, 16]`.',
    },
    {
      kind: 'qcm', id: 'eval-jeu-tests', title: 'Choisir un jeu de tests',
      prompt: 'Quel jeu de tests est le plus pertinent pour une fonction `minimum(t)` (liste non vide) ?',
      options: [
        '`minimum([3, 1, 2])` seulement',
        '`minimum([1, 2, 3])`, `minimum([2, 3, 4])`, `minimum([5, 6, 7])`',
        '`minimum([3, 1, 2])`, `minimum([5])`, `minimum([-2, -8, -1])`, `minimum([4, 9, 0])`',
        '`minimum([])`',
      ],
      answer: 2,
      tags: ['tests'],
      explanation: 'Le troisième jeu couvre le cas général, un seul élément, des négatifs et un minimum en dernière position. Le deuxième ne teste qu’un minimum en première position ; le dernier viole la précondition.',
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
