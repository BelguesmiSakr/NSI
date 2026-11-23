import { Info, Lightbulb, TriangleAlert } from 'lucide-react'
import type { Block } from '../domain/types.ts'
import { Inline } from './RichText.tsx'
import { CodeView } from './CodeView.tsx'
import { Visual } from '../visuals/Visual.tsx'

const TONES = {
  info: { icon: Info, cls: 'border-signal/40 bg-signal/5', label: 'Info' },
  tip: { icon: Lightbulb, cls: 'border-ok/40 bg-ok/5', label: 'Astuce' },
  warn: { icon: TriangleAlert, cls: 'border-warn/50 bg-warn/5', label: 'Attention' },
} as const

export function Blocks({ blocks }: { blocks: Block[] }) {
  return (
    <div className="space-y-4 leading-relaxed text-fg/90">
      {blocks.map((b, i) => (
        <BlockView key={i} block={b} />
      ))}
    </div>
  )
}

function BlockView({ block: b }: { block: Block }) {
  switch (b.t) {
    case 'p':
      return (
        <p>
          <Inline text={b.text} />
        </p>
      )
    case 'h':
      return (
        <h3 className="pt-4 text-lg font-semibold text-fg">
          <Inline text={b.text} />
        </h3>
      )
    case 'list': {
      const Tag = b.ordered ? 'ol' : 'ul'
      return (
        <Tag className={`${b.ordered ? 'list-decimal' : 'list-disc'} space-y-1.5 pl-6 marker:text-signal`}>
          {b.items.map((it, i) => (
            <li key={i}>
              <Inline text={it} />
            </li>
          ))}
        </Tag>
      )
    }
    case 'code':
      return <CodeView code={b.code} caption={b.caption} />
    case 'callout': {
      const tone = TONES[b.tone]
      const Icon = tone.icon
      return (
        <aside className={`flex gap-3 rounded-xl border p-4 ${tone.cls}`}>
          <Icon className="mt-0.5 size-5 shrink-0 text-fg/80" aria-hidden="true" />
          <div>
            <p className="font-semibold">
              <span className="sr-only">{tone.label} : </span>
              {b.title ? <Inline text={b.title} /> : tone.label}
            </p>
            <p className="mt-1 text-fg/85">
              <Inline text={b.text} />
            </p>
          </div>
        </aside>
      )
    }
    case 'table':
      return (
        <div className="relative overflow-x-auto rounded-xl border border-line">
          <table className="w-full min-w-[32rem] text-left text-sm">
            {b.caption && <caption className="p-2 text-muted">{b.caption}</caption>}
            <thead className="bg-navy-800">
              <tr>
                {b.head.map((h, i) => (
                  <th key={i} scope="col" className="px-3 py-2 font-semibold">
                    <Inline text={h} />
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {b.rows.map((r, i) => (
                <tr key={i} className="border-t border-line">
                  {r.map((c, j) => (
                    <td key={j} className="px-3 py-2 align-top">
                      <Inline text={c} />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )
    case 'visual':
      return <Visual id={b.id} caption={b.caption} />
  }
}
