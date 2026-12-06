import { describe, expect, it } from 'vitest'
import { parseProcs, simulate, type Proc } from './scheduling.ts'

const COURSE: Proc[] = [
  { name: 'P1', duree: 4, arrivee: 0 },
  { name: 'P2', duree: 3, arrivee: 1 },
  { name: 'P3', duree: 1, arrivee: 2 },
]
const EX4: Proc[] = [
  { name: 'P1', duree: 3, arrivee: 0 },
  { name: 'P2', duree: 6, arrivee: 1 },
  { name: 'P3', duree: 4, arrivee: 4 },
  { name: 'P4', duree: 2, arrivee: 6 },
  { name: 'P5', duree: 1, arrivee: 7 },
]
const ends = (r: ReturnType<typeof simulate>) => r.stats.map((s) => s.fin)

describe('scheduling simulator', () => {
  it('FIFO matches the course example', () => {
    const r = simulate('fifo', COURSE)
    expect(ends(r)).toEqual([4, 7, 8])
    expect(r.stats.map((s) => s.attente)).toEqual([0, 3, 5])
    expect(r.stats[2].latence).toBe(5)
  })

  it('Round Robin (quantum 1) matches the course example', () => {
    const r = simulate('rr', COURSE, 1)
    expect(ends(r)).toEqual([8, 7, 4])
    expect(r.stats.map((s) => s.sejour)).toEqual([8, 6, 2])
    expect(r.frames.map((f) => f.running).join('')).toBe('P1P2P1P3P2P1P2P1')
  })

  it('SJF, non-preemptive and preemptive', () => {
    expect(ends(simulate('fifo', EX4))).toEqual([3, 9, 13, 15, 16])
    expect(ends(simulate('sjf', EX4))).toEqual([3, 9, 16, 12, 10])
    expect(ends(simulate('srt', EX4))).toEqual([3, 16, 8, 11, 9])
  })

  it('preemptive priorities (bac 2022 exercise)', () => {
    const r = simulate('prio', [
      { name: 'P1', duree: 3, arrivee: 0, priorite: 4 },
      { name: 'P2', duree: 4, arrivee: 2, priorite: 2 },
      { name: 'P3', duree: 3, arrivee: 3, priorite: 1 },
      { name: 'P4', duree: 4, arrivee: 5, priorite: 3 },
    ])
    expect(ends(r)).toEqual([14, 9, 6, 13])
  })

  it('records idle time and context switches', () => {
    const r = simulate('fifo', [
      { name: 'A', duree: 1, arrivee: 0 },
      { name: 'B', duree: 1, arrivee: 3 },
    ])
    expect(r.frames.map((f) => f.running)).toEqual(['A', null, null, 'B'])
    expect(r.switches).toBe(1)
    expect(simulate('rr', [{ name: 'P1', duree: 15, arrivee: 0 }, { name: 'P2', duree: 4, arrivee: 4 }], 10).switches).toBe(2)
  })

  it('parses process lines', () => {
    expect(parseProcs('P1 4 0\nP2 3 1 2')).toEqual([
      { name: 'P1', duree: 4, arrivee: 0 },
      { name: 'P2', duree: 3, arrivee: 1, priorite: 2 },
    ])
    expect(parseProcs('P1 4')).toBeNull()
    expect(parseProcs('P1 4 0\nP1 2 1')).toBeNull()
    expect(parseProcs('')).toBeNull()
  })
})

describe('parseProcs accents', () => {
  it('accepts accented names like Café', () => {
    expect(parseProcs('Café 1 7')).toEqual([{ name: 'Café', duree: 1, arrivee: 7 }])
  })
})
