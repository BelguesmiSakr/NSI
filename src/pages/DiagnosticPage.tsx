import { useId, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, CheckCircle2, CircleHelp, CircleX, RotateCcw, Sparkles, TriangleAlert } from 'lucide-react'
import { useProgress } from '../state/progress-context.ts'
import { DIAGNOSTIC_CODE, DIAGNOSTIC_QCM, DIAGNOSTIC_QUESTIONS, DIAG_UNKNOWN } from '../content/diagnostic.ts'
import { DIAG_QUESTIONS_META, LESSONS, STATION_ORDER, tagLabel } from '../state/catalog.ts'
import { recommendedStations, tagRatio, WEAK_THRESHOLD } from '../domain/diagnostic.ts'
import { XP } from '../domain/progress.ts'
import type { DiagAnswer, DiagnosticReport, QcmExercise } from '../domain/types.ts'
import { Inline, RichText } from '../components/RichText.tsx'
import { CodeView } from '../components/CodeView.tsx'
import { ExerciseCard } from '../components/ExerciseCard.tsx'
import { ProgressBar } from '../components/ui.tsx'
import { formatDate } from '../components/format.ts'
import { saveDraft } from '../state/drafts.ts'

const TOTAL = DIAGNOSTIC_QUESTIONS.length

export function DiagnosticPage() {
  const { state } = useProgress()
  const { answers, lastReport } = state.diagnostic
  const answerList = Object.values(answers)
  // Show the report when the latest finished run has not been followed by new answers.
  const showReport =
    !!lastReport && answerList.length > 0 && answerList.every((a) => !a.at || a.at <= lastReport.at)

  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <header className="space-y-2">
        <p className="eyebrow">Étape 0</p>
        <h1 className="text-3xl font-bold tracking-tight">Diagnostic</h1>
        <p className="text-muted">
          Ce diagnostic n’est <strong className="text-fg">pas noté</strong>. Il sert à repérer ce qui est acquis et ce qui reste à consolider,
          pour choisir par où commencer. Si tu ne sais pas, choisis « {DIAG_UNKNOWN} » : c’est une information utile, pas une erreur.
        </p>
      </header>
      {showReport ? <Report report={lastReport!} answers={answers} /> : <Questions />}
    </div>
  )
}

function Questions() {
  const { state, dispatch } = useProgress()
  const { answers } = state.diagnostic
  const count = DIAGNOSTIC_QUESTIONS.filter((q) => answers[q.id]).length
  const [confirm, setConfirm] = useState(false)
  const firstTime = !state.diagnostic.firstCompletedAt

  const finish = () => {
    dispatch({ type: 'diagnostic/finish', questions: DIAG_QUESTIONS_META })
    window.scrollTo({ top: 0 })
  }

  return (
    <div className="space-y-6">
      <div className="card sticky top-[4.5rem] z-30 space-y-2 p-4 sm:top-20">
        <p className="text-sm" aria-live="polite">
          <span className="font-semibold">{count}</span> / {TOTAL} réponses · enregistrées au fur et à mesure
        </p>
        <ProgressBar value={count} max={TOTAL} label="Questions répondues" />
      </div>

      <section aria-labelledby="qcm-title" className="space-y-4">
        <h2 id="qcm-title" className="text-xl font-semibold">
          Partie 1 · Questions ({DIAGNOSTIC_QCM.length})
        </h2>
        {DIAGNOSTIC_QCM.map((q, i) => (
          <DiagQcm key={q.id} q={q} number={i + 1} answer={answers[q.id]} />
        ))}
      </section>

      <section aria-labelledby="code-title" className="space-y-4">
        <h2 id="code-title" className="text-xl font-semibold">
          Partie 2 · Petits programmes ({DIAGNOSTIC_CODE.length})
        </h2>
        <p className="text-sm text-muted">
          Écris ton code puis clique sur « Tester ». Tu peux tester plusieurs fois : c’est ton dernier test qui compte. Python se charge à la
          première exécution (quelques secondes).
        </p>
        {DIAGNOSTIC_CODE.map((q, i) => {
          const a = answers[q.id]
          return (
            <div key={q.id} className="space-y-2">
              <ExerciseCard
                ex={q}
                number={DIAGNOSTIC_QCM.length + i + 1}
                mode="diagnostic"
                draftKey={`diagnostic/${q.id}`}
                onSubmit={(correct, answer) => dispatch({ type: 'diagnostic/answer', question: q.id, status: correct ? 'correct' : 'wrong', answer })}
              />
              <div className="flex flex-wrap items-center gap-3 text-sm">
                <button
                  type="button"
                  className="btn-ghost py-1.5"
                  aria-pressed={a?.status === 'unknown'}
                  onClick={() => dispatch({ type: 'diagnostic/answer', question: q.id, status: 'unknown', answer: '' })}
                >
                  <CircleHelp className="size-4" aria-hidden="true" /> {DIAG_UNKNOWN}
                </button>
                <span className="text-muted" aria-live="polite">
                  {a ? (a.status === 'unknown' ? 'Noté : « je ne sais pas »' : 'Réponse enregistrée') : 'Pas encore de réponse'}
                </span>
              </div>
            </div>
          )
        })}
      </section>

      <div className="card space-y-3 p-5">
        {confirm && count < TOTAL ? (
          <>
            <p>
              Il reste {TOTAL - count} question{TOTAL - count > 1 ? 's' : ''} sans réponse : elle{TOTAL - count > 1 ? 's' : ''} compteront comme « je ne
              sais pas ». Terminer quand même ?
            </p>
            <div className="flex gap-2">
              <button type="button" className="btn-primary" onClick={finish}>
                Oui, terminer
              </button>
              <button type="button" className="btn-ghost" onClick={() => setConfirm(false)}>
                Continuer à répondre
              </button>
            </div>
          </>
        ) : (
          <button type="button" className="btn-primary" onClick={() => (count < TOTAL ? setConfirm(true) : finish())}>
            Terminer le diagnostic
            {firstTime && <span className="text-xs font-normal opacity-80">+{XP.diagnostic} XP</span>}
          </button>
        )}
      </div>
    </div>
  )
}

