// Pure frame generators for the linear-structure visuals (piles, files, listes chaînées).
// No React here: unit-tested in linear.test.ts.

// ---------- Pile and file side by side ----------

export interface PileFileState {
  /** Bottom → top. */
  pile: string[]
  /** Head (exit) → tail (entry). */
  file: string[]
  /** Values removed so far, in order. */
  sortiesPile: string[]
  sortiesFile: string[]
}

export const EMPTY_PILE_FILE: PileFileState = { pile: [], file: [], sortiesPile: [], sortiesFile: [] }

/** Adds the same value to both structures (empiler / enfiler). */
export function ajouterPartout(s: PileFileState, v: string): PileFileState {
  return { ...s, pile: [...s.pile, v], file: [...s.file, v] }
}

/** Removes one value from both structures (dépiler / défiler). Unchanged if empty. */
export function retirerPartout(s: PileFileState): PileFileState {
  if (s.pile.length === 0) return s
  return {
    pile: s.pile.slice(0, -1),
    file: s.file.slice(1),
    sortiesPile: [...s.sortiesPile, s.pile[s.pile.length - 1]],
    sortiesFile: [...s.sortiesFile, s.file[0]],
  }
}

// ---------- File implemented with two piles ----------

export type QueueOp = { op: 'enfiler'; v: string } | { op: 'defiler' }

export interface TwoStackFrame {
  /** Bottom → top. */
  entree: string[]
  /** Bottom → top: the top is the next value to leave the file. */
  sortie: string[]
  /** Values that left the file so far. */
  sorties: string[]
  caption: string
  /** Which pile just changed (for highlighting). */
  focus?: 'entree' | 'sortie' | 'transfert'
}

export function twoStackFrames(ops: QueueOp[]): TwoStackFrame[] {
  let entree: string[] = []
  let sortie: string[] = []
  let sorties: string[] = []
  const frames: TwoStackFrame[] = [
    { entree, sortie, sorties, caption: 'Une file vide = deux piles vides : la pile d’entrée et la pile de sortie.' },
  ]
  const push = (caption: string, focus?: TwoStackFrame['focus']) =>
    frames.push({ entree: [...entree], sortie: [...sortie], sorties: [...sorties], caption, focus })

  for (const o of ops) {
    if (o.op === 'enfiler') {
      entree = [...entree, o.v]
      push(`enfiler(${o.v}) : on empile ${o.v} sur la pile d’entrée. Rien d’autre à faire.`, 'entree')
      continue
    }
    if (sortie.length === 0 && entree.length === 0) {
      push('defiler() : les deux piles sont vides, la file est vide. Rien à retirer.')
      continue
    }
    if (sortie.length === 0) {
      push('defiler() : la pile de sortie est vide. On va y transvaser toute la pile d’entrée, un élément à la fois.')
      while (entree.length > 0) {
        const x = entree[entree.length - 1]
        entree = entree.slice(0, -1)
        sortie = [...sortie, x]
        push(`On dépile ${x} de l’entrée et on l’empile sur la sortie.`, 'transfert')
      }
      push(`L’ordre est maintenant inversé : le plus ancien, ${sortie[sortie.length - 1]}, est au sommet de la sortie.`, 'sortie')
    }
    const x = sortie[sortie.length - 1]
    sortie = sortie.slice(0, -1)
    sorties = [...sorties, x]
    push(`On dépile ${x} de la sortie : c’est bien le premier arrivé (FIFO).`, 'sortie')
  }
  return frames
}

// ---------- Linked list ----------

export interface ChainFrame {
  values: string[]
  /** Index of the cell `courant` points to; values.length means None. */
  courant: number
  /** Extra variable shown beside the list (e.g. a counter). */
  info: string
  caption: string
  /** Name of the variable drawn under cell `courant` (courant, tete…). */
  pointer: string
  /** Index of a new cell being linked, if any. */
  nouvelle?: number
  done?: boolean
}

