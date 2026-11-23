import { Check, Circle, CircleDot, Clock3, RefreshCw } from 'lucide-react'
import type { StationStatus } from '../domain/progress.ts'
import { STATUS_LABELS } from '../domain/progress.ts'

const STATUS_STYLE: Record<StationStatus, { cls: string; icon: typeof Check }> = {
  soon: { cls: 'border-line text-muted', icon: Clock3 },
  todo: { cls: 'border-line text-fg/80', icon: Circle },
  inprogress: { cls: 'border-signal/50 text-signal', icon: CircleDot },
  done: { cls: 'border-ok/50 text-ok', icon: Check },
  review: { cls: 'border-warn/60 text-warn', icon: RefreshCw },
}

export function StatusBadge({ status }: { status: StationStatus }) {
  const s = STATUS_STYLE[status]
  const Icon = s.icon
  return (
    <span className={`chip ${s.cls}`}>
      <Icon className="size-3" aria-hidden="true" />
      {STATUS_LABELS[status]}
    </span>
  )
}

export function ProgressBar({
  value,
  max,
  label,
  tone = 'signal',
}: {
  value: number
  max: number
  label: string
  tone?: 'signal' | 'xp' | 'ok'
}) {
  const pct = max > 0 ? Math.round((value / max) * 100) : 0
  const color = { signal: 'bg-signal', xp: 'bg-xp', ok: 'bg-ok' }[tone]
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={value}
      aria-valuetext={`${value} sur ${max}`}
      className="h-2 w-full overflow-hidden rounded-full bg-navy-700"
    >
      <div className={`h-full rounded-full ${color} transition-[width] duration-500`} style={{ width: `${pct}%` }} />
    </div>
  )
}

export function EmptyState({ children }: { children: React.ReactNode }) {
  return <p className="rounded-xl border border-dashed border-line px-4 py-5 text-center text-sm text-muted">{children}</p>
}
