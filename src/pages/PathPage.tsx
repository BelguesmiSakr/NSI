import { Link } from 'react-router-dom'
import { ArrowRight, Check, Clock, Lock, School, Sparkles } from 'lucide-react'
import { useProgress } from '../state/progress-context.ts'
import { ETAPES, ORIGIN_LABELS, visibleStations } from '../content/registry.ts'
import { AVAILABLE, stationView, type StationView } from '../state/catalog.ts'
import { isStationCompleted } from '../domain/progress.ts'
import { ProgressBar, StatusBadge } from '../components/ui.tsx'
import { weakTags } from '../domain/diagnostic.ts'

export function PathPage() {
  const { state } = useProgress()
  const stations = visibleStations()
  const completed = AVAILABLE.filter((id) => isStationCompleted(state, id)).length
  const weak = new Set(weakTags(state.diagnostic.lastReport))
  const sideOf = new Map(stations.map((s, i) => [s.id, i % 2 === 0 ? ('left' as const) : ('right' as const)]))

  return (
    <div className="space-y-10">
      <header className="space-y-3">
        <p className="eyebrow">Terminale NSI</p>
        <h1 className="text-3xl font-bold tracking-tight">Le parcours</h1>
        <p className="max-w-2xl text-muted">
          Des stations regroupées en étapes, dans l’ordre conseillé. Les stations marquées « Bientôt » seront ajoutées au fil des séances.
        </p>
        <div className="max-w-md space-y-1.5 pt-2">
          <p className="text-sm">
            <span className="font-semibold">{completed}</span> station{completed > 1 ? 's' : ''} terminée{completed > 1 ? 's' : ''} sur{' '}
            {AVAILABLE.length} disponible{AVAILABLE.length > 1 ? 's' : ''}
          </p>
          <ProgressBar value={completed} max={AVAILABLE.length} label="Stations disponibles terminées" tone="ok" />
        </div>
      </header>

      <ol className="relative space-y-12" aria-label="Étapes du parcours">
        {/* Spine */}
        <div aria-hidden="true" className="absolute bottom-0 left-5 top-0 w-px bg-gradient-to-b from-signal/60 via-line to-line md:left-1/2" />
        {ETAPES.map((etape) => {
          const views = stations.filter((s) => s.etape === etape.id).map((s) => stationView(state, s))
          if (views.length === 0) return null
          const avail = views.filter((v) => v.available)
          const doneCount = avail.filter((v) => v.status === 'done' || v.status === 'review').length
          const started = avail.some((v) => v.status !== 'todo')
          const chip =
            avail.length === 0
              ? { text: 'Bientôt', cls: 'border-line text-muted' }
              : doneCount === avail.length && avail.length === views.length
                ? { text: 'Étape terminée', cls: 'border-ok/50 text-ok' }
                : started
                  ? { text: 'En cours', cls: 'border-signal/50 text-signal' }
                  : { text: 'À venir', cls: 'border-line text-fg/80' }
          return (
            <li key={etape.id} className="relative">
              <div className="relative z-10 mb-8 flex flex-col items-start gap-1 pl-14 md:items-center md:pl-0 md:text-center">
                <p className="eyebrow">Étape {etape.id}</p>
                <h2 className="bg-navy-950 px-2 text-xl font-semibold md:px-4">{etape.title}</h2>
                <p className="text-sm text-muted">{etape.subtitle}</p>
                <p className="mt-1 flex items-center gap-2">
                  <span className={`chip bg-navy-950 ${chip.cls}`}>
                    {chip.text === 'Étape terminée' && <Check className="size-3" aria-hidden="true" />}
                    {chip.text}
                  </span>
                  {avail.length > 0 && (
                    <span className="text-xs text-muted">
                      {doneCount}/{avail.length} disponible{avail.length > 1 ? 's' : ''}
                    </span>
                  )}
                </p>
              </div>
              <ol className="space-y-6">
                {views.map((v) => (
                  <StationRow key={v.meta.id} view={v} side={sideOf.get(v.meta.id) ?? 'left'} weak={weak.has(v.meta.id)} />
                ))}
              </ol>
            </li>
          )
        })}
      </ol>
    </div>
  )
}

