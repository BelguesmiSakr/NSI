// Shows program output, errors (with French hint + original traceback) and test results.
import { CheckCircle2, CircleX, Clock } from 'lucide-react'
import type { RunResult } from '../python/grader.ts'
import { errorHint, TIMEOUT_MESSAGE } from '../python/hints.ts'
import { Inline } from './RichText.tsx'

export const MAX_FAILURES_SHOWN = 3

export function RunOutput({ result, showTests = true }: { result: RunResult; showTests?: boolean }) {
  if (result.timeout) {
    return (
      <div className="flex gap-2 rounded-xl border border-warn/50 bg-warn/10 p-3 text-sm">
        <Clock className="mt-0.5 size-4 shrink-0 text-warn" aria-hidden="true" />
        <p>{TIMEOUT_MESSAGE}</p>
      </div>
    )
  }
  const hint = result.error ? errorHint(result.error) : null
  const failed = result.tests.filter((t) => !t.ok)
  const passed = result.tests.length - failed.length

  return (
    <div className="space-y-3 text-sm">
      {(result.stdout || result.stderr) && (
        <div>
          <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-muted">Sortie</p>
          <pre className="max-h-64 overflow-auto whitespace-pre-wrap rounded-xl border border-line bg-navy-950 p-3 font-mono text-[13px]">
            {result.stdout}
            {result.stderr && <span className="text-warn">{result.stderr}</span>}
            {result.truncated && <span className="text-muted">{'\n'}[sortie tronquée]</span>}
          </pre>
        </div>
      )}
      {result.error && (
        <div className="rounded-xl border border-bad/50 bg-bad/5 p-3">
          <p className="font-semibold text-bad">
            {result.error.type}
            {result.error.line ? ` (ligne ${result.error.line})` : ''}
          </p>
          {hint && (
            <p className="mt-1 text-fg/90">
              <Inline text={hint} />
            </p>
          )}
          <details className="mt-2">
            <summary className="cursor-pointer text-xs text-muted">Message d’erreur complet de Python</summary>
            <pre className="mt-1 overflow-x-auto whitespace-pre-wrap font-mono text-xs text-fg/80">{result.error.traceback}</pre>
          </details>
        </div>
      )}
      {showTests && result.tests.length > 0 && (
        <div>
          <p className={`font-semibold ${failed.length ? 'text-fg' : 'text-ok'}`}>
            {passed} / {result.tests.length} test{result.tests.length > 1 ? 's' : ''} réussi{passed > 1 ? 's' : ''}
          </p>
          <ul className="mt-2 space-y-1.5">
            {result.tests.map((t, i) =>
              t.ok ? (
                <li key={i} className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-ok" aria-hidden="true" />
                  <span>
                    <span className="sr-only">Réussi : </span>
                    {t.label}
                  </span>
                </li>
              ) : null,
            )}
            {failed.slice(0, MAX_FAILURES_SHOWN).map((t, i) => (
              <li key={`f${i}`} className="flex items-start gap-2 rounded-lg bg-bad/5 p-2">
                <CircleX className="mt-0.5 size-4 shrink-0 text-bad" aria-hidden="true" />
                <div className="min-w-0">
                  <p>
                    <span className="sr-only">Échec : </span>
                    {t.label}
                  </p>
                  <p className="font-mono text-xs text-muted">
                    {t.error ? (
                      <>erreur : {t.error}</>
                    ) : (
                      <>
                        obtenu <span className="text-bad">{t.got}</span> · attendu <span className="text-ok">{t.expected}</span>
                      </>
                    )}
                  </p>
                </div>
              </li>
            ))}
          </ul>
          {failed.length > MAX_FAILURES_SHOWN && (
            <p className="mt-1 text-xs text-muted">
              … et {failed.length - MAX_FAILURES_SHOWN} autre{failed.length - MAX_FAILURES_SHOWN > 1 ? 's' : ''} test
              {failed.length - MAX_FAILURES_SHOWN > 1 ? 's' : ''} en échec. Corrige d’abord ceux-ci.
            </p>
          )}
        </div>
      )}
      {!result.error && !result.stdout && result.tests.length === 0 && (
        <p className="text-muted">Programme exécuté, rien n’a été affiché (utilise `print` pour afficher une valeur).</p>
      )}
    </div>
  )
}
