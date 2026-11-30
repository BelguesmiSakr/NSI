// Exercise cards: QCM, short answer, code and interactive (order, match, sort), in practice / assessment / diagnostic modes.
import { useId, useRef, useState, type ReactNode } from 'react'
import { Bug, CheckCircle2, CircleX, Eye, Lightbulb, Loader2, Play, RotateCcw, FlaskConical } from 'lucide-react'
import type { CodeExercise, Exercise, ExerciseProgress, InteractiveExercise, QcmExercise, ShortExercise } from '../domain/types.ts'
import { correctCount, decodeValue, encodeValue, isComplete, isCorrect, solutionValue, totalParts, type InteractiveValue } from '../domain/interactive.ts'
import { InteractiveInput } from './Interactive.tsx'
import { INTERACTIVE_HELP, KIND_LABEL } from './labels.ts'
import { checkShort } from '../content/helpers.ts'
import { RichText, Inline } from './RichText.tsx'
import { CodeView } from './CodeView.tsx'
import { CodeEditor } from './CodeEditor.tsx'
import { RunOutput } from './RunOutput.tsx'
import { python } from '../python/runner.ts'
import type { RunResult } from '../python/grader.ts'
import { usePython, STATUS_TEXT } from './usePython.ts'
import { loadDraft, saveDraft } from '../state/drafts.ts'

export type CardMode = 'practice' | 'assessment' | 'diagnostic'

export interface CardProps<E extends Exercise = Exercise> {
  ex: E
  mode: CardMode
  /** Practice: stored progress of this exercise. */
  progress?: ExerciseProgress
  /** Assessment: the recorded answer locks the question. */
  locked?: { correct: boolean; answer: string }
  onSubmit: (correct: boolean, answer: string) => void
  onReveal?: () => void
  draftKey: string
  number?: number
}


export function ExerciseCard(props: CardProps) {
  const { ex } = props
  return (
    <article className="card p-4 sm:p-6" aria-labelledby={`ex-${props.draftKey}`}>
      <header className="mb-3 flex flex-wrap items-center gap-2">
        {props.number !== undefined && <span className="font-mono text-sm text-muted">{props.number}.</span>}
        <h3 id={`ex-${props.draftKey}`} className="text-base font-semibold">
          {ex.title}
        </h3>
        <span className="chip border-line text-muted">
          {ex.kind === 'code' && ex.debug ? (
            <>
              <Bug className="size-3" aria-hidden="true" /> Débogage
            </>
          ) : (
            KIND_LABEL[ex.kind]
          )}
        </span>
        <StatusChip {...props} />
      </header>
      <RichText text={ex.prompt} className="text-fg/90" />
      {(ex.kind === 'qcm' || ex.kind === 'short') && ex.code && <CodeView code={ex.code} />}
      <div className="mt-4">
        {ex.kind === 'qcm' && <QcmBody {...(props as CardProps<QcmExercise>)} />}
        {ex.kind === 'short' && <ShortBody {...(props as CardProps<ShortExercise>)} />}
        {ex.kind === 'code' && <CodeBody {...(props as CardProps<CodeExercise>)} />}
        {(ex.kind === 'order' || ex.kind === 'match' || ex.kind === 'sort') && (
          <InteractiveBody {...(props as CardProps<InteractiveExercise>)} />
        )}
      </div>
    </article>
  )
}

function StatusChip({ mode, progress, locked }: CardProps) {
  if (mode === 'practice' && progress) {
    if (progress.solved && progress.solvedFirst)
      return (
        <span className="chip border-ok/50 text-ok">
          <CheckCircle2 className="size-3" aria-hidden="true" /> Réussi
        </span>
      )
    if (progress.revealed)
      return (
        <span className="chip border-warn/50 text-warn">
          <Eye className="size-3" aria-hidden="true" /> Solution vue · à revoir
        </span>
      )
    if (progress.attempts > 0)
      return <span className="chip border-line text-muted">{progress.attempts} tentative{progress.attempts > 1 ? 's' : ''}</span>
  }
  if (mode === 'assessment' && locked)
    return locked.correct ? (
      <span className="chip border-ok/50 text-ok">
        <CheckCircle2 className="size-3" aria-hidden="true" /> Juste
      </span>
    ) : (
      <span className="chip border-bad/50 text-bad">
        <CircleX className="size-3" aria-hidden="true" /> Faux
      </span>
    )
  return null
}

