import { describe, expect, it } from 'vitest'
import type { MatchExercise, OrderExercise, SortExercise } from './types.ts'
import {
  correctCount,
  decodeValue,
  encodeValue,
  initialValue,
  isComplete,
  isCorrect,
  matchLink,
  moveItem,
  shuffledIndices,
  solutionValue,
} from './interactive.ts'

const base = { title: 't', prompt: 'p', tags: ['x'], explanation: 'e' }
const order: OrderExercise = { ...base, kind: 'order', id: 'o', items: ['a', 'b', 'c', 'd'] }
const match: MatchExercise = { ...base, kind: 'match', id: 'm', pairs: [['a', '1'], ['b', '2'], ['c', '3']] }
const sort: SortExercise = { ...base, kind: 'sort', id: 's', boxes: ['A', 'B'], items: [{ text: 'x', box: 0 }, { text: 'y', box: 1 }, { text: 'z', box: 1 }] }

describe('shuffledIndices', () => {
  it('is a stable permutation that never starts solved', () => {
    for (const seed of ['a', 'b', 'recette', 'pile-file', 'x']) {
      for (const n of [2, 3, 5, 6]) {
        const p = shuffledIndices(n, seed)
        expect([...p].sort()).toEqual(Array.from({ length: n }, (_, i) => i))
        expect(p.every((v, i) => v === i)).toBe(false)
        expect(shuffledIndices(n, seed)).toEqual(p)
      }
    }
  })
})

describe('moveItem', () => {
  it('moves one element and ignores out-of-range moves', () => {
    expect(moveItem([0, 1, 2, 3], 0, 2)).toEqual([1, 2, 0, 3])
    expect(moveItem([0, 1, 2, 3], 3, 0)).toEqual([3, 0, 1, 2])
    expect(moveItem([0, 1], 0, 5)).toEqual([0, 1])
  })
})

describe('order', () => {
  it('starts unsolved and is correct in the original order', () => {
    const v = initialValue(order)
    expect(isComplete(v)).toBe(true)
    expect(isCorrect(order, v)).toBe(false)
    expect(isCorrect(order, solutionValue(order))).toBe(true)
    expect(correctCount(order, [0, 2, 1, 3])).toBe(2)
  })
})

describe('match', () => {
  it('links pairs, keeps links one-to-one, needs every link', () => {
    let v = initialValue(match)
    expect(isComplete(v)).toBe(false)
    v = matchLink(v, 0, 1)
    v = matchLink(v, 1, 1) // steals right 1 from left 0
    expect(v).toEqual([null, 1, null])
    v = matchLink(matchLink(matchLink(v, 0, 0), 2, 2), 1, 1)
    expect(isCorrect(match, v)).toBe(true)
    expect(correctCount(match, [1, 0, 2])).toBe(1)
  })
})

describe('sort', () => {
  it('is correct when every item is in its box', () => {
    expect(isComplete(initialValue(sort))).toBe(false)
    expect(isCorrect(sort, [0, 1, 1])).toBe(true)
    expect(isCorrect(sort, [0, 1, 0])).toBe(false)
    expect(correctCount(sort, [1, 1, null])).toBe(1)
  })
})

describe('encode / decode', () => {
  it('round-trips and falls back on malformed answers', () => {
    expect(decodeValue(sort, encodeValue([0, null, 1]))).toEqual([0, null, 1])
    expect(decodeValue(sort, 'nope')).toEqual(initialValue(sort))
    expect(decodeValue(sort, '[1, 2]')).toEqual(initialValue(sort))
  })
})
