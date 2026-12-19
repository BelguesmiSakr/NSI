// Visuals for the linear structures: pile vs file side by side, a file built with two
// piles, and a linked-list workbench (longueur, ajout en tête / en fin, retrait).
import { useId, useMemo, useState } from 'react'
import { ArrowDown, ArrowLeft, ArrowRight, RotateCcw } from 'lucide-react'
import { Inline } from '../components/RichText.tsx'
import { StepControls } from './StepControls.tsx'
import {
  EMPTY_PILE_FILE,
  ajouterFinFrames,
  ajouterPartout,
  ajouterTeteFrames,
  longueurFrames,
  parseLabels,
  retirerPartout,
  retirerTeteFrames,
  twoStackFrames,
  type ChainFrame,
  type QueueOp,
} from './linear.ts'

const NAMES = ['🍕', '🎮', '📚', '🎧', '⚽', '🎨', '🚲', '🍩', '📷', '🎸']
const LABELS: Record<string, string> = { '🍕': 'pizza', '🎮': 'manette', '📚': 'livres', '🎧': 'casque', '⚽': 'ballon', '🎨': 'peinture', '🚲': 'vélo', '🍩': 'donut', '📷': 'appareil photo', '🎸': 'guitare' }
const MAX = 6

function Cell({ v, tone, small }: { v: string; tone: 'signal' | 'violet' | 'muted'; small?: boolean }) {
  const cls = tone === 'signal' ? 'border-signal bg-signal/15' : tone === 'violet' ? 'border-violet bg-violet/15' : 'border-line bg-navy-800'
  return (
    <span className={`inline-flex items-center justify-center rounded-lg border-2 ${cls} ${small ? 'size-8 text-base' : 'size-11 text-xl'}`} title={LABELS[v] ?? v}>
      <span aria-hidden="true">{v}</span>
      <span className="sr-only">{LABELS[v] ?? v}</span>
    </span>
  )
}

// ---------- Pile vs file ----------

export function PileFileViz() {
  const [s, setS] = useState(EMPTY_PILE_FILE)
  const [n, setN] = useState(0)
  const next = NAMES[n % NAMES.length]
  const full = s.pile.length >= MAX
  const empty = s.pile.length === 0
  const lastPile = s.sortiesPile[s.sortiesPile.length - 1]
  const lastFile = s.sortiesFile[s.sortiesFile.length - 1]

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Actions">
        <button type="button" className="btn-ghost py-1.5" disabled={full} onClick={() => { setS(ajouterPartout(s, next)); setN(n + 1) }}>
          Ajouter <span aria-hidden="true">{next}</span><span className="sr-only">{LABELS[next]}</span>
        </button>
        <button type="button" className="btn-ghost py-1.5" disabled={empty} onClick={() => setS(retirerPartout(s))}>
          Retirer un élément
        </button>
        <button type="button" className="btn-ghost py-1.5" onClick={() => { setS(EMPTY_PILE_FILE); setN(0) }}>
          <RotateCcw className="size-4" aria-hidden="true" /> Recommencer
        </button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <section className="rounded-xl border border-violet/50 bg-violet/5 p-3" aria-label="Pile">
          <h4 className="font-semibold text-violet">Pile (LIFO)</h4>
          <p className="text-xs text-muted"><Inline text="`empiler` et `depiler` au **sommet**" /></p>
          <div className="mt-3 flex min-h-[19rem] flex-col items-center justify-end gap-1">
            {s.pile.length === 0 && <p className="text-sm text-muted">pile vide</p>}
            {[...s.pile].reverse().map((v, i) => (
              <div key={`${v}-${s.pile.length - i}`} className="flex items-center gap-2">
                <Cell v={v} tone={i === 0 ? 'violet' : 'muted'} />
                <span className={`w-20 whitespace-nowrap text-xs ${i === 0 ? 'text-violet' : 'text-transparent'}`}>← sommet</span>
              </div>
            ))}
            <div className="mt-1 h-1 w-28 rounded bg-line" aria-hidden="true" />
          </div>
        </section>

        <section className="rounded-xl border border-signal/50 bg-signal/5 p-3" aria-label="File">
          <h4 className="font-semibold text-signal">File (FIFO)</h4>
          <p className="text-xs text-muted"><Inline text="on `enfile` en **queue**, on `defile` en **tête**" /></p>
          <div className="mt-3 flex min-h-[19rem] flex-col justify-center">
            <div className="flex items-center justify-between text-xs text-muted">
              <span className="inline-flex items-center gap-1"><ArrowLeft className="size-3" aria-hidden="true" /> sortie (tête)</span>
              <span className="inline-flex items-center gap-1">entrée (queue) <ArrowLeft className="size-3" aria-hidden="true" /></span>
            </div>
            <div className="mt-2 flex min-h-14 flex-wrap items-center gap-1 rounded-lg border-y-2 border-line px-1 py-1">
              {s.file.length === 0 && <p className="w-full text-center text-sm text-muted">file vide</p>}
              {s.file.map((v, i) => (
                <Cell key={`${v}-${s.sortiesFile.length + i}`} v={v} tone={i === 0 ? 'signal' : 'muted'} small={s.file.length > 5} />
              ))}
            </div>
          </div>
        </section>
      </div>

      <div className="grid gap-2 text-sm sm:grid-cols-2" aria-live="polite">
        <p className="rounded-lg bg-navy-800 px-3 py-2">
          Sortis de la pile : {s.sortiesPile.length ? s.sortiesPile.join(' ') : '—'}
        </p>
        <p className="rounded-lg bg-navy-800 px-3 py-2">
          Sortis de la file : {s.sortiesFile.length ? s.sortiesFile.join(' ') : '—'}
        </p>
      </div>
      {lastPile && lastPile !== lastFile && (
        <p className="text-sm text-muted">
          Mêmes ajouts, même nombre de retraits… mais la pile a rendu le <strong className="text-violet">dernier arrivé</strong>, la file le <strong className="text-signal">premier arrivé</strong>.
        </p>
      )}
    </div>
  )
}

