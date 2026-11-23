import { ChevronFirst, ChevronLast, ChevronLeft, ChevronRight } from 'lucide-react'

export function StepControls({
  index,
  count,
  onChange,
}: {
  index: number
  count: number
  onChange: (i: number) => void
}) {
  const btn = 'btn-ghost px-2.5 py-1.5'
  return (
    <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Contrôle pas à pas">
      <button type="button" className={btn} onClick={() => onChange(0)} disabled={index === 0} aria-label="Revenir au début">
        <ChevronFirst className="size-4" aria-hidden="true" />
      </button>
      <button type="button" className={btn} onClick={() => onChange(index - 1)} disabled={index === 0}>
        <ChevronLeft className="size-4" aria-hidden="true" /> Précédent
      </button>
      <button type="button" className={btn} onClick={() => onChange(index + 1)} disabled={index >= count - 1}>
        Suivant <ChevronRight className="size-4" aria-hidden="true" />
      </button>
      <button type="button" className={btn} onClick={() => onChange(count - 1)} disabled={index >= count - 1} aria-label="Aller à la fin">
        <ChevronLast className="size-4" aria-hidden="true" />
      </button>
      <span className="ml-1 text-sm tabular-nums text-muted">
        Étape {index + 1} / {count}
      </span>
    </div>
  )
}
