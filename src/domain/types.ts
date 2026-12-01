// Domain types shared by content, progress logic and UI.
// Erasable syntax only: no enums, no namespaces, no parameter properties.
import type { IconName } from '../content/icons.ts'

// ---------- Content ----------

export type Block =
  | { t: 'p'; text: string }
  | { t: 'h'; text: string }
  | { t: 'list'; items: string[]; ordered?: boolean }
  | { t: 'code'; code: string; caption?: string }
  | { t: 'callout'; tone: 'info' | 'tip' | 'warn'; title?: string; text: string }
  | { t: 'table'; head: string[]; rows: string[][]; caption?: string }
  | { t: 'visual'; id: string; caption?: string }
  // ---- Visual blocks (lighter than text: icons, schemas, comparisons) ----
  /** Grid of icon cards. `letter` shows a big initial instead of an icon (acrostics). */
  | { t: 'cards'; cols?: 2 | 3 | 4; items: CardItem[] }
  /** Two panels face to face with a "VS" badge. */
  | { t: 'versus'; left: VersusSide; right: VersusSide }
  /** Steps joined by arrows (left to right, top to bottom on mobile). */
  | { t: 'flow'; steps: { icon?: IconName; title: string; text?: string; tone?: Tone }[]; caption?: string }
  /** "This corresponds to that": two columns joined by arrows. */
  | { t: 'mapping'; head: [string, string]; rows: [string, string][] }
  /** Dated milestones. */
  | { t: 'timeline'; items: { date: string; title: string; text?: string }[] }
  /** A tree drawn as a diagram (parent above, children below). */
  | { t: 'tree'; root: TreeNode; caption?: string }
  /** The one idea to keep from a part (lightbulb banner). */
  | { t: 'key'; text: string }

export type Tone = 'signal' | 'violet' | 'xp' | 'ok' | 'bad' | 'warn'

export interface CardItem {
  icon?: IconName
  letter?: string
  title: string
  text: string
  tone?: Tone
  /** Small label in the corner (e.g. "préemptif"). */
  badge?: string
}

export interface VersusSide {
  title: string
  subtitle?: string
  icon?: IconName
  tone?: Tone
  items: string[]
}

export interface TreeNode {
  label: string
  sub?: string
  tone?: Tone
  children?: TreeNode[]
}

export interface ExerciseBase {
  id: string
  title: string
  /** Markdown-light text: `code`, **bold**, blank line = new paragraph. */
  prompt: string
  tags: string[]
  hints?: string[]
  explanation: string
}

export interface QcmExercise extends ExerciseBase {
  kind: 'qcm'
  options: string[]
  answer: number
  /** Optional code shown under the prompt. */
  code?: string
}

export interface ShortExercise extends ExerciseBase {
  kind: 'short'
  /** Accepted answers, compared after normalisation (case, spaces, accents kept). */
  accept: string[]
  code?: string
  placeholder?: string
}

export interface CodeTest {
  label: string
  /** Python statements run before `expr`, in a copy of the student's namespace. */
  setup?: string
  /** Python expression evaluated after setup. */
  expr: string
  /** Python expression for the expected value (compared with ==). */
  expected?: string
  /** Name of the exception `expr` must raise (e.g. 'AssertionError'). */
  raises?: string
}

export interface CodeExercise extends ExerciseBase {
  kind: 'code'
  starter: string
  solution: string
  debug?: boolean
  tests: CodeTest[]
}

/** Put items back in order (drag and drop or ↑/↓). `items` is the correct order. */
export interface OrderExercise extends ExerciseBase {
  kind: 'order'
  items: string[]
  /** Items are code lines (monospace, leading spaces kept). */
  mono?: boolean
}

/** Link each left element to its partner. `pairs[i] = [left, right]`. */
export interface MatchExercise extends ExerciseBase {
  kind: 'match'
  pairs: [string, string][]
  /** Column headings. */
  columns?: [string, string]
}

/** Drop each item into the right box. `items[i].box` indexes `boxes`. */
export interface SortExercise extends ExerciseBase {
  kind: 'sort'
  boxes: string[]
  items: { text: string; box: number }[]
}

export type InteractiveExercise = OrderExercise | MatchExercise | SortExercise

