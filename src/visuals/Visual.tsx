// Renders a visual referenced from lesson content by id.
import type { ReactNode } from 'react'
import { Inline } from '../components/RichText.tsx'
import { TraceStepper } from './TraceStepper.tsx'
import { ArrayStepper } from './ArrayStepper.tsx'
import { TableDictView } from './TableDictView.tsx'
import { GrowthChart } from './GrowthChart.tsx'
import { SocViz } from './SocViz.tsx'
import { SchedulerViz } from './SchedulerViz.tsx'
import { DeadlockViz, ProcessStatesViz } from './ProcessViz.tsx'
import { PcVsSoc, TempsHotel } from './SystemDiagrams.tsx'
import { ChainViz, PileFileViz, TwoStackViz } from './LinearViz.tsx'
import { parseNumbers, traceLeapYear, traceSum } from './frames.ts'
import type { VisualId } from './ids.ts'

const buildSum = (s: string) => {
  const t = parseNumbers(s, 6)
  return t ? traceSum(t) : null
}
const buildLeap = (s: string) => {
  const y = Number(s.trim())
  return Number.isInteger(y) && y > 0 && y < 10000 ? traceLeapYear(y) : null
}

const RENDER: Record<VisualId, () => ReactNode> = {
  'trace-somme': () => (
    <TraceStepper inputLabel="Liste t" initialInput="3, 5, 2" build={buildSum} validate="Jusqu’à 6 entiers séparés par des virgules (une liste vide n’est pas saisissable ici)." />
  ),
  'trace-bissextile': () => (
    <TraceStepper inputLabel="Année" initialInput="1900" build={buildLeap} validate="Une année entre 1 et 9999." />
  ),
  'table-dicts-eleves': () => <TableDictView />,
  'stepper-recherche-lineaire': () => <ArrayStepper algo="recherche-lineaire" initial={[12, 4, 9, 21, 7, 15]} target={7} />,
  'stepper-dichotomie': () => <ArrayStepper algo="dichotomie" initial={[2, 5, 8, 12, 16, 23, 38, 56, 72, 91]} target={23} />,
  'stepper-tri-selection': () => <ArrayStepper algo="tri-selection" initial={[29, 10, 14, 37, 13]} />,
  'stepper-tri-insertion': () => <ArrayStepper algo="tri-insertion" initial={[5, 2, 4, 6, 1, 3]} />,
  croissance: () => <GrowthChart />,
  'soc-smartphone': () => <SocViz />,
  'etats-processus': () => <ProcessStatesViz />,
  ordonnancement: () => <SchedulerViz />,
  interblocage: () => <DeadlockViz />,
  'pc-vs-soc': () => <PcVsSoc />,
  'temps-hotel': () => <TempsHotel />,
  'pile-vs-file': () => <PileFileViz />,
  'file-deux-piles': () => <TwoStackViz />,
  'liste-chainee': () => <ChainViz />,
}

export function Visual({ id, caption }: { id: string; caption?: string }) {
  const render = RENDER[id as VisualId]
  return (
    <figure className="card p-4 sm:p-5">
      {render ? render() : <p className="text-bad">Visuel introuvable : {id}</p>}
      {caption && (
        <figcaption className="mt-3 border-t border-line pt-3 text-sm text-muted">
          <Inline text={caption} />
        </figcaption>
      )}
    </figure>
  )
}
