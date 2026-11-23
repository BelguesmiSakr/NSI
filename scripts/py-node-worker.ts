// worker_threads entry: loads Pyodide in Node and runs the shared grader.
import { parentPort } from 'node:worker_threads'
import { loadPyodide } from 'pyodide'
import { GRADER_PY, runCall } from '../src/python/grader.ts'
import type { CodeTest } from '../src/domain/types.ts'

const py = await loadPyodide()
py.runPython(GRADER_PY)
parentPort!.postMessage({ type: 'ready' })
parentPort!.on('message', (msg: { id: number; code: string; tests: CodeTest[] }) => {
  try {
    const json = py.runPython(runCall(msg.code, msg.tests)) as string
    parentPort!.postMessage({ type: 'result', id: msg.id, result: JSON.parse(json) })
  } catch (e) {
    parentPort!.postMessage({ type: 'crash', id: msg.id, error: String(e) })
  }
})
