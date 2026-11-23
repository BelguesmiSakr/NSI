import { describe, expect, it } from 'vitest'
import {
  XP,
  emptyProgress,
  isSectionDone,
  levelOf,
  progressReducer,
  sectionsDoneCount,
  stationStatus,
  stationXp,
  streakOf,
  totalXp,
  type ProgressAction,
} from './progress.ts'
import type { Lesson, ProgressState } from './types.ts'
import { READING_SECTIONS } from './types.ts'
import { computeDiagnosticReport, recommendedStations, weakTags } from './diagnostic.ts'
import { exportProgress, importProgress, normalizeProgress, MemoryRepository } from './repository.ts'
import { nextActivity } from './recommend.ts'

const AT = '2026-11-25T12:00:00'
const at = (day: number) => `2026-11-${String(day).padStart(2, '0')}T12:00:00`

function run(actions: ProgressAction[], s: ProgressState = emptyProgress(AT)): ProgressState {
  return actions.reduce(progressReducer, s)
}

const lesson: Lesson = {
  id: 'demo',
  objectives: ['o'],
  intro: [{ t: 'p', text: 'x' }],
  course: [{ t: 'p', text: 'x' }],
  definitions: [{ term: 'a', def: 'b' }],
  retenir: ['r'],
  visuals: [{ t: 'visual', id: 'croissance' }],
  guided: [
    { kind: 'qcm', id: 'g1', title: 'G1', prompt: 'p', tags: ['t'], explanation: 'e', options: ['a', 'b'], answer: 0 },
    { kind: 'code', id: 'g2', title: 'G2', prompt: 'p', tags: ['t'], explanation: 'e', starter: '', solution: '', tests: [] },
  ],
  playground: { starter: '', ideas: [] },
  challenges: [{ kind: 'short', id: 'c1', title: 'C1', prompt: 'p', tags: ['t'], explanation: 'e', accept: ['1'] }],
  assessment: [
    { kind: 'qcm', id: 'a1', title: 'A1', prompt: 'p', tags: ['boucles'], explanation: 'e', options: ['a', 'b'], answer: 0 },
    { kind: 'qcm', id: 'a2', title: 'A2', prompt: 'p', tags: ['boucles', 'listes'], explanation: 'e', options: ['a', 'b'], answer: 0 },
  ],
}
const questions = lesson.assessment.map((q) => ({ id: q.id, tags: q.tags }))

