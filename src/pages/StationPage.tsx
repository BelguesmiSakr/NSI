import { useEffect, useRef, useState } from 'react'
import { Link, Navigate, NavLink, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, ArrowRight, Check, Clock, History, Loader2, Play, PartyPopper, RotateCcw, Sparkles, Info, School } from 'lucide-react'
import { useProgress } from '../state/progress-context.ts'
import { LESSONS, stationMeta } from '../state/catalog.ts'
import { ORIGIN_LABELS } from '../content/registry.ts'
import { SECTION_IDS, SECTION_LABELS, READING_SECTIONS, type Exercise, type Lesson, type SectionId } from '../domain/types.ts'
import { allSectionsDone, exerciseKey, isSectionDone, sectionsDoneCount, stationXp, XP, REVIEW_THRESHOLD } from '../domain/progress.ts'
import { Blocks } from '../components/Blocks.tsx'
import { Inline } from '../components/RichText.tsx'
import { ExerciseCard } from '../components/ExerciseCard.tsx'
import { CodeEditor } from '../components/CodeEditor.tsx'
import { RunOutput } from '../components/RunOutput.tsx'
import { ProgressBar } from '../components/ui.tsx'
import { formatDate } from '../components/format.ts'
import { python } from '../python/runner.ts'
import type { RunResult } from '../python/grader.ts'
import { usePython, STATUS_TEXT } from '../components/usePython.ts'
import { loadDraft, saveDraft } from '../state/drafts.ts'
import { NotFoundPage } from './NotFoundPage.tsx'

const isSection = (s: string | undefined): s is SectionId => !!s && (SECTION_IDS as readonly string[]).includes(s)

export function StationPage() {
  const { id = '', section } = useParams()
  const meta = stationMeta(id)
  const lesson = LESSONS[id]
  const { state } = useProgress()

  if (id === 'diagnostic') return <Navigate to="/echauffement" replace />
  if (!meta) return <NotFoundPage />
  if (!lesson) return <SoonPage title={meta.title} />
  if (!isSection(section)) {
    const last = state.stations[id]?.lastSection ?? 'objectifs'
    return <Navigate to={`/station/${id}/${last}`} replace />
  }
  return <Workspace lesson={lesson} section={section} />
}

function SoonPage({ title }: { title: string }) {
  return (
    <div className="card mx-auto max-w-xl space-y-3 p-8 text-center">
      <p className="eyebrow">Bientôt</p>
      <h1 className="text-2xl font-semibold">{title}</h1>
      <p className="text-muted">Le contenu de cette station n’est pas encore disponible. Il sera ajouté avant la séance correspondante.</p>
      <Link to="/parcours" className="btn-ghost">
        <ArrowLeft className="size-4" aria-hidden="true" /> Retour au parcours
      </Link>
    </div>
  )
}