// ---------- File with two piles ----------

const SCENARIO: QueueOp[] = [
  { op: 'enfiler', v: '1' },
  { op: 'enfiler', v: '2' },
  { op: 'enfiler', v: '3' },
  { op: 'defiler' },
  { op: 'enfiler', v: '4' },
  { op: 'defiler' },
  { op: 'defiler' },
  { op: 'defiler' },
]

function MiniPile({ title, values, active, tone }: { title: string; values: string[]; active: boolean; tone: 'violet' | 'signal' }) {
  const border = tone === 'violet' ? 'border-violet' : 'border-signal'
  return (
    <div className={`flex flex-col items-center rounded-xl border p-2 ${active ? `${border} bg-navy-800` : 'border-line'}`}>
      <span className={`text-sm font-semibold ${tone === 'violet' ? 'text-violet' : 'text-signal'}`}>{title}</span>
      <div className="mt-2 flex min-h-[10.5rem] flex-col-reverse items-center justify-start gap-1" aria-label={`${title} : ${values.length ? values.join(', ') + ' (sommet en dernier)' : 'vide'}`}>
        {values.map((v, i) => (
          <span key={`${v}-${i}`} className={`inline-flex size-9 items-center justify-center rounded-md border-2 font-mono font-semibold ${i === values.length - 1 ? `${border} text-fg` : 'border-line text-muted'}`}>
            {v}
          </span>
        ))}
      </div>
      <div className="h-1 w-16 rounded bg-line" aria-hidden="true" />
    </div>
  )
}