/** `longueur`: walk from tete to None with a counter. */
export function longueurFrames(values: string[]): ChainFrame[] {
  const frames: ChainFrame[] = [
    { values, courant: 0, pointer: 'courant', info: 'n = 0', caption: values.length ? '`courant = tete` et `n = 0`.' : '`courant = tete` : la liste est vide, `courant` vaut déjà `None`.' },
  ]
  let n = 0
  for (let i = 0; i < values.length; i++) {
    n++
    frames.push({
      values,
      courant: i + 1,
      pointer: 'courant',
      info: `n = ${n}`,
      caption:
        i + 1 < values.length
          ? `On compte la cellule ${values[i]} (n = ${n}) puis \`courant = courant.suivant\`.`
          : `On compte la cellule ${values[i]} (n = ${n}) puis \`courant = courant.suivant\`, qui vaut \`None\`.`,
    })
  }
  frames.push({ values, courant: values.length, pointer: 'courant', info: `n = ${n}`, caption: `\`courant\` vaut \`None\` : la boucle s’arrête et on renvoie ${n}. Il a fallu visiter les ${n} cellules : coût linéaire.`, done: true })
  return frames
}

/** `ajouter_en_tete`: one new cell, one arrow, whatever the length. */
export function ajouterTeteFrames(values: string[], v: string): ChainFrame[] {
  const after = [v, ...values]
  return [
    { values, courant: 0, pointer: 'tete', info: 'tete', caption: `Liste de départ. On veut ajouter ${v} au début.` },
    { values: after, courant: 1, pointer: 'tete (encore)', nouvelle: 0, info: 'nouvelle', caption: `\`Cellule(${v}, tete)\` : la nouvelle cellule pointe vers l’ancienne tête.` },
    { values: after, courant: 0, pointer: 'tete', info: 'tete', caption: `\`tete = nouvelle\` : 2 instructions, quelle que soit la longueur. Coût constant.`, done: true },
  ]
}

/** `ajouter_fin`: walk to the last cell (courant.suivant is None), then link. */
export function ajouterFinFrames(values: string[], v: string): ChainFrame[] {
  if (values.length === 0) {
    return [
      { values, courant: 0, pointer: 'tete', info: 'tete = None', caption: 'Liste vide : il n’y a pas de dernière cellule.' },
      { values: [v], courant: 0, pointer: 'tete', nouvelle: 0, info: 'tete', caption: `Cas particulier : la nouvelle cellule ${v} devient la tête.`, done: true },
    ]
  }
  const frames: ChainFrame[] = [{ values, courant: 0, pointer: 'courant', info: 'courant = tete', caption: `On veut ajouter ${v} à la fin. On part de la tête.` }]
  for (let i = 0; i < values.length - 1; i++) {
    frames.push({ values, courant: i + 1, pointer: 'courant', info: `courant → ${values[i + 1]}`, caption: `\`courant.suivant\` n’est pas \`None\` : on avance sur ${values[i + 1]}.` })
  }
  const after = [...values, v]
  frames.push({ values, courant: values.length - 1, pointer: 'courant', info: `courant → ${values[values.length - 1]}`, caption: `\`courant.suivant\` est \`None\` : ${values[values.length - 1]} est la dernière cellule. On s’arrête **sur** elle, pas après.` })
  frames.push({ values: after, courant: values.length - 1, pointer: 'courant', nouvelle: values.length, info: `courant → ${values[values.length - 1]}`, caption: `\`courant.suivant = Cellule(${v}, None)\`. Il a fallu parcourir toute la liste : coût linéaire.`, done: true })
  return frames
}

/** `retirer_tete`: tete = tete.suivant. */
export function retirerTeteFrames(values: string[]): ChainFrame[] {
  if (values.length === 0) return [{ values, courant: 0, pointer: 'tete', info: 'tete = None', caption: 'Liste vide : rien à retirer.', done: true }]
  return [
    { values, courant: 0, pointer: 'tete', info: 'tete', caption: `On veut retirer la tête ${values[0]}.` },
    { values: values.slice(1), courant: 0, pointer: 'tete', info: 'tete', caption: `\`tete = tete.suivant\` : ${values[0]} n’est plus accessible (Python libère sa mémoire). Coût constant.`, done: true },
  ]
}

/** Parses "A, B, C" into at most `max` short labels; null if invalid. */
export function parseLabels(s: string, max = 7): string[] | null {
  const t = s.split(',').map((x) => x.trim()).filter((x) => x.length > 0)
  if (t.length > max || t.some((x) => x.length > 4)) return null
  return t
}
