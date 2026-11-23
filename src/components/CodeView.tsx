// Read-only Python code with static syntax highlighting.
import { useMemo, type ReactNode } from 'react'
import { highlightCode, classHighlighter } from '@lezer/highlight'
import { pythonLanguage } from '@codemirror/lang-python'
import { Inline } from './RichText.tsx'

function highlightLines(code: string): ReactNode[][] {
  const lines: ReactNode[][] = [[]]
  let k = 0
  highlightCode(
    code,
    pythonLanguage.parser.parse(code),
    classHighlighter,
    (text, classes) => {
      lines[lines.length - 1].push(
        classes ? (
          <span key={k++} className={classes}>
            {text}
          </span>
        ) : (
          text
        ),
      )
    },
    () => lines.push([]),
  )
  return lines
}

export function CodeView({
  code,
  caption,
  activeLine,
  lineNumbers = false,
}: {
  code: string
  caption?: string
  /** 1-based line to highlight (trace stepper). */
  activeLine?: number
  lineNumbers?: boolean
}) {
  const lines = useMemo(() => highlightLines(code.replace(/\n$/, '')), [code])
  return (
    <figure className="my-3">
      <pre className="overflow-x-auto rounded-xl border border-line bg-navy-950 py-3 text-[13px] leading-6">
        <code>
          {lines.map((l, i) => {
            const active = activeLine === i + 1
            return (
              <div
                key={i}
                className={`flex px-4 ${active ? 'bg-signal/15 shadow-[inset_3px_0_0_var(--color-signal)]' : ''}`}
                aria-current={active ? 'step' : undefined}
              >
                {lineNumbers && (
                  <span className="mr-4 w-5 shrink-0 select-none text-right text-muted/70" aria-hidden="true">
                    {i + 1}
                  </span>
                )}
                <span className="whitespace-pre">{l.length ? l : ' '}</span>
              </div>
            )
          })}
        </code>
      </pre>
      {caption && (
        <figcaption className="mt-1.5 text-sm text-muted">
          <Inline text={caption} />
        </figcaption>
      )}
    </figure>
  )
}

