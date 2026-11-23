import { Link } from 'react-router-dom'
import { ArrowRight, BookOpen, Compass, Flame, ListChecks, Sparkles, Target, Trophy, TriangleAlert } from 'lucide-react'
import { useProgress } from '../state/progress-context.ts'
import { AVAILABLE, LESSONS, STATION_ORDER, stationMeta, tagLabel } from '../state/catalog.ts'
import { dayKey, isStationCompleted, levelOf, sectionsDoneCount, streakOf, totalXp, XP_PER_LEVEL } from '../domain/progress.ts'
import { currentStation, exercisesToReview, nextActivity, recentScores } from '../domain/recommend.ts'
import { weakTags } from '../domain/diagnostic.ts'
import { SECTION_LABELS } from '../domain/types.ts'
import { EmptyState, ProgressBar } from '../components/ui.tsx'
import { formatDate } from '../components/format.ts'
import { useState, type ReactNode } from 'react'

export function DashboardPage() {
  const { state } = useProgress()
  const xp = totalXp(state)
  const lvl = levelOf(xp)
  const [today] = useState(() => dayKey(new Date()))
  const streak = streakOf(state.activeDays, today)
  const completedIds = AVAILABLE.filter((id) => isStationCompleted(state, id))
  const next = nextActivity(state, AVAILABLE, STATION_ORDER)
  const current = currentStation(state, AVAILABLE)
  const scores = recentScores(state)
  const review = exercisesToReview(state, LESSONS)
  const weak = weakTags(state.diagnostic.lastReport)
  const focusId = current ?? (next.kind === 'station' ? next.id : undefined)
  const focusLesson = focusId ? LESSONS[focusId] : undefined

  return (
    <div className="space-y-8">
      <header className="space-y-2">
        <p className="eyebrow">Tableau de bord</p>
        <h1 className="text-3xl font-bold tracking-tight">Bonjour !</h1>
        <p className="text-muted">Voici où tu en es. Tous les chiffres viennent de ton activité réelle sur la plateforme.</p>
      </header>

      <NextCard next={next} />

      <section aria-labelledby="stats-title">
        <h2 id="stats-title" className="sr-only">
          Statistiques
        </h2>
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Stat icon={<Target className="size-5 text-ok" aria-hidden="true" />} label="Progression">
            <p className="text-2xl font-bold tabular-nums">
              {completedIds.length}
              <span className="text-base font-normal text-muted"> / {AVAILABLE.length} stations</span>
            </p>
            <ProgressBar value={completedIds.length} max={AVAILABLE.length} label="Stations disponibles terminées" tone="ok" />
          </Stat>
          <Stat icon={<Sparkles className="size-5 text-xp" aria-hidden="true" />} label="Expérience">
            <p className="text-2xl font-bold tabular-nums">
              {xp} <span className="text-base font-normal text-muted">XP · niveau {lvl.level}</span>
            </p>
            <ProgressBar value={lvl.into} max={XP_PER_LEVEL} label={`Progression vers le niveau ${lvl.level + 1}`} tone="xp" />
            <p className="text-xs text-muted">encore {lvl.toNext} XP pour le niveau {lvl.level + 1}</p>
          </Stat>
          <Stat icon={<Flame className="size-5 text-warn" aria-hidden="true" />} label="Série">
            <p className="text-2xl font-bold tabular-nums">
              {streak} <span className="text-base font-normal text-muted">jour{streak > 1 ? 's' : ''} d’affilée</span>
            </p>
            <p className="text-xs text-muted">{state.activeDays.length} jour{state.activeDays.length > 1 ? 's' : ''} d’activité au total</p>
          </Stat>
          <Stat icon={<Trophy className="size-5 text-violet" aria-hidden="true" />} label="Leçons terminées">
            <p className="text-2xl font-bold tabular-nums">{completedIds.length}</p>
            {completedIds.length === 0 ? (
              <p className="text-xs text-muted">Aucune pour l’instant</p>
            ) : (
              <ul className="text-xs text-muted">
                {completedIds.map((id) => (
                  <li key={id}>
                    <Link className="hover:text-fg hover:underline" to={`/station/${id}`}>
                      {stationMeta(id)?.title}
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </Stat>
        </ul>
      </section>

      <div className="grid gap-6 lg:grid-cols-2">
        <Panel title="Reprendre" icon={<BookOpen className="size-5 text-signal" aria-hidden="true" />}>
          {current ? (
            <div className="space-y-3">
              <p className="font-semibold">{stationMeta(current)?.title}</p>
              <p className="text-sm text-muted">
                {sectionsDoneCount(state, LESSONS[current])}/10 sections faites · dernière section ouverte :{' '}
                {SECTION_LABELS[state.stations[current]?.lastSection ?? 'objectifs']}
              </p>
              <ProgressBar value={sectionsDoneCount(state, LESSONS[current])} max={10} label="Sections faites" />
              <Link to={`/station/${current}`} className="btn-primary">
                Continuer <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </div>
          ) : (
            <EmptyState>Aucune station en cours pour l’instant.</EmptyState>
          )}
        </Panel>

        <Panel title="Objectifs du moment" icon={<ListChecks className="size-5 text-ok" aria-hidden="true" />}>
          {focusLesson ? (
            <div className="space-y-2">
              <p className="text-sm text-muted">{stationMeta(focusLesson.id)?.title}</p>
              <ul className="list-disc space-y-1 pl-5 text-sm marker:text-ok">
                {focusLesson.objectives.map((o, i) => (
                  <li key={i}>{o.replace(/`/g, '')}</li>
                ))}
              </ul>
            </div>
          ) : (
            <EmptyState>{next.kind === 'diagnostic' ? 'Les objectifs apparaîtront après le diagnostic.' : 'Aucun objectif en cours.'}</EmptyState>
          )}
        </Panel>

        <Panel title="Derniers scores" icon={<Trophy className="size-5 text-xp" aria-hidden="true" />}>
          {scores.length === 0 ? (
            <EmptyState>Aucune évaluation finale passée pour l’instant.</EmptyState>
          ) : (
            <ul className="divide-y divide-line">
              {scores.map((s, i) => (
                <li key={i} className="flex items-center justify-between gap-3 py-2 text-sm">
                  <span>
                    <Link to={`/station/${s.station}/evaluation`} className="hover:underline">
                      {stationMeta(s.station)?.title}
                    </Link>
                    <span className="block text-xs text-muted">{formatDate(s.at)}</span>
                  </span>
                  <span className={`font-mono font-semibold tabular-nums ${s.score / s.total >= 0.6 ? 'text-ok' : 'text-warn'}`}>
                    {s.score}/{s.total}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </Panel>

        <Panel title="À revoir" icon={<TriangleAlert className="size-5 text-warn" aria-hidden="true" />}>
          {weak.length === 0 && review.length === 0 ? (
            <EmptyState>
              {state.diagnostic.lastReport
                ? 'Rien à revoir pour l’instant.'
                : 'Les recommandations apparaîtront après le diagnostic et tes premiers exercices.'}
            </EmptyState>
          ) : (
            <div className="space-y-4 text-sm">
              {weak.length > 0 && (
                <div>
                  <p className="mb-1 font-semibold">Notions à consolider (diagnostic)</p>
                  <ul className="flex flex-wrap gap-1.5">
                    {weak.map((t) => (
                      <li key={t}>
                        {LESSONS[t] ? (
                          <Link to={`/station/${t}`} className="chip border-warn/50 text-warn hover:bg-warn/10">
                            {tagLabel(t)}
                          </Link>
                        ) : (
                          <span className="chip border-line text-muted">{tagLabel(t)} · bientôt</span>
                        )}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              {review.length > 0 && (
                <div>
                  <p className="mb-1 font-semibold">Exercices</p>
                  <ul className="space-y-1">
                    {review.map((r) => (
                      <li key={`${r.station}/${r.exercise}`} className="flex flex-wrap items-baseline justify-between gap-2">
                        <Link to={`/station/${r.station}/${sectionOf(r.station, r.exercise)}`} className="hover:underline">
                          {r.title}
                        </Link>
                        <span className="text-xs text-muted">
                          {r.reason === 'revealed' ? 'solution consultée' : `${r.failures} essais sans réussite`}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
        </Panel>
      </div>
    </div>
  )
}

function sectionOf(station: string, exercise: string): string {
  const l = LESSONS[station]
  return l?.guided.some((e) => e.id === exercise) ? 'guides' : 'defis'
}

function NextCard({ next }: { next: ReturnType<typeof nextActivity> }) {
  let title: string
  let text: string
  let to: string | null
  let cta: string
  if (next.kind === 'diagnostic') {
    title = 'Commence par le diagnostic'
    text = 'Une vingtaine de questions rapides et trois petits codes, sans note, pour savoir par où commencer. Réponds « Je ne sais pas » sans hésiter : c’est fait pour ça.'
    to = '/diagnostic'
    cta = 'Lancer le diagnostic'
  } else if (next.kind === 'station') {
    title = stationMeta(next.id)?.title ?? next.id
    text =
      next.reason === 'weak'
        ? 'Recommandé par ton diagnostic : cette notion est à consolider.'
        : 'Prochaine station du parcours.'
    to = `/station/${next.id}`
    cta = 'Y aller'
  } else {
    title = 'Toutes les stations disponibles sont terminées'
    text = 'Bravo ! De nouvelles stations arrivent au fil des séances. En attendant, refais une évaluation finale ou revois les exercices marqués « à revoir ».'
    to = '/parcours'
    cta = 'Voir le parcours'
  }
  return (
    <section aria-labelledby="next-title" className="card relative overflow-hidden border-signal/40 p-6">
      <div aria-hidden="true" className="pointer-events-none absolute -right-16 -top-16 size-56 rounded-full bg-signal/10 blur-3xl" />
      <p className="eyebrow flex items-center gap-2">
        <Compass className="size-4" aria-hidden="true" /> Prochaine activité recommandée
      </p>
      <h2 id="next-title" className="mt-2 text-xl font-semibold">
        {title}
      </h2>
      <p className="mt-1 max-w-2xl text-muted">{text}</p>
      {to && (
        <Link to={to} className="btn-primary mt-4">
          {cta} <ArrowRight className="size-4" aria-hidden="true" />
        </Link>
      )}
    </section>
  )
}

function Stat({ icon, label, children }: { icon: ReactNode; label: string; children: ReactNode }) {
  return (
    <li className="card space-y-2 p-4">
      <p className="flex items-center gap-2 text-sm text-muted">
        {icon}
        {label}
      </p>
      {children}
    </li>
  )
}

function Panel({ title, icon, children }: { title: string; icon: ReactNode; children: ReactNode }) {
  return (
    <section className="card p-5" aria-label={title}>
      <h2 className="mb-4 flex items-center gap-2 font-semibold">
        {icon}
        {title}
      </h2>
      {children}
    </section>
  )
}
