// Visual ids usable in lesson content ({t:'visual', id}). Kept free of React so the
// content verifier can import it in Node.
export const VISUAL_IDS = [
  'trace-somme',
  'trace-bissextile',
  'table-dicts-eleves',
  'stepper-recherche-lineaire',
  'stepper-dichotomie',
  'stepper-tri-insertion',
  'stepper-tri-selection',
  'croissance',
  'soc-smartphone',
  'etats-processus',
  'ordonnancement',
  'interblocage',
  'pc-vs-soc',
  'temps-hotel',
  'pile-vs-file',
  'file-deux-piles',
  'liste-chainee',
] as const

export type VisualId = (typeof VISUAL_IDS)[number]

export function isVisualId(id: string): id is VisualId {
  return (VISUAL_IDS as readonly string[]).includes(id)
}
