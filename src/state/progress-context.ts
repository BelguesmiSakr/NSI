import { createContext, useContext } from 'react'
import type { ProgressState } from '../domain/types.ts'
import type { ProgressAction } from '../domain/progress.ts'

/** Actions without timestamp: `at` is added at dispatch time. */
type Stamped<A> = A extends { at: string } ? Omit<A, 'at'> : A
export type ProgressCommand = Stamped<ProgressAction>

export interface ProgressContextValue {
  state: ProgressState
  dispatch: (cmd: ProgressCommand) => void
  persistent: boolean
}

export const ProgressContext = createContext<ProgressContextValue | null>(null)

export function useProgress(): ProgressContextValue {
  const ctx = useContext(ProgressContext)
  if (!ctx) throw new Error('useProgress must be used inside ProgressProvider')
  return ctx
}
