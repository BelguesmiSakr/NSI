// Static explanatory diagrams for the systems stations (chapters 5 and 6).
import { useId } from 'react'

/** Desktop motherboard (separate parts, long traces) vs smartphone SoC (one chip). */
export function PcVsSoc() {
  const comps = [
    { x: 40, y: 78, w: 62, h: 62, label: 'CPU' },
    { x: 140, y: 66, w: 40, h: 84, label: 'RAM' },
    { x: 212, y: 66, w: 62, h: 40, label: 'Wi-Fi' },
    { x: 40, y: 172, w: 62, h: 40, label: 'SSD' },
    { x: 182, y: 160, w: 92, h: 40, label: 'GPU' },
  ]
  const c0 = { x: 71, y: 109 }
  const chip = ['CPU', 'GPU', 'NPU', 'Cache', 'Vidéo', 'Radio', 'USB', 'Énergie', 'NoC']
  return (
    <div className="grid gap-4 sm:grid-cols-2" role="img" aria-label="À gauche, un ordinateur de bureau : CPU, RAM, carte graphique, carte Wi-Fi et SSD sont séparés sur une carte mère et reliés par de longues pistes. À droite, un smartphone : tous ces blocs tiennent dans une seule puce d’environ un centimètre carré.">
      <svg viewBox="0 0 310 290" className="w-full" aria-hidden="true">
      <text x="155" y="22" textAnchor="middle" className="fill-violet text-[16px] font-bold">
        La grande maison
      </text>
      <text x="155" y="40" textAnchor="middle" className="fill-muted text-[12px]">
        PC de bureau : une carte mère
      </text>
      <rect x="15" y="52" width="280" height="178" rx="10" className="fill-ok/5 stroke-ok/50" strokeWidth="1.5" />
      {comps.slice(1).map((c) => (
        <line key={c.label} x1={c0.x} y1={c0.y} x2={c.x + c.w / 2} y2={c.y + c.h / 2} strokeWidth="2" strokeDasharray="5 4" className="stroke-violet/70" />
      ))}
      {comps.map((c) => (
        <g key={c.label}>
          <rect x={c.x} y={c.y} width={c.w} height={c.h} rx="6" strokeWidth="1.5" className="fill-navy-800 stroke-violet" />
          <text x={c.x + c.w / 2} y={c.y + c.h / 2 + 5} textAnchor="middle" className="fill-fg text-[13px] font-semibold">
            {c.label}
          </text>
        </g>
      ))}
      <text x="155" y="255" textAnchor="middle" className="fill-fg text-[13px]">
        Composants séparés, longs trajets
      </text>
      <text x="155" y="275" textAnchor="middle" className="fill-muted text-[12px]">
        on peut ajouter de la RAM, changer le GPU…
      </text>

      </svg>
      <svg viewBox="330 0 310 290" className="w-full" aria-hidden="true">
      <text x="490" y="22" textAnchor="middle" className="fill-signal text-[16px] font-bold">
        Le studio
      </text>
      <text x="490" y="40" textAnchor="middle" className="fill-muted text-[12px]">
        Smartphone : une seule puce (SoC)
      </text>
      <rect x="345" y="58" width="86" height="168" rx="16" strokeWidth="2" className="fill-navy-800 stroke-line" />
      <rect x="372" y="122" width="32" height="32" rx="4" strokeWidth="2" className="fill-signal/30 stroke-signal" />
      <line x1="404" y1="122" x2="470" y2="62" strokeWidth="1" strokeDasharray="3 3" className="stroke-signal/70" />
      <line x1="404" y1="154" x2="470" y2="218" strokeWidth="1" strokeDasharray="3 3" className="stroke-signal/70" />
      <rect x="470" y="62" width="156" height="156" rx="8" strokeWidth="2" className="fill-signal/10 stroke-signal" />
      {chip.map((label, i) => {
        const x = 476 + (i % 3) * 49
        const y = 68 + Math.floor(i / 3) * 49
        return (
          <g key={label}>
            <rect x={x} y={y} width="46" height="46" rx="4" className="fill-navy-800 stroke-signal/50" strokeWidth="1" />
            <text x={x + 23} y={y + 27} textAnchor="middle" className="fill-fg text-[11px] font-semibold">
              {label}
            </text>
          </g>
        )
      })}
      <text x="490" y="255" textAnchor="middle" className="fill-fg text-[13px]">
        Tout sur ≈ 1 cm², trajets de quelques mm
      </text>
      <text x="490" y="275" textAnchor="middle" className="fill-muted text-[12px]">
        rapide et économe… mais rien à changer
      </text>
      </svg>
    </div>
  )
}

