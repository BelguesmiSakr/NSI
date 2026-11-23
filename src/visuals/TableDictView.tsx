import { useState } from 'react'

const TABLE = [
  { nom: 'Lina', classe: 'T1', note: 14 },
  { nom: 'Hugo', classe: 'T2', note: 9 },
  { nom: 'Sami', classe: 'T1', note: 17 },
  { nom: 'Inès', classe: 'T2', note: 12 },
]
const FIELDS = ['nom', 'classe', 'note'] as const
type Field = (typeof FIELDS)[number]

const fmt = (v: string | number) => (typeof v === 'string' ? `"${v}"` : String(v))

export function TableDictView() {
  const [sel, setSel] = useState<{ row: number; field: Field }>({ row: 0, field: 'note' })
  const value = TABLE[sel.row][sel.field]

  return (
    <div className="space-y-3">
      <div className="grid gap-3 lg:grid-cols-2">
        <div className="relative overflow-x-auto rounded-xl border border-line">
          <table className="w-full text-sm">
            <caption className="sr-only">Table des élèves ; chaque cellule est un bouton qui affiche l’expression Python correspondante.</caption>
            <thead className="bg-navy-800">
              <tr>
                <th scope="col" className="px-3 py-2 text-left text-muted">i</th>
                {FIELDS.map((f) => (
                  <th key={f} scope="col" className={`px-3 py-2 text-left ${sel.field === f ? 'text-signal' : ''}`}>
                    {f}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {TABLE.map((r, i) => (
                <tr key={i} className={`border-t border-line ${sel.row === i ? 'bg-signal/5' : ''}`}>
                  <th scope="row" className="px-3 py-1.5 text-left font-mono text-muted">{i}</th>
                  {FIELDS.map((f) => {
                    const active = sel.row === i && sel.field === f
                    return (
                      <td key={f} className="p-0.5">
                        <button
                          type="button"
                          onClick={() => setSel({ row: i, field: f })}
                          onMouseEnter={() => setSel({ row: i, field: f })}
                          aria-pressed={active}
                          className={`w-full rounded-md px-2.5 py-1 text-left font-mono ${active ? 'bg-signal/20 text-fg ring-1 ring-signal' : 'hover:bg-navy-700'}`}
                        >
                          {r[f]}
                        </button>
                      </td>
                    )
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <pre className="overflow-x-auto rounded-xl border border-line bg-navy-950 p-3 text-[13px] leading-6" aria-label="La même table en Python">
          <code>
            <span className="text-violet">eleves</span> = [{'\n'}
            {TABLE.map((r, i) => (
              <span key={i} className={sel.row === i ? 'bg-signal/10' : ''}>
                {'    {'}
                {FIELDS.map((f, j) => (
                  <span key={f}>
                    <span className={sel.row === i && sel.field === f ? 'rounded bg-signal/25 text-fg' : 'text-green-300'}>
                      "{f}": <span className={typeof r[f] === 'number' ? 'text-amber-300' : ''}>{fmt(r[f])}</span>
                    </span>
                    {j < FIELDS.length - 1 ? ', ' : ''}
                  </span>
                ))}
                {'},'}
                <span className="text-muted">{`  # ${i}`}</span>
                {'\n'}
              </span>
            ))}
            ]
          </code>
        </pre>
      </div>
      <p className="rounded-lg bg-navy-800 px-3 py-2 font-mono text-sm" aria-live="polite">
        eleves[{sel.row}]["{sel.field}"] <span className="text-muted">→</span> <span className="text-signal">{fmt(value)}</span>
        <span className="ml-3 font-sans text-xs text-muted">
          (ligne {sel.row}, colonne « {sel.field} »)
        </span>
      </p>
    </div>
  )
}
