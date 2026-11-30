// Échauffement (internal id: diagnostic): one mini-game at a time, never graded.
// Answers are saved as the student goes; the end screen is a "carte de départ".
import { useId, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, ArrowRight, CheckCircle2, CircleHelp, Compass, Gamepad2, Lightbulb, RotateCcw, Sparkles, Star } from 'lucide-react'
import { useProgress } from '../state/progress-context.ts'
import { DIAGNOSTIC_QUESTIONS, DIAG_UNKNOWN } from '../content/diagnostic.ts'
import { AVAILABLE, DIAG_QUESTIONS_META, LESSONS, STATION_ORDER, tagLabel } from '../state/catalog.ts'
import { tagRatio, WEAK_THRESHOLD } from '../domain/diagnostic.ts'
import { nextActivity } from '../domain/recommend.ts'
import { XP } from '../domain/progress.ts'
import {
  decodeValue,
  encodeValue,
  initialValue,
  isComplete,
  isCorrect,
  solutionValue,
  type InteractiveValue,
} from '../domain/interactive.ts'
import type { DiagAnswer, DiagnosticReport, Exercise, InteractiveExercise, QcmExercise } from '../domain/types.ts'
import { Inline, RichText } from '../components/RichText.tsx'
import { CodeView } from '../components/CodeView.tsx'
import { InteractiveInput } from '../components/Interactive.tsx'
import { INTERACTIVE_HELP, KIND_LABEL } from '../components/labels.ts'
import { ProgressBar } from '../components/ui.tsx'

const QUESTIONS = DIAGNOSTIC_QUESTIONS
const TOTAL = QUESTIONS.length

export function DiagnosticPage() {
  const { state } = useProgress()
  const { answers, lastReport } = state.diagnostic
  const answerList = Object.values(answers)
  // Show the end screen when the latest finished run has not been followed by new answers.
  const showReport = !!lastReport && answerList.length > 0 && answerList.every((a) => !a.at || a.at <= lastReport.at)
  const [started, setStarted] = useState(false)

  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <header className="space-y-2">
        <p className="eyebrow">Départ</p>
        <h1 className="text-3xl font-bold tracking-tight">Échauffement</h1>
      </header>
      {showReport ? (
        <StartMap report={lastReport!} answers={answers} />
      ) : answerList.length === 0 && !started ? (
        <Intro onStart={() => setStarted(true)} />
      ) : (
        <Play />
      )}
    </div>
  )
}

function Intro({ onStart }: { onStart: () => void }) {
  const kinds = new Set(QUESTIONS.map((q) => q.kind))
  return (
    <section className="animate-pop card space-y-5 p-6">
      <div className="flex items-start gap-4">
        <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl border border-signal/40 bg-signal/10 text-signal" aria-hidden="true">
          <Gamepad2 className="size-6" />
        </span>
        <div className="space-y-2">
          <h2 className="text-xl font-semibold">Prêt pour l’échauffement ?</h2>
          <p className="text-muted">
            {TOTAL} mini-défis rapides, environ 10 minutes. Des situations de tous les jours (une recette, un feu tricolore, une file d’attente…)
            qui cachent des idées de programmation.
          </p>
        </div>
      </div>
      <ul className="grid gap-2 text-sm sm:grid-cols-3">
        <li className="rounded-xl border border-line bg-navy-800 p-3">
          <Star className="mb-1 size-4 text-xp" aria-hidden="true" />
          <strong>Pas de note</strong>, pas de piège : il n’y a rien à perdre.
        </li>
        <li className="rounded-xl border border-line bg-navy-800 p-3">
          <CircleHelp className="mb-1 size-4 text-signal" aria-hidden="true" />
          Tu ne sais pas ? Clique sur « {DIAG_UNKNOWN} » : on t’explique l’idée.
        </li>
        <li className="rounded-xl border border-line bg-navy-800 p-3">
          <Compass className="mb-1 size-4 text-violet" aria-hidden="true" />
          À la fin, ta <strong>carte de départ</strong> montre par où commencer.
        </li>
      </ul>
      <p className="text-sm text-muted">
        Au programme : {[...kinds].map((k) => KIND_LABEL[k].toLowerCase()).join(', ')}.
      </p>
      <button type="button" className="btn-primary px-6 py-2.5 text-base" onClick={onStart}>
        C’est parti ! <ArrowRight className="size-4" aria-hidden="true" />
      </button>
    </section>
  )
}