/** Séjour, attente, latence drawn on a time axis (the hotel). */
export function TempsHotel() {
  const id = useId().replace(/:/g, '')
  const X0 = 24
  const U = 46
  const x = (t: number) => X0 + t * U
  const BAR_Y = 92
  const runs: [number, number][] = [
    [3, 4],
    [6, 8],
  ]
  const waits: [number, number][] = [
    [1, 3],
    [4, 6],
  ]
  const bracket = (a: number, b: number, y: number, label: string, cls: string) => (
    <g>
      <path d={`M${x(a)},${y - 6} V${y} H${x(b)} V${y - 6}`} fill="none" strokeWidth="2" className={cls} />
      <text x={(x(a) + x(b)) / 2} y={y + 18} textAnchor="middle" className="fill-fg text-[13px] font-semibold">
        {label}
      </text>
    </g>
  )
  return (
    <svg viewBox="0 0 452 262" className="w-full" role="img" aria-label="Un processus arrive à t = 1, attend jusqu’à t = 3, s’exécute de 3 à 4, attend de 4 à 6, s’exécute de 6 à 8 et se termine à t = 8. Latence = 3 − 1 = 2. Séjour = 8 − 1 = 7. Durée d’exécution = 3. Attente = 7 − 3 = 4.">
      <defs>
        <pattern id={`${id}-hatch`} width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <rect width="8" height="8" className="fill-warn/10" />
          <line x1="0" y1="0" x2="0" y2="8" strokeWidth="3" className="stroke-warn/60" />
        </pattern>
      </defs>
      {[
        { t: 1, l1: 'Arrivée', l2: 'check-in', cls: 'fill-ok' },
        { t: 3, l1: '1er service', l2: '1re bouchée', cls: 'fill-signal' },
        { t: 8, l1: 'Fin', l2: 'check-out', cls: 'fill-bad' },
      ].map((m) => (
        <g key={m.t}>
          <text x={x(m.t)} y="26" textAnchor="middle" className={`${m.cls} text-[13px] font-bold`}>
            {m.l1}
          </text>
          <text x={x(m.t)} y="44" textAnchor="middle" className="fill-muted text-[12px]">
            {m.l2}
          </text>
          <line x1={x(m.t)} y1="52" x2={x(m.t)} y2={BAR_Y + 44} strokeWidth="1.5" strokeDasharray="4 3" className="stroke-muted/70" />
        </g>
      ))}
      {waits.map(([a, b]) => (
        <rect key={a} x={x(a)} y={BAR_Y} width={(b - a) * U} height="36" fill={`url(#${id}-hatch)`} className="stroke-warn/60" strokeWidth="1" />
      ))}
      {runs.map(([a, b]) => (
        <g key={a}>
          <rect x={x(a)} y={BAR_Y} width={(b - a) * U} height="36" rx="3" className="fill-signal/40 stroke-signal" strokeWidth="1.5" />
          <text x={(x(a) + x(b)) / 2} y={BAR_Y + 23} textAnchor="middle" className="fill-fg text-[12px] font-semibold">
            {b - a > 1 ? 'exécution' : 'exéc.'}
          </text>
        </g>
      ))}
      <line x1={x(0)} y1={BAR_Y + 48} x2={x(9)} y2={BAR_Y + 48} strokeWidth="1.5" className="stroke-line" />
      {Array.from({ length: 10 }, (_, t) => (
        <text key={t} x={x(t)} y={BAR_Y + 64} textAnchor="middle" className="fill-muted font-mono text-[11px]">
          {t}
        </text>
      ))}
      {bracket(1, 3, BAR_Y + 92, 'Latence = 3 − 1 = 2', 'stroke-signal')}
      {bracket(1, 8, BAR_Y + 136, 'Séjour = 8 − 1 = 7', 'stroke-violet')}
      <rect x={x(5.2)} y={BAR_Y + 74} width="16" height="14" fill={`url(#${id}-hatch)`} className="stroke-warn/60" />
      <text x={x(5.2) + 22} y={BAR_Y + 86} className="fill-fg text-[13px] font-semibold">
        Attente = 7 − 3 = 4
      </text>
    </svg>
  )
}