// ---------- shared pieces ----------

function Hints({ hints }: { hints?: string[] }) {
  const [shown, setShown] = useState(0)
  if (!hints || hints.length === 0) return null
  return (
    <div className="space-y-2">
      {hints.slice(0, shown).map((h, i) => (
        <p key={i} className="flex gap-2 rounded-lg border border-xp/30 bg-xp/5 p-2.5 text-sm">
          <Lightbulb className="mt-0.5 size-4 shrink-0 text-xp" aria-hidden="true" />
          <span>
            <span className="sr-only">Indice {i + 1} : </span>
            <Inline text={h} />
          </span>
        </p>
      ))}
      {shown < hints.length && (
        <button type="button" className="btn-ghost py-1.5" onClick={() => setShown(shown + 1)}>
          <Lightbulb className="size-4" aria-hidden="true" />
          {shown === 0 ? 'Un indice' : 'Indice suivant'} ({shown + 1}/{hints.length})
        </button>
      )}
    </div>
  )
}

function Explanation({ text, children }: { text: string; children?: ReactNode }) {
  return (
    <div className="rounded-xl border border-signal/30 bg-signal/5 p-3 text-sm">
      <p className="mb-1 font-semibold text-signal">Explication</p>
      {children}
      <RichText text={text} />
    </div>
  )
}

function RevealButton({ onReveal, failures }: { onReveal: () => void; failures: number }) {
  const [confirm, setConfirm] = useState(false)
  if (confirm)
    return (
      <div className="flex flex-wrap items-center gap-2 rounded-lg border border-warn/40 bg-warn/5 p-2.5 text-sm">
        <span>L’exercice passera dans « à revoir » et ne rapportera pas d’XP. Afficher la solution ?</span>
        <button type="button" className="btn-ghost py-1" onClick={onReveal}>
          Oui, afficher
        </button>
        <button type="button" className="btn-ghost py-1" onClick={() => setConfirm(false)}>
          Non
        </button>
      </div>
    )
  return (
    <button type="button" className={`btn-ghost py-1.5 ${failures >= 2 ? 'border-warn/60' : ''}`} onClick={() => setConfirm(true)}>
      <Eye className="size-4" aria-hidden="true" /> Voir la solution
    </button>
  )
}

function Feedback({ ok, children }: { ok: boolean; children: ReactNode }) {
  return (
    <p className={`flex items-center gap-2 font-semibold ${ok ? 'text-ok' : 'text-bad'}`}>
      {ok ? <CheckCircle2 className="size-5" aria-hidden="true" /> : <CircleX className="size-5" aria-hidden="true" />}
      {children}
    </p>
  )
}

// ---------- QCM ----------

