// Diagnostic scoring: "unknown" ("Je ne sais pas" or unanswered) is never counted as wrong.
import type { DiagAnswer, DiagnosticReport } from './types.ts'

export const WEAK_THRESHOLD = 0.6

export function computeDiagnosticReport(
  answers: Record<string, DiagAnswer>,
  questions: { id: string; tags: string[] }[],
  at: string,
): DiagnosticReport {
  const byTag: DiagnosticReport['byTag'] = {}
  for (const q of questions) {
    const status = answers[q.id]?.status ?? 'unknown'
    for (const tag of q.tags) {
      const row = byTag[tag] ?? { correct: 0, wrong: 0, unknown: 0 }
      row[status]++
      byTag[tag] = row
    }
  }
  return { at, byTag }
}

export function tagRatio(row: { correct: number; wrong: number; unknown: number }): number {
  const total = row.correct + row.wrong + row.unknown
  return total === 0 ? 1 : row.correct / total
}

/** Tags with less than 60% correct answers ("à consolider"). */
export function weakTags(report: DiagnosticReport | undefined): string[] {
  if (!report) return []
  return Object.entries(report.byTag)
    .filter(([, row]) => tagRatio(row) < WEAK_THRESHOLD)
    .map(([tag]) => tag)
}

/** Weak tags that are station ids, in teaching order. */
export function recommendedStations(report: DiagnosticReport | undefined, order: string[]): string[] {
  const weak = new Set(weakTags(report))
  return order.filter((id) => weak.has(id))
}
