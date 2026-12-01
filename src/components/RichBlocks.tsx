// Visual lesson blocks: icon cards, versus, flow, mapping, timeline, tree, key idea.
import { ArrowDown, ArrowRight, Lightbulb } from 'lucide-react'
import type { CardItem, Tone, TreeNode, VersusSide } from '../domain/types.ts'
import type { IconName } from '../content/icons.ts'
import { ICONS } from './icons.tsx'
import { Inline } from './RichText.tsx'
import { TONE } from './tones.ts'

function Icon({ name, className }: { name?: IconName; className?: string }) {
  if (!name) return null
  const C = ICONS[name]
  return <C className={className} aria-hidden="true" />
}

const COLS = { 2: 'sm:grid-cols-2', 3: 'sm:grid-cols-2 lg:grid-cols-3', 4: 'sm:grid-cols-2 lg:grid-cols-4' } as const

export function Cards({ items, cols = 2 }: { items: CardItem[]; cols?: 2 | 3 | 4 }) {
  return (
    <ul className={`grid gap-3 ${COLS[cols]}`}>
      {items.map((c, i) => {
        const t = TONE[c.tone ?? 'signal']
        return (
          <li key={i} className={`relative flex gap-3 rounded-xl border ${t.border} bg-navy-900/60 p-3`}>
            <span className={`flex size-11 shrink-0 items-center justify-center rounded-lg ${t.bg} ${t.text}`}>
              {c.letter ? <span className="text-2xl font-black" aria-hidden="true">{c.letter}</span> : <Icon name={c.icon} className="size-6" />}
            </span>
            <div className="min-w-0">
              <p className="pr-16 font-semibold leading-snug text-fg">
                <Inline text={c.title} />
              </p>
              <p className="mt-0.5 text-sm leading-snug text-muted">
                <Inline text={c.text} />
              </p>
            </div>
            {c.badge && <span className={`absolute right-2 top-2 rounded-full border px-2 py-0.5 text-[10px] font-semibold ${t.border} ${t.text}`}>{c.badge}</span>}
          </li>
        )
      })}
    </ul>
  )
}

function Side({ side }: { side: VersusSide }) {
  const t = TONE[side.tone ?? 'signal']
  return (
    <div className={`flex-1 rounded-xl border-2 ${t.border} ${t.bg} p-4`}>
      <div className="flex items-center gap-3">
        <span className={`flex size-12 shrink-0 items-center justify-center rounded-xl bg-navy-950/60 ${t.text}`}>
          <Icon name={side.icon} className="size-7" />
        </span>
        <div>
          <p className={`text-lg font-bold leading-tight ${t.text}`}>
            <Inline text={side.title} />
          </p>
          {side.subtitle && (
            <p className="text-sm text-muted">
              <Inline text={side.subtitle} />
            </p>
          )}
        </div>
      </div>
      <ul className="mt-3 space-y-1.5 text-sm">
        {side.items.map((it, i) => (
          <li key={i} className="flex gap-2">
            <span className={`mt-2 size-1.5 shrink-0 rounded-full ${t.solid}`} aria-hidden="true" />
            <span>
              <Inline text={it} />
            </span>
          </li>
        ))}
      </ul>
    </div>
  )
}

export function Versus({ left, right }: { left: VersusSide; right: VersusSide }) {
  return (
    <div className="relative flex flex-col items-stretch gap-3 sm:flex-row">
      <Side side={left} />
      <span className="z-10 mx-auto -my-5 flex size-10 shrink-0 items-center justify-center self-center rounded-full border border-line bg-navy-950 text-xs font-black text-fg sm:-mx-6 sm:my-0">
        VS
      </span>
      <Side side={right} />
    </div>
  )
}

export function Flow({ steps, caption }: { steps: { icon?: IconName; title: string; text?: string; tone?: Tone }[]; caption?: string }) {
  return (
    <figure>
      <ol className="flex flex-col items-stretch gap-1 sm:flex-row sm:items-center">
        {steps.map((s, i) => {
          const t = TONE[s.tone ?? 'signal']
          return (
            <li key={i} className="flex flex-col items-center gap-1 sm:flex-1 sm:flex-row">
              <div className={`flex w-full flex-1 items-center gap-2 rounded-xl border ${t.border} ${t.bg} px-3 py-2 sm:flex-col sm:text-center`}>
                <Icon name={s.icon} className={`size-6 shrink-0 ${t.text}`} />
                <div>
                  <p className="text-sm font-semibold leading-tight text-fg">
                    <Inline text={s.title} />
                  </p>
                  {s.text && (
                    <p className="text-xs leading-snug text-muted">
                      <Inline text={s.text} />
                    </p>
                  )}
                </div>
              </div>
              {i < steps.length - 1 && (
                <>
                  <ArrowDown className="size-4 shrink-0 text-muted sm:hidden" aria-hidden="true" />
                  <ArrowRight className="hidden size-4 shrink-0 text-muted sm:block" aria-hidden="true" />
                </>
              )}
            </li>
          )
        })}
      </ol>
      {caption && (
        <figcaption className="mt-2 text-center text-sm text-muted">
          <Inline text={caption} />
        </figcaption>
      )}
    </figure>
  )
}

