// Short French hints for common Python errors (the original traceback stays visible).
import type { PyError } from './grader.ts'

export function errorHint(err: PyError): string | null {
  const m = err.message
  switch (err.type) {
    case 'NameError': {
      const name = /name '([^']+)'/.exec(m)?.[1]
      return name
        ? `Le nom \`${name}\` n'existe pas à cet endroit : faute de frappe, variable pas encore définie, ou variable locale utilisée hors de sa fonction ?`
        : "Un nom utilisé n'est pas défini : vérifie l'orthographe et l'ordre des instructions."
    }
    case 'TypeError':
      if (/NoneType/.test(m)) return 'Une valeur vaut `None` : as-tu oublié un `return` dans une fonction ?'
      if (/argument/.test(m)) return "Le nombre d'arguments passés à une fonction ne correspond pas à sa définition."
      return 'Opération entre types incompatibles (par exemple ajouter un nombre et une chaîne). Vérifie le type de chaque valeur.'
    case 'IndexError':
      return 'Indice hors du tableau : pour une liste de longueur n, les indices valides vont de 0 à n - 1.'
    case 'KeyError':
      return "Cette clé n'existe pas dans le dictionnaire. Teste d'abord avec `cle in d`, ou utilise `d.get(cle)`."
    case 'SyntaxError':
      return 'Erreur de syntaxe : regarde la ligne indiquée et celle juste avant (deux-points oublié, parenthèse non fermée, `=` au lieu de `==`…).'
    case 'IndentationError':
    case 'TabError':
      return "Problème d'indentation : un bloc (après `:`) doit être décalé de 4 espaces, et toutes ses lignes alignées."
    case 'RecursionError':
      return "Trop d'appels récursifs : le cas de base est-il atteint ? Les appels se rapprochent-ils du cas de base ?"
    case 'ZeroDivisionError':
      return 'Division par zéro : vérifie le diviseur (liste vide ? compteur resté à 0 ?).'
    case 'AssertionError':
      return "Une assertion (`assert`) est fausse : une précondition n'est pas respectée."
    case 'AttributeError':
      return "Cet objet n'a pas l'attribut ou la méthode demandé : vérifie le type de la valeur et l'orthographe."
    case 'ValueError':
      return "La valeur n'est pas valable pour cette opération (par exemple `int('abc')`)."
    case 'UnboundLocalError':
      return "Variable utilisée avant d'avoir reçu une valeur dans cette fonction."
    default:
      return null
  }
}

export const TIMEOUT_MESSAGE =
  'Ton programme semble tourner sans fin : vérifie ta condition d’arrêt (la boucle progresse-t-elle vers sa fin ?). Python a été redémarré.'