function DiagQcm({ q, number, answer }: { q: QcmExercise; number: number; answer?: DiagAnswer }) {
  const { dispatch } = useProgress()
  const name = useId()
  const options = [...q.options, DIAG_UNKNOWN]
  const selected = answer ? (answer.status === 'unknown' ? q.options.length : Number(answer.answer)) : null

  return (
    <fieldset className="card p-4 sm:p-5">
      <legend className="sr-only">
        Question {number} : {q.title}
      </legend>
      <p className="mb-2 flex items-baseline gap-2">
        <span className="font-mono text-sm text-muted">{number}.</span>
        <span className="font-semibold">{q.title}</span>
      </p>
      <RichText text={q.prompt} className="text-fg/90" />
      {q.code && <CodeView code={q.code} />}
      <div className="mt-3 grid gap-2 sm:grid-cols-2">
        {options.map((opt, i) => {
          const unknown = i === q.options.length
          return (
            <label
              key={i}
              className={`flex cursor-pointer items-start gap-3 rounded-xl border px-3 py-2 text-sm transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-signal ${
                selected === i ? 'border-signal bg-signal/10' : 'border-line hover:border-signal/50'
              } ${unknown ? 'italic text-muted' : ''}`}
            >
              <input
                type="radio"
                name={name}
                className="mt-0.5 accent-[var(--color-signal)]"
                checked={selected === i}
                onChange={() =>
                  dispatch({
                    type: 'diagnostic/answer',
                    question: q.id,
                    status: unknown ? 'unknown' : i === q.answer ? 'correct' : 'wrong',
                    answer: unknown ? '' : String(i),
                  })
                }
              />
              <span>
                <Inline text={opt} />
              </span>
            </label>
          )
        })}
      </div>
    </fieldset>
  )
}

