// Dashboard recommendations, all derived from real stored progress.
import type { Lesson, ProgressState, StationMeta } from './types.ts'
import { exerciseKey, isStationCompleted } from './progress.ts'
import { recommendedStations } from './diagnostic.ts'

export type NextActivity =
  | { kind: 'diagnostic' }
  | { kind: 'station'; id: string; reason: 'weak' | 'next' | 'current' }
  | { kind: 'all-done' }

/** Ids of stations whose content exists (openable), in teaching order. */
export function availableStationIds(stations: StationMeta[], lessons: Record<string, Lesson>): string[] {
  return stations.filter((s) => !!lessons[s.id]).map((s) => s.id)
}

export function nextActivity(state: ProgressState, available: string[], order: string[]): NextActivity {
  if (!state.diagnostic.firstCompletedAt) return { kind: 'diagnostic' }
  const open = available.filter((id) => !isStationCompleted(state, id))
  const weak = recommendedStations(state.diagnostic.lastReport, order).filter((id) => open.includes(id))
  if (weak.length > 0) return { kind: 'station', id: weak[0], reason: 'weak' }
  if (open.length > 0) return { kind: 'station', id: open[0], reason: 'next' }
  return { kind: 'all-done' }
}

/** Last visited station if it is not completed yet. */
export function currentStation(state: ProgressState, available: string[]): string | undefined {
  const id = state.lastStation
  if (id && available.includes(id) && !isStationCompleted(state, id)) return id
  return undefined
}

export interface ReviewItem {
  station: string
  exercise: string
  title: string
  reason: 'revealed' | 'failed'
  failures: number
}

export const REPEATED_FAILURES = 2

/** Exercises whose solution was revealed, or failed repeatedly and still unsolved. */
export function exercisesToReview(state: ProgressState, lessons: Record<string, Lesson>): ReviewItem[] {
  const items: ReviewItem[] = []
  for (const lesson of Object.values(lessons)) {
    for (const ex of [...lesson.guided, ...lesson.challenges]) {
      const ep = state.exercises[exerciseKey(lesson.id, ex.id)]
      if (!ep) continue
      if (ep.revealed && !ep.solvedFirst) {
        items.push({ station: lesson.id, exercise: ex.id, title: ex.title, reason: 'revealed', failures: ep.failures })
      } else if (!ep.solved && ep.failures >= REPEATED_FAILURES) {
        items.push({ station: lesson.id, exercise: ex.id, title: ex.title, reason: 'failed', failures: ep.failures })
      }
    }
  }
  return items
}

export interface ScoreItem {
  station: string
  at: string
  score: number
  total: number
}

export function recentScores(state: ProgressState, limit = 5): ScoreItem[] {
  const all: ScoreItem[] = []
  for (const [station, sp] of Object.entries(state.stations)) {
    for (const r of sp.assessmentHistory) all.push({ station, at: r.at, score: r.score, total: r.total })
  }
  return all.sort((a, b) => b.at.localeCompare(a.at)).slice(0, limit)
}
