// Two small steppers for chapter 6: the life of a process (states) and a deadlock story.
import { useId, useState } from 'react'
import { StepControls } from './StepControls.tsx'

// ---------- Shared SVG helpers ----------

interface Pt {
  x: number
  y: number
}

function shorten(a: Pt, b: Pt, ra: number, rb: number) {
  const dx = b.x - a.x
  const dy = b.y - a.y
  const d = Math.hypot(dx, dy) || 1
  return { x1: a.x + (dx * ra) / d, y1: a.y + (dy * ra) / d, x2: b.x - (dx * rb) / d, y2: b.y - (dy * rb) / d }
}

function Markers({ prefix }: { prefix: string }) {
  return (
    <defs>
      {(['muted', 'signal', 'bad'] as const).map((c) => (
        <marker key={c} id={`${prefix}-${c}`} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
          <path d="M0,0 L10,5 L0,10 z" className={c === 'muted' ? 'fill-muted' : c === 'signal' ? 'fill-signal' : 'fill-bad'} />
        </marker>
      ))}
    </defs>
  )
}

// ---------- Life of a process ----------

type StateId = 'nouveau' | 'pret' | 'elu' | 'bloque' | 'fin'

const STATE_POS: Record<StateId, Pt> = {
  nouveau: { x: 50, y: 40 },
  pret: { x: 130, y: 120 },
  elu: { x: 370, y: 120 },
  bloque: { x: 250, y: 220 },
  fin: { x: 450, y: 40 },
}
const STATE_LABEL: Record<StateId, string> = { nouveau: 'Créé', pret: 'Prêt', elu: 'Élu', bloque: 'Bloqué', fin: 'Terminé' }
const BIG: StateId[] = ['pret', 'elu', 'bloque']

type TransId = 'nouveau-pret' | 'pret-elu' | 'elu-pret' | 'elu-bloque' | 'bloque-pret' | 'elu-fin'
const TRANSITIONS: { id: TransId; from: StateId; to: StateId; label: string; bend: number }[] = [
  { id: 'nouveau-pret', from: 'nouveau', to: 'pret', label: '', bend: 0 },
  { id: 'pret-elu', from: 'pret', to: 'elu', label: 'élu par l’ordonnanceur', bend: -40 },
  { id: 'elu-pret', from: 'elu', to: 'pret', label: 'fin du quantum', bend: -40 },
  { id: 'elu-bloque', from: 'elu', to: 'bloque', label: 'attend une ressource', bend: 0 },
  { id: 'bloque-pret', from: 'bloque', to: 'pret', label: 'ressource dispo', bend: 0 },
  { id: 'elu-fin', from: 'elu', to: 'fin', label: '', bend: 0 },
]

const STORY: { state: StateId; via?: TransId; text: string }[] = [
  { state: 'nouveau', text: 'Tu lances ton jeu : le système crée un processus (PID 2048, son parent est le lanceur).' },
  { state: 'pret', via: 'nouveau-pret', text: 'Il rejoint la file des processus prêts. Il a tout ce qu’il faut… sauf le processeur.' },
  { state: 'elu', via: 'pret-elu', text: 'L’ordonnanceur le choisit : il est élu, ses instructions s’exécutent sur un cœur.' },
  { state: 'pret', via: 'elu-pret', text: 'Fin de son quantum de temps : au suivant ! Il retourne dans la file (préemption).' },
  { state: 'elu', via: 'pret-elu', text: 'Son tour revient : il est de nouveau élu.' },
  { state: 'bloque', via: 'elu-bloque', text: 'Il doit lire ta sauvegarde sur le disque. Tant que les données n’arrivent pas, il est bloqué : inutile de lui donner le processeur.' },
  { state: 'pret', via: 'bloque-pret', text: 'Le disque a répondu. Piège classique : il ne repart PAS directement sur le processeur, il retourne faire la queue en Prêt.' },
  { state: 'elu', via: 'pret-elu', text: 'Élu à nouveau, il affiche le menu du jeu.' },
  { state: 'fin', via: 'elu-fin', text: 'Tu quittes le jeu : le processus se termine et libère sa mémoire.' },
]

function pathFor(a: Pt, b: Pt, bend: number, ra: number, rb: number) {
  const s = shorten(a, b, ra, rb)
  if (bend === 0) return `M${s.x1},${s.y1} L${s.x2},${s.y2}`
  const mx = (s.x1 + s.x2) / 2
  const my = (s.y1 + s.y2) / 2 + (s.x2 > s.x1 ? bend : -bend)
  return `M${s.x1},${s.y1} Q${mx},${my} ${s.x2},${s.y2}`
}