function Node({ view }: { view: StationView }) {
  const done = view.status === 'done' || view.status === 'review'
  const cls = done
    ? 'border-ok bg-ok text-navy-950'
    : view.status === 'inprogress'
      ? 'border-signal bg-navy-900 text-signal'
      : view.available
        ? 'border-line bg-navy-900 text-fg'
        : 'border-line bg-navy-950 text-muted'
  return (
    <span className={`relative z-10 flex size-10 items-center justify-center rounded-full border-2 ${cls}`} aria-hidden="true">
      {done ? <Check className="size-5" strokeWidth={3} /> : view.available ? <ArrowRight className="size-4" /> : <Lock className="size-4" />}
      {view.status === 'inprogress' && <span className="absolute inset-0 animate-ping rounded-full border border-signal/40 motion-reduce:hidden" />}
    </span>
  )
}

function StationRow({ view, side, weak }: { view: StationView; side: 'left' | 'right'; weak: boolean }) {
  const { meta } = view
  const card = (
    <div
      className={`card animate-rise p-4 transition-colors sm:p-5 ${view.available ? 'hover:border-signal/50' : 'border-dashed bg-navy-950'} ${
        view.status === 'inprogress' ? 'border-signal/50' : ''
      }`}
    >
      <div className="flex flex-wrap items-start justify-between gap-2">
        <h3 className="text-base font-semibold leading-snug">{meta.title}</h3>
        {view.xp > 0 && (
          <span className="chip border-xp/40 text-xp">
            <Sparkles className="size-3" aria-hidden="true" /> {view.xp} XP
          </span>
        )}
      </div>
      <div className="mt-2 flex flex-wrap gap-1.5 text-xs">
        <span className="chip border-violet/40 text-violet">{ORIGIN_LABELS[meta.tag]}</span>
        <span className="chip border-line text-muted">
          <Clock className="size-3" aria-hidden="true" /> {meta.minutes} min
        </span>
        <span className="chip border-line text-muted">Séance {meta.session}</span>
        {meta.school && (
          <span className="chip border-ok/50 text-ok">
            <School className="size-3" aria-hidden="true" /> Cours du lycée · {meta.school}
          </span>
        )}
        {weak && view.available && view.status !== 'done' && <span className="chip border-violet/50 text-violet">Conseillé par l’échauffement</span>}
      </div>
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <StatusBadge status={view.status} />
          {view.sectionsTotal > 0 && view.available && (
            <span className="text-xs tabular-nums text-muted">
              {view.sectionsDone}/{view.sectionsTotal} sections
            </span>
          )}
        </div>
        {view.href ? (
          <Link to={view.href} className="btn-ghost py-1.5" aria-label={`${ctaLabel(view)} : ${meta.title}`}>
            {ctaLabel(view)} <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        ) : (
          <span className="text-xs text-muted">Contenu en préparation</span>
        )}
      </div>
    </div>
  )
  return (
    <li className="relative grid grid-cols-[2.5rem_1fr] items-center gap-4 md:grid-cols-[1fr_2.5rem_1fr] md:gap-6">
      <div className="col-start-1 row-start-1 flex justify-center md:col-start-2">
        <Node view={view} />
      </div>
      <div className={`col-start-2 row-start-1 ${side === 'left' ? 'md:col-start-1' : 'md:col-start-3'}`}>{card}</div>
    </li>
  )
}

function ctaLabel(v: StationView): string {
  if (v.status === 'done' || v.status === 'review') return 'Revoir'
  if (v.status === 'inprogress') return 'Continuer'
  return 'Commencer'
}
