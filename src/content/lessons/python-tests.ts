import type { Lesson } from '../../domain/types.ts'
import { py } from '../helpers.ts'

// Partie 2 : spécification, tests et bugs (suite de python-bases.ts).
export const pythonTests: Lesson = {
  id: 'python-tests',

  objectives: [
    'Rédiger la spécification d’une fonction dans une docstring (rôle, paramètres, valeur renvoyée).',
    'Exprimer une précondition avec `assert`.',
    'Écrire un jeu de tests pertinent, cas limites compris.',
    'Repérer les bugs classiques : typage, effets de bord, débordement d’indice, conditionnelle non exhaustive, flottants, nommage.',
  ],

  intro: [
    { t: 'p', text: 'Une bonne recette dit ce qu’elle attend (« 3 œufs frais ») et ce qu’elle garantit (« un gâteau pour 6 »). En programmation, c’est la **spécification** : préconditions et postconditions.' },
    { t: 'p', text: 'Et avant de vendre une voiture, on fait des **crash-tests**, y compris dans les situations extrêmes. Pour une fonction, ce sont les **tests** : on vérifie le cas normal **et** les cas limites.' },
    { t: 'callout', tone: 'info', title: 'Pourquoi c’est important au bac', text: 'À l’épreuve pratique, on te demande d’écrire des fonctions qui respectent une spécification et passent des tests. À l’écrit, on te demande souvent de compléter, corriger ou tester une fonction.' },
  ],

  course: [
    { t: 'h', text: '1. Spécifier : docstring, préconditions, postconditions' },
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

    { t: 'h', text: '2. Tester : construire un jeu de tests' },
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

    { t: 'h', text: '3. Les bugs typiques (liste du programme)' },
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
    { term: 'Spécification', def: 'Description de ce que fait une fonction : rôle, paramètres, valeur renvoyée, préconditions et postconditions.' },
    { term: 'Précondition', def: 'Condition que doivent vérifier les arguments avant l’appel.' },
    { term: 'Postcondition', def: 'Propriété garantie sur le résultat après l’appel, si les préconditions étaient respectées.' },
    { term: 'Assertion', def: 'Instruction `assert condition` qui lève `AssertionError` si la condition est fausse.' },
    { term: 'Jeu de tests', def: 'Ensemble d’exemples (entrées, résultat attendu) choisis pour couvrir le cas général et les cas limites.' },
    { term: 'Cas limite', def: 'Entrée située au bord du domaine : liste vide, un seul élément, valeur égale à un seuil…' },
    { term: 'Effet de bord', def: 'Modification visible en dehors de la fonction (affichage, modification d’une liste reçue, d’une variable globale).' },
    { term: 'Flottant', def: 'Nombre à virgule représenté de façon approchée en binaire (`float`) ; les calculs peuvent comporter de petites erreurs d’arrondi.' },
  ],

  retenir: [
    'La docstring donne la spécification ; `assert` vérifie les préconditions.',
    'Un bon jeu de tests contient le cas général et les cas limites (vide, un élément, négatifs, bornes).',
    'Une conditionnelle doit être exhaustive : vérifie qu’aucune valeur ne passe entre les cas (pense au `else`).',
    'Ne compare jamais deux flottants avec `==` : utilise une tolérance.',
  ],

  visuals: [
    { t: 'p', text: 'Avance pas à pas : une seule branche de la conditionnelle est exécutée, et l’ordre des tests compte. C’est aux valeurs limites qu’on repère les erreurs.' },
    { t: 'visual', id: 'trace-bissextile', caption: 'Trace d’une décision : essaie 1900, 2000, 2024 et 2026.' },
  ],

  guided: [
    {
      kind: 'match', id: 'bugs-remedes', title: 'À chaque bug son remède',
      prompt: 'Relie chaque bug classique au remède qui l’évite.',
      columns: ['Bug', 'Remède'],
      pairs: [
        ['`"3" + 4` provoque `TypeError`', 'Convertir : `int("3") + 4`'],
        ['`t[len(t)]` provoque `IndexError`', 'Utiliser les indices de 0 à `len(t) - 1`'],
        ['Aucun cas ne couvre `x == 0` : la fonction renvoie `None`', 'Terminer la conditionnelle par un `else`'],
        ['`0.1 + 0.2 == 0.3` vaut `False`', 'Comparer avec une tolérance : `abs(a - b) < 1e-9`'],
      ],
      tags: ['bugs'],
      hints: ['Lis le nom de l’erreur : `TypeError` parle de types, `IndexError` d’indices.'],
      explanation: 'Ces quatre bugs sont dans la liste du programme : **typage**, **débordement de tableau**, **conditionnelle non exhaustive** et **comparaison de flottants**. Le tableau du cours en donne d’autres (effet de bord, nommage).',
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
# Atelier libre : spécifier et tester.
def aire_rectangle(longueur, largeur):
    """Renvoie l'aire d'un rectangle.
    Précondition : longueur et largeur sont positives."""
    assert longueur >= 0 and largeur >= 0, "dimensions positives attendues"
    return longueur * largeur

# Tests
assert aire_rectangle(3, 4) == 12
assert aire_rectangle(0, 5) == 0
print("Tous les tests passent")
`,
    ideas: [
      'Appelle `aire_rectangle(-1, 2)` : que se passe-t-il, et pourquoi ?',
      'Écris `perimetre_rectangle` avec sa docstring et trois tests.',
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
  ],

  history: 'Le mot « bug » existait déjà chez les ingénieurs, mais une anecdote l’a rendu célèbre : en 1947, l’équipe de Grace Hopper trouve un papillon de nuit coincé dans un relais du calculateur Harvard Mark II et le colle dans le cahier de bord avec la mention « First actual case of bug being found ».',
}
