// Main-thread facade for the Pyodide worker: lazy start, per-run timeout,
// terminate + recreate on runaway code.
import type { CodeTest } from '../domain/types.ts'
import type { RunResult } from './grader.ts'

export const RUN_TIMEOUT_MS = 5000

export type PythonStatus = 'idle' | 'loading' | 'ready' | 'error'

type Listener = (s: PythonStatus) => void

class PythonRunner {
  private worker: Worker | null = null
  private ready: Promise<void> | null = null
  private seq = 0
  private queue: Promise<unknown> = Promise.resolve()
  status: PythonStatus = 'idle'
  private listeners = new Set<Listener>()

  subscribe(l: Listener): () => void {
    this.listeners.add(l)
    return () => {
      this.listeners.delete(l)
    }
  }

  private setStatus(s: PythonStatus) {
    this.status = s
    for (const l of this.listeners) l(s)
  }

  /** Starts loading Pyodide (idempotent). */
  preload(): Promise<void> {
    if (this.ready) return this.ready
    this.setStatus('loading')
    const w = new Worker(new URL('./worker.ts', import.meta.url), { type: 'module' })
    this.worker = w
    const indexURL = new URL('pyodide/', document.baseURI).href
    this.ready = new Promise<void>((resolve, reject) => {
      const onMsg = (ev: MessageEvent) => {
        if (ev.data?.type === 'ready') {
          w.removeEventListener('message', onMsg)
          this.setStatus('ready')
          resolve()
        } else if (ev.data?.type === 'init-error') {
          w.removeEventListener('message', onMsg)
          this.fail()
          reject(new Error(ev.data.error))
        }
      }
      w.addEventListener('message', onMsg)
      w.addEventListener('error', (e) => {
        this.fail()
        reject(new Error(e.message || 'Erreur du worker Python'))
      })
    })
    w.postMessage({ type: 'init', indexURL })
    return this.ready
  }

  private fail() {
    this.worker?.terminate()
    this.worker = null
    this.ready = null
    this.setStatus('error')
  }

  private kill() {
    this.worker?.terminate()
    this.worker = null
    this.ready = null
    this.setStatus('idle')
  }

  /** Runs code (and optional tests). Runs are serialised. */
  run(code: string, tests: CodeTest[] = []): Promise<RunResult> {
    const job = this.queue.then(() => this.runNow(code, tests))
    this.queue = job.catch(() => undefined)
    return job
  }

  private async runNow(code: string, tests: CodeTest[]): Promise<RunResult> {
    await this.preload()
    const w = this.worker!
    const id = ++this.seq
    return new Promise<RunResult>((resolve, reject) => {
      const timer = setTimeout(() => {
        w.removeEventListener('message', onMsg)
        this.kill()
        // Recreate right away so the next run does not wait for a full reload.
        void this.preload().catch(() => undefined)
        resolve({ stdout: '', stderr: '', error: null, tests: [], timeout: true })
      }, RUN_TIMEOUT_MS)
      const onMsg = (ev: MessageEvent) => {
        const m = ev.data
        if (m?.id !== id) return
        clearTimeout(timer)
        w.removeEventListener('message', onMsg)
        if (m.type === 'result') resolve(m.result as RunResult)
        else reject(new Error(m.error))
      }
      w.addEventListener('message', onMsg)
      w.postMessage({ type: 'run', id, code, tests })
    })
  }
}

export const python = new PythonRunner()
