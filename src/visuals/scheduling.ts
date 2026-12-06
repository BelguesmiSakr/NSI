// Process scheduling simulator (pure, unit-tested). Time advances in whole units.
// Rules follow the school course (chapitre 6):
// - processes join the ready queue at their arrival time;
// - a process suspended at time t is re-queued AFTER the processes arriving at t;
// - ties (same remaining time / same priority) go to the one queued first.

export type SchedAlgo = 'fifo' | 'sjf' | 'srt' | 'rr' | 'prio'

export const SCHED_ALGOS: { id: SchedAlgo; label: string; preemptive: boolean }[] = [
  { id: 'fifo', label: 'Premier arrivé, premier servi (FIFO)', preemptive: false },
  { id: 'sjf', label: 'Plus court d’abord (SJF)', preemptive: false },
  { id: 'srt', label: 'Plus court d’abord, version préemptive', preemptive: true },
  { id: 'rr', label: 'Tourniquet (Round Robin)', preemptive: true },
  { id: 'prio', label: 'Priorités (préemptif)', preemptive: true },
]

export interface Proc {
  name: string
  duree: number
  arrivee: number
  /** Smaller number = higher priority. */
  priorite?: number
}

export interface SchedFrame {
  /** Time unit [t, t+1). */
  t: number
  /** Name of the running process, or null when the processor is idle. */
  running: string | null
  /** Ready queue during this unit (head first), running process excluded. */
  queue: string[]
  caption: string
}

export interface ProcStats {
  name: string
  duree: number
  arrivee: number
  debut: number
  fin: number
  sejour: number
  attente: number
  latence: number
}

export interface SchedResult {
  frames: SchedFrame[]
  stats: ProcStats[]
  /** Number of times the processor switches from one process to another. */
  switches: number
}

const MAX_TIME = 200

export function simulate(algo: SchedAlgo, procs: Proc[], quantum = 1): SchedResult {
  const q = Math.max(1, Math.floor(quantum))
  const rem = new Map(procs.map((p) => [p.name, p.duree]))
  const byName = new Map(procs.map((p) => [p.name, p]))
  const start = new Map<string, number>()
  const end = new Map<string, number>()
  // Arrivals in time order, keeping input order for simultaneous arrivals.
  const pending = procs.map((p, i) => ({ p, i })).sort((a, b) => a.p.arrivee - b.p.arrivee || a.i - b.i).map((x) => x.p)
  const queue: string[] = []
  const frames: SchedFrame[] = []
  let running: string | null = null
  let used = 0
  let switches = 0
  let last: string | null = null

  const better = (a: string, b: string): boolean => {
    if (algo === 'prio') return (byName.get(a)!.priorite ?? 0) < (byName.get(b)!.priorite ?? 0)
    return rem.get(a)! < rem.get(b)!
  }
  const pickIndex = (): number => {
    if (algo === 'fifo' || algo === 'rr') return 0
    let best = 0
    for (let i = 1; i < queue.length; i++) if (better(queue[i], queue[best])) best = i
    return best
  }

  for (let t = 0; end.size < procs.length && t < MAX_TIME; t++) {
    const notes: string[] = []
    const arrived: string[] = []
    while (pending.length > 0 && pending[0].arrivee <= t) {
      const p = pending.shift()!
      if (p.duree <= 0) {
        end.set(p.name, t)
        start.set(p.name, t)
        continue
      }
      queue.push(p.name)
      arrived.push(p.name)
    }
    if (arrived.length > 0) notes.push(`${arrived.join(', ')} arrive${arrived.length > 1 ? 'nt' : ''} dans la file.`)

    if (running !== null) {
      let preempt = false
      if (algo === 'rr' && used >= q) {
        preempt = true
        notes.push(`Fin du quantum : ${running} est suspendu et retourne en fin de file.`)
      } else if ((algo === 'srt' || algo === 'prio') && queue.some((n) => better(n, running!))) {
        preempt = true
        const winner = queue[pickIndex()]
        notes.push(
          algo === 'prio'
            ? `${winner} est plus prioritaire : ${running} est interrompu.`
            : `${winner} est plus court que ce qu’il reste à ${running} : ${running} est interrompu.`,
        )
      }
      if (preempt) {
        queue.push(running)
        running = null
      }
    }

    if (running === null && queue.length > 0) {
      running = queue.splice(pickIndex(), 1)[0]
      used = 0
      if (!start.has(running)) start.set(running, t)
      notes.push(`L’ordonnanceur élit ${running}.`)
    }

    if (running !== null && last !== null && last !== running) switches++
    if (running !== null) last = running

    frames.push({
      t,
      running,
      queue: [...queue],
      caption: running === null ? 'Aucun processus prêt : le processeur est inactif.' : notes.join(' ') || `${running} continue.`,
    })

    if (running !== null) {
      rem.set(running, rem.get(running)! - 1)
      used++
      if (rem.get(running) === 0) {
        end.set(running, t + 1)
        frames[frames.length - 1].caption += ` ${running} se termine à t = ${t + 1}.`
        running = null
      }
    }
  }

  const stats = procs.map((p) => {
    const fin = end.get(p.name) ?? NaN
    const debut = start.get(p.name) ?? NaN
    return {
      name: p.name,
      duree: p.duree,
      arrivee: p.arrivee,
      debut,
      fin,
      sejour: fin - p.arrivee,
      attente: fin - p.arrivee - p.duree,
      latence: debut - p.arrivee,
    }
  })
  return { frames, stats, switches }
}

/**
 * Parses lines like "P1 4 0" or "P1 4 0 2" (name, duration, arrival, optional priority).
 * Returns null when the text is invalid.
 */
export function parseProcs(text: string): Proc[] | null {
  const lines = text.split('\n').map((l) => l.trim()).filter(Boolean)
  if (lines.length === 0 || lines.length > 8) return null
  const procs: Proc[] = []
  for (const line of lines) {
    const parts = line.split(/[\s,;]+/)
    if (parts.length < 3 || parts.length > 4) return null
    const [name, ...nums] = parts
    if (!/^\p{L}[\p{L}\d_]{0,5}$/u.test(name)) return null
    if (!nums.every((n) => /^\d{1,2}$/.test(n))) return null
    const [duree, arrivee, priorite] = nums.map(Number)
    if (duree < 1 || duree > 20 || arrivee > 40) return null
    procs.push(priorite === undefined ? { name, duree, arrivee } : { name, duree, arrivee, priorite })
  }
  if (new Set(procs.map((p) => p.name)).size !== procs.length) return null
  return procs
}

export const average = (xs: number[]) => (xs.length === 0 ? 0 : xs.reduce((a, b) => a + b, 0) / xs.length)
