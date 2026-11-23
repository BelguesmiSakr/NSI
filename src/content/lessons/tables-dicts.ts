import type { Lesson } from '../../domain/types.ts'
import { py } from '../helpers.ts'

// Shared neutral dataset for tests (films).
const FILMS = py`
FILMS = [
    {"titre": "Le Voyage", "genre": "aventure", "annee": 2019, "note": 7.5},
    {"titre": "Nuit Blanche", "genre": "policier", "annee": 2011, "note": 6.0},
    {"titre": "Les Étoiles", "genre": "science-fiction", "annee": 2023, "note": 8.0},
    {"titre": "Le Retour", "genre": "aventure", "annee": 2007, "note": 5.5},
    {"titre": "Orbite", "genre": "science-fiction", "annee": 2015, "note": 9.0},
]
`

export const tablesDicts: Lesson = {
  id: 'tables-dicts',

  objectives: [
    'Utiliser un tuple pour regrouper des valeurs et pour renvoyer plusieurs résultats.',
    'Créer, lire, modifier et parcourir un dictionnaire (`keys()`, `values()`, `items()`), et éviter `KeyError`.',
    'Représenter une table de données par une liste de dictionnaires.',
    'Filtrer, agréger (moyenne, comptage) et trier une table selon un champ.',
    'Lire des données CSV avec `csv.DictReader` et fusionner deux tables sur une clé.',
  ],

  intro: [
    { t: 'p', text: 'Un **dictionnaire** fonctionne comme un répertoire de téléphone : on cherche par le **nom** (la clé), pas par la position. Une **table** de données, c’est un classeur dont chaque ligne est une fiche : en Python, une liste de dictionnaires qui ont tous les mêmes clés.' },
    { t: 'p', text: 'Un **tuple** est un petit paquet de valeurs fermé une fois pour toutes, comme une date `(25, 11, 2026)` : on peut le lire, pas le modifier.' },
    { t: 'callout', tone: 'info', title: 'Au bac', text: 'Les sujets pratiques manipulent très souvent une table (liste de dictionnaires) : filtrer selon un critère, calculer une moyenne, compter des effectifs, trier. Ce sont exactement les gestes de cette station.' },
  ],

  course: [
    { t: 'h', text: '1. Tuples' },
    { t: 'code', code: py`
date = (25, 11, 2026)
date[0]               # 25
jour, mois, annee = date   # déballage (unpacking)
date[0] = 26          # TypeError : un tuple est immuable
` },
    { t: 'p', text: 'Une fonction peut renvoyer **plusieurs valeurs** sous la forme d’un tuple :' },
    { t: 'code', code: py`
def min_max(t):
    """Renvoie le couple (minimum, maximum) de la liste non vide t."""
    return min(t), max(t)

petit, grand = min_max([4, 9, 1])   # petit = 1, grand = 9
` },

    { t: 'h', text: '2. Dictionnaires' },
    { t: 'code', code: py`
eleve = {"nom": "Lina", "note": 14}
eleve["note"]            # 14 : lecture par clé
eleve["note"] = 15       # modification
eleve["classe"] = "T2"   # ajout d'une nouvelle clé
"age" in eleve           # False : tester avant de lire
eleve["age"]             # KeyError : la clé n'existe pas
eleve.get("age", 0)      # 0 : valeur par défaut, pas d'erreur
` },
    { t: 'code', code: py`
for cle in eleve.keys():          # ou simplement : for cle in eleve
    print(cle)
for valeur in eleve.values():
    print(valeur)
for cle, valeur in eleve.items():
    print(cle, "→", valeur)
` },
    { t: 'callout', tone: 'tip', title: 'Liste ou dictionnaire ?', text: 'Chercher une valeur dans une liste demande de la parcourir (coût proportionnel à sa longueur). Accéder à `d[cle]` dans un dictionnaire se fait en temps quasi constant, quelle que soit sa taille.' },
    { t: 'p', text: 'Les clés doivent être **immuables** (nombres, chaînes, tuples) : une liste ne peut pas servir de clé.' },

    { t: 'h', text: '3. Une table = une liste de dictionnaires' },
    { t: 'code', code: py`
eleves = [
    {"nom": "Lina", "classe": "T1", "note": 14},
    {"nom": "Hugo", "classe": "T2", "note": 9},
    {"nom": "Sami", "classe": "T1", "note": 17},
]
eleves[1]["nom"]     # "Hugo" : ligne 1, colonne "nom"
` },
    { t: 'p', text: 'Chaque dictionnaire est un **enregistrement** (une ligne) ; chaque clé est un **champ** (une colonne), aussi appelé **descripteur**.' },

    { t: 'h', text: '4. Filtrer et agréger' },
    { t: 'code', code: py`
# Filtrer : les élèves de T1
t1 = [e for e in eleves if e["classe"] == "T1"]

# Agréger : moyenne des notes de T1, None si aucun élève ne correspond
def moyenne_notes(table, classe):
    total = 0
    n = 0
    for e in table:
        if e["classe"] == classe:
            total = total + e["note"]
            n = n + 1
    if n == 0:
        return None
    return total / n
` },
    { t: 'callout', tone: 'warn', text: 'Toujours prévoir le cas où **aucune ligne** ne correspond : sans le test `n == 0`, on obtiendrait `ZeroDivisionError`.' },

    { t: 'h', text: '5. Compter par valeur (effectifs)' },
    { t: 'code', code: py`
def effectifs_par_classe(table):
    compte = {}
    for e in table:
        c = e["classe"]
        if c in compte:
            compte[c] = compte[c] + 1
        else:
            compte[c] = 1
    return compte

effectifs_par_classe(eleves)   # {"T1": 2, "T2": 1}
` },

    { t: 'h', text: '6. Trier une table selon un champ' },
    { t: 'p', text: 'Python ne sait pas comparer deux dictionnaires. On indique à `sorted` **quel champ** utiliser grâce au paramètre `key`, qui reçoit une fonction :' },
    { t: 'code', code: py`
def cle_note(e):
    return e["note"]

par_note = sorted(eleves, key=cle_note)                  # croissant
par_note_desc = sorted(eleves, key=cle_note, reverse=True)  # décroissant
` },
    { t: 'p', text: '`sorted` renvoie une **nouvelle** liste ; `liste.sort(key=...)` trie la liste **en place** et renvoie `None`.' },

    { t: 'h', text: '7. Repérer des doublons' },
    { t: 'code', code: py`
def doublons(noms):
    vus = {}
    en_double = []
    for nom in noms:
        if nom in vus and nom not in en_double:
            en_double.append(nom)
        vus[nom] = True
    return en_double
` },

    { t: 'h', text: '8. Lire un fichier CSV' },
    { t: 'p', text: 'Le module `csv` lit un texte CSV ligne par ligne. `csv.DictReader` utilise la première ligne comme noms de champs et produit un dictionnaire par ligne. Attention : **toutes les valeurs lues sont des chaînes**.' },
    { t: 'code', code: py`
import csv, io

texte = """nom;classe;note
Lina;T1;14
Hugo;T2;9"""

lecteur = csv.DictReader(io.StringIO(texte), delimiter=";")
table = []
for ligne in lecteur:
    ligne["note"] = int(ligne["note"])   # conversion indispensable
    table.append(ligne)
`, caption: 'Avec un vrai fichier : `with open("eleves.csv", encoding="utf-8") as f: lecteur = csv.DictReader(f, delimiter=";")`.' },

    { t: 'h', text: '9. Fusionner deux tables sur une clé' },
    { t: 'code', code: py`
classes = [{"classe": "T1", "prof": "Mme Diallo"}, {"classe": "T2", "prof": "M. Petit"}]

prof_de = {}
for c in classes:                      # index : classe -> prof
    prof_de[c["classe"]] = c["prof"]

fusion = []
for e in eleves:
    ligne = dict(e)                    # copie pour ne pas modifier eleves
    ligne["prof"] = prof_de[e["classe"]]
    fusion.append(ligne)
`, caption: 'Construire d’abord un dictionnaire d’index évite de reparcourir la seconde table pour chaque ligne.' },
  ],

  definitions: [
    { term: 'Tuple', def: 'Séquence **immuable** de valeurs, notée entre parenthèses : `(1, "a")`.' },
    { term: 'Déballage', def: 'Affectation simultanée des éléments d’un tuple à plusieurs variables : `a, b = (1, 2)`.' },
    { term: 'Dictionnaire', def: 'Ensemble de couples clé → valeur ; on accède à une valeur par sa clé : `d[cle]`.' },
    { term: 'Clé', def: 'Identifiant (immuable et unique) d’une entrée d’un dictionnaire.' },
    { term: '`KeyError`', def: 'Erreur levée en lisant `d[cle]` quand la clé n’existe pas.' },
    { term: 'Table', def: 'Ensemble d’enregistrements ayant les mêmes champs ; en Python, une liste de dictionnaires.' },
    { term: 'Enregistrement', def: 'Une ligne d’une table (un dictionnaire).' },
    { term: 'Champ (descripteur)', def: 'Une colonne d’une table (une clé commune à tous les enregistrements).' },
    { term: 'CSV', def: 'Format texte où chaque ligne est un enregistrement et les champs sont séparés par un caractère (`,` ou `;`).' },
    { term: 'Fusion (jointure)', def: 'Construction d’une table qui combine deux tables ayant un champ commun.' },
  ],

  retenir: [
    'Un tuple est immuable ; il sert à regrouper des valeurs et à renvoyer plusieurs résultats.',
    'On lit un dictionnaire par clé ; on teste `cle in d` (ou on utilise `d.get`) pour éviter `KeyError`.',
    '`keys()`, `values()`, `items()` permettent de parcourir un dictionnaire.',
    'Une table est une liste de dictionnaires ; on la parcourt avec `for ligne in table`.',
    'Une moyenne filtrée doit gérer le cas « aucune ligne » (renvoyer `None`).',
    'Pour compter par valeur : un dictionnaire de compteurs, initialisé à 1 la première fois.',
    'Pour trier une table : `sorted(table, key=une_fonction)` ; `sort` trie en place et renvoie `None`.',
    'Les valeurs lues dans un CSV sont des chaînes : convertir avec `int` ou `float`.',
  ],

  visuals: [
    { t: 'p', text: 'La même table vue de deux façons : comme un tableau à lignes et colonnes, et comme le code Python qui la représente. Survole ou sélectionne une cellule pour voir l’expression qui y accède.' },
    { t: 'visual', id: 'table-dicts-eleves', caption: 'Table ↔ liste de dictionnaires : `table[i]["champ"]` désigne la cellule de la ligne `i` et de la colonne `champ`.' },
  ],

  guided: [
    {
      kind: 'qcm', id: 'tuple-immuable', title: 'Un tuple est-il modifiable ?',
      prompt: 'Que se passe-t-il à l’exécution de ce code ?',
      code: py`
point = (3, 4)
point[0] = 5
`,
      options: ['`point` vaut `(5, 4)`', '`point` vaut `(3, 4, 5)`', 'Une erreur `TypeError`', 'Une erreur `IndexError`'],
      answer: 2,
      tags: ['tuples'],
      explanation: 'Un tuple est immuable : `point[0] = 5` lève `TypeError: \'tuple\' object does not support item assignment`. Pour « changer » un tuple, on en crée un nouveau : `point = (5, point[1])`.',
    },
    {
      kind: 'code', id: 'echanger', title: 'Échanger un couple',
      prompt: 'Écris `echanger(couple)` qui reçoit un tuple de deux valeurs `(a, b)` et renvoie le tuple `(b, a)`.',
      starter: py`
def echanger(couple):
    """Renvoie le couple avec ses deux éléments inversés."""
    pass
`,
      solution: py`
def echanger(couple):
    """Renvoie le couple avec ses deux éléments inversés."""
    a, b = couple
    return (b, a)
`,
      tests: [
        { label: 'echanger((1, 2)) vaut (2, 1)', expr: 'echanger((1, 2))', expected: '(2, 1)' },
        { label: 'avec des chaînes', expr: 'echanger(("nom", "Lina"))', expected: '("Lina", "nom")' },
        { label: 'valeurs égales', expr: 'echanger((7, 7))', expected: '(7, 7)' },
        { label: 'renvoie bien un tuple', expr: 'type(echanger((1, 2))) == tuple', expected: 'True' },
      ],
      tags: ['tuples'],
      hints: ['Déballe le couple : `a, b = couple`.', 'Renvoie `(b, a)`.'],
      explanation: 'Le déballage `a, b = couple` récupère les deux éléments ; `return (b, a)` construit un nouveau tuple (on ne peut pas modifier l’ancien).',
    },
    {
      kind: 'code', id: 'compter-mots', title: 'Compter les mots',
      prompt: 'Écris `compter(mots)` qui reçoit une liste de chaînes et renvoie un dictionnaire associant à chaque mot son nombre d’apparitions.\n\nExemple : `compter(["chat", "chien", "chat"])` renvoie `{"chat": 2, "chien": 1}`.',
      starter: py`
def compter(mots):
    """Renvoie un dictionnaire mot -> nombre d'apparitions."""
    resultat = {}
    # à compléter
    return resultat
`,
      solution: py`
def compter(mots):
    """Renvoie un dictionnaire mot -> nombre d'apparitions."""
    resultat = {}
    for m in mots:
        if m in resultat:
            resultat[m] = resultat[m] + 1
        else:
            resultat[m] = 1
    return resultat
`,
      tests: [
        { label: 'exemple de l’énoncé', expr: 'compter(["chat", "chien", "chat"])', expected: '{"chat": 2, "chien": 1}' },
        { label: 'liste vide', expr: 'compter([])', expected: '{}' },
        { label: 'un seul mot répété', expr: 'compter(["a", "a", "a"])', expected: '{"a": 3}' },
      ],
      tags: ['dictionnaires'],
      hints: ['Parcours la liste ; pour chaque mot, regarde s’il est déjà une clé du dictionnaire.', 'Si oui, ajoute 1 ; sinon, crée la clé avec la valeur 1.'],
      explanation: 'Schéma du dictionnaire de compteurs. Le test `if m in resultat` évite le `KeyError` lors de la première apparition. On peut aussi écrire `resultat[m] = resultat.get(m, 0) + 1`.',
    },
    {
      kind: 'code', id: 'moyenne-classe', title: 'Moyenne d’une classe',
      prompt: 'Une classe est représentée par une liste de dictionnaires de la forme `{"nom": ..., "note": ...}`. Écris `moyenne_classe(eleves)` qui renvoie la moyenne des notes, ou `None` si la liste est vide.',
      starter: py`
def moyenne_classe(eleves):
    """Renvoie la moyenne des notes, None si eleves est vide."""
    pass
`,
      solution: py`
def moyenne_classe(eleves):
    """Renvoie la moyenne des notes, None si eleves est vide."""
    if len(eleves) == 0:
        return None
    total = 0
    for e in eleves:
        total = total + e["note"]
    return total / len(eleves)
`,
      tests: [
        { label: 'trois élèves', expr: 'moyenne_classe([{"nom": "A", "note": 10}, {"nom": "B", "note": 14}, {"nom": "C", "note": 18}])', expected: '14' },
        { label: 'un élève', expr: 'moyenne_classe([{"nom": "A", "note": 12.5}])', expected: '12.5' },
        { label: 'classe vide', expr: 'moyenne_classe([])', expected: 'None' },
      ],
      tags: ['tables', 'agregation'],
      hints: ['Commence par traiter le cas de la liste vide.', 'Additionne `e["note"]` pour chaque élève `e`.'],
      explanation: 'On accumule les notes (`e["note"]`) puis on divise par le nombre d’élèves. Le cas vide est traité en premier pour éviter une division par zéro.',
    },
    {
      kind: 'code', id: 'admis', title: 'Liste des admis',
      prompt: 'Écris `admis(eleves, seuil)` qui renvoie la liste des **noms** des élèves dont la note est supérieure ou égale à `seuil`, dans l’ordre de la table.',
      starter: py`
def admis(eleves, seuil):
    """Renvoie les noms des élèves ayant une note >= seuil."""
    pass
`,
      solution: py`
def admis(eleves, seuil):
    """Renvoie les noms des élèves ayant une note >= seuil."""
    return [e["nom"] for e in eleves if e["note"] >= seuil]
`,
      tests: [
        { label: 'seuil 10', setup: 'T = [{"nom": "Lina", "note": 14}, {"nom": "Hugo", "note": 9}, {"nom": "Sami", "note": 10}]', expr: 'admis(T, 10)', expected: '["Lina", "Sami"]' },
        { label: 'personne', setup: 'T = [{"nom": "Hugo", "note": 9}]', expr: 'admis(T, 10)', expected: '[]' },
        { label: 'table vide', expr: 'admis([], 10)', expected: '[]' },
      ],
      tags: ['tables', 'filtrage'],
      hints: ['Le seuil est inclus : utilise `>=`.', 'Ajoute `e["nom"]` (et non `e`) à la liste résultat.'],
      explanation: 'C’est un **filtre** suivi d’une **projection** (on ne garde que le champ `nom`). En compréhension : `[e["nom"] for e in eleves if e["note"] >= seuil]`. Le test avec la note 10 vérifie que le seuil est bien inclus.',
    },
  ],

  playground: {
    starter: py`
import csv, io

texte = """titre;genre;note
Le Voyage;aventure;7.5
Orbite;science-fiction;9.0
Le Retour;aventure;5.5"""

films = []
for ligne in csv.DictReader(io.StringIO(texte), delimiter=";"):
    ligne["note"] = float(ligne["note"])
    films.append(ligne)

for f in films:
    print(f["titre"], "→", f["note"])
`,
    ideas: [
      'Affiche uniquement les films d’aventure.',
      'Calcule la note moyenne de tous les films.',
      'Trie les films par note décroissante avec `sorted` et une fonction clé.',
      'Retire la conversion `float(...)` et essaie de trier : que se passe-t-il pour une note comme `10.0` ?',
    ],
  },

  challenges: [
    {
      kind: 'code', id: 'note-moyenne', title: 'Note moyenne filtrée',
      prompt: 'La table `films` est une liste de dictionnaires avec les champs `"titre"`, `"genre"`, `"annee"` et `"note"`.\n\nÉcris `note_moyenne(films, champ, valeur)` qui renvoie la moyenne des notes des films pour lesquels `film[champ] == valeur`, ou `None` si aucun film ne correspond.\n\nExemple : `note_moyenne(FILMS, "genre", "aventure")` vaut `6.5`.',
      starter: py`
def note_moyenne(films, champ, valeur):
    """Moyenne des notes des films dont le champ vaut valeur, None si aucun."""
    pass
`,
      solution: py`
def note_moyenne(films, champ, valeur):
    """Moyenne des notes des films dont le champ vaut valeur, None si aucun."""
    total = 0
    n = 0
    for f in films:
        if f[champ] == valeur:
            total = total + f["note"]
            n = n + 1
    if n == 0:
        return None
    return total / n
`,
      tests: [
        { label: 'genre aventure', setup: FILMS, expr: 'note_moyenne(FILMS, "genre", "aventure")', expected: '6.5' },
        { label: 'genre science-fiction', setup: FILMS, expr: 'note_moyenne(FILMS, "genre", "science-fiction")', expected: '8.5' },
        { label: 'filtre sur l’année', setup: FILMS, expr: 'note_moyenne(FILMS, "annee", 2011)', expected: '6.0' },
        { label: 'aucun film : None', setup: FILMS, expr: 'note_moyenne(FILMS, "genre", "comédie")', expected: 'None' },
        { label: 'table vide : None', expr: 'note_moyenne([], "genre", "aventure")', expected: 'None' },
      ],
      tags: ['tables', 'agregation', 'filtrage'],
      hints: ['Le nom du champ est une variable : écris `f[champ]`, pas `f["champ"]`.', 'Compte les films retenus pour pouvoir diviser, et renvoie `None` si ce compte vaut 0.'],
      explanation: 'On combine un filtre (`f[champ] == valeur`) et une agrégation (somme + compteur). Le paramètre `champ` rend la fonction générique : le même code filtre sur le genre, l’année ou le titre.',
    },
    {
      kind: 'code', id: 'effectifs', title: 'Effectifs par valeur',
      prompt: 'Écris `effectifs(table, champ)` qui renvoie un dictionnaire associant à chaque valeur prise par `champ` le nombre de lignes ayant cette valeur.\n\nExemple : `effectifs(FILMS, "genre")` vaut `{"aventure": 2, "policier": 1, "science-fiction": 2}`.',
      starter: py`
def effectifs(table, champ):
    """Renvoie le dictionnaire valeur -> nombre de lignes."""
    pass
`,
      solution: py`
def effectifs(table, champ):
    """Renvoie le dictionnaire valeur -> nombre de lignes."""
    compte = {}
    for ligne in table:
        v = ligne[champ]
        compte[v] = compte.get(v, 0) + 1
    return compte
`,
      tests: [
        { label: 'par genre', setup: FILMS, expr: 'effectifs(FILMS, "genre")', expected: '{"aventure": 2, "policier": 1, "science-fiction": 2}' },
        { label: 'par note', setup: FILMS, expr: 'effectifs(FILMS, "note")', expected: '{7.5: 1, 6.0: 1, 8.0: 1, 5.5: 1, 9.0: 1}' },
        { label: 'table vide', expr: 'effectifs([], "genre")', expected: '{}' },
      ],
      tags: ['dictionnaires', 'tables', 'agregation'],
      hints: ['C’est le même schéma que `compter`, appliqué à `ligne[champ]`.'],
      explanation: 'On parcourt les lignes et on incrémente le compteur de la valeur `ligne[champ]`. `compte.get(v, 0)` renvoie 0 si la clé n’existe pas encore.',
    },
    {
      kind: 'code', id: 'debug-tri', title: 'Débogage : trier par année', debug: true,
      prompt: 'Cette fonction doit renvoyer une **nouvelle** liste des films triés par année croissante, mais elle provoque une erreur. Lance les tests, lis le message d’erreur et corrige-la en utilisant une fonction clé.',
      starter: py`
def classer_par_annee(films):
    """Renvoie une nouvelle liste des films triés par année croissante."""
    return sorted(films)
`,
      solution: py`
def annee(film):
    return film["annee"]

def classer_par_annee(films):
    """Renvoie une nouvelle liste des films triés par année croissante."""
    return sorted(films, key=annee)
`,
      tests: [
        { label: 'ordre des titres', setup: FILMS, expr: '[f["titre"] for f in classer_par_annee(FILMS)]', expected: '["Le Retour", "Nuit Blanche", "Orbite", "Le Voyage", "Les Étoiles"]' },
        { label: 'la table d’origine n’est pas modifiée', setup: FILMS + 'classer_par_annee(FILMS)\n', expr: 'FILMS[0]["titre"]', expected: '"Le Voyage"' },
        { label: 'table vide', expr: 'classer_par_annee([])', expected: '[]' },
      ],
      tags: ['tri', 'tables', 'bugs'],
      hints: ['Le message `\'<\' not supported between instances of \'dict\' and \'dict\'` signifie que Python ne sait pas comparer deux dictionnaires.', 'Écris une fonction `annee(film)` qui renvoie `film["annee"]`, puis passe-la à `sorted` avec `key=annee`.'],
      explanation: '`sorted` compare les éléments deux à deux ; or deux dictionnaires ne sont pas comparables (`TypeError`). Le paramètre `key` indique la valeur à comparer pour chaque film. `sorted` crée une nouvelle liste : la table d’origine reste intacte (ce que vérifie le 2e test).',
    },
    {
      kind: 'code', id: 'charger-csv', title: 'Charger un CSV',
      prompt: 'Écris `charger(texte)` qui lit un texte CSV (séparateur `;`) dont la première ligne est `nom;note`, et renvoie la table correspondante sous forme de liste de dictionnaires, avec la note **convertie en entier**.\n\nExemple : `charger("nom;note\\nLina;14")` vaut `[{"nom": "Lina", "note": 14}]`.',
      starter: py`
import csv, io

def charger(texte):
    """Renvoie la liste de dictionnaires lue dans le texte CSV."""
    lecteur = csv.DictReader(io.StringIO(texte), delimiter=";")
    return list(lecteur)
`,
      solution: py`
import csv, io

def charger(texte):
    """Renvoie la liste de dictionnaires lue dans le texte CSV."""
    lecteur = csv.DictReader(io.StringIO(texte), delimiter=";")
    table = []
    for ligne in lecteur:
        ligne["note"] = int(ligne["note"])
        table.append(ligne)
    return table
`,
      tests: [
        { label: 'une ligne', expr: 'charger("nom;note\\nLina;14")', expected: '[{"nom": "Lina", "note": 14}]' },
        { label: 'deux lignes', expr: 'charger("nom;note\\nLina;14\\nHugo;9")', expected: '[{"nom": "Lina", "note": 14}, {"nom": "Hugo", "note": 9}]' },
        { label: 'la note est un int', expr: 'type(charger("nom;note\\nSami;17")[0]["note"]) == int', expected: 'True' },
        { label: 'en-tête seul', expr: 'charger("nom;note")', expected: '[]' },
      ],
      tags: ['csv', 'tables'],
      hints: ['Le code fourni lit bien le CSV, mais les notes restent des chaînes (`"14"`).', 'Parcours les lignes du lecteur et convertis `ligne["note"]` avec `int` avant de les ajouter à la table.'],
      explanation: '`csv.DictReader` produit un dictionnaire par ligne mais toutes les valeurs sont des chaînes. Sans conversion, `"9" < "14"` est faux (comparaison caractère par caractère) : un tri ou une moyenne donneraient des résultats faux.',
    },
  ],

  assessment: [
    {
      kind: 'qcm', id: 'eval-keyerror', title: 'Clé absente',
      prompt: 'Avec `d = {"a": 1, "b": 2}`, que provoque `d["c"]` ?',
      options: ['Renvoie `None`', 'Renvoie 0', 'Lève `KeyError`', 'Ajoute la clé `"c"`'],
      answer: 2,
      tags: ['dictionnaires'],
      explanation: 'Lire une clé absente lève `KeyError`. Pour éviter l’erreur : `"c" in d` ou `d.get("c")` (qui renvoie `None`).',
    },
    {
      kind: 'short', id: 'eval-acces', title: 'Accès dans une table',
      prompt: 'Avec la table ci-dessous, quelle est la valeur de `eleves[2]["nom"]` ? (écris juste le nom, sans guillemets)',
      code: py`
eleves = [
    {"nom": "Lina", "note": 14},
    {"nom": "Hugo", "note": 9},
    {"nom": "Sami", "note": 17},
]
`,
      accept: ['Sami', '"Sami"', "'Sami'"],
      tags: ['tables'],
      explanation: 'Les indices commencent à 0 : `eleves[2]` est la 3e ligne, dont le champ `"nom"` vaut `"Sami"`.',
    },
    {
      kind: 'qcm', id: 'eval-items', title: 'Parcourir un dictionnaire',
      prompt: 'Quelle boucle affiche chaque clé **et** sa valeur ?',
      options: ['`for c in d.values(): print(c, d[c])`', '`for c, v in d.items(): print(c, v)`', '`for c, v in d: print(c, v)`', '`for i in range(len(d)): print(d[i])`'],
      answer: 1,
      tags: ['dictionnaires'],
      explanation: '`d.items()` fournit les couples (clé, valeur). Parcourir `d` directement ne donne que les clés ; `d[i]` cherche une clé `i` (entier) qui n’existe en général pas.',
    },
    {
      kind: 'qcm', id: 'eval-tuple-retour', title: 'Renvoyer plusieurs valeurs',
      prompt: 'Après `q, r = divmod(17, 5)`, sachant que `divmod(a, b)` renvoie le tuple `(a // b, a % b)`, que valent `q` et `r` ?',
      options: ['`q = 3`, `r = 2`', '`q = 2`, `r = 3`', '`q = 3.4`, `r = 0`', 'Erreur : on ne peut pas affecter deux variables'],
      answer: 0,
      tags: ['tuples'],
      explanation: '17 = 5 × 3 + 2 : le quotient est 3, le reste 2. Le tuple `(3, 2)` est déballé dans `q` et `r`.',
    },
    {
      kind: 'short', id: 'eval-effectifs', title: 'Résultat d’un comptage',
      prompt: 'Que vaut `c["b"]` à la fin de ce programme ?',
      code: py`
c = {}
for lettre in "abracadabra":
    c[lettre] = c.get(lettre, 0) + 1
`,
      accept: ['2'],
      tags: ['dictionnaires', 'agregation'],
      explanation: 'La lettre « b » apparaît deux fois dans « abracadabra ».',
    },
    {
      kind: 'qcm', id: 'eval-sort', title: 'sorted ou sort ?',
      prompt: 'Après `t = [3, 1, 2]` puis `r = t.sort()`, que valent `t` et `r` ?',
      options: ['`t = [3, 1, 2]`, `r = [1, 2, 3]`', '`t = [1, 2, 3]`, `r = [1, 2, 3]`', '`t = [1, 2, 3]`, `r = None`', '`t = [3, 1, 2]`, `r = None`'],
      answer: 2,
      tags: ['tri'],
      explanation: '`sort` trie la liste **en place** et renvoie `None`. Pour obtenir une nouvelle liste triée, on utilise `sorted(t)`.',
    },
    {
      kind: 'qcm', id: 'eval-csv', title: 'Valeurs lues dans un CSV',
      prompt: 'Une ligne `Lina;14` est lue avec `csv.DictReader` (en-tête `nom;note`). Quel est le type de `ligne["note"]` ?',
      options: ['`int`', '`float`', '`str`', '`tuple`'],
      answer: 2,
      tags: ['csv'],
      explanation: 'Le module `csv` lit du texte : toutes les valeurs sont des chaînes (`str`). Il faut convertir avec `int(...)` ou `float(...)`.',
    },
    {
      kind: 'code', id: 'eval-meilleur', title: 'Meilleur élève',
      prompt: 'Écris `meilleur(eleves)` qui renvoie le **nom** de l’élève ayant la note la plus haute (le premier en cas d’égalité). La liste `eleves` est non vide ; chaque élève est un dictionnaire `{"nom": ..., "note": ...}`.',
      starter: py`
def meilleur(eleves):
    """Renvoie le nom de l'élève ayant la meilleure note (le premier si égalité)."""
    pass
`,
      solution: py`
def meilleur(eleves):
    """Renvoie le nom de l'élève ayant la meilleure note (le premier si égalité)."""
    best = eleves[0]
    for e in eleves:
        if e["note"] > best["note"]:
            best = e
    return best["nom"]
`,
      tests: [
        { label: 'cas général', expr: 'meilleur([{"nom": "Lina", "note": 14}, {"nom": "Sami", "note": 17}, {"nom": "Hugo", "note": 9}])', expected: '"Sami"' },
        { label: 'égalité : le premier', expr: 'meilleur([{"nom": "Lina", "note": 15}, {"nom": "Sami", "note": 15}])', expected: '"Lina"' },
        { label: 'un seul élève', expr: 'meilleur([{"nom": "Hugo", "note": 9}])', expected: '"Hugo"' },
      ],
      tags: ['tables', 'agregation'],
      explanation: 'On garde l’enregistrement du meilleur élève rencontré (pas seulement sa note) pour pouvoir renvoyer son nom. Le `>` strict conserve le premier en cas d’égalité.',
    },
  ],

  history: 'Pour le recensement américain de 1890, Herman Hollerith utilise des cartes perforées : chaque carte est un enregistrement, chaque position perforée un champ, et des machines comptent automatiquement les effectifs. Son entreprise est l’un des ancêtres d’IBM. Le traitement de données en tables est donc bien plus ancien que les ordinateurs.',
}
