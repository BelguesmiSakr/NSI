// Interactive scheduling timeline: pick an algorithm, step through time, then reveal the times.
import { useId, useMemo, useState } from 'react'
import { StepControls } from './StepControls.tsx'
import { average, parseProcs, SCHED_ALGOS, simulate, type Proc, type SchedAlgo } from './scheduling.ts'

const PRESETS: { label: string; text: string }[] = [
  { label: 'Exemple du cours (3 processus)', text: 'P1 4 0\nP2 3 1\nP3 1 2' },
  { label: 'Le rush du midi (5 processus)', text: 'Burger 3 0\nPizza 6 1\nSalade 4 4\nFrites 2 6\nCafé 1 7' },
  { label: 'Avec priorités (nombre en 4e position)', text: 'P1 3 0 4\nP2 4 2 2\nP3 3 3 1\nP4 4 5 3' },
]

// Distinct colours per process; the name is always written in the cell too.
const COLORS = [
  'bg-signal/25 border-signal',
  'bg-violet/25 border-violet',
  'bg-xp/25 border-xp',
  'bg-ok/25 border-ok',
  'bg-bad/25 border-bad',
  'bg-warn/25 border-warn',
  'bg-signal/10 border-signal/60',
  'bg-violet/10 border-violet/60',
]

const fmt = (x: number) => (Number.isInteger(x) ? String(x) : x.toFixed(2).replace('.', ','))