function QcmBody({ ex, mode, progress, locked, onSubmit, onReveal }: CardProps<QcmExercise>) {
  const name = useId()
  const initial = mode === 'assessment' ? locked?.answer : progress?.solved ? String(ex.answer) : undefined
  const [selected, setSelected] = useState<number | null>(initial !== undefined ? Number(initial) : null)
  const [last, setLast] = useState<'ok' | 'ko' | null>(progress?.solved && mode === 'practice' ? 'ok' : null)
  const revealed = mode === 'practice' && !!progress?.revealed
  const done = mode === 'assessment' ? !!locked : last === 'ok' || revealed
  const failures = progress?.failures ?? 0

  const submit = () => {
    if (selected === null) return
    const ok = selected === ex.answer
    setLast(ok ? 'ok' : 'ko')
    onSubmit(ok, String(selected))
  }

  return (
    <div className="space-y-4">
      <fieldset disabled={mode === 'assessment' && !!locked}>
        <legend className="sr-only">Choisis une réponse</legend>
        <div className="grid gap-2">
          {ex.options.map((opt, i) => {
            const isAnswer = done && i === ex.answer
            const isWrongPick = done && selected === i && i !== ex.answer
            return (
              <label
                key={i}
                className={`flex cursor-pointer items-start gap-3 rounded-xl border px-3 py-2.5 transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-signal ${
                  isAnswer ? 'border-ok/70 bg-ok/10' : isWrongPick ? 'border-bad/70 bg-bad/10' : selected === i ? 'border-signal bg-signal/10' : 'border-line hover:border-signal/50'
                }`}
              >
                <input
                  type="radio"
                  name={name}
                  className="mt-1 accent-[var(--color-signal)]"
                  checked={selected === i}
                  onChange={() => {
                    setSelected(i)
                    if (last === 'ko') setLast(null)
                  }}
                />
                <span>
                  <Inline text={opt} />
                  {isAnswer && <span className="sr-only"> (bonne réponse)</span>}
                </span>
              </label>
            )
          })}
        </div>
      </fieldset>

      <div aria-live="polite" className="space-y-3">
        {mode === 'practice' && last === 'ok' && <Feedback ok>Bonne réponse !</Feedback>}
        {mode === 'practice' && last === 'ko' && <Feedback ok={false}>Ce n’est pas la bonne réponse. Réessaie.</Feedback>}
        {mode === 'assessment' && locked && <Feedback ok={locked.correct}>{locked.correct ? 'Bonne réponse' : 'Réponse incorrecte'}</Feedback>}
        {done && <Explanation text={ex.explanation} />}
      </div>

      {!done && (
        <div className="flex flex-wrap items-start gap-2">
          <button type="button" className="btn-primary" onClick={submit} disabled={selected === null}>
            Valider
          </button>
          {mode === 'practice' && onReveal && <RevealButton onReveal={onReveal} failures={failures} />}
        </div>
      )}
      {mode === 'practice' && !done && <Hints hints={ex.hints} />}
    </div>
  )
}

// ---------- Short answer ----------

function ShortBody({ ex, mode, progress, locked, onSubmit, onReveal }: CardProps<ShortExercise>) {
  const id = useId()
  const [value, setValue] = useState(mode === 'assessment' ? (locked?.answer ?? '') : (progress?.solved ? (progress.lastAnswer ?? '') : ''))
  const [last, setLast] = useState<'ok' | 'ko' | null>(progress?.solved && mode === 'practice' ? 'ok' : null)
  const revealed = mode === 'practice' && !!progress?.revealed
  const done = mode === 'assessment' ? !!locked : last === 'ok' || revealed

  const submit = () => {
    if (!value.trim()) return
    const ok = checkShort(value, ex.accept)
    setLast(ok ? 'ok' : 'ko')
    onSubmit(ok, value)
  }

  return (
    <div className="space-y-4">
      <form
        className="flex flex-wrap items-end gap-2"
        onSubmit={(e) => {
          e.preventDefault()
          submit()
        }}
      >
        <div>
          <label htmlFor={id} className="block text-sm text-muted">
            Ta réponse
          </label>
          <input
            id={id}
            value={value}
            onChange={(e) => {
              setValue(e.target.value)
              if (last === 'ko') setLast(null)
            }}
            readOnly={done}
            placeholder={ex.placeholder}
            autoComplete="off"
            spellCheck={false}
            className="mt-1 w-64 max-w-full rounded-lg border border-line bg-navy-950 px-3 py-2 font-mono"
          />
        </div>
        {!done && (
          <button type="submit" className="btn-primary" disabled={!value.trim()}>
            Valider
          </button>
        )}
      </form>
      <div aria-live="polite" className="space-y-3">
        {mode === 'practice' && last === 'ok' && <Feedback ok>Bonne réponse !</Feedback>}
        {mode === 'practice' && last === 'ko' && <Feedback ok={false}>Ce n’est pas la réponse attendue. Réessaie.</Feedback>}
        {mode === 'assessment' && locked && <Feedback ok={locked.correct}>{locked.correct ? 'Bonne réponse' : 'Réponse incorrecte'}</Feedback>}
        {done && (
          <Explanation text={ex.explanation}>
            <p className="mb-1">
              Réponse attendue : <code className="inline-code">{ex.accept[0]}</code>
            </p>
          </Explanation>
        )}
      </div>
      {mode === 'practice' && !done && (
        <div className="flex flex-wrap items-start gap-2">
          {onReveal && <RevealButton onReveal={onReveal} failures={progress?.failures ?? 0} />}
        </div>
      )}
      {mode === 'practice' && !done && <Hints hints={ex.hints} />}
    </div>
  )
}

