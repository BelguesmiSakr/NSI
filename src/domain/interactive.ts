// Pure logic for the interactive exercises (order, match, sort).
// Answers are stored as JSON strings of number arrays.
import type { InteractiveExercise, MatchExercise, OrderExercise, SortExercise } from './types.ts'

/** Small deterministic PRNG (mulberry32) seeded from a string. */
function rng(seed: string): () => number {
  let h = 1779033703
  for (let i = 0; i < seed.length; i++) h = Math.imul(h ^ seed.charCodeAt(i), 3432918353)
  let a = h >>> 0
  return () => {
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/**
 * Stable shuffled permutation of 0..n-1 for a given seed, never the identity
 * when n > 1 (the exercise must not start already solved).
 */
export function shuffledIndices(n: number, seed: string): number[] {
  const p = Array.from({ length: n }, (_, i) => i)
  const r = rng(seed)
  for (let i = n - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1))
    ;[p[i], p[j]] = [p[j], p[i]]
  }
  if (n > 1 && p.every((v, i) => v === i)) p.push(p.shift()!)
  return p
}

/** Move the element at `from` to position `to`. */
export function moveItem<T>(list: T[], from: number, to: number): T[] {
  if (from === to || from < 0 || to < 0 || from >= list.length || to >= list.length) return list
  const next = [...list]
  const [x] = next.splice(from, 1)
  next.splice(to, 0, x)
  return next
}

// ---------- order: value = original indices in the displayed order ----------

export function orderInitial(ex: OrderExercise): number[] {
  return shuffledIndices(ex.items.length, ex.id)
}

export function orderCorrectCount(value: number[]): number {
  return value.filter((v, i) => v === i).length
}

// ---------- match: value[left] = chosen right (original index) or null ----------

/** Display order of the right column. */
export function matchRightOrder(ex: MatchExercise): number[] {
  return shuffledIndices(ex.pairs.length, ex.id)
}

export function matchInitial(ex: MatchExercise): (number | null)[] {
  return ex.pairs.map(() => null)
}

/** Link left i to right j; any previous link of i or j is removed. */
export function matchLink(value: (number | null)[], left: number, right: number): (number | null)[] {
  return value.map((v, i) => (i === left ? right : v === right ? null : v))
}

export function matchCorrectCount(value: (number | null)[]): number {
  return value.filter((v, i) => v === i).length
}

// ---------- sort: value[item] = box index or null (still in the pool) ----------

/** Display order of the items in the pool. */
export function sortItemOrder(ex: SortExercise): number[] {
  return shuffledIndices(ex.items.length, ex.id)
}

export function sortInitial(ex: SortExercise): (number | null)[] {
  return ex.items.map(() => null)
}

export function sortCorrectCount(ex: SortExercise, value: (number | null)[]): number {
  return ex.items.filter((it, i) => value[i] === it.box).length
}

// ---------- shared ----------

export type InteractiveValue = (number | null)[]

export function initialValue(ex: InteractiveExercise): InteractiveValue {
  if (ex.kind === 'order') return orderInitial(ex)
  if (ex.kind === 'match') return matchInitial(ex)
  return sortInitial(ex)
}

export function solutionValue(ex: InteractiveExercise): InteractiveValue {
  if (ex.kind === 'sort') return ex.items.map((it) => it.box)
  const n = ex.kind === 'order' ? ex.items.length : ex.pairs.length
  return Array.from({ length: n }, (_, i) => i)
}

export function totalParts(ex: InteractiveExercise): number {
  return ex.kind === 'order' ? ex.items.length : ex.kind === 'match' ? ex.pairs.length : ex.items.length
}

export function correctCount(ex: InteractiveExercise, value: InteractiveValue): number {
  if (ex.kind === 'order') return orderCorrectCount(value as number[])
  if (ex.kind === 'match') return matchCorrectCount(value)
  return sortCorrectCount(ex, value)
}

/** Every part placed (nothing left in the pool / unlinked). */
export function isComplete(value: InteractiveValue): boolean {
  return value.every((v) => v !== null)
}

export function isCorrect(ex: InteractiveExercise, value: InteractiveValue): boolean {
  return value.length === totalParts(ex) && correctCount(ex, value) === totalParts(ex)
}

export function encodeValue(value: InteractiveValue): string {
  return JSON.stringify(value)
}

/** Parse a stored answer; falls back to the initial value if it does not fit. */
export function decodeValue(ex: InteractiveExercise, s: string | undefined): InteractiveValue {
  if (s) {
    try {
      const v: unknown = JSON.parse(s)
      if (Array.isArray(v) && v.length === totalParts(ex) && v.every((x) => x === null || Number.isInteger(x))) {
        return v as InteractiveValue
      }
    } catch {
      // ignore malformed answer
    }
  }
  return initialValue(ex)
}