describe('progress reducer', () => {
  it('starts empty with zero XP', () => {
    const s = emptyProgress(AT)
    expect(totalXp(s)).toBe(0)
    expect(sectionsDoneCount(s, lesson)).toBe(0)
    expect(stationStatus(s, 'demo', true)).toBe('todo')
    expect(stationStatus(s, 'demo', false)).toBe('soon')
  })

  it('marks reading sections once and gives section XP once', () => {
    const s = run([
      { type: 'section/read', station: 'demo', section: 'objectifs', at: AT },
      { type: 'section/read', station: 'demo', section: 'objectifs', at: AT },
    ])
    expect(s.stations.demo.sectionsRead).toEqual(['objectifs'])
    expect(stationXp(s, 'demo')).toBe(XP.section)
    expect(s.lastStation).toBe('demo')
    expect(stationStatus(s, 'demo', true)).toBe('inprogress')
  })

  it('gives XP only on first solve, never after a reveal', () => {
    const s = run([
      { type: 'exercise/attempt', station: 'demo', exercise: 'g1', kind: 'qcm', correct: false, answer: '1', at: AT },
      { type: 'exercise/attempt', station: 'demo', exercise: 'g1', kind: 'qcm', correct: true, answer: '0', at: AT },
      { type: 'exercise/attempt', station: 'demo', exercise: 'g1', kind: 'qcm', correct: true, answer: '0', at: AT },
      { type: 'exercise/attempt', station: 'demo', exercise: 'g2', kind: 'code', correct: true, answer: 'x', at: AT },
      { type: 'exercise/reveal', station: 'demo', exercise: 'c1', kind: 'short', at: AT },
      { type: 'exercise/attempt', station: 'demo', exercise: 'c1', kind: 'short', correct: true, answer: '1', at: AT },
    ])
    expect(s.exercises['demo/g1']).toMatchObject({ attempts: 3, failures: 1, solved: true, solvedFirst: true })
    expect(s.exercises['demo/c1']).toMatchObject({ solved: true, revealed: true, solvedFirst: false })
    expect(stationXp(s, 'demo')).toBe(XP.exercise + XP.codeExercise)
  })

  it('derives exercise sections from solved or revealed exercises', () => {
    let s = run([
      { type: 'exercise/attempt', station: 'demo', exercise: 'g1', kind: 'qcm', correct: true, answer: '0', at: AT },
    ])
    expect(isSectionDone(s, lesson, 'guides')).toBe(false)
    s = run([{ type: 'exercise/reveal', station: 'demo', exercise: 'g2', kind: 'code', at: AT }], s)
    expect(isSectionDone(s, lesson, 'guides')).toBe(true)
    expect(isSectionDone(s, lesson, 'atelier')).toBe(false)
    s = run([{ type: 'playground/run', station: 'demo', at: AT }], s)
    expect(isSectionDone(s, lesson, 'atelier')).toBe(true)
  })

  it('records an assessment result when every question is answered; first answer counts', () => {
    let s = run([
      { type: 'assessment/answer', station: 'demo', question: 'a1', correct: true, answer: '0', questions, at: AT },
      { type: 'assessment/answer', station: 'demo', question: 'a1', correct: false, answer: '1', questions, at: AT },
    ])
    expect(s.stations.demo.assessmentHistory).toHaveLength(0)
    expect(isSectionDone(s, lesson, 'evaluation')).toBe(false)
    s = run([{ type: 'assessment/answer', station: 'demo', question: 'a2', correct: false, answer: '1', questions, at: AT }], s)
    const r = s.stations.demo.assessmentHistory[0]
    expect(r).toMatchObject({ score: 1, total: 2 })
    expect(r.byTag).toEqual({ boucles: [1, 2], listes: [0, 1] })
    expect(isSectionDone(s, lesson, 'evaluation')).toBe(true)
    s = run([{ type: 'assessment/restart', station: 'demo', at: AT }], s)
    expect(s.stations.demo.assessmentCurrent).toEqual({})
    expect(s.stations.demo.assessmentHistory).toHaveLength(1)
  })

  it('completes a station once and awards the station bonus once', () => {
    const actions: ProgressAction[] = [
      ...READING_SECTIONS.map((section) => ({ type: 'section/read' as const, station: 'demo', section, at: AT })),
      { type: 'exercise/attempt', station: 'demo', exercise: 'g1', kind: 'qcm', correct: true, answer: '0', at: AT },
      { type: 'exercise/attempt', station: 'demo', exercise: 'g2', kind: 'code', correct: true, answer: '', at: AT },
      { type: 'exercise/attempt', station: 'demo', exercise: 'c1', kind: 'short', correct: true, answer: '1', at: AT },
      { type: 'playground/run', station: 'demo', at: AT },
      { type: 'assessment/answer', station: 'demo', question: 'a1', correct: true, answer: '0', questions, at: AT },
      { type: 'assessment/answer', station: 'demo', question: 'a2', correct: true, answer: '0', questions, at: AT },
    ]
    let s = run(actions)
    expect(sectionsDoneCount(s, lesson)).toBe(10)
    s = run([
      { type: 'station/complete', station: 'demo', at: AT },
      { type: 'station/complete', station: 'demo', at: at(26) },
    ], s)
    expect(s.stations.demo.completedAt).toBe(AT)
    const expected = 6 * XP.section + XP.exercise + XP.codeExercise + XP.exercise + XP.station
    expect(stationXp(s, 'demo')).toBe(expected)
    expect(stationStatus(s, 'demo', true)).toBe('done')
  })

  it('flags a completed station "à réviser" when the last score is below 60%', () => {
    let s = run([
      { type: 'assessment/answer', station: 'demo', question: 'a1', correct: false, answer: '1', questions, at: AT },
      { type: 'assessment/answer', station: 'demo', question: 'a2', correct: true, answer: '0', questions, at: AT },
      { type: 'station/complete', station: 'demo', at: AT },
    ])
    expect(stationStatus(s, 'demo', true)).toBe('review') // 1/2 = 50 %
    s = run([
      { type: 'assessment/restart', station: 'demo', at: AT },
      { type: 'assessment/answer', station: 'demo', question: 'a1', correct: true, answer: '0', questions, at: AT },
      { type: 'assessment/answer', station: 'demo', question: 'a2', correct: true, answer: '0', questions, at: AT },
    ], s)
    expect(stationStatus(s, 'demo', true)).toBe('done')
  })

  it('flags a completed station "à réviser" when a solution was revealed', () => {
    const s = run([
      { type: 'exercise/reveal', station: 'demo', exercise: 'g2', kind: 'code', at: AT },
      { type: 'station/complete', station: 'demo', at: AT },
    ])
    expect(stationStatus(s, 'demo', true)).toBe('review')
  })

  it('reset returns an empty state', () => {
    const s = run([{ type: 'section/read', station: 'demo', section: 'cours', at: AT }, { type: 'progress/reset', at: AT }])
    expect(s).toEqual(emptyProgress(AT))
  })
})

