// Labels shared by exercise cards and the warm-up page.
import type { Exercise, InteractiveExercise } from '../domain/types.ts'

export const KIND_LABEL: Record<Exercise['kind'], string> = {
  qcm: 'QCM',
  short: 'Réponse courte',
  code: 'Code',
  order: 'Remettre en ordre',
  match: 'Relier',
  sort: 'Glisser-déposer',
}

export const INTERACTIVE_HELP: Record<InteractiveExercise['kind'], string> = {
  order: 'Fais glisser les étiquettes (ou utilise les flèches) pour les remettre dans le bon ordre.',
  match: 'Relie chaque élément de gauche à son partenaire de droite : clique sur l’un puis sur l’autre, ou fais glisser de l’un à l’autre.',
  sort: 'Range chaque étiquette dans la bonne boîte : fais-la glisser, ou clique dessus puis sur la boîte.',
}
