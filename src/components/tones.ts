import type { Tone } from '../domain/types.ts'

// Literal class strings so Tailwind picks them up.
export const TONE: Record<Tone, { border: string; bg: string; text: string; solid: string; fill: string; stroke: string }> = {
  signal: { border: 'border-signal/45', bg: 'bg-signal/10', text: 'text-signal', solid: 'bg-signal text-navy-950', fill: 'fill-signal/15', stroke: 'stroke-signal' },
  violet: { border: 'border-violet/45', bg: 'bg-violet/10', text: 'text-violet', solid: 'bg-violet text-navy-950', fill: 'fill-violet/15', stroke: 'stroke-violet' },
  xp: { border: 'border-xp/45', bg: 'bg-xp/10', text: 'text-xp', solid: 'bg-xp text-navy-950', fill: 'fill-xp/15', stroke: 'stroke-xp' },
  ok: { border: 'border-ok/45', bg: 'bg-ok/10', text: 'text-ok', solid: 'bg-ok text-navy-950', fill: 'fill-ok/15', stroke: 'stroke-ok' },
  bad: { border: 'border-bad/45', bg: 'bg-bad/10', text: 'text-bad', solid: 'bg-bad text-navy-950', fill: 'fill-bad/15', stroke: 'stroke-bad' },
  warn: { border: 'border-warn/45', bg: 'bg-warn/10', text: 'text-warn', solid: 'bg-warn text-navy-950', fill: 'fill-warn/15', stroke: 'stroke-warn' },
}