export function TwoStackViz() {
  const frames = useMemo(() => twoStackFrames(SCENARIO), [])
  const [step, setStep] = useState(0)
  const f = frames[step]
  return (
    <div className="space-y-3">
      <p className="text-sm text-muted">
        Scénario : <code className="inline-code">enfiler 1, 2, 3</code> · <code className="inline-code">defiler</code> · <code className="inline-code">enfiler 4</code> · <code className="inline-code">defiler</code> ×3
      </p>
      <div className="flex flex-wrap items-end justify-center gap-4">
        <div className="flex flex-col items-center gap-1 text-xs text-muted">
          <span>enfiler</span>
          <ArrowDown className="size-4" aria-hidden="true" />
        </div>
        <MiniPile title="Entrée" values={f.entree} active={f.focus === 'entree' || f.focus === 'transfert'} tone="violet" />
        <ArrowRight className={`mb-20 size-6 ${f.focus === 'transfert' ? 'text-xp' : 'text-line'}`} aria-hidden="true" />
        <MiniPile title="Sortie" values={f.sortie} active={f.focus === 'sortie' || f.focus === 'transfert'} tone="signal" />
        <div className="flex flex-col items-center gap-1 text-xs text-muted">
          <span>defiler</span>
          <ArrowDown className="size-4 rotate-180" aria-hidden="true" />
        </div>
      </div>
      <p className="text-center text-sm">
        Sortis de la file : <span className="font-mono font-semibold">{f.sorties.length ? f.sorties.join(', ') : '—'}</span>
      </p>
      <p className="min-h-6 rounded-lg bg-navy-800 px-3 py-2 text-sm" aria-live="polite">
        <Inline text={f.caption} />
      </p>
      <StepControls index={step} count={frames.length} onChange={setStep} />
    </div>
  )
}

// ---------- Linked list workbench ----------

type ChainOp = 'longueur' | 'tete' | 'fin' | 'retirer'
const OPS: [ChainOp, string, string][] = [
  ['longueur', 'longueur', 'def longueur(tete):\n    n = 0\n    courant = tete\n    while courant is not None:\n        n = n + 1\n        courant = courant.suivant\n    return n'],
  ['tete', 'ajouter en tête', 'def ajouter_en_tete(tete, v):\n    nouvelle = Cellule(v, tete)\n    return nouvelle   # la nouvelle tête'],
  ['fin', 'ajouter en fin', '# précondition : tete non vide\ndef ajouter_fin(tete, v):\n    courant = tete\n    while courant.suivant is not None:\n        courant = courant.suivant\n    courant.suivant = Cellule(v, None)'],
  ['retirer', 'retirer la tête', 'def retirer_tete(tete):\n    return tete.suivant   # la nouvelle tête'],
]

function framesFor(op: ChainOp, values: string[], v: string): ChainFrame[] {
  if (op === 'longueur') return longueurFrames(values)
  if (op === 'tete') return ajouterTeteFrames(values, v)
  if (op === 'fin') return ajouterFinFrames(values, v)
  return retirerTeteFrames(values)
}

function Chain({ f }: { f: ChainFrame }) {
  const label = f.values.length ? `${f.values.join(' → ')} → None` : 'None (liste vide)'
  return (
    <div className="overflow-x-auto pb-2">
      <div className="relative flex w-max items-start gap-0 pt-6" role="img" aria-label={`Liste chaînée : ${label}. ${f.info}`}>
        <span className="absolute left-0 top-0 text-xs font-semibold text-ok">{f.values.length ? 'tete ↓' : ''}</span>
        {f.values.map((v, i) => {
          const isCur = i === f.courant
          const isNew = i === f.nouvelle
          return (
            <div key={`${i}-${v}`} className="flex items-start">
              <div className="flex flex-col items-center">
                <div className={`flex overflow-hidden rounded-lg border-2 font-mono text-sm ${isNew ? 'border-xp animate-pop' : isCur ? 'border-signal' : 'border-line'}`}>
                  <span className={`px-3 py-2 font-semibold ${isCur ? 'bg-signal/15' : 'bg-navy-800'}`}>{v}</span>
                  <span className="border-l-2 border-line bg-navy-900 px-2 py-2 text-muted" aria-hidden="true">•</span>
                </div>
                <span className={`mt-1 h-5 text-xs ${isCur ? 'text-signal' : 'text-transparent'}`} aria-hidden="true">↑ {f.pointer}</span>
              </div>
              <ArrowRight className="mx-1 mt-2.5 size-5 shrink-0 text-muted" aria-hidden="true" />
            </div>
          )
        })}
        <div className="flex flex-col items-center">
          <span className={`rounded-lg border-2 border-dashed px-2 py-2 font-mono text-sm ${f.courant === f.values.length ? 'border-signal text-signal' : 'border-line text-muted'}`}>None</span>
          <span className={`mt-1 h-5 text-xs ${f.courant === f.values.length ? 'text-signal' : 'text-transparent'}`} aria-hidden="true">↑ {f.pointer}</span>
        </div>
      </div>
    </div>
  )
}

