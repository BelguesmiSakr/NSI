import { describe, expect, it } from 'vitest'
import {
  binarySearchFrames,
  insertionSortFrames,
  linearSearchFrames,
  parseNumbers,
  selectionSortFrames,
  traceLeapYear,
  traceSum,
} from './frames.ts'

const last = <T,>(a: T[]) => a[a.length - 1]

describe('array stepper frames', () => {
  it('linear search finds the first occurrence', () => {
    const f = linearSearchFrames([4, 7, 1, 7], 7)
    expect(last(f).marks).toEqual({ 1: 'found' })
    expect(last(f).comparisons).toBe(2)
  })

  it('linear search does n comparisons when absent', () => {
    const f = linearSearchFrames([4, 7, 1], 9)
    expect(last(f).comparisons).toBe(3)
    expect(last(f).caption).toContain('-1')
  })

  it('binary search shrinks the interval and stops', () => {
    const t = [1, 3, 5, 7, 9, 11, 13]
    const found = binarySearchFrames(t, 11)
    expect(Object.entries(last(found).marks).find(([, m]) => m === 'found')?.[0]).toBe('5')
    expect(last(found).comparisons).toBeLessThanOrEqual(3)
    const absent = binarySearchFrames(t, 4)
    expect(last(absent).caption).toContain("n'est pas")
    expect(last(absent).comparisons).toBeLessThanOrEqual(3)
    // every frame with a range keeps lo <= hi
    for (const fr of absent) if (fr.range) expect(fr.range[0]).toBeLessThanOrEqual(fr.range[1])
  })

  it('binary search on 1000 elements needs at most 10 iterations', () => {
    const t = Array.from({ length: 1000 }, (_, i) => 2 * i)
    for (const x of [0, 1, 998, 1998, 1999, 777]) {
      expect(last(binarySearchFrames(t, x)).comparisons).toBeLessThanOrEqual(10)
    }
  })

  it('insertion sort ends sorted and does not mutate input', () => {
    const input = [5, 2, 4, 6, 1, 3]
    const f = insertionSortFrames(input)
    expect(last(f).array).toEqual([1, 2, 3, 4, 5, 6])
    expect(input).toEqual([5, 2, 4, 6, 1, 3])
    // already sorted: n-1 comparisons (best case)
    expect(last(insertionSortFrames([1, 2, 3, 4])).comparisons).toBe(3)
    // reversed: n(n-1)/2 comparisons (worst case)
    expect(last(insertionSortFrames([4, 3, 2, 1])).comparisons).toBe(6)
  })

  it('selection sort ends sorted with n(n-1)/2 comparisons', () => {
    const f = selectionSortFrames([3, 1, 2, 5, 4])
    expect(last(f).array).toEqual([1, 2, 3, 4, 5])
    expect(last(f).comparisons).toBe(10)
    expect(last(selectionSortFrames([1, 2, 3, 4, 5])).comparisons).toBe(10)
  })

  it('handles tiny arrays', () => {
    expect(last(insertionSortFrames([7])).array).toEqual([7])
    expect(last(selectionSortFrames([])).array).toEqual([])
    expect(last(binarySearchFrames([], 3)).caption).toContain("n'est pas")
  })

  it('parses number lists', () => {
    expect(parseNumbers('5, 3 8;1')).toEqual([5, 3, 8, 1])
    expect(parseNumbers('a, 2')).toBeNull()
    expect(parseNumbers('')).toBeNull()
    expect(parseNumbers('1 2 3', 2)).toBeNull()
  })
})

describe('code traces', () => {
  it('sum trace ends with the right total', () => {
    const tr = traceSum([3, 5, 2])
    expect(last(tr.steps).note).toContain('10')
    expect(last(tr.steps).line).toBe(5)
    expect(traceSum([]).steps.length).toBe(4)
  })

  it('leap-year trace follows the right branch', () => {
    const lastNote = (y: number) => last(traceLeapYear(y).steps)
    expect(lastNote(2000)).toMatchObject({ line: 3 })
    expect(lastNote(1900)).toMatchObject({ line: 5 })
    expect(lastNote(2024)).toMatchObject({ line: 7 })
    expect(lastNote(2026)).toMatchObject({ line: 9 })
  })
})