export function ProcessStatesViz() {
  const prefix = useId().replace(/:/g, '')
  const [step, setStep] = useState(0)
  const cur = STORY[step]
  const radius = (s: StateId) => (BIG.includes(s) ? 42 : 26)

  return (
    <div className="space-y-3">
      <svg viewBox="0 0 500 270" className="w-full max-w-xl" role="img" aria-label={`Diagramme des états. État actuel : ${STATE_LABEL[cur.state]}.`}>
        <Markers prefix={prefix} />
        {TRANSITIONS.map((tr) => {
          const active = cur.via === tr.id
          const a = STATE_POS[tr.from]
          const b = STATE_POS[tr.to]
          const d = pathFor(a, b, tr.bend, radius(tr.from), radius(tr.to) + 2)
          const lx = (a.x + b.x) / 2
          const ly = (a.y + b.y) / 2 + (tr.bend === 0 ? 0 : b.x > a.x ? tr.bend * 0.55 - 6 : -tr.bend * 0.55 + 14)
          return (
            <g key={tr.id}>
              <path d={d} fill="none" strokeWidth={active ? 3 : 1.5} className={active ? 'stroke-signal' : 'stroke-muted/60'} markerEnd={`url(#${prefix}-${active ? 'signal' : 'muted'})`} />
              {tr.label && (
                <text x={tr.id === 'elu-bloque' ? lx + 78 : tr.id === 'bloque-pret' ? lx - 78 : lx} y={ly} textAnchor="middle" className={`text-[13px] ${active ? 'fill-signal' : 'fill-muted'}`}>
                  {tr.label}
                </text>
              )}
            </g>
          )
        })}
        {(Object.keys(STATE_POS) as StateId[]).map((s) => {
          const p = STATE_POS[s]
          const on = cur.state === s
          return (
            <g key={s}>
              <circle cx={p.x} cy={p.y} r={radius(s)} strokeWidth={on ? 3 : 1.5} className={on ? 'fill-signal/25 stroke-signal' : 'fill-navy-800 stroke-line'} />
              <text x={p.x} y={p.y + 5} textAnchor="middle" className={`font-semibold ${BIG.includes(s) ? 'text-[17px]' : 'text-[12px]'} ${on ? 'fill-fg' : 'fill-muted'}`}>
                {STATE_LABEL[s]}
              </text>
            </g>
          )
        })}
      </svg>
      <p className="min-h-6 rounded-lg bg-navy-800 px-3 py-2 text-sm" aria-live="polite">
        <strong>{STATE_LABEL[cur.state]}.</strong> {cur.text}
      </p>
      <StepControls index={step} count={STORY.length} onChange={setStep} />
    </div>
  )
}

// ---------- Deadlock ----------

type NodeId = 'P1' | 'P2' | 'R1' | 'R2'
const NODE_POS: Record<NodeId, Pt> = { P1: { x: 80, y: 50 }, R2: { x: 320, y: 50 }, R1: { x: 80, y: 200 }, P2: { x: 320, y: 200 } }
const NODE_INFO: Record<NodeId, string> = { P1: 'P1', P2: 'P2', R1: 'R1 fichier', R2: 'R2 imprimante' }

interface Edge {
  from: NodeId
  to: NodeId
  /** 'has' = R → P (obtenu, trait plein), 'wants' = P → R (demandé, pointillés). */
  kind: 'has' | 'wants'
}
interface DlStep {
  edges: Edge[]
  text: string
  cycle?: boolean
}

const DEADLOCK: DlStep[] = [
  { edges: [], text: 'Deux processus, deux ressources qui ne servent qu’à un processus à la fois (exclusion mutuelle).' },
  { edges: [{ from: 'R1', to: 'P1', kind: 'has' }], text: 'P1 demande le fichier R1 : il est libre, P1 l’obtient (flèche pleine R1 → P1).' },
  { edges: [{ from: 'R1', to: 'P1', kind: 'has' }, { from: 'R2', to: 'P2', kind: 'has' }], text: 'P2 demande l’imprimante R2 : libre, P2 l’obtient.' },
  {
    edges: [{ from: 'R1', to: 'P1', kind: 'has' }, { from: 'R2', to: 'P2', kind: 'has' }, { from: 'P1', to: 'R2', kind: 'wants' }],
    text: 'P1 demande R2… occupée par P2. P1 passe à l’état bloqué, sans lâcher R1 (rétention et attente).',
  },
  {
    edges: [{ from: 'R1', to: 'P1', kind: 'has' }, { from: 'R2', to: 'P2', kind: 'has' }, { from: 'P1', to: 'R2', kind: 'wants' }, { from: 'P2', to: 'R1', kind: 'wants' }],
    text: 'P2 demande R1… occupée par P1. P1 attend P2 qui attend P1 : le graphe contient un CYCLE, c’est l’interblocage. Personne ne bougera plus jamais.',
    cycle: true,
  },
]

