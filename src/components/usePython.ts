import { useEffect, useState } from 'react'
import { python, type PythonStatus } from '../python/runner.ts'

/** Subscribes to the Pyodide worker status; optionally starts loading it. */
export function usePython(preload = false): PythonStatus {
  const [status, setStatus] = useState<PythonStatus>(python.status)
  useEffect(() => {
    const unsub = python.subscribe(setStatus)
    if (preload) void python.preload().catch(() => undefined)
    return unsub
  }, [preload])
  return status
}

export const STATUS_TEXT: Record<PythonStatus, string> = {
  idle: 'Python sera chargé à la première exécution',
  loading: 'Chargement de Python… (quelques secondes la première fois)',
  ready: 'Python prêt',
  error: 'Python n’a pas pu être chargé. Vérifie ta connexion puis recharge la page.',
}