// ---------- Code ----------

function CodeBody({ ex, mode, progress, locked, onSubmit, onReveal, draftKey }: CardProps<CodeExercise>) {
  const status = usePython()
  const [initialCode, setInitialCode] = useState(
    () => loadDraft(draftKey) ?? (mode === 'assessment' ? locked?.answer : progress?.lastAnswer) ?? ex.starter,
  )
  const code = useRef(initialCode)
  const [editorKey, setEditorKey] = useState(0)
  const [running, setRunning] = useState<'run' | 'test' | null>(null)
  const [result, setResult] = useState<{ r: RunResult; tested: boolean } | null>(null)
  const [crash, setCrash] = useState<string | null>(null)
  const revealed = mode === 'practice' && !!progress?.revealed
  const solved = mode === 'practice' && !!progress?.solved
  const isLocked = mode === 'assessment' && !!locked

  const exec = async (withTests: boolean) => {
    setRunning(withTests ? 'test' : 'run')
    setCrash(null)
    try {
      const r = await python.run(code.current, withTests ? ex.tests : [])
      setResult({ r, tested: withTests })
      if (withTests) {
        const ok = !r.timeout && !r.error && r.tests.length > 0 && r.tests.every((t) => t.ok)
        onSubmit(ok, code.current)
      }
    } catch (e) {
      setCrash(String(e))
    } finally {
      setRunning(null)
    }
  }

  const testLabel = mode === 'assessment' ? 'Valider ma réponse' : 'Tester'

  return (
    <div className="space-y-4">
      {isLocked ? (
        <CodeView code={locked!.answer} caption="Ta réponse (verrouillée)" />
      ) : (
        <CodeEditor
          key={editorKey}
          initial={initialCode}
          label={`Éditeur Python : ${ex.title}`}
          onChange={(c) => {
            code.current = c
            saveDraft(draftKey, c)
          }}
          onRun={() => void exec(false)}
          minLines={Math.min(14, Math.max(5, ex.starter.split('\n').length + 2))}
        />
      )}

      {!isLocked && (
        <div className="flex flex-wrap items-center gap-2">
          <button type="button" className="btn-ghost" onClick={() => void exec(false)} disabled={!!running}>
            {running === 'run' ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : <Play className="size-4" aria-hidden="true" />}
            Exécuter
          </button>
          <button type="button" className="btn-primary" onClick={() => void exec(true)} disabled={!!running}>
            {running === 'test' ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : <FlaskConical className="size-4" aria-hidden="true" />}
            {testLabel}
          </button>
          <button
            type="button"
            className="btn-ghost"
            onClick={() => {
              code.current = ex.starter
              setInitialCode(ex.starter)
              saveDraft(draftKey, null)
              setEditorKey((k) => k + 1)
              setResult(null)
            }}
            disabled={!!running}
          >
            <RotateCcw className="size-4" aria-hidden="true" /> Code de départ
          </button>
          {mode === 'practice' && onReveal && !revealed && <RevealButton onReveal={onReveal} failures={progress?.failures ?? 0} />}
        </div>
      )}

      <p className="text-xs text-muted" role="status">
        {running ? (status === 'loading' ? STATUS_TEXT.loading : 'Exécution…') : status === 'error' ? STATUS_TEXT.error : ''}
      </p>

      <div aria-live="polite" className="space-y-3">
        {crash && <p className="text-sm text-bad">Erreur interne de l’exécuteur : {crash}</p>}
        {result && <RunOutput result={result.r} showTests={result.tested} />}
        {mode === 'practice' && result?.tested && solved && result.r.tests.every((t) => t.ok) && !result.r.error && (
          <Feedback ok>Tous les tests passent. Bravo !</Feedback>
        )}
        {isLocked && <Feedback ok={locked!.correct}>{locked!.correct ? 'Tous les tests passent' : 'Au moins un test échoue'}</Feedback>}
      </div>

      {mode === 'practice' && !solved && !revealed && <Hints hints={ex.hints} />}
      {mode === 'practice' && (revealed || solved) && (
        <Explanation text={ex.explanation}>
          {revealed && (
            <>
              <p className="mb-1 font-medium">Solution de référence :</p>
              <CodeView code={ex.solution} />
            </>
          )}
        </Explanation>
      )}
      {isLocked && <Explanation text={ex.explanation} />}
    </div>
  )
}

