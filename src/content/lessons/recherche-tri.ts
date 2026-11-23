import type { Lesson } from '../../domain/types.ts'
import { py } from '../helpers.ts'

// A list that records every index read, including through iteration,
// `in`, `index` and `count`, so efficiency tests cannot be bypassed.
const COMPTEUR = py`
class CompteurListe(list):
    def __init__(self, *args):
        super().__init__(*args)
        self.lus = set()
    def __getitem__(self, i):
        if isinstance(i, slice):
            self.lus.update(range(*i.indices(len(self))))
        else:
            self.lus.add(i % len(self) if -len(self) <= i < len(self) else i)
        return super().__getitem__(i)
    def __iter__(self):
        for i in range(len(self)):
            yield self[i]
    def __contains__(self, x):
        return any(v == x for v in self)
    def index(self, x, *args):
        self.lus.update(range(len(self)))
        return super().index(x, *args)
    def count(self, x):
        self.lus.update(range(len(self)))
        return super().count(x)
T = CompteurListe(range(0, 2000, 2))
`

export const rechercheTri: Lesson = {
  id: 'recherche-tri',

  objectives: [
    'Écrire un parcours séquentiel (recherche, minimum, moyenne) et justifier son coût linéaire.',
    'Dérouler et programmer le tri par sélection et le tri par insertion ; connaître leur coût quadratique dans le pire cas.',
    'Utiliser un invariant de boucle pour justifier la correction et un variant pour justifier la terminaison.',
    'Programmer la recherche dichotomique dans un tableau trié et expliquer son coût logarithmique.',
    'Comparer les ordres de grandeur n, n log₂ n et n² en comptant les opérations.',
  ],

  intro: [
    { t: 'p', text: 'Chercher un mot dans un livre sans index, c’est lire page après page : c’est la **recherche séquentielle**. Chercher un mot dans un dictionnaire papier, c’est l’ouvrir au milieu, voir si on est trop loin ou pas assez, et recommencer dans la bonne moitié : c’est la **dichotomie**. Elle n’est possible que parce que le dictionnaire est **trié**.' },
    { t: 'p', text: 'Trier a donc un intérêt : une fois les données triées, les recherches deviennent beaucoup plus rapides. Encore faut-il savoir trier, et savoir **combien ça coûte**.' },
    { t: 'callout', tone: 'info', title: 'Au bac', text: 'On attend que tu saches écrire ces algorithmes, les dérouler à la main sur un petit tableau, et comparer leurs coûts. La dichotomie et les tris reviennent très souvent, à l’écrit comme en pratique.' },
  ],

  course: [
    { t: 'h', text: '1. Parcours séquentiel' },
    { t: 'code', code: py`
def recherche(t, x):
    """Renvoie l'indice de la première occurrence de x dans t, -1 si absent."""
    for i in range(len(t)):
        if t[i] == x:
            return i
    return -1
` },
    { t: 'p', text: 'Dans le **pire cas** (valeur absente ou en dernière position), on examine les n éléments : le coût est proportionnel à n, on dit **linéaire**. Il en va de même pour le minimum, le maximum ou la moyenne d’un tableau : chaque élément est lu une fois.' },

    { t: 'h', text: '2. Qu’est-ce que le coût d’un algorithme ?' },
    { t: 'p', text: 'On ne mesure pas le temps en secondes (il dépend de la machine) : on **compte les opérations élémentaires** (comparaisons, affectations, accès au tableau) en fonction de la taille n des données. On s’intéresse à l’**ordre de grandeur** dans le pire cas.' },
    { t: 'table', head: ['Coût', 'Nom', 'Si n double…', 'Exemple'], rows: [
      ['log₂ n', 'logarithmique', 'une opération de plus', 'recherche dichotomique'],
      ['n', 'linéaire', 'le temps double', 'recherche séquentielle, minimum'],
      ['n log₂ n', 'quasi linéaire', 'un peu plus que double', 'tri fusion, `sorted` de Python'],
      ['n²', 'quadratique', 'le temps est multiplié par 4', 'tri par sélection, tri par insertion (pire cas)'],
    ] },
    { t: 'callout', tone: 'tip', title: 'log₂ n, un outil de comptage', text: 'log₂ n est à peu près le nombre de fois qu’on peut diviser n par 2 avant d’arriver à 1. Pour n = 1 000, c’est environ 10 ; pour n = 1 000 000, environ 20.' },

    { t: 'h', text: '3. Tri par sélection' },
    { t: 'p', text: 'À chaque étape i, on cherche le **minimum** de la partie non triée `t[i:]` et on l’échange avec `t[i]`.' },
    { t: 'code', code: py`
def tri_selection(t):
    """Trie la liste t en place, par ordre croissant."""
    n = len(t)
    for i in range(n - 1):
        imin = i
        for j in range(i + 1, n):
            if t[j] < t[imin]:
                imin = j
        t[i], t[imin] = t[imin], t[i]
` },
    { t: 'p', text: 'Nombre de comparaisons : (n−1) + (n−2) + … + 1 = n(n−1)/2, **quel que soit** l’ordre initial. Le coût est quadratique.' },

    { t: 'h', text: '4. Tri par insertion' },
    { t: 'p', text: 'Comme pour trier des cartes en main : on prend les éléments un par un et on **insère** chacun à sa place dans la partie gauche, déjà triée, en décalant les plus grands vers la droite.' },
    { t: 'code', code: py`
def tri_insertion(t):
    """Trie la liste t en place, par ordre croissant."""
    for i in range(1, len(t)):
        cle = t[i]
        j = i - 1
        while j >= 0 and t[j] > cle:
            t[j + 1] = t[j]     # décalage vers la droite
            j = j - 1
        t[j + 1] = cle
` },
    { t: 'p', text: 'Pire cas (tableau trié à l’envers) : n(n−1)/2 comparaisons, coût **quadratique**. Meilleur cas (tableau déjà trié) : n−1 comparaisons seulement.' },

    { t: 'h', text: '5. Invariant et variant de boucle' },
    { t: 'list', items: [
      '**Invariant** : propriété vraie avant la boucle et conservée par chaque tour. Pour les deux tris : « au début du tour i, `t[0:i]` est trié ». Pour la sélection, on a même mieux : `t[0:i]` contient les i plus petites valeurs, à leur place définitive.',
      'À la sortie de la boucle, l’invariant appliqué à i = n donne : tout le tableau est trié. C’est la **correction** de l’algorithme.',
      '**Variant** : quantité entière positive qui **diminue strictement** à chaque tour. Elle prouve que la boucle **termine**. Pour la dichotomie : la largeur `d - g` de l’intervalle de recherche.',
    ] },

    { t: 'h', text: '6. Recherche dichotomique' },
    { t: 'p', text: '**Précondition : le tableau est trié.** On compare x à l’élément du milieu, puis on élimine la moitié qui ne peut pas le contenir.' },
    { t: 'code', code: py`
def dichotomie(t, x):
    """Renvoie un indice de x dans le tableau trié t, -1 si absent."""
    g = 0
    d = len(t) - 1
    while g <= d:
        m = (g + d) // 2
        if t[m] == x:
            return m
        elif t[m] < x:
            g = m + 1
        else:
            d = m - 1
    return -1
` },
    { t: 'p', text: 'À chaque tour, l’intervalle [g ; d] est (au moins) divisé par deux : il faut environ log₂ n tours. Pour un million d’éléments : une vingtaine de comparaisons au lieu d’un million.' },
    { t: 'callout', tone: 'warn', title: 'Le piège du variant', text: 'Écrire `g = m` au lieu de `g = m + 1` peut empêcher l’intervalle de rétrécir : quand `g == m`, la boucle ne progresse plus et **ne termine jamais**. Le `+ 1` / `- 1` garantit que `d - g` diminue strictement.' },
  ],

  definitions: [
    { term: 'Parcours séquentiel', def: 'Examen des éléments d’un tableau un par un, du premier au dernier.' },
    { term: 'Coût (complexité)', def: 'Nombre d’opérations élémentaires effectuées, exprimé en fonction de la taille n des données (en général dans le pire cas).' },
    { term: 'Coût linéaire', def: 'Coût proportionnel à n.' },
    { term: 'Coût quadratique', def: 'Coût proportionnel à n².' },
    { term: 'Coût logarithmique', def: 'Coût proportionnel à log₂ n, le nombre de divisions par 2 nécessaires pour ramener n à 1.' },
    { term: 'Tri en place', def: 'Tri qui modifie directement le tableau reçu, sans en créer un nouveau.' },
    { term: 'Invariant de boucle', def: 'Propriété vraie avant la boucle et conservée à chaque tour ; elle sert à prouver la correction.' },
    { term: 'Variant de boucle', def: 'Quantité entière positive qui décroît strictement à chaque tour ; elle prouve la terminaison.' },
    { term: 'Dichotomie', def: 'Méthode qui divise l’intervalle de recherche par deux à chaque étape ; nécessite un tableau trié.' },
  ],

  retenir: [
    'Recherche séquentielle, minimum, moyenne : coût linéaire (n).',
    'Tri par sélection : toujours n(n−1)/2 comparaisons, coût quadratique.',
    'Tri par insertion : quadratique dans le pire cas, linéaire si le tableau est déjà trié.',
    'Invariant des tris : au début du tour i, la partie `t[0:i]` est triée.',
    'Dichotomie : tableau trié obligatoire, coût logarithmique (environ 20 tours pour un million d’éléments).',
    'Variant de la dichotomie : `d - g` diminue strictement grâce à `m + 1` et `m - 1`.',
    'Quand n double : log n gagne 1, n double, n² quadruple.',
  ],

  visuals: [
    { t: 'p', text: 'Choisis un tableau (jusqu’à 12 entiers) et avance pas à pas. Le compteur de comparaisons permet de vérifier les coûts annoncés dans le cours.' },
    { t: 'visual', id: 'stepper-recherche-lineaire', caption: 'Recherche séquentielle : dans le pire cas, toutes les cases sont examinées.' },
    { t: 'visual', id: 'stepper-dichotomie', caption: 'Recherche dichotomique : l’intervalle [g ; d] est divisé par deux à chaque comparaison.' },
    { t: 'visual', id: 'stepper-tri-selection', caption: 'Tri par sélection : on sélectionne le minimum de la partie non triée.' },
    { t: 'visual', id: 'stepper-tri-insertion', caption: 'Tri par insertion : on insère chaque clé dans la partie déjà triée. Compare le nombre de comparaisons sur un tableau trié et sur un tableau inversé.' },
    { t: 'visual', id: 'croissance', caption: 'Comparaison des ordres de grandeur : fais varier n et observe l’écart entre n log₂ n et n².' },
  ],

  guided: [
    {
      kind: 'code', id: 'recherche', title: 'Recherche séquentielle',
      prompt: 'Écris `recherche(t, x)` qui renvoie l’indice de la **première** occurrence de `x` dans la liste `t`, ou `-1` si `x` n’y est pas. N’utilise pas `index` ni `in`.',
      starter: py`
def recherche(t, x):
    """Renvoie l'indice de la première occurrence de x dans t, -1 si absent."""
    pass
`,
      solution: py`
def recherche(t, x):
    """Renvoie l'indice de la première occurrence de x dans t, -1 si absent."""
    for i in range(len(t)):
        if t[i] == x:
            return i
    return -1
`,
      tests: [
        { label: 'présent au milieu', expr: 'recherche([5, 8, 2, 9], 2)', expected: '2' },
        { label: 'première occurrence', expr: 'recherche([4, 7, 4], 4)', expected: '0' },
        { label: 'en dernière position', expr: 'recherche([1, 2, 3], 3)', expected: '2' },
        { label: 'absent', expr: 'recherche([1, 2, 3], 9)', expected: '-1' },
        { label: 'liste vide', expr: 'recherche([], 1)', expected: '-1' },
      ],
      tags: ['recherche', 'parcours'],
      hints: ['Parcours les indices avec `for i in range(len(t))`.', 'Dès que `t[i] == x`, renvoie `i`. Le `return -1` se place **après** la boucle.'],
      explanation: 'Le `return i` interrompt la boucle à la première occurrence. Le `return -1` n’est atteint que si aucun élément ne convient. Placer `return -1` dans un `else` à l’intérieur de la boucle est une erreur classique : la fonction s’arrêterait dès le premier élément.',
    },
    {
      kind: 'code', id: 'indice-minimum', title: 'Indice du minimum',
      prompt: 'Écris `indice_minimum(t)` qui renvoie l’indice du plus petit élément de la liste **non vide** `t` (le premier en cas d’égalité).',
      starter: py`
def indice_minimum(t):
    """Renvoie l'indice du (premier) minimum de la liste non vide t."""
    pass
`,
      solution: py`
def indice_minimum(t):
    """Renvoie l'indice du (premier) minimum de la liste non vide t."""
    imin = 0
    for i in range(1, len(t)):
        if t[i] < t[imin]:
            imin = i
    return imin
`,
      tests: [
        { label: 'cas général', expr: 'indice_minimum([5, 3, 8, 1, 9])', expected: '3' },
        { label: 'minimum en premier', expr: 'indice_minimum([0, 3, 8])', expected: '0' },
        { label: 'égalité : le premier', expr: 'indice_minimum([4, 2, 7, 2])', expected: '1' },
        { label: 'négatifs', expr: 'indice_minimum([-1, -6, -3])', expected: '1' },
        { label: 'un seul élément', expr: 'indice_minimum([42])', expected: '0' },
      ],
      tags: ['parcours'],
      hints: ['Garde en mémoire l’**indice** du minimum provisoire, pas sa valeur.', 'Utilise `<` strict pour garder le premier minimum en cas d’égalité.'],
      explanation: 'C’est la brique de base du tri par sélection. On mémorise un indice `imin` et on le met à jour quand on trouve strictement plus petit. Coût : n − 1 comparaisons, linéaire.',
    },
    {
      kind: 'qcm', id: 'cout-double', title: 'Quand n double',
      prompt: 'Un tri par sélection met environ 2 secondes pour trier 10 000 nombres sur un ordinateur. Combien de temps faut-il, environ, pour 20 000 nombres sur le même ordinateur ?',
      options: ['2 secondes', '4 secondes', '8 secondes', '20 secondes'],
      answer: 2,
      tags: ['cout'],
      hints: ['Le coût du tri par sélection est quadratique : proportionnel à n².', 'Si n est multiplié par 2, n² est multiplié par…'],
      explanation: 'Coût quadratique : (2n)² = 4n². Le temps est multiplié par 4 : environ 8 secondes. Pour un algorithme linéaire, il aurait seulement doublé.',
    },
    {
      kind: 'code', id: 'tri-insertion', title: 'Tri par insertion en place',
      prompt: 'Écris `tri_insertion(t)` qui trie la liste `t` **en place** par ordre croissant (la fonction ne renvoie rien), sans utiliser `sort` ni `sorted`.',
      starter: py`
def tri_insertion(t):
    """Trie la liste t en place, par ordre croissant."""
    for i in range(1, len(t)):
        cle = t[i]
        j = i - 1
        # à compléter : décaler les éléments plus grands que cle
`,
      solution: py`
def tri_insertion(t):
    """Trie la liste t en place, par ordre croissant."""
    for i in range(1, len(t)):
        cle = t[i]
        j = i - 1
        while j >= 0 and t[j] > cle:
            t[j + 1] = t[j]
            j = j - 1
        t[j + 1] = cle
`,
      tests: [
        { label: 'cas général', setup: 't = [5, 2, 4, 6, 1, 3]\ntri_insertion(t)', expr: 't', expected: '[1, 2, 3, 4, 5, 6]' },
        { label: 'tableau inversé', setup: 't = [4, 3, 2, 1]\ntri_insertion(t)', expr: 't', expected: '[1, 2, 3, 4]' },
        { label: 'doublons', setup: 't = [3, 1, 3, 2]\ntri_insertion(t)', expr: 't', expected: '[1, 2, 3, 3]' },
        { label: 'déjà trié', setup: 't = [1, 2, 3]\ntri_insertion(t)', expr: 't', expected: '[1, 2, 3]' },
        { label: 'vide', setup: 't = []\ntri_insertion(t)', expr: 't', expected: '[]' },
        { label: 'trie en place (ne renvoie rien)', setup: 't = [2, 1]', expr: 'tri_insertion(t)', expected: 'None' },
      ],
      tags: ['tri'],
      hints: ['Tant que `j >= 0` et `t[j] > cle`, décale `t[j]` d’une case vers la droite et diminue `j`.', 'À la fin, la place libre est en `j + 1` : écris-y `cle`.', 'L’ordre des conditions dans `j >= 0 and t[j] > cle` compte : on vérifie l’indice avant de lire `t[j]`.'],
      explanation: 'La boucle `while` décale vers la droite tous les éléments plus grands que la clé, puis la clé est posée dans la case libérée. La condition `j >= 0` est évaluée en premier : si elle est fausse, `t[j]` n’est pas lu (évaluation paresseuse de `and`).',
    },
    {
      kind: 'short', id: 'dichotomie-trace', title: 'Dérouler une dichotomie',
      prompt: 'On applique la recherche dichotomique du cours au tableau trié ci-dessous pour chercher **23**. Combien de valeurs `t[m]` sont examinées (y compris celle où on trouve 23) ?',
      code: py`
t = [2, 5, 8, 12, 16, 23, 38, 56, 72, 91]
#    0  1  2   3   4   5   6   7   8   9
`,
      accept: ['3', 'trois'],
      tags: ['dichotomie'],
      hints: ['Premier tour : g = 0, d = 9, donc m = 4 et t[4] = 16.', '16 < 23, donc g = 5. Recalcule m.'],
      explanation: 'g=0, d=9 → m=4, t[4]=16 < 23 → g=5. g=5, d=9 → m=7, t[7]=56 > 23 → d=6. g=5, d=6 → m=5, t[5]=23 : trouvé. Trois valeurs examinées, contre 6 pour une recherche séquentielle.',
    },
  ],

  playground: {
    starter: py`
# Compter les comparaisons d'un tri par sélection
def tri_selection_compte(t):
    comparaisons = 0
    n = len(t)
    for i in range(n - 1):
        imin = i
        for j in range(i + 1, n):
            comparaisons = comparaisons + 1
            if t[j] < t[imin]:
                imin = j
        t[i], t[imin] = t[imin], t[i]
    return comparaisons

for n in [10, 20, 40, 80]:
    t = list(range(n, 0, -1))
    print(n, tri_selection_compte(t))
`,
    ideas: [
      'Que devient le nombre de comparaisons quand n double ? Compare avec la formule n(n−1)/2.',
      'Instrumente de la même façon le tri par insertion et compare un tableau trié et un tableau inversé.',
      'Instrumente la dichotomie : combien de tours pour 1 000, 1 000 000 éléments ?',
      'Mesure avec `import time` et `time.perf_counter()` le temps d’un tri par sélection pour n = 1 000 puis 2 000.',
    ],
  },

  challenges: [
    {
      kind: 'code', id: 'dichotomie', title: 'Dichotomie efficace',
      prompt: 'Écris `dichotomie(t, x)` qui renvoie un indice de `x` dans la liste **triée** `t`, ou `-1` si `x` est absent.\n\nUn test vérifie l’**efficacité** : sur un tableau de 1 000 éléments, ta fonction ne doit pas lire plus de 12 cases différentes. Une recherche séquentielle (ou `in`, `index`) ne passera donc pas ce test.',
      starter: py`
def dichotomie(t, x):
    """Renvoie un indice de x dans le tableau trié t, -1 si absent."""
    pass
`,
      solution: py`
def dichotomie(t, x):
    """Renvoie un indice de x dans le tableau trié t, -1 si absent."""
    g = 0
    d = len(t) - 1
    while g <= d:
        m = (g + d) // 2
        if t[m] == x:
            return m
        elif t[m] < x:
            g = m + 1
        else:
            d = m - 1
    return -1
`,
      tests: [
        { label: 'présent', expr: 'dichotomie([1, 3, 5, 7, 9, 11], 7)', expected: '3' },
        { label: 'premier élément', expr: 'dichotomie([1, 3, 5, 7, 9, 11], 1)', expected: '0' },
        { label: 'dernier élément', expr: 'dichotomie([1, 3, 5, 7, 9, 11], 11)', expected: '5' },
        { label: 'absent (entre deux valeurs)', expr: 'dichotomie([1, 3, 5, 7, 9, 11], 4)', expected: '-1' },
        { label: 'absent (trop grand)', expr: 'dichotomie([1, 3, 5], 50)', expected: '-1' },
        { label: 'liste vide', expr: 'dichotomie([], 3)', expected: '-1' },
        { label: '1 000 éléments : résultat correct', setup: COMPTEUR, expr: 'dichotomie(T, 1234)', expected: '617' },
        { label: '1 000 éléments : au plus 12 cases lues', setup: COMPTEUR + 'dichotomie(T, 1234)\n', expr: 'len(T.lus) <= 12', expected: 'True' },
        { label: '1 000 éléments : absent, au plus 12 cases lues', setup: COMPTEUR + 'r = dichotomie(T, 1235)\n', expr: '(r, len(T.lus) <= 12)', expected: '(-1, True)' },
      ],
      tags: ['dichotomie', 'cout'],
      hints: ['Utilise deux indices `g` et `d` qui délimitent la zone où `x` peut encore se trouver.', 'Calcule le milieu `m = (g + d) // 2` et compare `t[m]` à `x`.', 'Pour être sûr que la boucle termine, écris `g = m + 1` et `d = m - 1`.'],
      explanation: 'La zone de recherche est divisée par deux à chaque tour : pour 1 000 éléments, au plus 10 tours, donc au plus 10 cases différentes lues. Une recherche séquentielle en lirait jusqu’à 1 000. Le test d’efficacité compte les cases lues grâce à une sous-classe de `list`.',
    },
    {
      kind: 'code', id: 'debug-selection', title: 'Débogage : tri par sélection', debug: true,
      prompt: 'Ce tri par sélection ne trie pas toujours correctement. Lance les tests, déroule l’algorithme à la main sur `[3, 1, 2]` et corrige l’erreur.',
      starter: py`
def tri_selection(t):
    """Trie la liste t en place, par ordre croissant."""
    n = len(t)
    for i in range(n - 1):
        imin = i
        for j in range(i + 1, n):
            if t[j] < t[i]:
                imin = j
        t[i], t[imin] = t[imin], t[i]
`,
      solution: py`
def tri_selection(t):
    """Trie la liste t en place, par ordre croissant."""
    n = len(t)
    for i in range(n - 1):
        imin = i
        for j in range(i + 1, n):
            if t[j] < t[imin]:
                imin = j
        t[i], t[imin] = t[imin], t[i]
`,
      tests: [
        { label: '[3, 1, 2]', setup: 't = [3, 1, 2]\ntri_selection(t)', expr: 't', expected: '[1, 2, 3]' },
        { label: 'cas général', setup: 't = [5, 2, 9, 1, 7]\ntri_selection(t)', expr: 't', expected: '[1, 2, 5, 7, 9]' },
        { label: 'inversé', setup: 't = [4, 3, 2, 1]\ntri_selection(t)', expr: 't', expected: '[1, 2, 3, 4]' },
        { label: 'déjà trié', setup: 't = [1, 2, 3]\ntri_selection(t)', expr: 't', expected: '[1, 2, 3]' },
      ],
      tags: ['tri', 'bugs'],
      hints: ['Sur `[3, 1, 2]`, quelle valeur a `imin` à la fin de la boucle en `j` quand `i = 0` ?', 'On cherche le minimum de la partie non triée : à quoi faut-il comparer `t[j]` ?'],
      explanation: 'La comparaison `t[j] < t[i]` compare à l’élément de départ au lieu du **minimum provisoire** `t[imin]`. Sur `[3, 1, 2]`, `imin` finit sur l’indice de 2 (dernier élément plus petit que 3) et non sur celui de 1. Il faut écrire `t[j] < t[imin]`.',
    },
    {
      kind: 'code', id: 'debug-boucle-infinie', title: 'Débogage : la boucle qui ne s’arrête pas', debug: true,
      prompt: 'Cette fonction indique si `x` est présent dans le tableau trié `t`. Sur certains appels, elle **ne s’arrête jamais** : la plateforme interrompt le programme au bout de quelques secondes. Trouve pourquoi la boucle ne termine pas et corrige-la.',
      starter: py`
def contient(t, x):
    """Renvoie True si x est dans le tableau trié t, False sinon."""
    g = 0
    d = len(t) - 1
    while g <= d:
        m = (g + d) // 2
        if t[m] == x:
            return True
        elif t[m] < x:
            g = m
        else:
            d = m - 1
    return False
`,
      solution: py`
def contient(t, x):
    """Renvoie True si x est dans le tableau trié t, False sinon."""
    g = 0
    d = len(t) - 1
    while g <= d:
        m = (g + d) // 2
        if t[m] == x:
            return True
        elif t[m] < x:
            g = m + 1
        else:
            d = m - 1
    return False
`,
      tests: [
        { label: 'présent au milieu', expr: 'contient([1, 3, 5, 7, 9], 5)', expected: 'True' },
        { label: 'présent à gauche', expr: 'contient([1, 3, 5, 7, 9], 1)', expected: 'True' },
        { label: 'présent à droite', expr: 'contient([1, 3, 5, 7, 9], 9)', expected: 'True' },
        { label: 'absent', expr: 'contient([1, 3, 5, 7, 9], 8)', expected: 'False' },
        { label: 'vide', expr: 'contient([], 8)', expected: 'False' },
      ],
      tags: ['dichotomie', 'bugs', 'terminaison'],
      hints: ['Déroule `contient([1, 3], 3)` à la main : que valent `g`, `d` et `m` à chaque tour ?', 'Quand `g == d - 1`, le milieu `m` vaut `g`. Si l’on fait `g = m`, l’intervalle ne change plus.', 'Le variant `d - g` doit diminuer strictement à chaque tour.'],
      explanation: 'Avec `g = m`, quand `m == g` l’intervalle [g ; d] ne rétrécit plus : le **variant** `d - g` ne diminue pas et la boucle tourne indéfiniment. Puisque `t[m] < x`, on sait que x n’est pas en `m` : on peut écrire `g = m + 1`, et `d - g` diminue alors strictement à chaque tour.',
    },
    {
      kind: 'code', id: 'deuxieme-plus-grand', title: 'Deuxième plus grand',
      prompt: 'Écris `deuxieme_plus_grand(t)` qui renvoie la deuxième plus grande valeur de la liste `t` (qui contient au moins deux éléments), **en un seul parcours** et sans trier. En cas de répétition, la valeur compte plusieurs fois : pour `[5, 5, 3]`, la réponse est 5.',
      starter: py`
def deuxieme_plus_grand(t):
    """Renvoie la deuxième plus grande valeur de t (len(t) >= 2)."""
    pass
`,
      solution: py`
def deuxieme_plus_grand(t):
    """Renvoie la deuxième plus grande valeur de t (len(t) >= 2)."""
    assert len(t) >= 2
    if t[0] >= t[1]:
        premier, second = t[0], t[1]
    else:
        premier, second = t[1], t[0]
    for i in range(2, len(t)):
        if t[i] > premier:
            premier, second = t[i], premier
        elif t[i] > second:
            second = t[i]
    return second
`,
      tests: [
        { label: 'cas général', expr: 'deuxieme_plus_grand([4, 9, 2, 7])', expected: '7' },
        { label: 'maximum au début', expr: 'deuxieme_plus_grand([9, 1, 8])', expected: '8' },
        { label: 'répétition du maximum', expr: 'deuxieme_plus_grand([5, 5, 3])', expected: '5' },
        { label: 'deux éléments', expr: 'deuxieme_plus_grand([1, 2])', expected: '1' },
        { label: 'négatifs', expr: 'deuxieme_plus_grand([-5, -1, -3])', expected: '-3' },
        { label: 'nouveau maximum en dernier', expr: 'deuxieme_plus_grand([3, 1, 2, 10])', expected: '3' },
      ],
      tags: ['parcours'],
      hints: ['Garde deux variables : `premier` (le plus grand vu) et `second`.', 'Initialise-les avec les deux premiers éléments, dans le bon ordre (pas avec 0 : pense aux négatifs).', 'Quand un élément dépasse `premier`, l’ancien `premier` devient `second`.'],
      explanation: 'On maintient l’invariant « `premier` ≥ `second` sont les deux plus grandes valeurs vues jusqu’ici ». Un nouvel élément peut dépasser `premier` (décalage des deux) ou seulement `second`. Un seul parcours : coût linéaire, contre n log n pour un tri.',
    },
  ],

  assessment: [
    {
      kind: 'qcm', id: 'eval-cout-sequentiel', title: 'Coût de la recherche séquentielle',
      prompt: 'Dans le pire cas, combien de comparaisons fait une recherche séquentielle dans un tableau de n éléments ?',
      options: ['1', 'log₂ n environ', 'n', 'n²'],
      answer: 2,
      tags: ['cout', 'recherche'],
      explanation: 'Si la valeur est absente (ou en dernière position), on compare avec les n éléments : coût linéaire.',
    },
    {
      kind: 'qcm', id: 'eval-dicho-precondition', title: 'Condition de la dichotomie',
      prompt: 'Quelle condition est indispensable pour appliquer une recherche dichotomique à un tableau ?',
      options: ['Le tableau est trié', 'Le tableau a une longueur paire', 'Les valeurs sont toutes différentes', 'Le tableau contient la valeur cherchée'],
      answer: 0,
      tags: ['dichotomie'],
      explanation: 'La dichotomie élimine une moitié en comparant au milieu ; ce raisonnement n’est valable que si le tableau est trié.',
    },
    {
      kind: 'short', id: 'eval-dicho-tours', title: 'Nombre de tours',
      prompt: 'Environ combien de comparaisons (au maximum) une dichotomie effectue-t-elle sur un tableau trié d’un million d’éléments ? Donne un entier.',
      accept: ['20', '21'],
      tags: ['dichotomie', 'cout'],
      explanation: '2²⁰ = 1 048 576 ≥ 1 000 000 : il faut environ log₂(10⁶) ≈ 20 divisions par deux.',
    },
    {
      kind: 'qcm', id: 'eval-selection-etat', title: 'Dérouler un tri par sélection',
      prompt: 'On trie `[7, 4, 9, 1]` par sélection (cours). Quel est l’état du tableau après le **premier** tour de la boucle externe (i = 0) ?',
      options: ['`[4, 7, 9, 1]`', '`[1, 4, 9, 7]`', '`[1, 7, 4, 9]`', '`[4, 7, 1, 9]`'],
      answer: 1,
      tags: ['tri'],
      explanation: 'Le minimum de tout le tableau est 1 (indice 3) : on l’échange avec t[0] = 7. On obtient `[1, 4, 9, 7]`.',
    },
    {
      kind: 'qcm', id: 'eval-insertion-best', title: 'Meilleur cas du tri par insertion',
      prompt: 'Pour un tableau **déjà trié** de n éléments, le tri par insertion effectue :',
      options: ['n − 1 comparaisons', 'n(n−1)/2 comparaisons', 'log₂ n comparaisons', 'aucune comparaison'],
      answer: 0,
      tags: ['tri', 'cout'],
      explanation: 'Chaque clé est comparée une seule fois à son voisin de gauche, déjà plus petit : la boucle `while` s’arrête aussitôt. Soit n − 1 comparaisons, coût linéaire.',
    },
    {
      kind: 'qcm', id: 'eval-variant', title: 'Variant de boucle',
      prompt: 'À quoi sert un **variant** de boucle ?',
      options: ['À prouver que la boucle se termine', 'À prouver que le résultat est correct', 'À accélérer la boucle', 'À compter les comparaisons'],
      answer: 0,
      tags: ['terminaison'],
      explanation: 'Un variant est un entier positif qui diminue strictement à chaque tour : il ne peut pas diminuer indéfiniment, donc la boucle termine. La correction se prouve avec un **invariant**.',
    },
    {
      kind: 'qcm', id: 'eval-invariant', title: 'Invariant du tri par insertion',
      prompt: 'Quel est un invariant de la boucle externe du tri par insertion (au début du tour i) ?',
      options: ['`t[i:]` est trié', '`t[0:i]` est trié', '`t[i]` est le minimum du tableau', 'Le tableau est trié'],
      answer: 1,
      tags: ['tri', 'terminaison'],
      explanation: 'Au début du tour i, les i premiers éléments `t[0:i]` sont triés (mais pas forcément à leur place définitive, contrairement au tri par sélection).',
    },
    {
      kind: 'code', id: 'eval-est-trie', title: 'Tableau trié ?',
      prompt: 'Écris `est_trie(t)` qui renvoie `True` si la liste `t` est triée par ordre croissant (au sens large), `False` sinon.',
      starter: py`
def est_trie(t):
    """Renvoie True si t est triée par ordre croissant, False sinon."""
    pass
`,
      solution: py`
def est_trie(t):
    """Renvoie True si t est triée par ordre croissant, False sinon."""
    for i in range(len(t) - 1):
        if t[i] > t[i + 1]:
            return False
    return True
`,
      tests: [
        { label: 'trié', expr: 'est_trie([1, 2, 2, 5])', expected: 'True' },
        { label: 'non trié', expr: 'est_trie([1, 3, 2])', expected: 'False' },
        { label: 'désordre à la fin', expr: 'est_trie([1, 2, 3, 0])', expected: 'False' },
        { label: 'vide', expr: 'est_trie([])', expected: 'True' },
        { label: 'un élément', expr: 'est_trie([4])', expected: 'True' },
      ],
      tags: ['parcours', 'tri'],
      explanation: 'On compare chaque élément à son voisin de droite ; on s’arrête à `len(t) - 1` pour ne pas déborder (`t[i + 1]`). Une liste vide ou à un élément est triée.',
    },
  ],

  history: 'Le mot « algorithme » vient du nom du savant persan al-Khwârizmî (IXe siècle). La recherche dichotomique est décrite dans une publication dès 1946 par John Mauchly, l’un des concepteurs de l’ENIAC ; pourtant, écrire une version sans erreur pour toutes les tailles de tableau s’est révélé étonnamment délicat, ce que Donald Knuth souligne dans « The Art of Computer Programming ».',
}