function Play() {
  const { state, dispatch } = useProgress()
  const { answers } = state.diagnostic
  const answered = QUESTIONS.filter((q) => answers[q.id]).length
  const firstOpen = QUESTIONS.findIndex((q) => !answers[q.id])
  const [index, setIndex] = useState(firstOpen === -1 ? TOTAL - 1 : firstOpen)
  const q = QUESTIONS[index]
  const allAnswered = answered === TOTAL
  const firstTime = !state.diagnostic.firstCompletedAt

  const finish = () => {
    dispatch({ type: 'diagnostic/finish', questions: DIAG_QUESTIONS_META })
    window.scrollTo({ top: 0 })
  }
  const next = () => {
    const after = QUESTIONS.findIndex((x, i) => i > index && !answers[x.id])
    const any = QUESTIONS.findIndex((x) => !answers[x.id])
    setIndex(after !== -1 ? after : any !== -1 ? any : Math.min(index + 1, TOTAL - 1))
    window.scrollTo({ top: 0 })
  }

  return (
    <div className="space-y-5">
      <div className="space-y-2">
        <div className="flex items-baseline justify-between text-sm">
          <p className="font-semibold">
            Mini-défi {index + 1} <span className="font-normal text-muted">/ {TOTAL}</span>
          </p>
          <p className="text-muted" aria-live="polite">
            {answered} fait{answered > 1 ? 's' : ''} · sauvegarde automatique
          </p>
        </div>
        <ProgressBar value={answered} max={TOTAL} label="Mini-défis faits" />
      </div>

      <Challenge key={q.id} q={q} answer={answers[q.id]} />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <button type="button" className="btn-ghost" disabled={index === 0} onClick={() => setIndex(index - 1)}>
          <ArrowLeft className="size-4" aria-hidden="true" /> Précédent
        </button>
        {allAnswered ? (
          <button type="button" className="btn-primary" onClick={finish}>
            Voir ma carte de départ
            {firstTime && <span className="text-xs font-normal opacity-80">+{XP.diagnostic} XP</span>}
          </button>
        ) : (
          answers[q.id] && (
            <button type="button" className="btn-primary" onClick={next}>
              Suivant <ArrowRight className="size-4" aria-hidden="true" />
            </button>
          )
        )}
      </div>
    </div>
  )
}

/** One mini-game. Once answered it stays locked and shows the idea behind it. */
function Challenge({ q, answer }: { q: Exercise; answer?: DiagAnswer }) {
  const { dispatch } = useProgress()
  const interactive = q.kind === 'order' || q.kind === 'match' || q.kind === 'sort'
  const [choice, setChoice] = useState<number | null>(answer && answer.status !== 'unknown' && q.kind === 'qcm' ? Number(answer.answer) : null)
  const [value, setValue] = useState<InteractiveValue>(() =>
    interactive ? (answer?.answer ? decodeValue(q as InteractiveExercise, answer.answer) : initialValue(q as InteractiveExercise)) : [],
  )
  const [showSolution, setShowSolution] = useState(false)
  const done = !!answer

  const record = (status: DiagAnswer['status'], given: string) => dispatch({ type: 'diagnostic/answer', question: q.id, status, answer: given })

  const validate = () => {
    if (q.kind === 'qcm' && choice !== null) record(choice === q.answer ? 'correct' : 'wrong', String(choice))
    if (interactive && isComplete(value)) {
      const ex = q as InteractiveExercise
      record(isCorrect(ex, value) ? 'correct' : 'wrong', encodeValue(value))
    }
  }
  const canValidate = q.kind === 'qcm' ? choice !== null : interactive ? isComplete(value) : false

  return (
    <article className="animate-pop card space-y-4 p-5 sm:p-6" aria-labelledby={`defi-${q.id}`}>
      <header className="space-y-1">
        <span className="chip border-line text-muted">{KIND_LABEL[q.kind]}</span>
        <h2 id={`defi-${q.id}`} className="text-xl font-semibold">
          {q.title}
        </h2>
      </header>
      <RichText text={q.prompt} className="text-fg/90" />
      {(q.kind === 'qcm' || q.kind === 'short') && q.code && <CodeView code={q.code} />}

      {q.kind === 'qcm' && <Choices q={q} choice={choice} onChoose={setChoice} done={done} />}
      {interactive && (
        <div className="space-y-2">
          {!done && <p className="text-xs text-muted">{INTERACTIVE_HELP[(q as InteractiveExercise).kind]}</p>}
          {done && answer.status === 'wrong' && (
            <p className="text-sm font-medium text-muted">{showSolution ? 'La bonne réponse :' : 'Ta réponse :'}</p>
          )}
          <InteractiveInput
            ex={q as InteractiveExercise}
            value={done && (showSolution || answer.status === 'unknown') ? solutionValue(q as InteractiveExercise) : value}
            onChange={setValue}
            disabled={done}
            marks={done && answer.status !== 'unknown' && !showSolution}
          />
          {done && answer.status === 'wrong' && (
            <button type="button" className="btn-ghost py-1 text-xs" onClick={() => setShowSolution(!showSolution)}>
              {showSolution ? 'Revoir ma réponse' : 'Voir la bonne réponse'}
            </button>
          )}
        </div>
      )}

      {!done && (
        <div className="flex flex-wrap gap-2 border-t border-line pt-4">
          <button type="button" className="btn-primary" onClick={validate} disabled={!canValidate}>
            Valider
          </button>
          <button type="button" className="btn-ghost" onClick={() => record('unknown', '')}>
            <CircleHelp className="size-4" aria-hidden="true" /> {DIAG_UNKNOWN}
          </button>
        </div>
      )}

      <div aria-live="polite">
        {done && (
          <div className={`animate-pop space-y-2 rounded-xl border p-4 ${answer.status === 'correct' ? 'border-ok/40 bg-ok/5' : 'border-signal/30 bg-signal/5'}`}>
            <p className={`flex items-center gap-2 font-semibold ${answer.status === 'correct' ? 'text-ok' : 'text-signal'}`}>
              {answer.status === 'correct' ? (
                <>
                  <CheckCircle2 className="size-5" aria-hidden="true" /> Bien vu !
                </>
              ) : answer.status === 'wrong' ? (
                <>
                  <Lightbulb className="size-5" aria-hidden="true" /> Pas tout à fait. Voici l’idée :
                </>
              ) : (
                <>
                  <Lightbulb className="size-5" aria-hidden="true" /> Pas de souci ! Voici l’idée :
                </>
              )}
            </p>
            {q.kind === 'qcm' && answer.status !== 'correct' && (
              <p className="text-sm">
                La réponse : <Inline text={q.options[q.answer]} />
              </p>
            )}
            <RichText text={q.explanation} className="text-sm" />
          </div>
        )}
      </div>
    </article>
  )
}

