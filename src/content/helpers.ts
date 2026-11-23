// Small helpers for writing lesson content.

/**
 * Python source as a raw template literal (backslashes kept as written).
 * The leading newline after the opening backtick is removed and a single
 * trailing newline is kept.
 */
export function py(strings: TemplateStringsArray, ...values: unknown[]): string {
  return String.raw({ raw: strings }, ...values).replace(/^\n/, '').replace(/\s+$/, '') + '\n'
}

/** Normalises a short answer: case-insensitive, all whitespace ignored. */
export function normalizeAnswer(s: string): string {
  return s.trim().toLowerCase().replace(/\s+/g, '').replace(/[’']/g, "'")
}

export function checkShort(answer: string, accept: string[]): boolean {
  const a = normalizeAnswer(answer)
  return a.length > 0 && accept.some((x) => normalizeAnswer(x) === a)
}