export function Mapping({ head, rows }: { head: [string, string]; rows: [string, string][] }) {
  return (
    <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-x-2 gap-y-2" role="table">
      <div role="row" className="contents">
        <p role="columnheader" className="text-center text-xs font-semibold uppercase tracking-wider text-violet">
          {head[0]}
        </p>
        <span aria-hidden="true" />
        <p role="columnheader" className="text-center text-xs font-semibold uppercase tracking-wider text-signal">
          {head[1]}
        </p>
      </div>
      {rows.map(([a, b], i) => (
        <div role="row" key={i} className="contents">
          <p role="cell" className="rounded-lg border border-violet/40 bg-violet/10 px-3 py-2 text-center text-sm">
            <Inline text={a} />
          </p>
          <ArrowRight className="size-4 text-muted" aria-label="correspond à" />
          <p role="cell" className="rounded-lg border border-signal/40 bg-signal/10 px-3 py-2 text-center text-sm">
            <Inline text={b} />
          </p>
        </div>
      ))}
    </div>
  )
}

export function Timeline({ items }: { items: { date: string; title: string; text?: string }[] }) {
  return (
    <ol className="relative ml-3 space-y-4 border-l-2 border-line pl-6">
      {items.map((it, i) => (
        <li key={i} className="relative">
          <span className="absolute -left-[31px] top-1 size-3.5 rounded-full border-2 border-xp bg-navy-950" aria-hidden="true" />
          <p className="flex flex-wrap items-baseline gap-2">
            <span className="rounded-md bg-xp/15 px-2 py-0.5 font-mono text-sm font-semibold text-xp">{it.date}</span>
            <span className="font-semibold text-fg">
              <Inline text={it.title} />
            </span>
          </p>
          {it.text && (
            <p className="mt-0.5 text-sm text-muted">
              <Inline text={it.text} />
            </p>
          )}
        </li>
      ))}
    </ol>
  )
}

// ---------- Tree ----------

interface Placed {
  node: TreeNode
  x: number
  y: number
  parent?: Placed
}

/** Pure layout: leaves on consecutive slots, parents centred above their children. */
function layoutTree(root: TreeNode): { placed: Placed[]; width: number; depth: number } {
  const placed: Placed[] = []
  let slot = 0
  let depth = 0
  const visit = (n: TreeNode, d: number, parent?: Placed): Placed => {
    depth = Math.max(depth, d + 1)
    const me: Placed = { node: n, x: 0, y: d, parent }
    placed.push(me)
    const kids = (n.children ?? []).map((c) => visit(c, d + 1, me))
    me.x = kids.length === 0 ? slot++ : (kids[0].x + kids[kids.length - 1].x) / 2
    return me
  }
  visit(root, 0)
  return { placed, width: slot, depth }
}

const NW = 116
const NH = 46
const GX = 124
const GY = 78

function describe(n: TreeNode): string {
  const me = n.sub ? `${n.label} (${n.sub})` : n.label
  const kids = n.children ?? []
  return kids.length === 0 ? me : `${me}, parent de : ${kids.map(describe).join(' ; ')}`
}

export function Tree({ root, caption }: { root: TreeNode; caption?: string }) {
  const { placed, width, depth } = layoutTree(root)
  const W = width * GX
  const H = depth * GY
  const cx = (p: Placed) => p.x * GX + GX / 2
  const cy = (p: Placed) => p.y * GY + NH / 2 + 4
  return (
    <figure className="rounded-xl border border-line bg-navy-950/50 p-3">
      <div className="relative overflow-x-auto">
      <svg viewBox={`0 0 ${W} ${H}`} className="mx-auto w-full" style={{ maxWidth: W, minWidth: Math.min(W, 330) }} role="img" aria-label={describe(root)}>
        {placed
          .filter((p) => p.parent)
          .map((p, i) => (
            <path
              key={i}
              d={`M${cx(p.parent!)},${cy(p.parent!) + NH / 2} C${cx(p.parent!)},${cy(p) - GY / 2} ${cx(p)},${cy(p.parent!) + GY / 2} ${cx(p)},${cy(p) - NH / 2}`}
              fill="none"
              strokeWidth={1.5}
              className="stroke-muted/60"
            />
          ))}
        {placed.map((p, i) => {
          const t = TONE[p.node.tone ?? 'signal']
          return (
            <g key={i}>
              <rect x={cx(p) - NW / 2} y={cy(p) - NH / 2} width={NW} height={NH} rx={10} strokeWidth={1.5} className={`${t.fill} ${t.stroke}`} />
              <text x={cx(p)} y={cy(p) + (p.node.sub ? -3 : 5)} textAnchor="middle" className="fill-fg text-[13px] font-semibold">
                {p.node.label}
              </text>
              {p.node.sub && (
                <text x={cx(p)} y={cy(p) + 14} textAnchor="middle" className="fill-muted font-mono text-[11px]">
                  {p.node.sub}
                </text>
              )}
            </g>
          )
        })}
      </svg>
      </div>
      {caption && (
        <figcaption className="mt-2 text-center text-sm text-muted">
          <Inline text={caption} />
        </figcaption>
      )}
    </figure>
  )
}

export function KeyIdea({ text }: { text: string }) {
  return (
    <aside className="flex items-start gap-3 rounded-xl border border-xp/40 bg-xp/10 p-3">
      <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-xp/20 text-xp">
        <Lightbulb className="size-5" aria-hidden="true" />
      </span>
      <p className="pt-1.5 font-medium text-fg">
        <span className="sr-only">À retenir : </span>
        <Inline text={text} />
      </p>
    </aside>
  )
}
