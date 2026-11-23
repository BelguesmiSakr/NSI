// React binding for the progress reducer + repository.
import { useCallback, useEffect, useMemo, useReducer, useState, type ReactNode } from 'react'
import { progressReducer, type ProgressAction } from '../domain/progress.ts'
import { createRepository, type ProgressRepository } from '../domain/repository.ts'
import { ProgressContext, type ProgressCommand } from './progress-context.ts'

export function ProgressProvider({ children, repository }: { children: ReactNode; repository?: ProgressRepository }) {
  const [repo] = useState<ProgressRepository>(() => repository ?? createRepository())
  const [state, rawDispatch] = useReducer(progressReducer, repo, (r) => r.load())

  useEffect(() => {
    repo.save(state)
  }, [repo, state])

  const dispatch = useCallback((cmd: ProgressCommand) => {
    const action = (cmd.type === 'progress/import' ? cmd : { ...cmd, at: new Date().toISOString() }) as ProgressAction
    rawDispatch(action)
  }, [])

  const value = useMemo(() => ({ state, dispatch, persistent: repo.persistent }), [state, dispatch, repo])
  return <ProgressContext.Provider value={value}>{children}</ProgressContext.Provider>
}
