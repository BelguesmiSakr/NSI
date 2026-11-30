// Persistence: versioned JSON, tolerant parsing, in-memory fallback.
import type {
  AssessmentAnswer,
  AssessmentResult,
  DiagAnswer,
  DiagnosticProgress,
  DiagnosticReport,
  ExerciseKind,
  ExerciseProgress,
  ProgressState,
  SectionId,
  StationProgress,
} from './types.ts'
import { EXERCISE_KINDS, SECTION_IDS } from './types.ts'
import { emptyProgress } from './progress.ts'

export interface ProgressRepository {
  load(): ProgressState
  save(state: ProgressState): void
  /** False when the browser blocks storage (private mode, disabled cookies). */
  readonly persistent: boolean
}

export const STORAGE_KEY = 'nsi-parcours/progress'
export const EXPORT_APP = 'nsi-parcours'

type Obj = Record<string, unknown>
const isObj = (v: unknown): v is Obj => typeof v === 'object' && v !== null && !Array.isArray(v)
const str = (v: unknown): string | undefined => (typeof v === 'string' ? v : undefined)
const num = (v: unknown, d = 0): number => (typeof v === 'number' && Number.isFinite(v) ? v : d)
const bool = (v: unknown): boolean => v === true
const isSection = (v: unknown): v is SectionId => typeof v === 'string' && (SECTION_IDS as readonly string[]).includes(v)
const isDay = (v: unknown): v is string => typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v)

function mapObj<T>(v: unknown, f: (x: unknown) => T | undefined): Record<string, T> {
  const out: Record<string, T> = {}
  if (!isObj(v)) return out
  for (const [k, x] of Object.entries(v)) {
    const y = f(x)
    if (y !== undefined) out[k] = y
  }
  return out
}

function parseByTag(v: unknown): Record<string, [number, number]> {
  return mapObj(v, (x) => (Array.isArray(x) && x.length === 2 ? [num(x[0]), num(x[1])] : undefined))
}

function parseResult(v: unknown): AssessmentResult | undefined {
  if (!isObj(v) || !str(v.at)) return undefined
  return { at: v.at as string, score: num(v.score), total: num(v.total, 1), byTag: parseByTag(v.byTag) }
}

function parseStation(v: unknown): StationProgress | undefined {
  if (!isObj(v)) return undefined
  const current = mapObj<AssessmentAnswer>(v.assessmentCurrent, (x) =>
    isObj(x) ? { correct: bool(x.correct), answer: str(x.answer) ?? '' } : undefined,
  )
  return {
    startedAt: str(v.startedAt) ?? new Date(0).toISOString(),
    lastSection: isSection(v.lastSection) ? v.lastSection : 'objectifs',
    sectionsRead: Array.isArray(v.sectionsRead) ? [...new Set(v.sectionsRead.filter(isSection))] : [],
    playgroundRuns: num(v.playgroundRuns),
    assessmentCurrent: current,
    assessmentHistory: Array.isArray(v.assessmentHistory)
      ? v.assessmentHistory.map(parseResult).filter((x): x is AssessmentResult => !!x)
      : [],
    completedAt: str(v.completedAt),
  }
}

function parseExercise(v: unknown): ExerciseProgress | undefined {
  if (!isObj(v)) return undefined
  const kind: ExerciseKind =
    typeof v.kind === 'string' && (EXERCISE_KINDS as readonly string[]).includes(v.kind) ? (v.kind as ExerciseKind) : 'qcm'
  return {
    kind,
    attempts: num(v.attempts),
    failures: num(v.failures),
    solved: bool(v.solved),
    revealed: bool(v.revealed),
    solvedFirst: bool(v.solvedFirst),
    firstSolvedAt: str(v.firstSolvedAt),
    lastAt: str(v.lastAt),
    lastAnswer: str(v.lastAnswer),
  }
}

function parseReport(v: unknown): DiagnosticReport | undefined {
  if (!isObj(v) || !str(v.at)) return undefined
  return {
    at: v.at as string,
    byTag: mapObj(v.byTag, (x) =>
      isObj(x) ? { correct: num(x.correct), wrong: num(x.wrong), unknown: num(x.unknown) } : undefined,
    ),
  }
}

