// Diagnostic (not graded). Tags are station ids so that weak tags map to stations.
import type { CodeExercise, QcmExercise } from '../domain/types.ts'
import { py } from './helpers.ts'

export const DIAG_UNKNOWN = 'Je ne sais pas'

/** Labels for tags that are not station ids. */
export const EXTRA_TAG_LABELS: Record<string, string> = {
  representation: 'Représentation des données (Première)',
}

export const DIAGNOSTIC_QCM: QcmExercise[] = [
  {
    kind: 'qcm', id: 'div-mod', title: 'Division entière et reste',
    prompt: 'Que valent `17 // 5` et `17 % 5` ?',
    options: ['3 et 2', '3,4 et 0', '2 et 3', '3 et 0,4'],
    answer: 0,
    tags: ['python-bases'],
    explanation: '17 = 5 × 3 + 2 : `//` donne le quotient entier 3 et `%` le reste 2.',
  },
  {
    kind: 'qcm', id: 'sans-return', title: 'Fonction sans return',
    prompt: 'Que vaut `r` après ce code ?',
    code: py`
def f(x):
    y = x + 1

r = f(3)
`,
    options: ['4', '3', '`None`', 'Une erreur'],
    answer: 2,
    tags: ['python-bases'],
    explanation: 'Sans `return`, une fonction renvoie `None`.',
  },
  {
    kind: 'qcm', id: 'range', title: 'Bornes de range',
    prompt: 'Quelles valeurs prend `i` dans `for i in range(1, 5):` ?',
    options: ['1, 2, 3, 4, 5', '1, 2, 3, 4', '0, 1, 2, 3, 4', '2, 3, 4, 5'],
    answer: 1,
    tags: ['python-bases'],
    explanation: '`range(1, 5)` va de 1 inclus à 5 exclu.',
  },
  {
    kind: 'qcm', id: 'flottants', title: 'Égalité de flottants',
    prompt: 'Que vaut `0.1 + 0.2 == 0.3` en Python ?',
    options: ['`True`', '`False`', 'Une erreur', '`0.3`'],
    answer: 1,
    tags: ['python-bases'],
    explanation: 'Les flottants sont des valeurs approchées en binaire : `0.1 + 0.2` vaut `0.30000000000000004`.',
  },
  {
    kind: 'qcm', id: 'keyerror', title: 'Clé absente',
    prompt: 'Avec `d = {"a": 1}`, que provoque `d["b"]` ?',
    options: ['Renvoie `None`', 'Renvoie 0', 'Lève une erreur `KeyError`', 'Crée la clé `"b"`'],
    answer: 2,
    tags: ['tables-dicts'],
    explanation: 'Lire une clé absente lève `KeyError` ; on peut tester `"b" in d` ou utiliser `d.get("b")`.',
  },
  {
    kind: 'qcm', id: 'tuple', title: 'Tuples',
    prompt: 'Avec `p = (2, 3)`, que provoque `p[0] = 5` ?',
    options: ['`p` devient `(5, 3)`', '`p` devient `(5, 2, 3)`', 'Une erreur, car un tuple n’est pas modifiable', 'Rien'],
    answer: 2,
    tags: ['tables-dicts'],
    explanation: 'Un tuple est immuable : l’affectation d’un élément lève `TypeError`.',
  },
  {
    kind: 'qcm', id: 'cout-lineaire', title: 'Coût d’une recherche séquentielle',
    prompt: 'Une recherche séquentielle dans un tableau de n éléments fait, dans le pire cas, un nombre de comparaisons de l’ordre de :',
    options: ['1', 'log₂ n', 'n', 'n²'],
    answer: 2,
    tags: ['recherche-tri'],
    explanation: 'On peut devoir examiner tous les éléments : coût linéaire.',
  },
  {
    kind: 'qcm', id: 'dicho-trie', title: 'Recherche dichotomique',
    prompt: 'La recherche dichotomique nécessite que le tableau soit :',
    options: ['de taille paire', 'trié', 'sans doublons', 'de petite taille'],
    answer: 1,
    tags: ['recherche-tri'],
    explanation: 'On élimine une moitié en comparant au milieu : cela n’a de sens que si le tableau est trié.',
  },
  {
    kind: 'qcm', id: 'factorielle', title: 'Fonction récursive',
    prompt: 'Que renvoie `fact(4)` ?',
    code: py`
def fact(n):
    if n == 0:
        return 1
    return n * fact(n - 1)
`,
    options: ['4', '10', '24', 'La fonction ne s’arrête pas'],
    answer: 2,
    tags: ['recursivite'],
    explanation: '`fact(4) = 4 × 3 × 2 × 1 × fact(0) = 24`.',
  },
  {
    kind: 'qcm', id: 'cas-de-base', title: 'Cas de base manquant',
    prompt: 'Que se passe-t-il à l’appel `g(3)` ?',
    code: py`
def g(n):
    return n + g(n - 1)
`,
    options: ['Renvoie 6', 'Renvoie 0', 'Erreur `RecursionError` : trop d’appels récursifs', 'Renvoie `None`'],
    answer: 2,
    tags: ['recursivite'],
    explanation: 'Il n’y a pas de cas de base : les appels ne s’arrêtent jamais et Python finit par lever `RecursionError`.',
  },
  {
    kind: 'qcm', id: 'pile', title: 'Pile',
    prompt: 'On empile successivement A, B puis C sur une pile vide, puis on dépile une fois. Quel élément obtient-on ?',
    options: ['A', 'B', 'C', 'On ne peut pas savoir'],
    answer: 2,
    tags: ['piles-files'],
    explanation: 'Une pile est LIFO (dernier entré, premier sorti) : on récupère C.',
  },
  {
    kind: 'qcm', id: 'file', title: 'File',
    prompt: 'On enfile successivement A, B puis C dans une file vide, puis on défile une fois. Quel élément obtient-on ?',
    options: ['A', 'B', 'C', 'On ne peut pas savoir'],
    answer: 0,
    tags: ['piles-files'],
    explanation: 'Une file est FIFO (premier entré, premier sorti) : on récupère A.',
  },
  {
    kind: 'qcm', id: 'abr-infixe', title: 'Arbre binaire de recherche',
    prompt: 'Dans quel ordre un parcours **infixe** d’un arbre binaire de recherche donne-t-il les clés ?',
    options: ['Dans l’ordre croissant', 'Dans l’ordre d’insertion', 'Niveau par niveau', 'Dans un ordre quelconque'],
    answer: 0,
    tags: ['abr'],
    explanation: 'Infixe = sous-arbre gauche, racine, sous-arbre droit. Dans un ABR, les clés à gauche sont plus petites et à droite plus grandes : on obtient l’ordre croissant.',
  },
  {
    kind: 'qcm', id: 'matrice-symetrique', title: 'Matrice d’adjacence',
    prompt: 'La matrice d’adjacence d’un graphe **non orienté** est toujours :',
    options: ['symétrique', 'remplie de 1', 'triangulaire', 'carrée de taille 2'],
    answer: 0,
    tags: ['graphes'],
    explanation: 'Une arête entre i et j relie aussi j à i : `M[i][j] == M[j][i]`.',
  },
  {
    kind: 'qcm', id: 'sql-where', title: 'Requête SQL',
    prompt: 'Dans une requête SQL, quelle clause sélectionne les **lignes** qui vérifient une condition ?',
    options: ['`SELECT`', '`FROM`', '`WHERE`', '`ORDER BY`'],
    answer: 2,
    tags: ['sql-bases'],
    explanation: '`WHERE` filtre les lignes ; `SELECT` choisit les colonnes ; `ORDER BY` trie.',
  },
  {
    kind: 'qcm', id: 'cle-etrangere', title: 'Clé étrangère',
    prompt: 'Dans une base de données relationnelle, une **clé étrangère** :',
    options: [
      'identifie de façon unique chaque ligne de sa table',
      'fait référence à la clé primaire d’une autre table',
      'chiffre les données',
      'trie la table',
    ],
    answer: 1,
    tags: ['modele-relationnel'],
    explanation: 'Une clé étrangère référence la clé primaire d’une autre relation (contrainte de référence). C’est la clé primaire qui identifie chaque ligne.',
  },
  {
    kind: 'qcm', id: 'tcp', title: 'Protocole TCP',
    prompt: 'Comment le protocole TCP s’assure-t-il que les données sont bien arrivées ?',
    options: [
      'Il envoie chaque paquet deux fois',
      'Le destinataire renvoie des accusés de réception ; sans accusé, l’émetteur renvoie',
      'Il chiffre les paquets',
      'Il choisit toujours le chemin le plus court',
    ],
    answer: 1,
    tags: ['reseaux'],
    explanation: 'TCP numérote les données et attend des accusés de réception ; les données non acquittées sont renvoyées.',
  },
  {
    kind: 'qcm', id: 'rip', title: 'Routage RIP',
    prompt: 'Pour choisir une route, le protocole RIP minimise :',
    options: ['le nombre de sauts (routeurs traversés)', 'le coût lié au débit des liaisons', 'la distance en kilomètres', 'le nombre de paquets'],
    answer: 0,
    tags: ['routage'],
    explanation: 'RIP compte les sauts ; OSPF utilise un coût qui dépend du débit des liaisons.',
  },
  {
    kind: 'qcm', id: 'processus', title: 'Processus',
    prompt: 'Qu’est-ce qu’un processus ?',
    options: [
      'Un fichier exécutable stocké sur le disque',
      'Un programme en cours d’exécution, géré par le système d’exploitation',
      'Un composant du processeur',
      'Un algorithme de tri',
    ],
    answer: 1,
    tags: ['os-processus'],
    explanation: 'Le programme est le fichier ; le processus est une instance de ce programme en cours d’exécution, avec sa mémoire et son état.',
  },
  {
    kind: 'qcm', id: 'cles-asymetriques', title: 'Chiffrement asymétrique',
    prompt: 'Pour envoyer un message chiffré à Bob avec un chiffrement asymétrique, Alice utilise :',
    options: ['la clé privée de Bob', 'la clé publique de Bob', 'sa propre clé privée', 'aucune clé'],
    answer: 1,
    tags: ['securisation'],
    explanation: 'On chiffre avec la clé **publique** du destinataire ; seul Bob, qui possède la clé privée associée, peut déchiffrer.',
  },
  {
    kind: 'qcm', id: 'binaire', title: 'Binaire',
    prompt: 'Quelle est la valeur décimale du nombre binaire `1011` ?',
    options: ['11', '13', '1011', '7'],
    answer: 0,
    tags: ['representation'],
    explanation: '1×8 + 0×4 + 1×2 + 1×1 = 11.',
  },
]

