import { useId, useMemo, useState } from 'react'
import { CodeView } from '../components/CodeView.tsx'
import { StepControls } from './StepControls.tsx'
import type { Trace } from './frames.ts'

export function TraceStepper({
  inputLabel,
  initialInput,
  build,
  validate,
}: {
  inputLabel: string
  initialInput: string
  build: (input: string) => Trace | null
  validate: string
}) {
  const id = useId()
  const [input, setInput] = useState(initialInput)
  const [applied, setApplied] = useState(initialInput)
  const [step, setStep] = useState(0)
  const trace = useMemo(() => build(applied), [build, applied])
  const invalid = build(input) === null

  if (!trace) return null
  const s = trace.steps[Math.min(step, trace.steps.length - 1)]

  return (
    <div className="space-y-3">
      <form
        className="flex flex-wrap items-end gap-2"
        onSubmit={(e) => {
          e.preventDefault()
          if (!invalid) {
            setApplied(input)
            setStep(0)
          }
        }}
      >
        <div>
          <label htmlFor={id} className="block text-sm text-muted">
            {inputLabel}
          </label>
          <input
            id={id}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            aria-invalid={invalid}
            aria-describedby={`${id}-help`}
            className="mt-1 w-56 rounded-lg border border-line bg-navy-950 px-3 py-1.5 font-mono text-sm"
          />
        </div>
        <button type="submit" className="btn-ghost py-1.5" disabled={invalid}>
          Rejouer
        </button>
        <p id={`${id}-help`} className={`w-full text-xs ${invalid ? 'text-bad' : 'text-muted'}`}>
          {validate}
        </p>
      </form>
      <div className="grid gap-3 md:grid-cols-[1fr_14rem]">
        <CodeView code={trace.code} activeLine={s.line} lineNumbers />
        <table className="h-fit w-full rounded-xl border border-line text-sm md:my-3">
          <caption className="sr-only">Valeurs des variables</caption>
          <thead className="bg-navy-800 text-left">
            <tr>
              <th scope="col" className="px-3 py-1.5">Variable</th>
              <th scope="col" className="px-3 py-1.5">Valeur</th>
            </tr>
          </thead>
          <tbody>
            {s.vars.map(([k, v]) => (
              <tr key={k} className="border-t border-line">
                <td className="px-3 py-1.5 font-mono">{k}</td>
                <td className="px-3 py-1.5 font-mono text-signal">{v}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="min-h-6 rounded-lg bg-navy-800 px-3 py-2 text-sm" aria-live="polite">
        <span className="font-semibold text-muted">Ligne {s.line} · </span>
        {s.note}
      </p>
      <StepControls index={step} count={trace.steps.length} onChange={setStep} />
    </div>
  )
}