function Report({ report, answers }: { report: DiagnosticReport; answers: Record<string, DiagAnswer> }) {
  const { state, dispatch } = useProgress()
  const rows = Object.entries(report.byTag).sort(
    (a, b) => STATION_ORDER.indexOf(a[0]) - STATION_ORDER.indexOf(b[0]),
  )
  const recommended = recommendedStations(report, STATION_ORDER)
  const totals = rows.reduce(
    (acc, [, r]) => ({ correct: acc.correct + r.correct, wrong: acc.wrong + r.wrong, unknown: acc.unknown + r.unknown }),
    { correct: 0, wrong: 0, unknown: 0 },
  )
  const firstRun = state.diagnostic.history.length === 1

  return (
    <div className="space-y-8">
      <section role="status" className="animate-pop card space-y-2 border-ok/40 p-5">
        <p className="flex items-center gap-2 font-semibold text-ok">
          <CheckCircle2 className="size-5" aria-hidden="true" /> Diagnostic terminé
          {firstRun && (
            <span className="chip border-xp/40 text-xp">
              <Sparkles className="size-3" aria-hidden="true" /> +{XP.diagnostic} XP
            </span>
          )}
        </p>
        <p className="text-sm text-muted">Le {formatDate(report.at)}</p>
        <p className="text-sm">
          {totals.correct} juste{totals.correct > 1 ? 's' : ''} · {totals.wrong} erreur{totals.wrong > 1 ? 's' : ''} · {totals.unknown} « je ne sais
          pas »
        </p>
      </section>

      <section aria-labelledby="by-tag" className="space-y-3">
        <h2 id="by-tag" className="text-xl font-semibold">
          Bilan par notion
        </h2>
        <p className="text-sm text-muted">
          Une notion est « à consolider » en dessous de {Math.round(WEAK_THRESHOLD * 100)} % de réponses justes. Plusieurs notions de Terminale n’ont
          pas encore été vues en cours : c’est normal qu’elles ressortent.
        </p>
        <div className="relative overflow-x-auto rounded-xl border border-line">
          <table className="w-full min-w-[34rem] text-sm">
            <thead className="bg-navy-800 text-left">
              <tr>
                <th scope="col" className="px-3 py-2">Notion</th>
                <th scope="col" className="px-3 py-2 text-right">Justes</th>
                <th scope="col" className="px-3 py-2 text-right">Erreurs</th>
                <th scope="col" className="px-3 py-2 text-right">Je ne sais pas</th>
                <th scope="col" className="px-3 py-2">Bilan</th>
              </tr>
            </thead>
            <tbody>
              {rows.map(([tag, r]) => {
                const weak = tagRatio(r) < WEAK_THRESHOLD
                return (
                  <tr key={tag} className="border-t border-line">
                    <th scope="row" className="px-3 py-2 text-left font-normal">
                      {tagLabel(tag)}
                    </th>
                    <td className="px-3 py-2 text-right tabular-nums">{r.correct}</td>
                    <td className="px-3 py-2 text-right tabular-nums">{r.wrong}</td>
                    <td className="px-3 py-2 text-right tabular-nums">{r.unknown}</td>
                    <td className="px-3 py-2">
                      {weak ? (
                        <span className="chip border-warn/60 text-warn">
                          <TriangleAlert className="size-3" aria-hidden="true" /> À consolider
                        </span>
                      ) : (
                        <span className="chip border-ok/50 text-ok">
                          <CheckCircle2 className="size-3" aria-hidden="true" /> Acquis
                        </span>
                      )}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </section>

      <section aria-labelledby="reco" className="space-y-3">
        <h2 id="reco" className="text-xl font-semibold">
          Stations recommandées
        </h2>
        {recommended.length === 0 ? (
          <p className="text-muted">Aucune notion sous le seuil : suis le parcours dans l’ordre.</p>
        ) : (
          <ol className="space-y-2">
            {recommended.map((id, i) => (
              <li key={id} className="card flex items-center justify-between gap-3 p-3">
                <span>
                  <span className="mr-2 font-mono text-sm text-muted">{i + 1}.</span>
                  {tagLabel(id)}
                </span>
                {LESSONS[id] ? (
                  <Link to={`/station/${id}`} className="btn-ghost py-1.5">
                    Ouvrir <ArrowRight className="size-4" aria-hidden="true" />
                  </Link>
                ) : (
                  <span className="text-xs text-muted">Bientôt</span>
                )}
              </li>
            ))}
          </ol>
        )}
      </section>

      <section aria-labelledby="detail" className="space-y-3">
        <h2 id="detail" className="text-xl font-semibold">
          Corrigé détaillé
        </h2>
        <ul className="space-y-2">
          {DIAGNOSTIC_QUESTIONS.map((q, i) => {
            const a = answers[q.id]
            const status = a?.status ?? 'unknown'
            const Icon = status === 'correct' ? CheckCircle2 : status === 'wrong' ? CircleX : CircleHelp
            const color = status === 'correct' ? 'text-ok' : status === 'wrong' ? 'text-bad' : 'text-muted'
            const label = status === 'correct' ? 'juste' : status === 'wrong' ? 'erreur' : 'je ne sais pas'
            return (
              <li key={q.id}>
                <details className="card p-3">
                  <summary className="flex cursor-pointer items-center gap-2">
                    <Icon className={`size-4 shrink-0 ${color}`} aria-hidden="true" />
                    <span className="font-mono text-xs text-muted">{i + 1}.</span>
                    <span>{q.title}</span>
                    <span className={`ml-auto text-xs ${color}`}>{label}</span>
                  </summary>
                  <div className="mt-3 space-y-2 text-sm">
                    <RichText text={q.prompt} />
                    {q.kind === 'qcm' && (
                      <p>
                        Bonne réponse : <Inline text={q.options[q.answer]} />
                      </p>
                    )}
                    {q.kind === 'code' && <CodeView code={q.solution} caption="Une solution possible" />}
                    <p className="text-muted">
                      <Inline text={q.explanation} />
                    </p>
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
            for (const q of DIAGNOSTIC_CODE) saveDraft(`diagnostic/${q.id}`, null)
            dispatch({ type: 'diagnostic/restart' })
            window.scrollTo({ top: 0 })
          }}
        >
          <RotateCcw className="size-4" aria-hidden="true" /> Refaire le diagnostic
        </button>
      </div>
    </div>
  )
}