export const DIAGNOSTIC_CODE: CodeExercise[] = [
  {
    kind: 'code', id: 'est-pair', title: 'est_pair',
    prompt: 'Écris `est_pair(n)` qui renvoie `True` si l’entier `n` est pair, `False` sinon.',
    starter: py`
def est_pair(n):
    pass
`,
    solution: py`
def est_pair(n):
    return n % 2 == 0
`,
    tests: [
      { label: 'est_pair(10)', expr: 'est_pair(10)', expected: 'True' },
      { label: 'est_pair(7)', expr: 'est_pair(7)', expected: 'False' },
      { label: 'est_pair(0)', expr: 'est_pair(0)', expected: 'True' },
    ],
    tags: ['python-bases'],
    explanation: '`n % 2 == 0` est vrai exactement pour les entiers pairs.',
  },
  {
    kind: 'code', id: 'somme-positifs', title: 'somme_positifs',
    prompt: 'Écris `somme_positifs(t)` qui renvoie la somme des éléments **strictement positifs** de la liste de nombres `t` (0 si aucun).',
    starter: py`
def somme_positifs(t):
    pass
`,
    solution: py`
def somme_positifs(t):
    s = 0
    for x in t:
        if x > 0:
            s = s + x
    return s
`,
    tests: [
      { label: 'somme_positifs([3, -2, 5])', expr: 'somme_positifs([3, -2, 5])', expected: '8' },
      { label: 'que des négatifs', expr: 'somme_positifs([-1, -4])', expected: '0' },
      { label: 'liste vide', expr: 'somme_positifs([])', expected: '0' },
    ],
    tags: ['python-bases'],
    explanation: 'Accumulateur initialisé à 0, et on n’ajoute que les éléments `x > 0`.',
  },
  {
    kind: 'code', id: 'debug-maximum', title: 'Débogage : maximum', debug: true,
    prompt: 'Cette fonction doit renvoyer le plus grand élément d’une liste non vide. Elle semble marcher… sauf dans certains cas. Trouve et corrige le bug.',
    starter: py`
def maximum(t):
    m = 0
    for x in t:
        if x > m:
            m = x
    return m
`,
    solution: py`
def maximum(t):
    m = t[0]
    for x in t:
        if x > m:
            m = x
    return m
`,
    tests: [
      { label: 'maximum([3, 8, 1])', expr: 'maximum([3, 8, 1])', expected: '8' },
      { label: 'que des négatifs', expr: 'maximum([-5, -2, -9])', expected: '-2' },
      { label: 'un seul élément négatif', expr: 'maximum([-7])', expected: '-7' },
    ],
    tags: ['python-bases'],
    explanation: 'Initialiser `m` à 0 donne un résultat faux si tous les nombres sont négatifs. Il faut partir d’un élément de la liste : `m = t[0]`.',
  },
]

export const DIAGNOSTIC_QUESTIONS = [...DIAGNOSTIC_QCM, ...DIAGNOSTIC_CODE]
