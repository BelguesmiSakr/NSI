// Inline markup: `code` and **bold**. Blank lines split paragraphs; lines starting
// with "- " become list items.
import { Fragment, type ReactNode } from 'react'

export function Inline({ text }: { text: string }) {
  const parts: ReactNode[] = []
  const re = /(`[^`]+`|\*\*[^*]+\*\*)/g
  let last = 0
  let m: RegExpExecArray | null
  let k = 0
  while ((m = re.exec(text))) {
    if (m.index > last) parts.push(<Fragment key={k++}>{text.slice(last, m.index)}</Fragment>)
    const tok = m[0]
    if (tok.startsWith('`')) parts.push(<code key={k++} className="inline-code">{tok.slice(1, -1)}</code>)
    else parts.push(<strong key={k++} className="font-semibold text-fg">{tok.slice(2, -2)}</strong>)
    last = m.index + tok.length
  }
  if (last < text.length) parts.push(<Fragment key={k++}>{text.slice(last)}</Fragment>)
  return <>{parts}</>
}

export function RichText({ text, className = '' }: { text: string; className?: string }) {
  const paragraphs = text.split(/\n\s*\n/)
  return (
    <div className={`space-y-2 ${className}`}>
      {paragraphs.map((p, i) => {
        const lines = p.split('\n')
        if (lines.every((l) => l.trim().startsWith('- '))) {
          return (
            <ul key={i} className="list-disc space-y-1 pl-5">
              {lines.map((l, j) => (
                <li key={j}>
                  <Inline text={l.trim().slice(2)} />
                </li>
              ))}
            </ul>
          )
        }
        return (
          <p key={i}>
            <Inline text={p} />
          </p>
        )
      })}
    </div>
  )
}