// ---------- Interactive (order, match, sort) ----------

function InteractiveBody({ ex, mode, progress, locked, onSubmit, onReveal }: CardProps<InteractiveExercise>) {
  const revealed = mode === 'practice' && !!progress?.revealed
  const solved = mode === 'practice' && !!progress?.solved
  const [value, setValue] = useState<InteractiveValue>(() =>
    mode === 'assessment' && locked
      ? decodeValue(ex, locked.answer)
      : solved
        ? solutionValue(ex)
        : revealed
          ? solutionValue(ex)
          : decodeValue(ex, undefined),
  )
  const [last, setLast] = useState<'ok' | 'ko' | null>(solved ? 'ok' : null)
  const [koCount, setKoCount] = useState(0)
  const done = mode === 'assessment' ? !!locked : last === 'ok' || revealed
  const complete = isComplete(value)

  const submit = () => {
    if (!complete) return
    const ok = isCorrect(ex, value)
    setLast(ok ? 'ok' : 'ko')
    setKoCount(correctCount(ex, value))
    onSubmit(ok, encodeValue(value))
  }

  return (
    <div className="space-y-4">
      {!done && <p className="text-xs text-muted">{INTERACTIVE_HELP[ex.kind]}</p>}
      <InteractiveInput
        ex={ex}
        value={revealed && !solved ? solutionValue(ex) : value}
        onChange={(v) => {
          setValue(v)
          if (last === 'ko') setLast(null)
        }}
        disabled={done}
        marks={mode === 'assessment' && !!locked}
      />
      <div aria-live="polite" className="space-y-3">
        {mode === 'practice' && last === 'ok' && <Feedback ok>Bravo, tout est juste !</Feedback>}
        {mode === 'practice' && last === 'ko' && (
          <Feedback ok={false}>
            Presque : {koCount} sur {totalParts(ex)} {koCount > 1 ? 'sont bien placés' : 'est bien placé'}. Réessaie.
          </Feedback>
        )}
        {mode === 'assessment' && locked && <Feedback ok={locked.correct}>{locked.correct ? 'Bonne réponse' : 'Réponse incorrecte'}</Feedback>}
        {done && <Explanation text={ex.explanation} />}
      </div>
      {!done && (
        <div className="flex flex-wrap items-start gap-2">
          <button type="button" className="btn-primary" onClick={submit} disabled={!complete}>
            Valider
          </button>
          {mode === 'practice' && onReveal && <RevealButton onReveal={onReveal} failures={progress?.failures ?? 0} />}
        </div>
      )}
      {mode === 'practice' && !done && <Hints hints={ex.hints} />}
    </div>
  )
}
