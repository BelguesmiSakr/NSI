// Node-side Python runner with a per-run timeout (terminate + recreate the worker),
// mirroring the browser behaviour.
import { Worker } from 'node:worker_threads'
import type { CodeTest } from '../src/domain/types.ts'
import type { RunResult } from '../src/python/grader.ts'

const WORKER_URL = new URL('./py-node-worker.ts', import.meta.url)

export class NodePython {
  private worker: Worker | null = null
  private ready: Promise<void> | null = null
  private seq = 0
  private timeoutMs: number
  constructor(timeoutMs = 5000) {
    this.timeoutMs = timeoutMs
  }

  private start(): Promise<void> {
    if (this.ready) return this.ready
    const w = new Worker(WORKER_URL)
    this.worker = w
    this.ready = new Promise((resolve, reject) => {
      const onMsg = (m: { type: string }) => {
        if (m.type === 'ready') {
          w.off('message', onMsg)
          resolve()
        }
      }
      w.on('message', onMsg)
      w.once('error', reject)
    })
    return this.ready
  }

  async run(code: string, tests: CodeTest[]): Promise<RunResult> {
    await this.start()
    const w = this.worker!
    const id = ++this.seq
    return new Promise<RunResult>((resolve, reject) => {
      const timer = setTimeout(async () => {
        w.off('message', onMsg)
        await w.terminate()
        this.worker = null
        this.ready = null
        resolve({ stdout: '', stderr: '', error: null, tests: [], timeout: true })
      }, this.timeoutMs)
      const onMsg = (m: { type: string; id: number; result?: RunResult; error?: string }) => {
        if (m.id !== id) return
        clearTimeout(timer)
        w.off('message', onMsg)
        if (m.type === 'result') resolve(m.result!)
        else reject(new Error(m.error))
      }
      w.on('message', onMsg)
      w.postMessage({ id, code, tests })
    })
  }

  async close(): Promise<void> {
    if (this.worker) await this.worker.terminate()
    this.worker = null
    this.ready = null
  }
}