function parseDiagnostic(v: unknown): DiagnosticProgress {
  if (!isObj(v)) return { answers: {}, history: [] }
  return {
    answers: mapObj<DiagAnswer>(v.answers, (x) =>
      isObj(x) && (x.status === 'correct' || x.status === 'wrong' || x.status === 'unknown')
        ? { status: x.status, answer: str(x.answer) ?? '', at: str(x.at) }
        : undefined,
    ),
    firstCompletedAt: str(v.firstCompletedAt),
    lastReport: parseReport(v.lastReport),
    history: Array.isArray(v.history)
      ? v.history.map(parseReport).filter((x): x is DiagnosticReport => !!x)
      : [],
  }
}

/** Turns any JSON value into a valid state; unknown or broken fields are dropped. */
export function normalizeProgress(raw: unknown): ProgressState {
  // Accept both a bare state and an export envelope { app, exportedAt, progress }.
  const v = isObj(raw) && isObj(raw.progress) ? raw.progress : raw
  if (!isObj(v) || v.version !== 1) return emptyProgress()
  return {
    version: 1,
    createdAt: str(v.createdAt) ?? new Date().toISOString(),
    stations: mapObj(v.stations, parseStation),
    exercises: mapObj(v.exercises, parseExercise),
    diagnostic: parseDiagnostic(v.diagnostic),
    activeDays: Array.isArray(v.activeDays) ? [...new Set(v.activeDays.filter(isDay))].sort() : [],
    lastStation: str(v.lastStation),
  }
}

export function serializeProgress(state: ProgressState): string {
  return JSON.stringify(state)
}

export interface ExportEnvelope {
  app: typeof EXPORT_APP
  exportedAt: string
  progress: ProgressState
}

export function exportProgress(state: ProgressState, at = new Date().toISOString()): string {
  const env: ExportEnvelope = { app: EXPORT_APP, exportedAt: at, progress: state }
  return JSON.stringify(env, null, 2)
}

export type ImportResult = { ok: true; state: ProgressState } | { ok: false; error: string }

export function importProgress(text: string): ImportResult {
  let raw: unknown
  try {
    raw = JSON.parse(text)
  } catch {
    return { ok: false, error: "Ce fichier n'est pas un JSON valide." }
  }
  const v = isObj(raw) && isObj(raw.progress) ? raw.progress : raw
  if (!isObj(v) || v.version !== 1) {
    return { ok: false, error: "Ce fichier ne ressemble pas à une progression exportée depuis cette plateforme." }
  }
  return { ok: true, state: normalizeProgress(v) }
}

export class MemoryRepository implements ProgressRepository {
  readonly persistent: boolean = false
  private state: ProgressState
  constructor(initial?: ProgressState) {
    this.state = initial ?? emptyProgress()
  }
  load(): ProgressState {
    return this.state
  }
  save(state: ProgressState): void {
    this.state = state
  }
}

export class LocalStorageRepository implements ProgressRepository {
  readonly persistent: boolean = true
  private storage: Storage
  constructor(storage: Storage) {
    this.storage = storage
  }
  load(): ProgressState {
    try {
      const text = this.storage.getItem(STORAGE_KEY)
      return text ? normalizeProgress(JSON.parse(text)) : emptyProgress()
    } catch {
      return emptyProgress()
    }
  }
  save(state: ProgressState): void {
    try {
      this.storage.setItem(STORAGE_KEY, serializeProgress(state))
    } catch {
      // Quota or blocked storage: the in-memory React state stays the source of truth.
    }
  }
}

/** localStorage when usable, otherwise an in-memory repository. */
export function createRepository(): ProgressRepository {
  try {
    const s = globalThis.localStorage
    const probe = '__nsi_probe__'
    s.setItem(probe, '1')
    s.removeItem(probe)
    return new LocalStorageRepository(s)
  } catch {
    return new MemoryRepository()
  }
}
