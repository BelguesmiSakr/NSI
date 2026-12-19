import { describe, expect, it } from 'vitest'
import {
  EMPTY_PILE_FILE,
  ajouterFinFrames,
  ajouterPartout,
  ajouterTeteFrames,
  longueurFrames,
  parseLabels,
  retirerPartout,
  retirerTeteFrames,
  twoStackFrames,
} from './linear.ts'

const last = <T,>(a: T[]) => a[a.length - 1]

describe('pile vs file', () => {
  it('the same insertions come out in opposite orders', () => {
    let s = EMPTY_PILE_FILE
    for (const v of ['A', 'B', 'C']) s = ajouterPartout(s, v)
    s = retirerPartout(retirerPartout(s))
    expect(s.sortiesPile).toEqual(['C', 'B'])
    expect(s.sortiesFile).toEqual(['A', 'B'])
    expect(s.pile).toEqual(['A'])
    expect(s.file).toEqual(['C'])
  })

  it('removing from empty structures changes nothing', () => {
    expect(retirerPartout(EMPTY_PILE_FILE)).toBe(EMPTY_PILE_FILE)
  })
})

describe('file with two piles', () => {
  it('is FIFO', () => {
    const f = twoStackFrames([
      { op: 'enfiler', v: '1' },
      { op: 'enfiler', v: '2' },
      { op: 'enfiler', v: '3' },
      { op: 'defiler' },
      { op: 'enfiler', v: '4' },
      { op: 'defiler' },
      { op: 'defiler' },
      { op: 'defiler' },
    ])
    expect(last(f).sorties).toEqual(['1', '2', '3', '4'])
    expect(last(f).entree).toEqual([])
    expect(last(f).sortie).toEqual([])
  })

  it('transfers only when the exit pile is empty', () => {
    const f = twoStackFrames([
      { op: 'enfiler', v: 'a' },
      { op: 'enfiler', v: 'b' },
      { op: 'defiler' },
      { op: 'enfiler', v: 'c' },
      { op: 'defiler' },
    ])
    // after the second defiler, c is still waiting in the entry pile
    expect(last(f).entree).toEqual(['c'])
    expect(last(f).sorties).toEqual(['a', 'b'])
    expect(f.filter((x) => x.focus === 'transfert')).toHaveLength(2)
  })

  it('defiler on an empty file is harmless', () => {
    const f = twoStackFrames([{ op: 'defiler' }])
    expect(last(f).sorties).toEqual([])
  })
})

describe('linked list frames', () => {
  it('longueur visits every cell and ends on None', () => {
    const f = longueurFrames(['3', '5', '8'])
    expect(last(f).info).toBe('n = 3')
    expect(last(f).courant).toBe(3)
    expect(last(f).done).toBe(true)
    expect(last(longueurFrames([])).info).toBe('n = 0')
  })

  it('ajouter en tête has a constant number of steps', () => {
    expect(ajouterTeteFrames(['1'], 'x')).toHaveLength(3)
    expect(ajouterTeteFrames(['1', '2', '3', '4', '5'], 'x')).toHaveLength(3)
    expect(last(ajouterTeteFrames(['1', '2'], 'x')).values).toEqual(['x', '1', '2'])
  })

  it('ajouter en fin walks the whole list and stops on the last cell', () => {
    const short = ajouterFinFrames(['1', '2'], 'x')
    const long = ajouterFinFrames(['1', '2', '3', '4', '5'], 'x')
    expect(long.length - short.length).toBe(3)
    expect(last(long).values).toEqual(['1', '2', '3', '4', '5', 'x'])
    expect(last(long).courant).toBe(4)
    expect(last(ajouterFinFrames([], 'x')).values).toEqual(['x'])
  })

  it('retirer la tête', () => {
    expect(last(retirerTeteFrames(['1', '2'])).values).toEqual(['2'])
    expect(last(retirerTeteFrames([])).values).toEqual([])
  })

  it('parses labels', () => {
    expect(parseLabels('3, 5 ,8')).toEqual(['3', '5', '8'])
    expect(parseLabels('')).toEqual([])
    expect(parseLabels('1,2,3,4,5,6,7,8')).toBeNull()
    expect(parseLabels('toolong')).toBeNull()
  })
})
