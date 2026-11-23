// Single pure reducer for every progress change, plus derived selectors.
import type {
  AssessmentResult,
  DiagAnswer,
  DiagStatus,
  ExerciseKind,
  ExerciseProgress,
  Lesson,
  ProgressState,
  SectionId,
  StationProgress,
} from './types.ts'
import { READING_SECTIONS, SECTION_IDS } from './types.ts'
import { computeDiagnosticReport } from './diagnostic.ts'

export const XP = {
  section: 5,
  exercise: 10,
  codeExercise: 15,
  station: 50,
  diagnostic: 20,
} as const

export const XP_PER_LEVEL = 200

export function emptyProgress(at: string = new Date().toISOString()): ProgressState {
  return {
    version: 1,
    createdAt: at,
    stations: {},
    exercises: {},
    diagnostic: { answers: {}, history: [] },
    activeDays: [],
  }
}

export type ProgressAction =
  | { type: 'station/visit'; station: string; section: SectionId; at: string }
  | { type: 'section/read'; station: string; section: SectionId; at: string }
  | {
      type: 'exercise/attempt'
      station: string
      exercise: string
      kind: ExerciseKind
      correct: boolean
      answer: string
      at: string
    }
  | { type: 'exercise/reveal'; station: string; exercise: string; kind: ExerciseKind; at: string }
  | { type: 'playground/run'; station: string; at: string }
  | {
      type: 'assessment/answer'
      station: string
      question: string
      correct: boolean
      answer: string
      /** Every question of the assessment with its tags (to close the run). */
      questions: { id: string; tags: string[] }[]
      at: string
    }
  | { type: 'assessment/restart'; station: string; at: string }
  | { type: 'station/complete'; station: string; at: string }
  | { type: 'diagnostic/answer'; question: string; status: DiagStatus; answer: string; at: string }
  | { type: 'diagnostic/finish'; questions: { id: string; tags: string[] }[]; at: string }
  | { type: 'diagnostic/restart'; at: string }
  | { type: 'progress/import'; state: ProgressState }
  | { type: 'progress/reset'; at: string }

export function exerciseKey(station: string, exercise: string): string {
  return `${station}/${exercise}`
}

