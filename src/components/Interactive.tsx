// Interactive answer inputs: put in order, link pairs, drop into boxes.
// Every input works with the mouse (drag), touch (drag with the grip, or tap-tap)
// and the keyboard (buttons). Status is shown with icons and text, not colour alone.
import { useCallback, useLayoutEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react'
import { ArrowDown, ArrowUp, Check, GripVertical, X } from 'lucide-react'
import type { InteractiveExercise, MatchExercise, OrderExercise, SortExercise } from '../domain/types.ts'
import { matchLink, matchRightOrder, moveItem, sortItemOrder, type InteractiveValue } from '../domain/interactive.ts'
import { Inline } from './RichText.tsx'

export interface InputProps<E extends InteractiveExercise> {
  ex: E
  value: InteractiveValue
  onChange: (v: InteractiveValue) => void
  disabled?: boolean
  /** Show ✓ / ✗ on each part (after validation). */
  marks?: boolean
}

export function InteractiveInput(props: InputProps<InteractiveExercise>) {
  const { ex } = props
  if (ex.kind === 'order') return <OrderInput {...(props as InputProps<OrderExercise>)} />
  if (ex.kind === 'match') return <MatchInput {...(props as InputProps<MatchExercise>)} />
  return <SortInput {...(props as InputProps<SortExercise>)} />
}

function Mark({ ok }: { ok: boolean }) {
  return ok ? (
    <span className="inline-flex shrink-0 items-center text-ok">
      <Check className="size-4" aria-hidden="true" />
      <span className="sr-only">(juste)</span>
    </span>
  ) : (
    <span className="inline-flex shrink-0 items-center text-bad">
      <X className="size-4" aria-hidden="true" />
      <span className="sr-only">(à corriger)</span>
    </span>
  )
}

/** Element under the pointer carrying `data-<attr>`, inside `root`. */
function hitData(root: HTMLElement | null, x: number, y: number, attr: string): HTMLElement | null {
  if (!root) return null
  for (const n of document.elementsFromPoint(x, y)) {
    if (n instanceof HTMLElement && root.contains(n)) {
      const el = n.closest<HTMLElement>(`[data-${attr}]`)
      if (el && root.contains(el)) return el
    }
  }
  return null
}

// ---------- Order ----------

function OrderInput({ ex, value, onChange, disabled, marks }: InputProps<OrderExercise>) {
  const listRef = useRef<HTMLOListElement>(null)
  const [dragPos, setDragPos] = useState<number | null>(null)
  const order = value as number[]

  const onPointerDown = (e: ReactPointerEvent<HTMLLIElement>, pos: number) => {
    if (disabled || e.button !== 0) return
    const target = e.target as HTMLElement
    if (target.closest('button')) return
    if (e.pointerType !== 'mouse' && !target.closest('[data-grip]')) return
    e.currentTarget.setPointerCapture(e.pointerId)
    setDragPos(pos)
    e.preventDefault()
  }
  const onPointerMove = (e: ReactPointerEvent<HTMLLIElement>) => {
    if (dragPos === null) return
    const el = hitData(listRef.current, e.clientX, e.clientY, 'pos')
    if (!el) return
    const to = Number(el.dataset.pos)
    if (to !== dragPos) {
      onChange(moveItem(order, dragPos, to))
      setDragPos(to)
    }
  }
  const end = () => setDragPos(null)

  return (
    <ol ref={listRef} className="space-y-2" aria-label="Étiquettes à remettre dans l’ordre">
      {order.map((item, pos) => (
        <li
          key={item}
          data-pos={pos}
          onPointerDown={(e) => onPointerDown(e, pos)}
          onPointerMove={onPointerMove}
          onPointerUp={end}
          onPointerCancel={end}
          className={`flex items-center gap-2 rounded-xl border bg-navy-800 px-2 py-1.5 transition-shadow select-none ${
            dragPos === pos ? 'border-signal shadow-lg shadow-signal/20' : 'border-line'
          } ${disabled ? '' : 'cursor-grab active:cursor-grabbing'}`}
        >
          {!disabled && (
            <span data-grip className="touch-none p-1 text-muted" aria-hidden="true">
              <GripVertical className="size-4" />
            </span>
          )}
          <span className="w-5 shrink-0 text-right font-mono text-xs text-muted">{pos + 1}.</span>
          <span className={`min-w-0 flex-1 ${ex.mono ? 'whitespace-pre font-mono text-sm overflow-x-auto' : 'text-sm'}`}>
            {ex.mono ? ex.items[item] : <Inline text={ex.items[item]} />}
          </span>
          {marks && <Mark ok={item === pos} />}
          {!disabled && (
            <span className="flex shrink-0 gap-1">
              <button
                type="button"
                className="rounded-md border border-line p-1 hover:border-signal/60 disabled:opacity-30"
                disabled={pos === 0}
                onClick={() => onChange(moveItem(order, pos, pos - 1))}
                aria-label={`Monter l’étiquette ${pos + 1}`}
              >
                <ArrowUp className="size-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                className="rounded-md border border-line p-1 hover:border-signal/60 disabled:opacity-30"
                disabled={pos === order.length - 1}
                onClick={() => onChange(moveItem(order, pos, pos + 1))}
                aria-label={`Descendre l’étiquette ${pos + 1}`}
              >
                <ArrowDown className="size-4" aria-hidden="true" />
              </button>
            </span>
          )}
        </li>
      ))}
    </ol>
  )
}

// ---------- Match ----------

const LINK_COLORS = ['#22d3ee', '#a78bfa', '#fbbf24', '#34d399', '#fb923c', '#60a5fa', '#f472b6', '#a3e635']

type Side = 'l' | 'r'
interface Line {
  x1: number
  y1: number
  x2: number
  y2: number
  color: string
}

function MatchInput({ ex, value, onChange, disabled, marks }: InputProps<MatchExercise>) {
  const rootRef = useRef<HTMLDivElement>(null)
  const [sel, setSel] = useState<{ side: Side; i: number } | null>(null)
  const [drag, setDrag] = useState<{ side: Side; i: number; x: number; y: number; moved: boolean } | null>(null)
  const [lines, setLines] = useState<Line[]>([])
  const [dragLine, setDragLine] = useState<Line | null>(null)
  const suppressClick = useRef(false)
  const rightOrder = matchRightOrder(ex)
  // Link number shown on both ends (rank of the left item among linked ones).
  const linkNo = (left: number) => value.slice(0, left + 1).filter((v) => v !== null).length

  const anchor = useCallback((side: Side, i: number) => {
    const root = rootRef.current
    const el = root?.querySelector<HTMLElement>(`[data-side="${side}"][data-i="${i}"]`)
    if (!root || !el) return null
    const r = root.getBoundingClientRect()
    const b = el.getBoundingClientRect()
    return { x: (side === 'l' ? b.right : b.left) - r.left, y: b.top + b.height / 2 - r.top }
  }, [])

  const measure = useCallback(() => {
    const out: Line[] = []
    value.forEach((right, left) => {
      if (right === null) return
      const a = anchor('l', left)
      const b = anchor('r', right)
      if (a && b) out.push({ x1: a.x, y1: a.y, x2: b.x, y2: b.y, color: LINK_COLORS[left % LINK_COLORS.length] })
    })
    setLines(out)
  }, [value, anchor])

  useLayoutEffect(() => {
    const frame = requestAnimationFrame(measure)
    const root = rootRef.current
    const ro = root && typeof ResizeObserver !== 'undefined' ? new ResizeObserver(measure) : null
    if (root) ro?.observe(root)
    return () => {
      cancelAnimationFrame(frame)
      ro?.disconnect()
    }
  }, [measure])

  const link = (a: { side: Side; i: number }, b: { side: Side; i: number }) => {
    if (a.side === b.side) return false
    const left = a.side === 'l' ? a.i : b.i
    const right = a.side === 'r' ? a.i : b.i
    onChange(matchLink(value, left, right))
    return true
  }

  const onClick = (side: Side, i: number) => {
    if (disabled) return
    if (suppressClick.current) {
      suppressClick.current = false
      return
    }
    if (sel && sel.side !== side) {
      link(sel, { side, i })
      setSel(null)
    } else if (sel && sel.side === side && sel.i === i) {
      setSel(null)
    } else {
      setSel({ side, i })
    }
  }

  const onPointerDown = (e: ReactPointerEvent<HTMLButtonElement>, side: Side, i: number) => {
    if (disabled || e.button !== 0) return
    e.currentTarget.setPointerCapture(e.pointerId)
    setDrag({ side, i, x: e.clientX, y: e.clientY, moved: false })
  }
  const onPointerMove = (e: ReactPointerEvent<HTMLButtonElement>) => {
    if (!drag) return
    const moved = drag.moved || Math.hypot(e.clientX - drag.x, e.clientY - drag.y) > 6
    if (moved !== drag.moved) setDrag({ ...drag, moved })
    const a = anchor(drag.side, drag.i)
    const r = rootRef.current?.getBoundingClientRect()
    if (moved && a && r) setDragLine({ x1: a.x, y1: a.y, x2: e.clientX - r.left, y2: e.clientY - r.top, color: '#9aaac4' })
  }
  const onPointerUp = (e: ReactPointerEvent<HTMLButtonElement>) => {
    if (!drag) return
    if (drag.moved) {
      suppressClick.current = true
      const el = hitData(rootRef.current, e.clientX, e.clientY, 'side')
      if (el) link(drag, { side: el.dataset.side as Side, i: Number(el.dataset.i) })
      setSel(null)
    }
    setDrag(null)
    setDragLine(null)
  }
  const onPointerCancel = () => {
    setDrag(null)
    setDragLine(null)
  }

  const itemClass = (active: boolean) =>
    `relative flex w-full touch-none items-center gap-2 rounded-xl border px-3 py-2 text-left text-sm transition-colors select-none ${
      active ? 'border-signal bg-signal/10' : 'border-line bg-navy-800 hover:border-signal/50'
    } disabled:cursor-default disabled:hover:border-line`

  const leftOf = (right: number) => value.indexOf(right)

  return (
    <div className="space-y-2">
      {ex.columns && (
        <div className="grid grid-cols-[1fr_2.5rem_1fr] text-xs font-semibold uppercase tracking-wide text-muted sm:grid-cols-[1fr_4rem_1fr]">
          <span>{ex.columns[0]}</span>
          <span />
          <span>{ex.columns[1]}</span>
        </div>
      )}
      <div ref={rootRef} className="relative grid grid-cols-[1fr_2.5rem_1fr] sm:grid-cols-[1fr_4rem_1fr]">
        <svg className="pointer-events-none absolute inset-0 size-full overflow-visible" aria-hidden="true">
          {lines.map((l, k) => (
            <line key={k} x1={l.x1} y1={l.y1} x2={l.x2} y2={l.y2} stroke={l.color} strokeWidth={2.5} strokeLinecap="round" />
          ))}
          {dragLine && (
            <line x1={dragLine.x1} y1={dragLine.y1} x2={dragLine.x2} y2={dragLine.y2} stroke={dragLine.color} strokeWidth={2} strokeDasharray="5 4" />
          )}
        </svg>
        <ul className="space-y-2" aria-label="Éléments à relier">
          {ex.pairs.map(([text], i) => {
            const right = value[i]
            const linked = right !== null
            return (
              <li key={i}>
                <button
                  type="button"
                  data-side="l"
                  data-i={i}
                  disabled={disabled}
                  aria-pressed={sel?.side === 'l' && sel.i === i}
                  className={itemClass(sel?.side === 'l' && sel.i === i)}
                  onClick={() => onClick('l', i)}
                  onPointerDown={(e) => onPointerDown(e, 'l', i)}
                  onPointerMove={onPointerMove}
                  onPointerUp={onPointerUp}
                  onPointerCancel={onPointerCancel}
                >
                  <span className="min-w-0 flex-1">
                    <Inline text={text} />
                    {linked && <span className="sr-only"> — relié à « {ex.pairs[right][1]} »</span>}
                  </span>
                  {marks && linked && <Mark ok={right === i} />}
                  {linked && <LinkBadge n={linkNo(i)} color={LINK_COLORS[i % LINK_COLORS.length]} />}
                </button>
              </li>
            )
          })}
        </ul>
        <span />
        <ul className="space-y-2" aria-label="Partenaires">
          {rightOrder.map((j) => {
            const left = leftOf(j)
            return (
              <li key={j}>
                <button
                  type="button"
                  data-side="r"
                  data-i={j}
                  disabled={disabled}
                  aria-pressed={sel?.side === 'r' && sel.i === j}
                  className={itemClass(sel?.side === 'r' && sel.i === j)}
                  onClick={() => onClick('r', j)}
                  onPointerDown={(e) => onPointerDown(e, 'r', j)}
                  onPointerMove={onPointerMove}
                  onPointerUp={onPointerUp}
                  onPointerCancel={onPointerCancel}
                >
                  {left >= 0 && <LinkBadge n={linkNo(left)} color={LINK_COLORS[left % LINK_COLORS.length]} />}
                  <span className="min-w-0 flex-1">
                    <Inline text={ex.pairs[j][1]} />
                  </span>
                </button>
              </li>
            )
          })}
        </ul>
      </div>
      {!disabled && value.some((v) => v !== null) && (
        <button type="button" className="btn-ghost py-1 text-xs" onClick={() => onChange(value.map(() => null))}>
          Effacer les liens
        </button>
      )}
    </div>
  )
}

function LinkBadge({ n, color }: { n: number; color: string }) {
  return (
    <span
      className="flex size-5 shrink-0 items-center justify-center rounded-full font-mono text-[0.7rem] font-bold text-navy-950"
      style={{ background: color }}
      aria-hidden="true"
    >
      {n}
    </span>
  )
}

// ---------- Sort ----------

function SortInput({ ex, value, onChange, disabled, marks }: InputProps<SortExercise>) {
  const rootRef = useRef<HTMLDivElement>(null)
  const [sel, setSel] = useState<number | null>(null)
  const [drag, setDrag] = useState<{ item: number; x0: number; y0: number; dx: number; dy: number; moved: boolean } | null>(null)
  const suppressClick = useRef(false)
  const order = sortItemOrder(ex)

  const place = (item: number, box: number | null) => {
    const next = [...value]
    next[item] = box
    onChange(next)
  }

  const onChipClick = (item: number) => {
    if (disabled) return
    if (suppressClick.current) {
      suppressClick.current = false
      return
    }
    if (sel !== null && sel !== item && value[item] !== null) {
      // Tapping a chip already in a box drops the selected chip into that box.
      place(sel, value[item])
      setSel(null)
      return
    }
    setSel(sel === item ? null : item)
  }
  const onBoxClick = (box: number | null) => {
    if (disabled || sel === null) return
    place(sel, box)
    setSel(null)
  }

  const onPointerDown = (e: ReactPointerEvent<HTMLButtonElement>, item: number) => {
    if (disabled || e.button !== 0) return
    e.currentTarget.setPointerCapture(e.pointerId)
    setDrag({ item, x0: e.clientX, y0: e.clientY, dx: 0, dy: 0, moved: false })
  }
  const onPointerMove = (e: ReactPointerEvent<HTMLButtonElement>) => {
    if (!drag) return
    const dx = e.clientX - drag.x0
    const dy = e.clientY - drag.y0
    setDrag({ ...drag, dx, dy, moved: drag.moved || Math.hypot(dx, dy) > 6 })
  }
  const onPointerUp = (e: ReactPointerEvent<HTMLButtonElement>) => {
    if (!drag) return
    if (drag.moved) {
      suppressClick.current = true
      const el = hitData(rootRef.current, e.clientX, e.clientY, 'box')
      if (el) place(drag.item, el.dataset.box === 'pool' ? null : Number(el.dataset.box))
      setSel(null)
    }
    setDrag(null)
  }

  const chip = (item: number) => {
    const dragging = drag?.item === item && drag.moved
    return (
      <li key={item}>
        <button
          type="button"
          disabled={disabled}
          aria-pressed={sel === item}
          onClick={(e) => {
            e.stopPropagation()
            onChipClick(item)
          }}
          onPointerDown={(e) => onPointerDown(e, item)}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={() => setDrag(null)}
          style={dragging ? { transform: `translate(${drag.dx}px, ${drag.dy}px)`, zIndex: 20 } : undefined}
          className={`relative flex touch-none items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-left text-sm select-none ${
            sel === item || dragging ? 'border-signal bg-navy-700 shadow-lg shadow-signal/20' : 'border-line bg-navy-800 hover:border-signal/50'
          } ${disabled ? 'cursor-default' : 'cursor-grab'}`}
        >
          <Inline text={ex.items[item].text} />
          {marks && value[item] !== null && <Mark ok={value[item] === ex.items[item].box} />}
        </button>
      </li>
    )
  }

  const pool = order.filter((i) => value[i] === null)
  const boxCls = (target: boolean) =>
    `rounded-xl border-2 border-dashed p-2 transition-colors ${target ? 'border-signal/70 bg-signal/5 cursor-pointer' : 'border-line'}`

  return (
    <div ref={rootRef} className="space-y-3">
      {(!disabled || pool.length > 0) && (
        <div data-box="pool" className={boxCls(sel !== null && value[sel] !== null)} onClick={() => onBoxClick(null)}>
          <p className="mb-1.5 text-xs text-muted">{pool.length > 0 ? 'Étiquettes à ranger' : 'Toutes les étiquettes sont rangées'}</p>
          <ul className="flex min-h-9 flex-wrap gap-2">{pool.map(chip)}</ul>
        </div>
      )}
      <div className={`grid gap-3 ${ex.boxes.length === 2 ? 'sm:grid-cols-2' : 'sm:grid-cols-3'}`}>
        {ex.boxes.map((label, b) => {
          const inside = order.filter((i) => value[i] === b)
          return (
            <div key={b} data-box={b} className={`${boxCls(sel !== null)} min-h-24`} onClick={() => onBoxClick(b)}>
              <div className="mb-2 flex items-center justify-between gap-2">
                <p className="text-sm font-semibold">
                  <Inline text={label} />
                </p>
                {sel !== null && !disabled && (
                  <button
                    type="button"
                    className="btn-ghost px-2 py-0.5 text-xs"
                    onClick={(e) => {
                      e.stopPropagation()
                      onBoxClick(b)
                    }}
                  >
                    Placer ici
                  </button>
                )}
              </div>
              <ul className="flex flex-wrap gap-2" aria-label={`Contenu de la boîte ${label}`}>
                {inside.map(chip)}
              </ul>
            </div>
          )
        })}
      </div>
    </div>
  )
}
