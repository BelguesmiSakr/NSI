// Static catalogue: registry + available lessons, and per-station view helpers.
import { LESSONS } from '../content/index.ts'
import { STATIONS, STATION_ORDER, ETAPES, visibleStations, stationMeta } from '../content/registry.ts'
import { DIAGNOSTIC_QUESTIONS, EXTRA_TAG_LABELS } from '../content/diagnostic.ts'
import { availableStationIds } from '../domain/recommend.ts'
import { sectionsDoneCount, stationStatus, stationXp, type StationStatus } from '../domain/progress.ts'
import type { ProgressState, StationMeta } from '../domain/types.ts'
import { SECTION_IDS } from '../domain/types.ts'

export { LESSONS, STATIONS, STATION_ORDER, ETAPES, stationMeta }

/** Openable lesson stations, in teaching order. */
export const AVAILABLE: string[] = availableStationIds(visibleStations(), LESSONS)

export const DIAG_QUESTIONS_META = DIAGNOSTIC_QUESTIONS.map((q) => ({ id: q.id, tags: q.tags }))

export function tagLabel(tag: string): string {
  return stationMeta(tag)?.title ?? EXTRA_TAG_LABELS[tag] ?? tag
}

export interface StationView {
  meta: StationMeta
  available: boolean
  status: StationStatus
  sectionsDone: number
  sectionsTotal: number
  xp: number
  href: string | null
}

export function diagnosticStatus(state: ProgressState): StationStatus {
  if (state.diagnostic.firstCompletedAt) return 'done'
  return Object.keys(state.diagnostic.answers).length > 0 ? 'inprogress' : 'todo'
}

export function stationView(state: ProgressState, meta: StationMeta): StationView {
  if (meta.id === 'diagnostic') {
    return {
      meta,
      available: true,
      status: diagnosticStatus(state),
      sectionsDone: 0,
      sectionsTotal: 0,
      xp: state.diagnostic.firstCompletedAt ? 20 : 0,
      href: '/echauffement',
    }
  }
  const lesson = LESSONS[meta.id]
  const available = !!lesson
  return {
    meta,
    available,
    status: stationStatus(state, meta.id, available),
    sectionsDone: lesson ? sectionsDoneCount(state, lesson) : 0,
    sectionsTotal: SECTION_IDS.length,
    xp: available ? stationXp(state, meta.id) : 0,
    href: available ? `/station/${meta.id}` : null,
  }
}
