import { Info, Lightbulb, TriangleAlert } from 'lucide-react'
import type { Block } from '../domain/types.ts'
import { Inline } from './RichText.tsx'
import { CodeView } from './CodeView.tsx'
import { Visual } from '../visuals/Visual.tsx'
import { Cards, Flow, KeyIdea, Mapping, Timeline, Tree, Versus } from './RichBlocks.tsx'
import { TONE } from './tones.ts'
import type { Tone } from '../domain/types.ts'

const TONES = {
  info: { icon: Info, cls: 'border-signal/40 bg-signal/5', label: 'Info' },
  tip: { icon: Lightbulb, cls: 'border-ok/40 bg-ok/5', label: 'Astuce' },
  warn: { icon: TriangleAlert, cls: 'border-warn/50 bg-warn/5', label: 'Attention' },
} as const

// A heading "N. Title" opens a numbered, coloured panel that holds the blocks up to the next one.
const NUMBERED = /^(\d+)\.\s+(.*)$/
const PANEL_TONES: Tone[] = ['signal', 'ok', 'warn', 'violet']

type Group = { kind: 'loose'; blocks: Block[] } | { kind: 'panel'; n: string; title: string; blocks: Block[] }

function group(blocks: Block[]): Group[] {
  const out: Group[] = []
  for (const b of blocks) {
    const m = b.t === 'h' ? NUMBERED.exec(b.text) : null
    const last = out[out.length - 1]
    if (m) out.push({ kind: 'panel', n: m[1], title: m[2], blocks: [] })
    else if (last) last.blocks.push(b)
    else out.push({ kind: 'loose', blocks: [b] })
  }
  return out
}

export function Blocks({ blocks }: { blocks: Block[] }) {
  return (
    <div className="space-y-5 leading-relaxed text-fg/90">
      {group(blocks).map((g, i) =>
        g.kind === 'loose' ? (
          <div key={i} className="space-y-4">
            {g.blocks.map((b, j) => (
              <BlockView key={j} block={b} />
            ))}
          </div>
        ) : (
          <Panel key={i} n={g.n} title={g.title} blocks={g.blocks} />
        ),
      )}
    </div>
  )
}

function Panel({ n, title, blocks }: { n: string; title: string; blocks: Block[] }) {
  const t = TONE[PANEL_TONES[(Number(n) - 1) % PANEL_TONES.length]]
  return (
    <section className={`rounded-2xl border ${t.border} bg-navy-900/40 p-4 sm:p-5`}>
      <h3 className="mb-4 flex items-center gap-3 text-lg font-bold text-fg sm:text-xl">
        <span className={`flex size-9 shrink-0 items-center justify-center rounded-full text-base font-black ${t.solid}`} aria-hidden="true">
          {n}
        </span>
        <span className="sr-only">{n}. </span>
        <Inline text={title} />
      </h3>
      <div className="space-y-4">
        {blocks.map((b, j) => (
          <BlockView key={j} block={b} />
        ))}
      </div>
    </section>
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
    case 'cards':
      return <Cards items={b.items} cols={b.cols} />
    case 'versus':
      return <Versus left={b.left} right={b.right} />
    case 'flow':
      return <Flow steps={b.steps} caption={b.caption} />
    case 'mapping':
      return <Mapping head={b.head} rows={b.rows} />
    case 'timeline':
      return <Timeline items={b.items} />
    case 'tree':
      return <Tree root={b.root} caption={b.caption} />
    case 'key':
      return <KeyIdea text={b.text} />
  }
}
