// Pure frame generators for the algorithm steppers (unit-tested).

export type CellMark = 'current' | 'compare' | 'found' | 'sorted' | 'min' | 'key' | 'out'

export interface ArrayFrame {
  array: number[]
  marks: Record<number, CellMark>
  /** Active search interval [lo, hi] (inclusive), for binary search. */
  range?: [number, number]
  caption: string
  /** Comparisons between values done so far. */
  comparisons: number
}

export type ArrayAlgo = 'recherche-lineaire' | 'dichotomie' | 'tri-insertion' | 'tri-selection'

export function linearSearchFrames(t: number[], x: number): ArrayFrame[] {
  const frames: ArrayFrame[] = [
    { array: [...t], marks: {}, caption: `On cherche ${x} en parcourant le tableau de gauche à droite.`, comparisons: 0 },
  ]
  let c = 0
  for (let i = 0; i < t.length; i++) {
    c++
    if (t[i] === x) {
      frames.push({ array: [...t], marks: { [i]: 'found' }, caption: `t[${i}] = ${t[i]} : trouvé, on renvoie l'indice ${i}.`, comparisons: c })
      return frames
    }
    frames.push({ array: [...t], marks: { [i]: 'compare' }, caption: `t[${i}] = ${t[i]} ≠ ${x} : on passe à la case suivante.`, comparisons: c })
  }
  frames.push({ array: [...t], marks: {}, caption: `Fin du tableau sans trouver ${x} : on renvoie -1 (${c} comparaisons, autant que de cases).`, comparisons: c })
  return frames
}

export function binarySearchFrames(t: number[], x: number): ArrayFrame[] {
  const frames: ArrayFrame[] = []
  let g = 0
  let d = t.length - 1
  let c = 0
  const outside = (lo: number, hi: number) => {
    const m: Record<number, CellMark> = {}
    for (let i = 0; i < t.length; i++) if (i < lo || i > hi) m[i] = 'out'
    return m
  }
  frames.push({ array: [...t], marks: {}, range: [g, d], caption: `Tableau trié. On cherche ${x} entre g = ${g} et d = ${d}.`, comparisons: 0 })
  while (g <= d) {
    const m = Math.floor((g + d) / 2)
    c++
    const base = outside(g, d)
    if (t[m] === x) {
      frames.push({ array: [...t], marks: { ...base, [m]: 'found' }, range: [g, d], caption: `m = (${g} + ${d}) // 2 = ${m} et t[${m}] = ${x} : trouvé.`, comparisons: c })
      return frames
    }
    if (t[m] < x) {
      frames.push({ array: [...t], marks: { ...base, [m]: 'compare' }, range: [g, d], caption: `m = ${m}, t[${m}] = ${t[m]} < ${x} : on garde la moitié droite, g = ${m + 1}.`, comparisons: c })
      g = m + 1
    } else {
      frames.push({ array: [...t], marks: { ...base, [m]: 'compare' }, range: [g, d], caption: `m = ${m}, t[${m}] = ${t[m]} > ${x} : on garde la moitié gauche, d = ${m - 1}.`, comparisons: c })
      d = m - 1
    }
  }
  frames.push({ array: [...t], marks: outside(1, 0), caption: `g > d : l'intervalle est vide, ${x} n'est pas dans le tableau (${c} tours de boucle).`, comparisons: c })
  return frames
}

function sortedMarks(n: number, upTo: number, extra: Record<number, CellMark> = {}): Record<number, CellMark> {
  const m: Record<number, CellMark> = {}
  for (let i = 0; i < Math.min(upTo, n); i++) m[i] = 'sorted'
  return { ...m, ...extra }
}

export function insertionSortFrames(input: number[]): ArrayFrame[] {
  const t = [...input]
  const frames: ArrayFrame[] = [
    { array: [...t], marks: sortedMarks(t.length, 1), caption: 'La partie gauche (1 élément) est triée. On insère les suivants un par un.', comparisons: 0 },
  ]
  let c = 0
  for (let i = 1; i < t.length; i++) {
    const cle = t[i]
    let j = i - 1
    frames.push({ array: [...t], marks: sortedMarks(t.length, i, { [i]: 'key' }), caption: `On prend la clé t[${i}] = ${cle} et on la décale vers la gauche tant que nécessaire.`, comparisons: c })
    while (j >= 0) {
      c++
      if (t[j] <= cle) break
      t[j + 1] = t[j]
      t[j] = cle
      frames.push({ array: [...t], marks: sortedMarks(t.length, i + 1, { [j]: 'key', [j + 1]: 'compare' }), caption: `${t[j + 1]} > ${cle} : on décale ${t[j + 1]} d'une case vers la droite.`, comparisons: c })
      j--
    }
    frames.push({ array: [...t], marks: sortedMarks(t.length, i + 1), caption: `${cle} est à sa place : les ${i + 1} premières cases sont triées.`, comparisons: c })
  }
  frames.push({ array: [...t], marks: sortedMarks(t.length, t.length), caption: `Tableau trié en ${c} comparaisons.`, comparisons: c })
  return frames
}

