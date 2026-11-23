// Unsubmitted code drafts: a per-browser convenience, not progress (not exported).
const KEY = 'nsi-parcours/drafts'

function readAll(): Record<string, string> {
  try {
    const raw = localStorage.getItem(KEY)
    const v = raw ? JSON.parse(raw) : {}
    return v && typeof v === 'object' ? v : {}
  } catch {
    return {}
  }
}

export function loadDraft(key: string): string | undefined {
  const v = readAll()[key]
  return typeof v === 'string' ? v : undefined
}

export function saveDraft(key: string, code: string | null): void {
  try {
    const all = readAll()
    if (code === null) delete all[key]
    else all[key] = code
    localStorage.setItem(KEY, JSON.stringify(all))
  } catch {
    // storage unavailable: drafts simply are not kept
  }
}

export function clearDrafts(): void {
  try {
    localStorage.removeItem(KEY)
  } catch {
    // ignore
  }
}