function Choices({ q, choice, onChoose, done }: { q: QcmExercise; choice: number | null; onChoose: (i: number) => void; done: boolean }) {
  const name = useId()
  return (
    <fieldset disabled={done}>
      <legend className="sr-only">Choisis une réponse</legend>
      <div className="grid gap-2 sm:grid-cols-2">
        {q.options.map((opt, i) => {
          const isAnswer = done && i === q.answer
          return (
            <label
              key={i}
              className={`flex cursor-pointer items-start gap-3 rounded-xl border px-3 py-2.5 text-sm transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-signal ${
                isAnswer ? 'border-ok/70 bg-ok/10' : choice === i ? 'border-signal bg-signal/10' : 'border-line hover:border-signal/50'
              } ${done ? 'cursor-default' : ''}`}
            >
              <input type="radio" name={name} className="mt-0.5 accent-[var(--color-signal)]" checked={choice === i} onChange={() => onChoose(i)} />
              <span>
                <Inline text={opt} />
                {isAnswer && <span className="sr-only"> (bonne réponse)</span>}
              </span>
            </label>
          )
        })}
      </div>
    </fieldset>
  )
}

function StartMap({ report, answers }: { report: DiagnosticReport; answers: Record<string, DiagAnswer> }) {
  const { state, dispatch } = useProgress()
  const tags = Object.keys(report.byTag).sort((a, b) => STATION_ORDER.indexOf(a) - STATION_ORDER.indexOf(b))
  const strong = tags.filter((t) => tagRatio(report.byTag[t]) >= WEAK_THRESHOLD)
  const discover = tags.filter((t) => tagRatio(report.byTag[t]) < WEAK_THRESHOLD)
  const discoverNow = discover.filter((t) => LESSONS[t])
  const discoverLater = discover.filter((t) => !LESSONS[t])
  const firstRun = state.diagnostic.history.length === 1
  const next = nextActivity(state, AVAILABLE, STATION_ORDER)

  return (
    <div className="space-y-8">
      <section role="status" className="animate-pop card space-y-3 border-ok/40 p-6">
        <p className="flex flex-wrap items-center gap-2 text-lg font-semibold text-ok">
          <Sparkles className="size-5" aria-hidden="true" /> Échauffement terminé, bravo !
          {firstRun && (
            <span className="chip border-xp/40 text-xp">
              <Sparkles className="size-3" aria-hidden="true" /> +{XP.diagnostic} XP
            </span>
          )}
        </p>
        <p className="text-muted">Voici ta carte de départ. Elle sert seulement à choisir par où commencer : rien n’est noté.</p>
        {next.kind === 'station' && LESSONS[next.id] && (
          <Link to={`/station/${next.id}`} className="btn-primary">
            Commencer : {tagLabel(next.id)} <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        )}
      </section>

      <div className="grid gap-4 sm:grid-cols-2">
        <section aria-labelledby="forts" className="card space-y-3 p-5">
          <h2 id="forts" className="flex items-center gap-2 font-semibold">
            <Star className="size-4 text-xp" aria-hidden="true" /> Déjà à l’aise
          </h2>
          {strong.length === 0 ? (
            <p className="text-sm text-muted">Tout est encore à découvrir : c’est le début de l’aventure !</p>
          ) : (
            <ul className="space-y-1.5 text-sm">
              {strong.map((t) => (
                <li key={t} className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-ok" aria-hidden="true" /> {tagLabel(t)}
                </li>
              ))}
            </ul>
          )}
        </section>
        <section aria-labelledby="decouvrir" className="card space-y-3 p-5">
          <h2 id="decouvrir" className="flex items-center gap-2 font-semibold">
            <Compass className="size-4 text-violet" aria-hidden="true" /> À découvrir ensemble
          </h2>
          {discoverNow.length === 0 ? (
            <p className="text-sm text-muted">Rien de particulier pour l’instant : on suit le parcours dans l’ordre.</p>
          ) : (
            <ul className="space-y-1.5 text-sm">
              {discoverNow.map((t) => (
                <li key={t} className="flex items-center justify-between gap-2">
                  <span className="flex items-start gap-2">
                    <Compass className="mt-0.5 size-4 shrink-0 text-violet" aria-hidden="true" /> {tagLabel(t)}
                  </span>
                  <Link to={`/station/${t}`} className="text-xs text-signal underline-offset-2 hover:underline">
                    Ouvrir
                  </Link>
                </li>
              ))}
            </ul>
          )}
          {discoverLater.length > 0 && (
            <p className="text-xs text-muted">
              Et {discoverLater.length} autre{discoverLater.length > 1 ? 's' : ''} notion{discoverLater.length > 1 ? 's' : ''} de Terminale qu’on
              verra plus tard dans l’année : c’est normal de ne pas les connaître encore.
            </p>
          )}
        </section>
      </div>

      <section aria-labelledby="revoir" className="space-y-3">
        <h2 id="revoir" className="text-lg font-semibold">
          Revoir les mini-défis
        </h2>
        <ul className="space-y-2">
          {QUESTIONS.map((q, i) => {
            const status = answers[q.id]?.status ?? 'unknown'
            const label = status === 'correct' ? 'réussi' : status === 'wrong' ? 'idée découverte' : 'passé'
            return (
              <li key={q.id}>
                <details className="card p-3">
                  <summary className="flex cursor-pointer items-center gap-2">
                    {status === 'correct' ? (
                      <CheckCircle2 className="size-4 shrink-0 text-ok" aria-hidden="true" />
                    ) : (
                      <Lightbulb className="size-4 shrink-0 text-signal" aria-hidden="true" />
                    )}
                    <span className="font-mono text-xs text-muted">{i + 1}.</span>
                    <span>{q.title}</span>
                    <span className="ml-auto text-xs text-muted">{label}</span>
                  </summary>
                  <div className="mt-3 space-y-2 text-sm">
                    {q.kind === 'qcm' && (
                      <p>
                        La réponse : <Inline text={q.options[q.answer]} />
                      </p>
                    )}
                    <RichText text={q.explanation} className="text-muted" />
                  </div>
                </details>
              </li>
            )
          })}
        </ul>
      </section>

      <div className="flex flex-wrap gap-3">
        <Link to="/" className="btn-primary">
          Voir mon tableau de bord <ArrowRight className="size-4" aria-hidden="true" />
        </Link>
        <button
          type="button"
          className="btn-ghost"
          onClick={() => {
            dispatch({ type: 'diagnostic/restart' })
            window.scrollTo({ top: 0 })
          }}
        >
          <RotateCcw className="size-4" aria-hidden="true" /> Rejouer l’échauffement
        </button>
      </div>
    </div>
  )
}