describe('level and streak', () => {
  it('levels every 200 XP', () => {
    expect(levelOf(0)).toEqual({ level: 1, into: 0, toNext: 200 })
    expect(levelOf(199).level).toBe(1)
    expect(levelOf(200)).toEqual({ level: 2, into: 0, toNext: 200 })
    expect(levelOf(450)).toEqual({ level: 3, into: 50, toNext: 150 })
  })

  it('counts consecutive active days ending today or yesterday', () => {
    expect(streakOf([], '2026-11-25')).toBe(0)
    expect(streakOf(['2026-11-23', '2026-11-24', '2026-11-25'], '2026-11-25')).toBe(3)
    expect(streakOf(['2026-11-23', '2026-11-24'], '2026-11-25')).toBe(2)
    expect(streakOf(['2026-11-22', '2026-11-24', '2026-11-25'], '2026-11-25')).toBe(2)
    expect(streakOf(['2026-11-20'], '2026-11-25')).toBe(0)
    // across a month boundary
    expect(streakOf(['2026-11-30', '2026-12-01'], '2026-12-01')).toBe(2)
  })

  it('records active days from real events only', () => {
    const s = run([
      { type: 'section/read', station: 'demo', section: 'cours', at: at(24) },
      { type: 'playground/run', station: 'demo', at: at(25) },
      { type: 'playground/run', station: 'demo', at: at(25) },
    ])
    expect(s.activeDays).toEqual(['2026-11-24', '2026-11-25'])
  })
})

describe('diagnostic scoring', () => {
  const qs = [
    { id: 'q1', tags: ['python-bases'] },
    { id: 'q2', tags: ['python-bases'] },
    { id: 'q3', tags: ['recherche-tri'] },
    { id: 'q4', tags: ['recherche-tri'] },
    { id: 'q5', tags: ['tables-dicts'] },
  ]

  it('separates unknown from wrong, unanswered counts as unknown', () => {
    const r = computeDiagnosticReport(
      {
        q1: { status: 'correct', answer: '0' },
        q2: { status: 'unknown', answer: '' },
        q3: { status: 'wrong', answer: '1' },
        q5: { status: 'correct', answer: '2' },
      },
      qs,
      AT,
    )
    expect(r.byTag['python-bases']).toEqual({ correct: 1, wrong: 0, unknown: 1 })
    expect(r.byTag['recherche-tri']).toEqual({ correct: 0, wrong: 1, unknown: 1 })
    expect(r.byTag['tables-dicts']).toEqual({ correct: 1, wrong: 0, unknown: 0 })
    expect(weakTags(r).sort()).toEqual(['python-bases', 'recherche-tri'])
    expect(recommendedStations(r, ['python-bases', 'tables-dicts', 'recherche-tri'])).toEqual([
      'python-bases',
      'recherche-tri',
    ])
  })

  it('awards diagnostic XP once across retakes and keeps the latest report', () => {
    let s = run([
      { type: 'diagnostic/answer', question: 'q1', status: 'wrong', answer: '1', at: AT },
      { type: 'diagnostic/finish', questions: qs, at: AT },
    ])
    expect(totalXp(s)).toBe(XP.diagnostic)
    s = run([
      { type: 'diagnostic/restart', at: at(26) },
      { type: 'diagnostic/answer', question: 'q1', status: 'correct', answer: '0', at: at(26) },
      { type: 'diagnostic/finish', questions: qs, at: at(26) },
    ], s)
    expect(totalXp(s)).toBe(XP.diagnostic)
    expect(s.diagnostic.firstCompletedAt).toBe(AT)
    expect(s.diagnostic.history).toHaveLength(2)
    expect(s.diagnostic.lastReport!.byTag['python-bases'].correct).toBe(1)
  })

  it('drives the next recommended activity', () => {
    const order = ['python-bases', 'tables-dicts', 'recherche-tri']
    const empty = emptyProgress(AT)
    expect(nextActivity(empty, order, order)).toEqual({ kind: 'diagnostic' })
    const s = run([
      { type: 'diagnostic/answer', question: 'q1', status: 'correct', answer: '', at: AT },
      { type: 'diagnostic/answer', question: 'q2', status: 'correct', answer: '', at: AT },
      { type: 'diagnostic/answer', question: 'q5', status: 'correct', answer: '', at: AT },
      { type: 'diagnostic/finish', questions: qs, at: AT },
    ])
    expect(nextActivity(s, order, order)).toEqual({ kind: 'station', id: 'recherche-tri', reason: 'weak' })
    const s2 = run([
      { type: 'diagnostic/restart', at: AT },
      ...qs.map((q) => ({ type: 'diagnostic/answer' as const, question: q.id, status: 'correct' as const, answer: '', at: AT })),
      { type: 'diagnostic/finish', questions: qs, at: AT },
    ], s)
    expect(nextActivity(s2, order, order)).toEqual({ kind: 'station', id: 'python-bases', reason: 'next' })
  })
})