export function SchedulerViz({ initialAlgo = 'fifo' }: { initialAlgo?: SchedAlgo }) {
  const id = useId()
  const [algo, setAlgo] = useState<SchedAlgo>(initialAlgo)
  const [quantum, setQuantum] = useState(1)
  const [text, setText] = useState(PRESETS[0].text)
  const [procs, setProcs] = useState<Proc[]>(parseProcs(PRESETS[0].text)!)
  const [step, setStep] = useState(0)
  const [showStats, setShowStats] = useState(false)

  const parsed = parseProcs(text)
  const result = useMemo(() => simulate(algo, procs, quantum), [algo, procs, quantum])
  const { frames, stats } = result
  const i = Math.min(step, frames.length - 1)
  const f = frames[i]
  const colorOf = (name: string) => COLORS[procs.findIndex((p) => p.name === name) % COLORS.length]
  const atEnd = i === frames.length - 1
  const needsPrio = algo === 'prio' && procs.some((p) => p.priorite === undefined)

  const reset = () => {
    setStep(0)
    setShowStats(false)
  }

  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label htmlFor={`${id}-algo`} className="block text-sm text-muted">
            Algorithme
          </label>
          <select
            id={`${id}-algo`}
            value={algo}
            onChange={(e) => {
              setAlgo(e.target.value as SchedAlgo)
              reset()
            }}
            className="mt-1 w-full rounded-lg border border-line bg-navy-950 px-3 py-1.5 text-sm"
          >
            {SCHED_ALGOS.map((a) => (
              <option key={a.id} value={a.id}>
                {a.label}
              </option>
            ))}
          </select>
          {algo === 'rr' && (
            <div className="mt-2 flex items-center gap-2">
              <label htmlFor={`${id}-q`} className="text-sm text-muted">
                Quantum
              </label>
              <input
                id={`${id}-q`}
                type="number"
                min={1}
                max={10}
                value={quantum}
                onChange={(e) => {
                  setQuantum(Math.min(10, Math.max(1, Number(e.target.value) || 1)))
                  reset()
                }}
                className="w-20 rounded-lg border border-line bg-navy-950 px-3 py-1.5 font-mono text-sm"
              />
            </div>
          )}
          <div className="mt-3">
            <label htmlFor={`${id}-preset`} className="block text-sm text-muted">
              Exemple prêt à l’emploi
            </label>
            <select
              id={`${id}-preset`}
              defaultValue=""
              onChange={(e) => {
                const p = PRESETS[Number(e.target.value)]
                if (p) {
                  setText(p.text)
                  const parsed = parseProcs(p.text)
                  if (parsed) setProcs(parsed)
                  reset()
                }
              }}
              className="mt-1 w-full rounded-lg border border-line bg-navy-950 px-3 py-1.5 text-sm"
            >
              <option value="" disabled>
                Choisir…
              </option>
              {PRESETS.map((p, k) => (
                <option key={p.label} value={k}>
                  {p.label}
                </option>
              ))}
            </select>
          </div>
        </div>
        <form
          onSubmit={(e) => {
            e.preventDefault()
            if (parsed) {
              setProcs(parsed)
              reset()
            }
          }}
        >
          <label htmlFor={`${id}-procs`} className="block text-sm text-muted">
            Processus : nom, durée, arrivée (priorité)
          </label>
          <textarea
            id={`${id}-procs`}
            value={text}
            onChange={(e) => setText(e.target.value)}
            rows={5}
            aria-invalid={!parsed}
            aria-describedby={`${id}-help`}
            className="mt-1 w-full rounded-lg border border-line bg-navy-950 px-3 py-1.5 font-mono text-sm"
          />
          <div className="mt-1 flex flex-wrap items-center gap-2">
            <button type="submit" className="btn-ghost py-1.5" disabled={!parsed}>
              Simuler
            </button>
            <p id={`${id}-help`} className={`text-xs ${parsed ? 'text-muted' : 'text-bad'}`}>
              Une ligne par processus, ex. <code className="font-mono">P1 4 0</code>. Recopie ceux de ta fiche pour vérifier ta frise !
            </p>
          </div>
        </form>
      </div>

      {needsPrio && <p className="rounded-lg border border-warn/50 px-3 py-2 text-sm text-warn">Ajoute une priorité (4e nombre) à chaque processus : sans elle, ils sont tous à égalité.</p>}

      <div className="relative overflow-x-auto pb-1">
        <table className="border-separate border-spacing-1 text-xs" aria-label="Frise d’exécution">
          <tbody>
            <tr>
              <th scope="row" className="pr-2 text-left font-normal text-muted">
                CPU
              </th>
              {frames.map((fr, k) => (
                <td
                  key={fr.t}
                  className={`h-10 min-w-10 rounded-md border text-center font-mono font-semibold transition-opacity ${
                    k > i ? 'border-dashed border-line/50 opacity-40' : fr.running ? colorOf(fr.running) : 'border-line bg-navy-950 text-muted'
                  } ${k === i ? 'ring-2 ring-fg/70' : ''}`}
                >
                  {k <= i ? (fr.running ?? '—') : ''}
                  {k > i && <span className="sr-only">à venir</span>}
                </td>
              ))}
            </tr>
            <tr>
              <th scope="row" className="pr-2 text-left font-normal text-muted">
                t
              </th>
              {frames.map((fr) => (
                <td key={fr.t} className="text-left tabular-nums text-muted">
                  {fr.t}
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>

      <div className="flex flex-wrap items-center gap-2 text-sm">
        <span className="text-muted">File d’attente (tête à gauche) :</span>
        {f.queue.length === 0 ? (
          <span className="text-muted">vide</span>
        ) : (
          <ol className="flex flex-wrap gap-1" aria-label="File des processus prêts">
            {f.queue.map((n) => (
              <li key={n} className={`rounded-md border px-2 py-0.5 font-mono text-xs ${colorOf(n)}`}>
                {n}
              </li>
            ))}
          </ol>
        )}
      </div>

      <p className="min-h-6 rounded-lg bg-navy-800 px-3 py-2 text-sm" aria-live="polite">
        <span className="font-mono text-muted">
          [{f.t} ; {f.t + 1}]
        </span>{' '}
        {f.caption}
      </p>
      <StepControls index={i} count={frames.length} onChange={setStep} />

      <div className="border-t border-line pt-3">
        {!showStats ? (
          <div className="flex flex-wrap items-center gap-3">
            <button type="button" className="btn-ghost py-1.5" onClick={() => setShowStats(true)}>
              Révéler les temps
            </button>
            <span className="text-xs text-muted">{atEnd ? 'Calcule-les d’abord sur papier, puis vérifie !' : 'Astuce : va au bout de la frise, calcule, puis révèle.'}</span>
          </div>
        ) : (
          <div className="relative overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="text-left text-muted">
                <tr>
                  <th className="py-1 pr-3 font-normal">Processus</th>
                  <th className="py-1 pr-3 font-normal">Fin</th>
                  <th className="py-1 pr-3 font-normal">Séjour (fin − arrivée)</th>
                  <th className="py-1 pr-3 font-normal">Attente (séjour − durée)</th>
                  <th className="py-1 pr-3 font-normal">Latence (1er passage − arrivée)</th>
                </tr>
              </thead>
              <tbody className="tabular-nums">
                {stats.map((s) => (
                  <tr key={s.name} className="border-t border-line/60">
                    <td className="py-1 pr-3 font-mono">{s.name}</td>
                    <td className="py-1 pr-3">{s.fin}</td>
                    <td className="py-1 pr-3">
                      {s.fin} − {s.arrivee} = {s.sejour}
                    </td>
                    <td className="py-1 pr-3">
                      {s.sejour} − {s.duree} = {s.attente}
                    </td>
                    <td className="py-1 pr-3">
                      {s.debut} − {s.arrivee} = {s.latence}
                    </td>
                  </tr>
                ))}
                <tr className="border-t border-line font-semibold">
                  <td className="py-1 pr-3">Moyenne</td>
                  <td className="py-1 pr-3" />
                  <td className="py-1 pr-3">{fmt(average(stats.map((s) => s.sejour)))}</td>
                  <td className="py-1 pr-3">{fmt(average(stats.map((s) => s.attente)))}</td>
                  <td className="py-1 pr-3">{fmt(average(stats.map((s) => s.latence)))}</td>
                </tr>
              </tbody>
            </table>
            <p className="mt-2 text-xs text-muted">Changements de contexte : {result.switches}</p>
          </div>
        )}
      </div>
    </div>
  )
}
