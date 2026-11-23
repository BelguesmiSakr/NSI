// Lessons available on the platform, keyed by station id.
import type { Lesson } from '../domain/types.ts'
import { pythonBases } from './lessons/python-bases.ts'
import { tablesDicts } from './lessons/tables-dicts.ts'
import { rechercheTri } from './lessons/recherche-tri.ts'

export const LESSONS: Record<string, Lesson> = {
  [pythonBases.id]: pythonBases,
  [tablesDicts.id]: tablesDicts,
  [rechercheTri.id]: rechercheTri,
}
