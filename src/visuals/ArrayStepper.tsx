import { useId, useMemo, useState } from 'react'
import { StepControls } from './StepControls.tsx'
import { arrayFrames, parseNumbers, type ArrayAlgo, type CellMark } from './frames.ts'

const MARK_STYLE: Record<CellMark, { cls: string; label: string }> = {
  current: { cls: 'border-signal bg-signal/20', label: 'en cours' },
  compare: { cls: 'border-violet bg-violet/20', label: 'comparé' },
  found: { cls: 'border-ok bg-ok/25', label: 'trouvé' },
  sorted: { cls: 'border-ok/60 bg-ok/10', label: 'trié' },
  min: { cls: 'border-xp bg-xp/20', label: 'minimum provisoire' },
  key: { cls: 'border-signal bg-signal/25', label: 'clé' },
  out: { cls: 'border-line/40 bg-transparent opacity-40', label: 'éliminé' },
}

const NEEDS_TARGET: Record<ArrayAlgo, boolean> = {
  'recherche-lineaire': true,
  dichotomie: true,
  'tri-insertion': false,
  'tri-selection': false,
}

export function ArrayStepper({ algo, initial, target }: { algo: ArrayAlgo; initial: number[]; target?: number }) {
  const id = useId()
  const [text, setText] = useState(initial.join(', '))
  const [xText, setXText] = useState(String(target ?? 0))
  const [applied, setApplied] = useState<{ t: number[]; x: number }>({ t: initial, x: target ?? 0 })
  const [step, setStep] = useState(0)

  const parsed = parseNumbers(text)
  const sortedNeeded = algo === 'dichotomie'
  const notSorted = !!parsed && sortedNeeded && parsed.some((v, i) => i > 0 && parsed[i - 1] > v)
  const xValid = !NEEDS_TARGET[algo] || /^-?\d{1,3}$/.test(xText.trim())
  const invalid = !parsed || notSorted || !xValid

  const frames = useMemo(() => arrayFrames(algo, applied.t, applied.x), [algo, applied])
  const f = frames[Math.min(step, frames.length - 1)]
  const usedMarks = [...new Set(Object.values(f.marks))]

  return (
    <div className="space-y-3">
      <form
        className="flex flex-wrap items-end gap-2"
        onSubmit={(e) => {
          e.preventDefault()
          if (!invalid && parsed) {
            setApplied({ t: parsed, x: Number(xText) })
            setStep(0)
          }
        }}
      >
        <div>
          <label htmlFor={`${id}-t`} className="block text-sm text-muted">
            Tableau {sortedNeeded ? '(trié)' : ''}
          </label>
          <input
            id={`${id}-t`}
            value={text}
            onChange={(e) => setText(e.target.value)}
            aria-invalid={invalid}
            aria-describedby={`${id}-help`}
            className="mt-1 w-64 max-w-full rounded-lg border border-line bg-navy-950 px-3 py-1.5 font-mono text-sm"
          />
        </div>
        {NEEDS_TARGET[algo] && (
          <div>
            <label htmlFor={`${id}-x`} className="block text-sm text-muted">
              Valeur cherchée
            </label>
            <input
              id={`${id}-x`}
              value={xText}
              onChange={(e) => setXText(e.target.value)}
              inputMode="numeric"
              className="mt-1 w-24 rounded-lg border border-line bg-navy-950 px-3 py-1.5 font-mono text-sm"
            />
          </div>
        )}
        <button type="submit" className="btn-ghost py-1.5" disabled={invalid}>
          Rejouer
        </button>
        <p id={`${id}-help`} className={`w-full text-xs ${invalid ? 'text-bad' : 'text-muted'}`}>
          {notSorted
            ? 'La dichotomie exige un tableau trié par ordre croissant.'
            : 'Jusqu’à 12 entiers entre -999 et 999, séparés par des virgules ou des espaces.'}
        </p>
      </form>

      <div className="relative overflow-x-auto pb-1">
        <ol className="flex min-w-fit gap-1.5" aria-label="Contenu du tableau">
          {f.array.map((v, i) => {
            const mark = f.marks[i]
            return (
              <li key={i} className="flex flex-col items-center gap-1">
                <span
                  className={`flex size-11 items-center justify-center rounded-lg border font-mono text-sm tabular-nums transition-colors ${
                    mark ? MARK_STYLE[mark].cls : 'border-line bg-navy-800'
                  }`}
                >
                  {v}
                  <span className="sr-only">{mark ? ` (${MARK_STYLE[mark].label})` : ''}</span>
                </span>
                <span className="text-[11px] tabular-nums text-muted">{i}</span>
                <span className="h-4 text-[11px] font-semibold text-signal" aria-hidden="true">
                  {f.range && f.range[0] === i ? 'g' : ''}
                  {f.range && f.range[1] === i ? (f.range[0] === i ? '=d' : 'd') : ''}
                </span>
              </li>
            )
          })}
        </ol>
      </div>

      {usedMarks.length > 0 && (
        <ul className="flex flex-wrap gap-3 text-xs text-muted" aria-label="Légende">
          {usedMarks.map((m) => (
            <li key={m} className="flex items-center gap-1.5">
              <span className={`inline-block size-3 rounded border ${MARK_STYLE[m].cls}`} aria-hidden="true" />
              {MARK_STYLE[m].label}
            </li>
          ))}
        </ul>
      )}

      <p className="min-h-6 rounded-lg bg-navy-800 px-3 py-2 text-sm" aria-live="polite">
        {f.caption}
        <span className="ml-2 whitespace-nowrap text-xs text-muted">· {f.comparisons} comparaison{f.comparisons > 1 ? 's' : ''}</span>
      </p>
      <StepControls index={step} count={frames.length} onChange={setStep} />
    </div>
  )
}