describe('persistence', () => {
  it('round-trips through export and import', () => {
    const s = run([
      { type: 'section/read', station: 'demo', section: 'cours', at: AT },
      { type: 'exercise/attempt', station: 'demo', exercise: 'g1', kind: 'qcm', correct: true, answer: '0', at: AT },
      { type: 'assessment/answer', station: 'demo', question: 'a1', correct: true, answer: '0', questions, at: AT },
      { type: 'assessment/answer', station: 'demo', question: 'a2', correct: true, answer: '0', questions, at: AT },
      { type: 'diagnostic/answer', question: 'q1', status: 'unknown', answer: '', at: AT },
      { type: 'diagnostic/finish', questions: [{ id: 'q1', tags: ['x'] }], at: AT },
    ])
    const res = importProgress(exportProgress(s, AT))
    expect(res.ok).toBe(true)
    if (res.ok) expect(res.state).toEqual(s)
  })

  it('rejects invalid files with a French message', () => {
    expect(importProgress('pas du json')).toMatchObject({ ok: false })
    expect(importProgress('{"version": 2}')).toMatchObject({ ok: false })
  })

  it('tolerates broken fields', () => {
    const s = normalizeProgress({
      version: 1,
      createdAt: AT,
      stations: { demo: { sectionsRead: ['cours', 'nope', 3], lastSection: 'bad', playgroundRuns: 'x' }, bad: 4 },
      exercises: { 'demo/g1': { kind: 'weird', solved: 'yes' } },
      activeDays: ['2026-11-25', 'hier', '2026-11-25'],
    })
    expect(s.stations.demo.sectionsRead).toEqual(['cours'])
    expect(s.stations.demo.lastSection).toBe('objectifs')
    expect(s.stations.demo.playgroundRuns).toBe(0)
    expect(s.stations.bad).toBeUndefined()
    expect(s.exercises['demo/g1']).toMatchObject({ kind: 'qcm', solved: false })
    expect(s.activeDays).toEqual(['2026-11-25'])
    expect(s.diagnostic).toEqual({ answers: {}, history: [] })
  })

  it('falls back to an empty state for garbage', () => {
    expect(normalizeProgress(null).version).toBe(1)
    expect(normalizeProgress('x').stations).toEqual({})
  })

  it('memory repository keeps the last saved state', () => {
    const repo = new MemoryRepository()
    const s = run([{ type: 'playground/run', station: 'demo', at: AT }])
    repo.save(s)
    expect(repo.load()).toBe(s)
    expect(repo.persistent).toBe(false)
  })
})