const ORDERED: DlStep[] = [
  { edges: [], text: 'Même situation, mais une règle : tout le monde demande R1 AVANT R2.' },
  { edges: [{ from: 'R1', to: 'P1', kind: 'has' }], text: 'P1 demande R1 : il l’obtient.' },
  { edges: [{ from: 'R1', to: 'P1', kind: 'has' }, { from: 'P2', to: 'R1', kind: 'wants' }], text: 'P2 demande lui aussi R1 en premier : occupée, il est bloqué… mais il ne retient rien !' },
  { edges: [{ from: 'R1', to: 'P1', kind: 'has' }, { from: 'R2', to: 'P1', kind: 'has' }, { from: 'P2', to: 'R1', kind: 'wants' }], text: 'P1 demande R2 : libre, il l’obtient. Il a tout ce qu’il lui faut.' },
  { edges: [{ from: 'P2', to: 'R1', kind: 'wants' }], text: 'P1 termine son travail et libère R1 et R2.' },
  { edges: [{ from: 'R1', to: 'P2', kind: 'has' }, { from: 'R2', to: 'P2', kind: 'has' }], text: 'P2 obtient R1 puis R2 et termine à son tour. Pas de cycle possible : l’attente circulaire est cassée.' },
]

export function DeadlockViz() {
  const prefix = useId().replace(/:/g, '')
  const [mode, setMode] = useState<'deadlock' | 'ordered'>('deadlock')
  const [step, setStep] = useState(0)
  const steps = mode === 'deadlock' ? DEADLOCK : ORDERED
  const cur = steps[Math.min(step, steps.length - 1)]
  const isProc = (n: NodeId) => n.startsWith('P')
  const blocked = (n: NodeId) => cur.edges.some((e) => e.kind === 'wants' && e.from === n)

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2" role="group" aria-label="Scénario">
        {(
          [
            ['deadlock', 'Scénario 1 : l’interblocage'],
            ['ordered', 'Scénario 2 : même ordre pour tous'],
          ] as const
        ).map(([m, label]) => (
          <button
            key={m}
            type="button"
            aria-pressed={mode === m}
            className={`btn-ghost py-1.5 ${mode === m ? 'border-signal text-signal' : ''}`}
            onClick={() => {
              setMode(m)
              setStep(0)
            }}
          >
            {label}
          </button>
        ))}
      </div>
      <svg viewBox="0 0 400 250" className="mx-auto w-full max-w-md" role="img" aria-label="Graphe d’allocation des ressources">
        <Markers prefix={prefix} />
        {cur.edges.map((e) => {
          const s = shorten(NODE_POS[e.from], NODE_POS[e.to], 34, 36)
          const color = cur.cycle ? 'bad' : e.kind === 'has' ? 'signal' : 'muted'
          return (
            <line
              key={`${e.from}-${e.to}`}
              {...s}
              strokeWidth={2.5}
              strokeDasharray={e.kind === 'wants' ? '7 5' : undefined}
              className={color === 'bad' ? 'stroke-bad' : color === 'signal' ? 'stroke-signal' : 'stroke-muted'}
              markerEnd={`url(#${prefix}-${color})`}
            />
          )
        })}
        {(Object.keys(NODE_POS) as NodeId[]).map((n) => {
          const p = NODE_POS[n]
          return (
            <g key={n}>
              {isProc(n) ? (
                <circle cx={p.x} cy={p.y} r={30} strokeWidth={2} className={blocked(n) ? 'fill-bad/20 stroke-bad' : 'fill-navy-800 stroke-violet'} />
              ) : (
                <rect x={p.x - 30} y={p.y - 30} width={60} height={60} rx={8} strokeWidth={2} className="fill-navy-800 stroke-xp" />
              )}
              <text x={p.x} y={p.y + 5} textAnchor="middle" className="fill-fg text-[15px] font-semibold">
                {n}
              </text>
              <text x={p.x} y={p.y + (p.y < 100 ? -38 : 48)} textAnchor="middle" className="fill-muted text-[11px]">
                {isProc(n) ? (blocked(n) ? 'bloqué' : 'processus') : NODE_INFO[n].slice(3)}
              </text>
            </g>
          )
        })}
      </svg>
      <p className="text-xs text-muted">Trait plein R → P : « P a obtenu R ». Pointillés P → R : « P demande R ».</p>
      <p className={`min-h-6 rounded-lg px-3 py-2 text-sm ${cur.cycle ? 'border border-bad/60 bg-bad/10' : 'bg-navy-800'}`} aria-live="polite">
        {cur.text}
      </p>
      <StepControls index={Math.min(step, steps.length - 1)} count={steps.length} onChange={setStep} />
    </div>
  )
}