/** Local calendar day (YYYY-MM-DD) of an ISO timestamp. */
export function dayKey(at: string | Date): string {
  const d = typeof at === 'string' ? new Date(at) : at
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

function touchDay(state: ProgressState, at: string): ProgressState {
  const day = dayKey(at)
  if (state.activeDays.includes(day)) return state
  return { ...state, activeDays: [...state.activeDays, day].sort() }
}

function stationOf(state: ProgressState, id: string, at: string): StationProgress {
  return (
    state.stations[id] ?? {
      startedAt: at,
      lastSection: 'objectifs',
      sectionsRead: [],
      playgroundRuns: 0,
      assessmentCurrent: {},
      assessmentHistory: [],
    }
  )
}

function withStation(state: ProgressState, id: string, sp: StationProgress): ProgressState {
  return { ...state, stations: { ...state.stations, [id]: sp }, lastStation: id }
}

function exerciseOf(state: ProgressState, key: string, kind: ExerciseKind): ExerciseProgress {
  return (
    state.exercises[key] ?? {
      kind,
      attempts: 0,
      failures: 0,
      solved: false,
      revealed: false,
      solvedFirst: false,
    }
  )
}

export function progressReducer(state: ProgressState, action: ProgressAction): ProgressState {
  switch (action.type) {
    case 'progress/import':
      return action.state
    case 'progress/reset':
      return emptyProgress(action.at)

    case 'station/visit': {
      // Opening a page is not learning activity: it does not count for the streak.
      const sp = stationOf(state, action.station, action.at)
      if (state.stations[action.station] && sp.lastSection === action.section && state.lastStation === action.station) return state
      return withStation(state, action.station, { ...sp, lastSection: action.section })
    }

    case 'section/read': {
      const sp = stationOf(state, action.station, action.at)
      if (sp.sectionsRead.includes(action.section)) return state
      const next = { ...sp, sectionsRead: [...sp.sectionsRead, action.section] }
      return touchDay(withStation(state, action.station, next), action.at)
    }

    case 'exercise/attempt': {
      const key = exerciseKey(action.station, action.exercise)
      const ep = exerciseOf(state, key, action.kind)
      const firstSolve = action.correct && !ep.solved
      const next: ExerciseProgress = {
        ...ep,
        kind: action.kind,
        attempts: ep.attempts + 1,
        failures: ep.failures + (action.correct ? 0 : 1),
        solved: ep.solved || action.correct,
        solvedFirst: ep.solvedFirst || (firstSolve && !ep.revealed),
        firstSolvedAt: firstSolve ? action.at : ep.firstSolvedAt,
        lastAt: action.at,
        lastAnswer: action.answer,
      }
      const sp = stationOf(state, action.station, action.at)
      const s2 = withStation(state, action.station, sp)
      return touchDay({ ...s2, exercises: { ...s2.exercises, [key]: next } }, action.at)
    }

    case 'exercise/reveal': {
      const key = exerciseKey(action.station, action.exercise)
      const ep = exerciseOf(state, key, action.kind)
      if (ep.revealed) return state
      const sp = stationOf(state, action.station, action.at)
      const s2 = withStation(state, action.station, sp)
      return touchDay(
        { ...s2, exercises: { ...s2.exercises, [key]: { ...ep, revealed: true, lastAt: action.at } } },
        action.at,
      )
    }

    case 'playground/run': {
      const sp = stationOf(state, action.station, action.at)
      return touchDay(
        withStation(state, action.station, { ...sp, playgroundRuns: sp.playgroundRuns + 1 }),
        action.at,
      )
    }

    case 'assessment/answer': {
      const sp = stationOf(state, action.station, action.at)
      if (sp.assessmentCurrent[action.question]) return state // first answer counts
      const current = {
        ...sp.assessmentCurrent,
        [action.question]: { correct: action.correct, answer: action.answer },
      }
      let history = sp.assessmentHistory
      const done = action.questions.every((q) => current[q.id])
      if (done) {
        const byTag: AssessmentResult['byTag'] = {}
        let score = 0
        for (const q of action.questions) {
          const ok = current[q.id].correct
          if (ok) score++
          for (const tag of q.tags) {
            const [c, t] = byTag[tag] ?? [0, 0]
            byTag[tag] = [c + (ok ? 1 : 0), t + 1]
          }
        }
        history = [...history, { at: action.at, score, total: action.questions.length, byTag }]
      }
      return touchDay(
        withStation(state, action.station, { ...sp, assessmentCurrent: current, assessmentHistory: history }),
        action.at,
      )
    }

    case 'assessment/restart': {
      const sp = stationOf(state, action.station, action.at)
      return withStation(state, action.station, { ...sp, assessmentCurrent: {} })
    }

    case 'station/complete': {
      const sp = stationOf(state, action.station, action.at)
      if (sp.completedAt) return state
      return touchDay(withStation(state, action.station, { ...sp, completedAt: action.at }), action.at)
    }

    case 'diagnostic/answer': {
      const answer: DiagAnswer = { status: action.status, answer: action.answer, at: action.at }
      return touchDay(
        {
          ...state,
          diagnostic: { ...state.diagnostic, answers: { ...state.diagnostic.answers, [action.question]: answer } },
        },
        action.at,
      )
    }

    case 'diagnostic/finish': {
      const report = computeDiagnosticReport(state.diagnostic.answers, action.questions, action.at)
      return touchDay(
        {
          ...state,
          diagnostic: {
            ...state.diagnostic,
            firstCompletedAt: state.diagnostic.firstCompletedAt ?? action.at,
            lastReport: report,
            history: [...state.diagnostic.history, report],
          },
        },
        action.at,
      )
    }

    case 'diagnostic/restart':
      return touchDay({ ...state, diagnostic: { ...state.diagnostic, answers: {} } }, action.at)
  }
}

// ---------- Selectors ----------

export function stationProgress(state: ProgressState, id: string): StationProgress | undefined {
  return state.stations[id]
}

function exercisesDone(state: ProgressState, station: string, list: { id: string }[]): boolean {
  return list.every((e) => {
    const ep = state.exercises[exerciseKey(station, e.id)]
    return !!ep && (ep.solved || ep.revealed)
  })
}

export function isSectionDone(state: ProgressState, lesson: Lesson, section: SectionId): boolean {
  const sp = state.stations[lesson.id]
  if (!sp) return false
  switch (section) {
    case 'guides':
      return exercisesDone(state, lesson.id, lesson.guided)
    case 'defis':
      return exercisesDone(state, lesson.id, lesson.challenges)
    case 'atelier':
      return sp.playgroundRuns > 0
    case 'evaluation':
      return sp.assessmentHistory.length > 0
    default:
      return sp.sectionsRead.includes(section)
  }
}

export function sectionsDoneCount(state: ProgressState, lesson: Lesson): number {
  return SECTION_IDS.filter((s) => isSectionDone(state, lesson, s)).length
}

export function allSectionsDone(state: ProgressState, lesson: Lesson): boolean {
  return sectionsDoneCount(state, lesson) === SECTION_IDS.length
}

export function isStationCompleted(state: ProgressState, id: string): boolean {
  return !!state.stations[id]?.completedAt
}

function exerciseXp(ep: ExerciseProgress): number {
  if (!ep.solvedFirst) return 0
  return ep.kind === 'code' ? XP.codeExercise : XP.exercise
}

/** XP earned inside one station (sections read, exercises, completion bonus). */
export function stationXp(state: ProgressState, id: string): number {
  const sp = state.stations[id]
  let xp = 0
  if (sp) {
    xp += sp.sectionsRead.filter((s) => READING_SECTIONS.includes(s)).length * XP.section
    if (sp.completedAt) xp += XP.station
  }
  const prefix = `${id}/`
  for (const [key, ep] of Object.entries(state.exercises)) {
    if (key.startsWith(prefix)) xp += exerciseXp(ep)
  }
  return xp
}

export function totalXp(state: ProgressState): number {
  const ids = new Set<string>(Object.keys(state.stations))
  for (const key of Object.keys(state.exercises)) ids.add(key.split('/')[0])
  let xp = 0
  for (const id of ids) xp += stationXp(state, id)
  if (state.diagnostic.firstCompletedAt) xp += XP.diagnostic
  return xp
}

export function levelOf(xp: number): { level: number; into: number; toNext: number } {
  const level = Math.floor(xp / XP_PER_LEVEL) + 1
  const into = xp % XP_PER_LEVEL
  return { level, into, toNext: XP_PER_LEVEL - into }
}

function shiftDay(day: string, delta: number): string {
  const [y, m, d] = day.split('-').map(Number)
  return dayKey(new Date(y, m - 1, d + delta, 12))
}

/**
 * Consecutive active days ending today. If today has no activity yet, the
 * streak is still alive when yesterday was active.
 */
export function streakOf(activeDays: string[], today: string): number {
  const set = new Set(activeDays)
  let cursor = set.has(today) ? today : shiftDay(today, -1)
  let n = 0
  while (set.has(cursor)) {
    n++
    cursor = shiftDay(cursor, -1)
  }
  return n
}

export type StationStatus = 'soon' | 'todo' | 'inprogress' | 'done' | 'review'

export const STATUS_LABELS: Record<StationStatus, string> = {
  soon: 'Bientôt',
  todo: 'À faire',
  inprogress: 'En cours',
  done: 'Terminé',
  review: 'À réviser',
}

export const REVIEW_THRESHOLD = 0.6

export function stationStatus(state: ProgressState, id: string, available: boolean): StationStatus {
  if (!available) return 'soon'
  const sp = state.stations[id]
  if (!sp) {
    const touched = Object.keys(state.exercises).some((k) => k.startsWith(`${id}/`))
    return touched ? 'inprogress' : 'todo'
  }
  if (sp.completedAt) {
    const last = sp.assessmentHistory[sp.assessmentHistory.length - 1]
    const weakScore = !!last && last.score / last.total < REVIEW_THRESHOLD
    const revealed = Object.entries(state.exercises).some(
      ([k, ep]) => k.startsWith(`${id}/`) && ep.revealed && !ep.solvedFirst,
    )
    return weakScore || revealed ? 'review' : 'done'
  }
  return 'inprogress'
}