function Workspace({ lesson, section }: { lesson: Lesson; section: SectionId }) {
  const { state, dispatch } = useProgress()
  const navigate = useNavigate()
  const meta = stationMeta(lesson.id)!
  const sp = state.stations[lesson.id]
  const idx = SECTION_IDS.indexOf(section)
  const prev = idx > 0 ? SECTION_IDS[idx - 1] : null
  const next = idx < SECTION_IDS.length - 1 ? SECTION_IDS[idx + 1] : null
  const done = sectionsDoneCount(state, lesson)
  const complete = allSectionsDone(state, lesson)
  // Celebrate only when the completion happens while this page is open.
  const [completedOnOpen] = useState(() => !!state.stations[lesson.id]?.completedAt)
  const celebrate = !!sp?.completedAt && !completedOnOpen
  const headingRef = useRef<HTMLHeadingElement>(null)

  // Remember the last visited section (resume).
  useEffect(() => {
    dispatch({ type: 'station/visit', station: lesson.id, section })
  }, [dispatch, lesson.id, section])

  useEffect(() => {
    headingRef.current?.focus({ preventScroll: true })
  }, [section])

  // Completion is computed; record it once (station XP bonus).
  useEffect(() => {
    if (complete && !sp?.completedAt) {
      dispatch({ type: 'station/complete', station: lesson.id })
    }
  }, [complete, sp?.completedAt, dispatch, lesson.id])

  const go = (s: SectionId) => navigate(`/station/${lesson.id}/${s}`)
  const isReading = READING_SECTIONS.includes(section)
  const readDone = isSectionDone(state, lesson, section)

  return (
    <div className="space-y-6">
      <header className="space-y-3">
        <nav aria-label="Fil d’Ariane" className="text-sm text-muted">
          <Link to="/parcours" className="hover:text-fg hover:underline">
            Parcours
          </Link>{' '}
          / Étape {meta.etape}
        </nav>
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">{meta.title}</h1>
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="chip border-violet/40 text-violet">{ORIGIN_LABELS[meta.tag]}</span>
          <span className="chip border-line text-muted">
            <Clock className="size-3" aria-hidden="true" /> {meta.minutes} min
          </span>
          <span className="chip border-line text-muted">Séance {meta.session}</span>
          {meta.school && (
            <span className="chip border-ok/50 text-ok">
              <School className="size-3" aria-hidden="true" /> Cours du lycée · {meta.school}
            </span>
          )}
          <span className="chip border-xp/40 text-xp">
            <Sparkles className="size-3" aria-hidden="true" /> {stationXp(state, lesson.id)} XP gagnés ici
          </span>
        </div>
        <div className="max-w-md space-y-1">
          <p className="text-sm text-muted">
            {done}/10 sections terminées{sp?.completedAt ? ' · station terminée' : ''}
          </p>
          <ProgressBar value={done} max={10} label="Sections terminées" tone={complete ? 'ok' : 'signal'} />
        </div>
      </header>

      {celebrate && (
        <div role="status" className="animate-pop flex items-center gap-3 rounded-2xl border border-ok/50 bg-ok/10 p-4">
          <PartyPopper className="size-6 shrink-0 text-ok" aria-hidden="true" />
          <div>
            <p className="font-semibold">Station terminée ! +{XP.station} XP</p>
            <p className="text-sm text-muted">Les dix sections sont faites. La station reste accessible pour réviser.</p>
          </div>
          <Link to="/" className="btn-ghost ml-auto">
            Tableau de bord
          </Link>
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[15rem_1fr]">
        <nav aria-label="Sections de la leçon" className="min-w-0 lg:sticky lg:top-20 lg:self-start">
          <ol className="relative flex gap-1 overflow-x-auto pb-2 lg:flex-col lg:overflow-visible lg:pb-0">
            {SECTION_IDS.map((s, i) => {
              const d = isSectionDone(state, lesson, s)
              return (
                <li key={s} className="shrink-0">
                  <NavLink
                    to={`/station/${lesson.id}/${s}`}
                    className={({ isActive }) =>
                      `flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm transition-colors ${
                        isActive ? 'bg-navy-800 text-fg ring-1 ring-signal/50' : 'text-muted hover:bg-navy-900 hover:text-fg'
                      }`
                    }
                  >
                    <span
                      className={`flex size-5 shrink-0 items-center justify-center rounded-full border text-[10px] ${
                        d ? 'border-ok bg-ok text-navy-950' : 'border-line'
                      }`}
                      aria-hidden="true"
                    >
                      {d ? <Check className="size-3" strokeWidth={3} /> : i + 1}
                    </span>
                    <span className="whitespace-nowrap">{SECTION_LABELS[s]}</span>
                    <span className="sr-only">{d ? ' (terminée)' : ' (à faire)'}</span>
                  </NavLink>
                </li>
              )
            })}
          </ol>
        </nav>

        <section aria-labelledby="section-title" className="min-w-0 space-y-6">
          <h2 id="section-title" ref={headingRef} tabIndex={-1} className="flex items-center gap-3 text-xl font-semibold outline-none">
            <span className="font-mono text-sm text-muted">{idx + 1}/10</span>
            {SECTION_LABELS[section]}
            {isSectionDone(state, lesson, section) && (
              <span className="chip border-ok/50 text-ok">
                <Check className="size-3" aria-hidden="true" /> Fait
              </span>
            )}
          </h2>

          <SectionContent lesson={lesson} section={section} />

          <div className="flex flex-wrap items-center gap-3 border-t border-line pt-5">
            {prev && (
              <button type="button" className="btn-ghost" onClick={() => go(prev)}>
                <ArrowLeft className="size-4" aria-hidden="true" /> {SECTION_LABELS[prev]}
              </button>
            )}
            <div className="ml-auto flex items-center gap-3">
              {isReading ? (
                <button
                  type="button"
                  className="btn-primary"
                  onClick={() => {
                    if (!readDone) dispatch({ type: 'section/read', station: lesson.id, section })
                    if (next) go(next)
                  }}
                >
                  Continuer {next && <ArrowRight className="size-4" aria-hidden="true" />}
                  {!readDone && <span className="text-xs font-normal opacity-80">+{XP.section} XP</span>}
                </button>
              ) : (
                next && (
                  <button type="button" className="btn-ghost" onClick={() => go(next)}>
                    {SECTION_LABELS[next]} <ArrowRight className="size-4" aria-hidden="true" />
                  </button>
                )
              )}
            </div>
          </div>
        </section>
      </div>
    </div>
  )
}

function SectionContent({ lesson, section }: { lesson: Lesson; section: SectionId }) {
  switch (section) {
    case 'objectifs':
      return (
        <div className="space-y-4">
          <p className="text-muted">À la fin de cette station, tu sauras :</p>
          <ul className="space-y-2">
            {lesson.objectives.map((o, i) => (
              <li key={i} className="flex gap-3">
                <Check className="mt-1 size-4 shrink-0 text-ok" aria-hidden="true" />
                <span>
                  <Inline text={o} />
                </span>
              </li>
            ))}
          </ul>
          <p className="rounded-xl border border-line bg-navy-900 p-3 text-sm text-muted">
            <span className="font-semibold text-fg">Programme officiel : </span>
            {stationMeta(lesson.id)?.programme}
          </p>
        </div>
      )
    case 'introduction':
      return (
        <div className="space-y-5">
          <Blocks blocks={lesson.intro} />
          {lesson.history && (
            <aside className="flex gap-3 rounded-xl border border-violet/40 bg-violet/5 p-4">
              <History className="mt-0.5 size-5 shrink-0 text-violet" aria-hidden="true" />
              <div>
                <p className="font-semibold">Repère historique</p>
                <p className="mt-1 text-fg/85">
                  <Inline text={lesson.history} />
                </p>
              </div>
            </aside>
          )}
        </div>
      )
    case 'cours':
      return <Blocks blocks={lesson.course} />
    case 'definitions':
      return (
        <dl className="grid gap-3 sm:grid-cols-2">
          {lesson.definitions.map((d) => (
            <div key={d.term} className="card p-4">
              <dt className="font-semibold text-signal">
                <Inline text={d.term} />
              </dt>
              <dd className="mt-1 text-sm text-fg/85">
                <Inline text={d.def} />
              </dd>
            </div>
          ))}
        </dl>
      )
    case 'retenir':
      return (
        <ul className="card divide-y divide-line">
          {lesson.retenir.map((r, i) => (
            <li key={i} className="flex gap-3 p-4">
              <span className="font-mono text-sm text-signal" aria-hidden="true">
                {String(i + 1).padStart(2, '0')}
              </span>
              <span>
                <Inline text={r} />
              </span>
            </li>
          ))}
        </ul>
      )
    case 'visuels':
      return <Blocks blocks={lesson.visuals} />
    case 'guides':
      return <PracticeList lesson={lesson} list={lesson.guided} intro="Exercices progressifs. Les indices s’affichent un par un ; la solution ne compte pas d’XP et l’exercice passe dans « à revoir »." />
    case 'defis':
      return <PracticeList lesson={lesson} list={lesson.challenges} intro="Exercices plus exigeants, dans l’esprit du bac, dont des exercices de débogage." />
    case 'atelier':
      return <Playground lesson={lesson} />
    case 'evaluation':
      return <Assessment lesson={lesson} />
  }
}

function PracticeList({ lesson, list, intro }: { lesson: Lesson; list: Exercise[]; intro: string }) {
  const { state, dispatch } = useProgress()
  const doneCount = list.filter((e) => {
    const p = state.exercises[exerciseKey(lesson.id, e.id)]
    return p && (p.solved || p.revealed)
  }).length
  return (
    <div className="space-y-5">
      <p className="text-muted">{intro}</p>
      <p className="text-sm" aria-live="polite">
        <span className="font-semibold">{doneCount}</span> / {list.length} exercices faits
      </p>
      {list.map((ex, i) => {
        const key = exerciseKey(lesson.id, ex.id)
        return (
          <ExerciseCard
            key={key}
            number={i + 1}
            ex={ex}
            mode="practice"
            draftKey={key}
            progress={state.exercises[key]}
            onSubmit={(correct, answer) =>
              dispatch({ type: 'exercise/attempt', station: lesson.id, exercise: ex.id, kind: ex.kind, correct, answer })
            }
            onReveal={() => dispatch({ type: 'exercise/reveal', station: lesson.id, exercise: ex.id, kind: ex.kind })}
          />
        )
      })}
    </div>
  )
}

function Playground({ lesson }: { lesson: Lesson }) {
  const { state, dispatch } = useProgress()
  const status = usePython(true)
  const draftKey = `${lesson.id}/atelier`
  const [initialCode, setInitialCode] = useState(() => loadDraft(draftKey) ?? lesson.playground.starter)
  const code = useRef(initialCode)
  const [editorKey, setEditorKey] = useState(0)
  const [running, setRunning] = useState(false)
  const [result, setResult] = useState<RunResult | null>(null)
  const runs = state.stations[lesson.id]?.playgroundRuns ?? 0

  const run = async () => {
    setRunning(true)
    try {
      const r = await python.run(code.current)
      setResult(r)
      dispatch({ type: 'playground/run', station: lesson.id })
    } finally {
      setRunning(false)
    }
  }

  return (
    <div className="space-y-5">
      <p className="text-muted">Un espace libre pour expérimenter. Exécute au moins une fois ton code pour valider cette section.</p>
      <aside className="flex gap-3 rounded-xl border border-line bg-navy-900 p-3 text-sm text-muted">
        <Info className="mt-0.5 size-4 shrink-0 text-signal" aria-hidden="true" />
        <p>
          Python tourne dans ton navigateur. <code className="inline-code">input()</code> n’est pas disponible : donne les valeurs directement dans
          le code. Un programme qui dépasse 5 secondes est interrompu.
        </p>
      </aside>
      <CodeEditor
        key={editorKey}
        initial={initialCode}
        label="Éditeur de l’atelier Python"
        onChange={(c) => {
          code.current = c
          saveDraft(draftKey, c)
        }}
        onRun={() => void run()}
        minLines={14}
      />
      <div className="flex flex-wrap items-center gap-2">
        <button type="button" className="btn-primary" onClick={() => void run()} disabled={running}>
          {running ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : <Play className="size-4" aria-hidden="true" />}
          Exécuter
        </button>
        <button
          type="button"
          className="btn-ghost"
          onClick={() => {
            code.current = lesson.playground.starter
            setInitialCode(lesson.playground.starter)
            saveDraft(draftKey, null)
            setEditorKey((k) => k + 1)
          }}
        >
          <RotateCcw className="size-4" aria-hidden="true" /> Code de départ
        </button>
        <span className="text-xs text-muted" role="status">
          {STATUS_TEXT[status]} · {runs} exécution{runs > 1 ? 's' : ''}
        </span>
      </div>
      <div aria-live="polite">{result && <RunOutput result={result} showTests={false} />}</div>
      <div className="card p-4">
        <p className="mb-2 font-semibold">Idées à essayer</p>
        <ul className="list-disc space-y-1 pl-5 text-sm marker:text-signal">
          {lesson.playground.ideas.map((i, k) => (
            <li key={k}>
              <Inline text={i} />
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}

function Assessment({ lesson }: { lesson: Lesson }) {
  const { state, dispatch } = useProgress()
  const sp = state.stations[lesson.id]
  const current = sp?.assessmentCurrent ?? {}
  const history = sp?.assessmentHistory ?? []
  const questions = lesson.assessment.map((q) => ({ id: q.id, tags: q.tags }))
  const answered = lesson.assessment.filter((q) => current[q.id]).length
  const finished = answered === lesson.assessment.length
  const last = history[history.length - 1]
  const attempt = history.length + (finished ? 0 : 1)

  return (
    <div className="space-y-5">
      <p className="text-muted">
        {lesson.assessment.length} questions. Seule ta <strong className="text-fg">première réponse</strong> à chaque question compte. Pour le code,
        « Exécuter » ne compte pas : c’est « Valider ma réponse » qui fige la réponse. Tu peux recommencer l’évaluation autant de fois que tu veux.
      </p>

      {finished && last && <ScoreCard result={last} />}

      {!finished && (
        <p className="text-sm" aria-live="polite">
          Tentative {attempt} · <span className="font-semibold">{answered}</span> / {lesson.assessment.length} réponses
        </p>
      )}

      {lesson.assessment.map((q, i) => (
        <ExerciseCard
          key={`${q.id}#${history.length}#${finished}`}
          number={i + 1}
          ex={q}
          mode="assessment"
          draftKey={`${lesson.id}/eval/${q.id}`}
          locked={current[q.id]}
          onSubmit={(correct, answer) =>
            dispatch({ type: 'assessment/answer', station: lesson.id, question: q.id, correct, answer, questions })
          }
        />
      ))}

      {finished && (
        <button
          type="button"
          className="btn-ghost"
          onClick={() => {
            for (const q of lesson.assessment) saveDraft(`${lesson.id}/eval/${q.id}`, null)
            dispatch({ type: 'assessment/restart', station: lesson.id })
            window.scrollTo({ top: 0 })
          }}
        >
          <RotateCcw className="size-4" aria-hidden="true" /> Recommencer l’évaluation
        </button>
      )}

      {history.length > 0 && (
        <div className="card p-4">
          <p className="mb-2 font-semibold">Historique</p>
          <ul className="space-y-1 text-sm">
            {history
              .map((r, i) => ({ r, i }))
              .reverse()
              .map(({ r, i }) => (
                <li key={i} className="flex justify-between gap-4">
                  <span className="text-muted">
                    Tentative {i + 1} · {formatDate(r.at)}
                  </span>
                  <span className="font-mono tabular-nums">
                    {r.score}/{r.total}
                  </span>
                </li>
              ))}
          </ul>
        </div>
      )}
    </div>
  )
}

function ScoreCard({ result }: { result: { score: number; total: number; byTag: Record<string, [number, number]> } }) {
  const ratio = result.score / result.total
  const good = ratio >= REVIEW_THRESHOLD
  const tags = Object.entries(result.byTag).sort((a, b) => a[1][0] / a[1][1] - b[1][0] / b[1][1])
  return (
    <div role="status" className={`animate-pop rounded-2xl border p-5 ${good ? 'border-ok/50 bg-ok/5' : 'border-warn/50 bg-warn/5'}`}>
      <p className="text-sm text-muted">Résultat de l’évaluation</p>
      <p className="text-3xl font-bold tabular-nums">
        {result.score} / {result.total}
      </p>
      <p className="mt-1 text-sm">{good ? 'Bien joué : les notions de la station sont en place.' : 'Quelques notions sont à retravailler : la station passe « à réviser ».'}</p>
      <p className="mb-2 mt-4 text-sm font-semibold">Par notion</p>
      <ul className="grid gap-1.5 text-sm sm:grid-cols-2">
        {tags.map(([tag, [c, t]]) => {
          const weak = c / t < REVIEW_THRESHOLD
          return (
            <li key={tag} className="flex items-center justify-between gap-2 rounded-lg bg-navy-900 px-3 py-1.5">
              <span>{tag}</span>
              <span className={`font-mono tabular-nums ${weak ? 'text-warn' : 'text-ok'}`}>
                {c}/{t}
                {weak && <span className="ml-1 font-sans text-xs">· à revoir</span>}
              </span>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