export function selectionSortFrames(input: number[]): ArrayFrame[] {
  const t = [...input]
  const n = t.length
  const frames: ArrayFrame[] = [
    { array: [...t], marks: {}, caption: 'À chaque tour, on cherche le minimum de la partie non triée et on le place au début de celle-ci.', comparisons: 0 },
  ]
  let c = 0
  for (let i = 0; i < n - 1; i++) {
    let imin = i
    for (let j = i + 1; j < n; j++) {
      c++
      if (t[j] < t[imin]) imin = j
      frames.push({ array: [...t], marks: sortedMarks(n, i, { [imin]: 'min', [j]: j === imin ? 'min' : 'compare' }), caption: `Tour ${i + 1} : on compare t[${j}] = ${t[j]} au minimum provisoire ${t[imin]} (indice ${imin}).`, comparisons: c })
    }
    ;[t[i], t[imin]] = [t[imin], t[i]]
    frames.push({ array: [...t], marks: sortedMarks(n, i + 1), caption: imin === i ? `Le minimum ${t[i]} est déjà en position ${i}.` : `On échange t[${i}] et t[${imin}] : ${t[i]} est à sa place définitive.`, comparisons: c })
  }
  frames.push({ array: [...t], marks: sortedMarks(n, n), caption: `Tableau trié en ${c} comparaisons (toujours n(n-1)/2 = ${(n * (n - 1)) / 2}).`, comparisons: c })
  return frames
}

export function arrayFrames(algo: ArrayAlgo, t: number[], x = 0): ArrayFrame[] {
  switch (algo) {
    case 'recherche-lineaire':
      return linearSearchFrames(t, x)
    case 'dichotomie':
      return binarySearchFrames(t, x)
    case 'tri-insertion':
      return insertionSortFrames(t)
    case 'tri-selection':
      return selectionSortFrames(t)
  }
}

/** Parses "5, 3 8" into numbers; returns null when invalid or too long. */
export function parseNumbers(text: string, max = 12): number[] | null {
  const parts = text.split(/[\s,;]+/).filter(Boolean)
  if (parts.length === 0 || parts.length > max) return null
  const nums = parts.map(Number)
  if (nums.some((v) => !Number.isInteger(v) || Math.abs(v) > 999)) return null
  return nums
}

// ---------- Code traces ----------

export interface TraceStep {
  /** 1-based line of the code being executed. */
  line: number
  vars: [string, string][]
  note: string
}

export interface Trace {
  code: string
  steps: TraceStep[]
}

export const SUM_CODE = `def somme(t):
    s = 0
    for x in t:
        s = s + x
    return s`

export function traceSum(t: number[]): Trace {
  const steps: TraceStep[] = []
  const T = `[${t.join(', ')}]`
  steps.push({ line: 1, vars: [['t', T]], note: `Appel somme(${T}) : le paramètre t reçoit la liste.` })
  let s = 0
  steps.push({ line: 2, vars: [['t', T], ['s', '0']], note: 'On initialise l’accumulateur s à 0.' })
  for (const x of t) {
    steps.push({ line: 3, vars: [['t', T], ['s', String(s)], ['x', String(x)]], note: `Tour de boucle : x prend la valeur ${x}.` })
    const before = s
    s += x
    steps.push({ line: 4, vars: [['t', T], ['s', String(s)], ['x', String(x)]], note: `s = ${before} + ${x} = ${s}.` })
  }
  steps.push({ line: 3, vars: [['t', T], ['s', String(s)]], note: t.length ? 'Plus d’élément : la boucle se termine.' : 'Liste vide : on n’entre jamais dans la boucle.' })
  steps.push({ line: 5, vars: [['t', T], ['s', String(s)]], note: `On renvoie s = ${s}.` })
  return { code: SUM_CODE, steps }
}

export const LEAP_CODE = `def est_bissextile(annee):
    if annee % 400 == 0:
        return True
    elif annee % 100 == 0:
        return False
    elif annee % 4 == 0:
        return True
    else:
        return False`

export function traceLeapYear(annee: number): Trace {
  const a = String(annee)
  const v = (): [string, string][] => [['annee', a]]
  const steps: TraceStep[] = [{ line: 1, vars: v(), note: `Appel est_bissextile(${annee}).` }]
  const r400 = annee % 400
  steps.push({ line: 2, vars: [...v(), ['annee % 400', String(r400)]], note: `${annee} % 400 = ${r400} : condition ${r400 === 0 ? 'vraie' : 'fausse'}.` })
  if (r400 === 0) {
    steps.push({ line: 3, vars: v(), note: 'Multiple de 400 : bissextile, on renvoie True.' })
    return { code: LEAP_CODE, steps }
  }
  const r100 = annee % 100
  steps.push({ line: 4, vars: [...v(), ['annee % 100', String(r100)]], note: `${annee} % 100 = ${r100} : condition ${r100 === 0 ? 'vraie' : 'fausse'}.` })
  if (r100 === 0) {
    steps.push({ line: 5, vars: v(), note: 'Multiple de 100 mais pas de 400 : pas bissextile, on renvoie False.' })
    return { code: LEAP_CODE, steps }
  }
  const r4 = annee % 4
  steps.push({ line: 6, vars: [...v(), ['annee % 4', String(r4)]], note: `${annee} % 4 = ${r4} : condition ${r4 === 0 ? 'vraie' : 'fausse'}.` })
  if (r4 === 0) {
    steps.push({ line: 7, vars: v(), note: 'Multiple de 4 (et pas de 100) : bissextile, on renvoie True.' })
    return { code: LEAP_CODE, steps }
  }
  steps.push({ line: 8, vars: v(), note: 'Aucune condition vraie : on passe dans le else.' })
  steps.push({ line: 9, vars: v(), note: 'Pas multiple de 4 : on renvoie False.' })
  return { code: LEAP_CODE, steps }
}
