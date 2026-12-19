// Lessons available on the platform, keyed by station id.
import type { Lesson } from '../domain/types.ts'
import { pythonBases } from './lessons/python-bases.ts'
import { pythonTests } from './lessons/python-tests.ts'
import { tablesDicts } from './lessons/tables-dicts.ts'
import { rechercheTri } from './lessons/recherche-tri.ts'
import { architecture } from './lessons/architecture.ts'
import { osProcessus } from './lessons/os-processus.ts'
import { pilesFiles } from './lessons/piles-files.ts'
import { listesChainees } from './lessons/listes-chainees.ts'

export const LESSONS: Record<string, Lesson> = {
  [pythonBases.id]: pythonBases,
  [pythonTests.id]: pythonTests,
  [tablesDicts.id]: tablesDicts,
  [rechercheTri.id]: rechercheTri,
  [architecture.id]: architecture,
  [osProcessus.id]: osProcessus,
  [pilesFiles.id]: pilesFiles,
  [listesChainees.id]: listesChainees,
}