export function ChainViz() {
  const id = useId()
  const [input, setInput] = useState('3, 5, 8')
  const [values, setValues] = useState(['3', '5', '8'])
  const [op, setOp] = useState<ChainOp>('longueur')
  const [v, setV] = useState('1')
  const [step, setStep] = useState(0)
  const parsed = parseLabels(input)
  const newVal = v.trim().slice(0, 4) || '?'
  const frames = useMemo(() => framesFor(op, values, newVal), [op, values, newVal])
  const f = frames[Math.min(step, frames.length - 1)]
  const code = OPS.find((o) => o[0] === op)?.[2] ?? ''
  const changes = op !== 'longueur'

  return (
    <div className="space-y-3">
      <form
        className="flex flex-wrap items-end gap-2"
        onSubmit={(e) => {
          e.preventDefault()
          if (parsed) {
            setValues(parsed)
            setStep(0)
          }
        }}
      >
        <div>
          <label htmlFor={`${id}-l`} className="block text-sm text-muted">Valeurs (de la tête à la fin)</label>
          <input id={`${id}-l`} value={input} onChange={(e) => setInput(e.target.value)} aria-invalid={!parsed} className="mt-1 w-44 rounded-lg border border-line bg-navy-950 px-3 py-1.5 font-mono text-sm" />
        </div>
        <button type="submit" className="btn-ghost py-1.5" disabled={!parsed}>Construire</button>
        {(op === 'tete' || op === 'fin') && (
          <div>
            <label htmlFor={`${id}-v`} className="block text-sm text-muted">Valeur à ajouter</label>
            <input id={`${id}-v`} value={v} onChange={(e) => { setV(e.target.value); setStep(0) }} className="mt-1 w-20 rounded-lg border border-line bg-navy-950 px-3 py-1.5 font-mono text-sm" />
          </div>
        )}
        <p className={`w-full text-xs ${parsed ? 'text-muted' : 'text-bad'}`}>Jusqu’à 7 valeurs courtes séparées par des virgules (vide = liste vide).</p>
      </form>

      <div className="flex flex-wrap gap-2" role="group" aria-label="Opération">
        {OPS.map(([o, label]) => (
          <button key={o} type="button" aria-pressed={op === o} className={`btn-ghost py-1.5 ${op === o ? 'border-signal text-signal' : ''}`} onClick={() => { setOp(o); setStep(0) }}>
            {label}
          </button>
        ))}
      </div>

      <div className="grid gap-3 lg:grid-cols-[1fr_19rem]">
        <div className="rounded-xl border border-line p-3">
          <Chain f={f} />
          <p className="text-xs text-muted">{f.info}</p>
        </div>
        <pre className="overflow-x-auto rounded-xl border border-line bg-navy-950 p-3 font-mono text-xs leading-relaxed text-fg">{code}</pre>
      </div>

      <p className="min-h-6 rounded-lg bg-navy-800 px-3 py-2 text-sm" aria-live="polite">
        <Inline text={f.caption} />
      </p>
      <div className="flex flex-wrap items-center gap-3">
        <StepControls index={Math.min(step, frames.length - 1)} count={frames.length} onChange={setStep} />
        {changes && f.done && f.values.length <= 7 && (
          <button
            type="button"
            className="btn-ghost py-1.5"
            onClick={() => {
              setValues(f.values)
              setInput(f.values.join(', '))
              setStep(0)
            }}
          >
            Garder ce résultat
          </button>
        )}
      </div>
    </div>
  )
}
