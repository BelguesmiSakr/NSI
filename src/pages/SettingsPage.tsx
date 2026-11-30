import { useId, useRef, useState } from 'react'
import { ClipboardCopy, Download, ShieldCheck, Trash2, Upload } from 'lucide-react'
import { useProgress } from '../state/progress-context.ts'
import { exportProgress, importProgress } from '../domain/repository.ts'
import { totalXp } from '../domain/progress.ts'
import { clearDrafts } from '../state/drafts.ts'
import { dayKey } from '../domain/progress.ts'

export function SettingsPage() {
  const { state, dispatch, persistent } = useProgress()
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null)
  const [pasted, setPasted] = useState('')
  const [confirmReset, setConfirmReset] = useState(false)
  const [pendingImport, setPendingImport] = useState<ReturnType<typeof importProgress> | null>(null)
  const fileRef = useRef<HTMLInputElement>(null)
  const pasteId = useId()

  const exportText = () => exportProgress(state)

  const download = () => {
    const blob = new Blob([exportText()], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `progression-nsi-${dayKey(new Date())}.json`
    document.body.appendChild(a)
    a.click()
    a.remove()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
    setMessage({ ok: true, text: 'Fichier téléchargé. Envoie-le à ton professeur.' })
  }

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(exportText())
      setMessage({ ok: true, text: 'Progression copiée dans le presse-papiers.' })
    } catch {
      setMessage({ ok: false, text: 'Copie impossible dans ce navigateur : utilise le téléchargement.' })
    }
  }

  const prepareImport = (text: string) => {
    const res = importProgress(text)
    if (!res.ok) setMessage({ ok: false, text: res.error })
    else {
      setPendingImport(res)
      setMessage(null)
    }
  }

  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <header className="space-y-2">
        <p className="eyebrow">Réglages</p>
        <h1 className="text-3xl font-bold tracking-tight">Ma progression</h1>
        <p className="text-muted">
          Ta progression est enregistrée uniquement dans ce navigateur, sur cet appareil. Pour la transmettre à ton professeur ou la retrouver sur un
          autre appareil, exporte-la puis importe-la.
        </p>
      </header>

      <div role="status" aria-live="polite">
        {message && (
          <p className={`rounded-xl border p-3 text-sm ${message.ok ? 'border-ok/50 bg-ok/5 text-ok' : 'border-bad/50 bg-bad/5 text-bad'}`}>{message.text}</p>
        )}
      </div>

      <section className="card space-y-3 p-5" aria-labelledby="export-title">
        <h2 id="export-title" className="flex items-center gap-2 text-lg font-semibold">
          <Download className="size-5 text-signal" aria-hidden="true" /> Exporter ma progression
        </h2>
        <p className="text-sm text-muted">
          Contenu actuel : {Object.keys(state.stations).length} station(s) ouverte(s), {Object.keys(state.exercises).length} exercice(s) tenté(s),{' '}
          {totalXp(state)} XP, échauffement {state.diagnostic.firstCompletedAt ? 'terminé' : 'non terminé'}.
        </p>
        <div className="flex flex-wrap gap-2">
          <button type="button" className="btn-primary" onClick={download}>
            <Download className="size-4" aria-hidden="true" /> Télécharger (.json)
          </button>
          <button type="button" className="btn-ghost" onClick={() => void copy()}>
            <ClipboardCopy className="size-4" aria-hidden="true" /> Copier
          </button>
        </div>
      </section>

      <section className="card space-y-3 p-5" aria-labelledby="import-title">
        <h2 id="import-title" className="flex items-center gap-2 text-lg font-semibold">
          <Upload className="size-5 text-signal" aria-hidden="true" /> Importer une progression
        </h2>
        <p className="text-sm text-muted">L’import remplace la progression actuelle de ce navigateur.</p>
        {pendingImport?.ok ? (
          <div className="space-y-2 rounded-xl border border-warn/50 bg-warn/5 p-3 text-sm">
            <p>
              Fichier valide : {Object.keys(pendingImport.state.stations).length} station(s), {totalXp(pendingImport.state)} XP. Remplacer la
              progression actuelle ({totalXp(state)} XP) ?
            </p>
            <div className="flex gap-2">
              <button
                type="button"
                className="btn-primary"
                onClick={() => {
                  dispatch({ type: 'progress/import', state: pendingImport.state })
                  setPendingImport(null)
                  setPasted('')
                  setMessage({ ok: true, text: 'Progression importée.' })
                }}
              >
                Remplacer
              </button>
              <button type="button" className="btn-ghost" onClick={() => setPendingImport(null)}>
                Annuler
              </button>
            </div>
          </div>
        ) : (
          <>
            <div>
              <input
                ref={fileRef}
                type="file"
                accept="application/json,.json"
                className="sr-only"
                id="import-file"
                onChange={async (e) => {
                  const f = e.target.files?.[0]
                  if (f) prepareImport(await f.text())
                  e.target.value = ''
                }}
              />
              <label htmlFor="import-file" className="btn-ghost cursor-pointer has-[:focus-visible]:ring-2">
                <Upload className="size-4" aria-hidden="true" /> Choisir un fichier…
              </label>
            </div>
            <div>
              <label htmlFor={pasteId} className="block text-sm text-muted">
                … ou coller le contenu exporté
              </label>
              <textarea
                id={pasteId}
                value={pasted}
                onChange={(e) => setPasted(e.target.value)}
                rows={4}
                className="mt-1 w-full rounded-lg border border-line bg-navy-950 p-2 font-mono text-xs"
              />
              <button type="button" className="btn-ghost mt-2" disabled={!pasted.trim()} onClick={() => prepareImport(pasted)}>
                Vérifier et importer
              </button>
            </div>
          </>
        )}
      </section>

      <section className="card space-y-3 border-bad/30 p-5" aria-labelledby="reset-title">
        <h2 id="reset-title" className="flex items-center gap-2 text-lg font-semibold">
          <Trash2 className="size-5 text-bad" aria-hidden="true" /> Réinitialiser
        </h2>
        <p className="text-sm text-muted">Efface toute la progression de ce navigateur (XP, exercices, échauffement, brouillons de code). Exporte-la d’abord si besoin.</p>
        {confirmReset ? (
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-sm">Tout effacer définitivement ?</span>
            <button
              type="button"
              className="btn-danger"
              onClick={() => {
                dispatch({ type: 'progress/reset' })
                clearDrafts()
                setConfirmReset(false)
                setMessage({ ok: true, text: 'Progression réinitialisée.' })
              }}
            >
              Oui, tout effacer
            </button>
            <button type="button" className="btn-ghost" onClick={() => setConfirmReset(false)}>
              Annuler
            </button>
          </div>
        ) : (
          <button type="button" className="btn-danger" onClick={() => setConfirmReset(true)}>
            Réinitialiser ma progression
          </button>
        )}
      </section>

      <section className="flex gap-3 rounded-xl border border-line p-4 text-sm text-muted">
        <ShieldCheck className="mt-0.5 size-5 shrink-0 text-ok" aria-hidden="true" />
        <p>
          Aucune donnée personnelle n’est demandée ni envoyée à un serveur. {persistent ? 'Stockage : ce navigateur (localStorage).' : 'Stockage local bloqué : la progression ne survivra pas à la fermeture de l’onglet.'}
        </p>
      </section>
    </div>
  )
}
