import { useId, useMemo, useState } from 'react'

const SERIES = [
  { key: 'n', label: 'n', color: 'var(--color-series-1)', f: (n: number) => n, dash: '' },
  { key: 'nlogn', label: 'n log₂ n', color: 'var(--color-series-2)', f: (n: number) => n * Math.log2(n), dash: '6 4' },
  { key: 'n2', label: 'n²', color: 'var(--color-series-3)', f: (n: number) => n * n, dash: '2 4' },
] as const

const W = 640
const H = 300
const PAD = { l: 64, r: 84, t: 16, b: 36 }
const fmt = (v: number) => (v >= 1e6 ? v.toExponential(1).replace('e+', ' × 10^') : Math.round(v).toLocaleString('fr-FR'))

export function GrowthChart() {
  const id = useId()
  const [n, setN] = useState(100)
  const [log, setLog] = useState(false)
  const [hover, setHover] = useState<number | null>(null)

  const { paths, yTicks, x, y, xTicks } = useMemo(() => {
    const x = (v: number) => PAD.l + ((v - 1) / Math.max(1, n - 1)) * (W - PAD.l - PAD.r)
    const maxY = n * n
    const y = log
      ? (v: number) => H - PAD.b - (Math.log10(Math.max(v, 1)) / Math.log10(Math.max(maxY, 10))) * (H - PAD.t - PAD.b)
      : (v: number) => H - PAD.b - (v / maxY) * (H - PAD.t - PAD.b)
    const samples = Array.from({ length: 80 }, (_, i) => 1 + ((n - 1) * i) / 79)
    const paths = SERIES.map((s) => samples.map((v, i) => `${i ? 'L' : 'M'}${x(v).toFixed(1)},${y(s.f(v)).toFixed(1)}`).join(''))
    const yTicks = log
      ? Array.from({ length: Math.floor(Math.log10(maxY)) + 1 }, (_, i) => 10 ** i)
      : [0, 0.25, 0.5, 0.75, 1].map((r) => r * maxY)
    const xTicks = [1, Math.round(n / 2), n]
    return { paths, yTicks, x, y, xTicks }
  }, [n, log])

  const at = hover ?? n
  const values = SERIES.map((s) => ({ ...s, v: s.f(at) }))

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
        <div className="flex items-center gap-3">
          <label htmlFor={`${id}-n`} className="text-sm text-muted">
            Taille n
          </label>
          <input
            id={`${id}-n`}
            type="range"
            min={4}
            max={1000}
            step={1}
            value={n}
            onChange={(e) => setN(Number(e.target.value))}
            className="w-48 accent-[var(--color-signal)]"
          />
          <output htmlFor={`${id}-n`} className="w-12 font-mono text-sm tabular-nums">
            {n}
          </output>
        </div>
        <label className="flex items-center gap-2 text-sm text-muted">
          <input type="checkbox" checked={log} onChange={(e) => setLog(e.target.checked)} className="accent-[var(--color-signal)]" />
          Échelle logarithmique (axe vertical)
        </label>
      </div>

      <ul className="flex flex-wrap gap-4 text-sm" aria-label="Légende">
        {SERIES.map((s) => (
          <li key={s.key} className="flex items-center gap-2">
            <svg width="28" height="8" aria-hidden="true">
              <line x1="0" y1="4" x2="28" y2="4" stroke={s.color} strokeWidth="2" strokeDasharray={s.dash} strokeLinecap="round" />
            </svg>
            {s.label}
          </li>
        ))}
      </ul>

      <div className="relative rounded-xl border border-line bg-navy-800 p-2">
        <svg
          viewBox={`0 0 ${W} ${H}`}
          className="h-auto w-full touch-none"
          role="img"
          aria-label={`Courbes n, n log₂ n et n² pour n de 1 à ${n}. Valeurs détaillées dans le tableau ci-dessous.`}
          onPointerMove={(e) => {
            const r = e.currentTarget.getBoundingClientRect()
            const px = ((e.clientX - r.left) / r.width) * W
            const v = 1 + ((px - PAD.l) / (W - PAD.l - PAD.r)) * (n - 1)
            setHover(v >= 1 && v <= n ? Math.max(1, Math.round(v)) : null)
          }}
          onPointerLeave={() => setHover(null)}
        >
          {yTicks.map((t) => (
            <g key={t}>
              <line x1={PAD.l} x2={W - PAD.r} y1={y(t)} y2={y(t)} stroke="var(--color-line)" strokeWidth="1" />
              <text x={PAD.l - 8} y={y(t) + 4} textAnchor="end" fontSize="11" fill="var(--color-muted)">
                {log ? `10^${Math.round(Math.log10(t))}` : fmt(t)}
              </text>
            </g>
          ))}
          {xTicks.map((t) => (
            <text key={t} x={x(t)} y={H - PAD.b + 18} textAnchor="middle" fontSize="11" fill="var(--color-muted)">
              {t}
            </text>
          ))}
          <text x={(W - PAD.r + PAD.l) / 2} y={H - 4} textAnchor="middle" fontSize="11" fill="var(--color-muted)">
            n
          </text>
          {SERIES.map((s, i) => (
            <path key={s.key} d={paths[i]} fill="none" stroke={s.color} strokeWidth="2" strokeDasharray={s.dash} strokeLinecap="round" strokeLinejoin="round" />
          ))}
          {SERIES.map((s) => (
            <text key={s.key} x={W - PAD.r + 6} y={Math.max(PAD.t + 8, Math.min(H - PAD.b, y(s.f(n)) + 4))} fontSize="12" fill="var(--color-fg)">
              {s.label}
            </text>
          ))}
          {hover !== null && (
            <g>
              <line x1={x(hover)} x2={x(hover)} y1={PAD.t} y2={H - PAD.b} stroke="var(--color-muted)" strokeDasharray="3 3" />
              {values.map((s) => (
                <circle key={s.key} cx={x(hover)} cy={y(s.v)} r="4" fill={s.color} stroke="var(--color-navy-800)" strokeWidth="2" />
              ))}
            </g>
          )}
        </svg>
        {hover !== null && (
          <div className="pointer-events-none absolute right-3 top-3 rounded-lg border border-line bg-navy-950/95 px-3 py-2 text-xs shadow-lg">
            <p className="mb-1 font-semibold">n = {hover}</p>
            {values.map((s) => (
              <p key={s.key} className="flex items-center gap-2 tabular-nums">
                <span className="inline-block size-2 rounded-full" style={{ background: s.color }} aria-hidden="true" />
                <span className="text-muted">{s.label}</span> {fmt(s.v)}
              </p>
            ))}
          </div>
        )}
      </div>

      <table className="w-full max-w-md text-sm">
        <caption className="mb-1 text-left text-muted">Nombre d’opérations pour n = {n}</caption>
        <tbody>
          {SERIES.map((s) => (
            <tr key={s.key} className="border-t border-line">
              <th scope="row" className="py-1 pr-4 text-left font-normal">{s.label}</th>
              <td className="py-1 text-right font-mono tabular-nums">{fmt(s.f(n))}</td>
            </tr>
          ))}
          <tr className="border-t border-line">
            <th scope="row" className="py-1 pr-4 text-left font-normal text-muted">rapport n² / n log₂ n</th>
            <td className="py-1 text-right font-mono tabular-nums text-muted">× {(n / Math.log2(n)).toFixed(1)}</td>
          </tr>
        </tbody>
      </table>
    </div>
  )
}
