/// <reference lib="webworker" />
// Module Web Worker hosting Pyodide (self-hosted under ./pyodide/).
import { GRADER_PY, runCall } from './grader.ts'
import type { CodeTest } from '../domain/types.ts'

type InMsg = { type: 'init'; indexURL: string } | { type: 'run'; id: number; code: string; tests: CodeTest[] }

interface PyodideLike {
  runPython(code: string): unknown
}

let py: PyodideLike | null = null

async function init(indexURL: string) {
  try {
    const mod = await import(/* @vite-ignore */ indexURL + 'pyodide.mjs')
    py = (await mod.loadPyodide({ indexURL })) as PyodideLike
    py.runPython(GRADER_PY)
    postMessage({ type: 'ready' })
  } catch (e) {
    postMessage({ type: 'init-error', error: String(e) })
  }
}

self.onmessage = (ev: MessageEvent<InMsg>) => {
  const msg = ev.data
  if (msg.type === 'init') {
    void init(msg.indexURL)
    return
  }
  if (!py) {
    postMessage({ type: 'crash', id: msg.id, error: 'Python non chargé' })
    return
  }
  try {
    const json = py.runPython(runCall(msg.code, msg.tests)) as string
    postMessage({ type: 'result', id: msg.id, result: JSON.parse(json) })
  } catch (e) {
    postMessage({ type: 'crash', id: msg.id, error: String(e) })
  }
}