export type Exercise = QcmExercise | ShortExercise | CodeExercise | InteractiveExercise

export interface Definition {
  term: string
  def: string
}

export interface Lesson {
  id: string
  objectives: string[]
  intro: Block[]
  course: Block[]
  definitions: Definition[]
  retenir: string[]
  visuals: Block[]
  guided: Exercise[]
  playground: { starter: string; ideas: string[] }
  challenges: Exercise[]
  assessment: Exercise[]
  history?: string
}

// ---------- Curriculum registry ----------

export type OriginTag = 'T' | 'P' | 'P/T' | 'C'

export interface Etape {
  id: number
  title: string
  subtitle: string
}

export interface StationMeta {
  id: string
  title: string
  etape: number
  tag: OriginTag
  /** Default tutoring session (label, e.g. "1", "self-study", "14+"). */
  session: string
  /** Reference to the official programme rubric. */
  programme: string
  minutes: number
  hidden?: boolean
  /** Chapter of the student's school course this station follows (shown as a badge). */
  school?: string
}

// ---------- Lesson sections ----------

export const SECTION_IDS = [
  'objectifs',
  'introduction',
  'cours',
  'definitions',
  'retenir',
  'visuels',
  'guides',
  'atelier',
  'defis',
  'evaluation',
] as const

export type SectionId = (typeof SECTION_IDS)[number]

export const READING_SECTIONS: readonly SectionId[] = [
  'objectifs',
  'introduction',
  'cours',
  'definitions',
  'retenir',
  'visuels',
]

export const SECTION_LABELS: Record<SectionId, string> = {
  objectifs: 'Objectifs',
  introduction: 'Introduction',
  cours: 'Cours',
  definitions: 'Définitions',
  retenir: 'À retenir',
  visuels: 'Exemples visuels',
  guides: 'Exercices guidés',
  atelier: 'Atelier Python',
  defis: 'Défis',
  evaluation: 'Évaluation finale',
}

// ---------- Progress ----------

export type ExerciseKind = Exercise['kind']

export const EXERCISE_KINDS: readonly ExerciseKind[] = ['qcm', 'short', 'code', 'order', 'match', 'sort']

export interface ExerciseProgress {
  kind: ExerciseKind
  attempts: number
  failures: number
  solved: boolean
  revealed: boolean
  /** True when solved before the solution was revealed: earns XP. */
  solvedFirst: boolean
  firstSolvedAt?: string
  lastAt?: string
  /** Last submitted answer (QCM index as string, short text, or code). */
  lastAnswer?: string
}

export interface AssessmentAnswer {
  correct: boolean
  answer: string
}

export interface AssessmentResult {
  at: string
  score: number
  total: number
  /** tag -> [correct, total] */
  byTag: Record<string, [number, number]>
}

export interface StationProgress {
  startedAt: string
  lastSection: SectionId
  sectionsRead: SectionId[]
  playgroundRuns: number
  /** Answers for the assessment run in progress. */
  assessmentCurrent: Record<string, AssessmentAnswer>
  assessmentHistory: AssessmentResult[]
  completedAt?: string
}

export type DiagStatus = 'correct' | 'wrong' | 'unknown'

export interface DiagAnswer {
  status: DiagStatus
  answer: string
  /** When the answer was given (distinguishes a retake in progress from a finished run). */
  at?: string
}

export interface DiagnosticReport {
  at: string
  /** tag (station id) -> counts */
  byTag: Record<string, { correct: number; wrong: number; unknown: number }>
}

export interface DiagnosticProgress {
  answers: Record<string, DiagAnswer>
  /** Set the first time the diagnostic is finished (awards XP once). */
  firstCompletedAt?: string
  /** Report of the latest finished run. */
  lastReport?: DiagnosticReport
  /** Previous finished runs (oldest first). */
  history: DiagnosticReport[]
}

export interface ProgressState {
  version: 1
  createdAt: string
  stations: Record<string, StationProgress>
  /** key: `${stationId}/${exerciseId}` */
  exercises: Record<string, ExerciseProgress>
  diagnostic: DiagnosticProgress
  /** Local dates (YYYY-MM-DD) with at least one real event. */
  activeDays: string[]
  lastStation?: string
}
