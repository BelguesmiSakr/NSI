import { NavLink, Outlet, useLocation } from 'react-router-dom'
import { useEffect, useRef } from 'react'
import { Gamepad2, LayoutDashboard, Route, Settings, Sparkles } from 'lucide-react'
import { useProgress } from '../state/progress-context.ts'
import { levelOf, totalXp } from '../domain/progress.ts'

const NAV = [
  { to: '/', label: 'Tableau de bord', icon: LayoutDashboard, end: true },
  { to: '/parcours', label: 'Parcours', icon: Route, end: false },
  { to: '/echauffement', label: 'Échauffement', icon: Gamepad2, end: false },
  { to: '/reglages', label: 'Réglages', icon: Settings, end: false },
]

export function Layout() {
  const { state, persistent } = useProgress()
  const xp = totalXp(state)
  const { level } = levelOf(xp)
  const location = useLocation()
  const mainRef = useRef<HTMLElement>(null)
  const pageKey = location.pathname.split('/').slice(0, 3).join('/')

  // Move focus to the main content on page change (screen readers, keyboard).
  const first = useRef(true)
  useEffect(() => {
    if (first.current) {
      first.current = false
      return
    }
    mainRef.current?.focus({ preventScroll: true })
    window.scrollTo({ top: 0 })
  }, [pageKey])

  return (
    <div className="flex min-h-screen flex-col">
      <a
        href="#contenu"
        onClick={(e) => {
          e.preventDefault()
          mainRef.current?.focus()
        }}
        className="sr-only z-50 rounded-lg bg-signal px-4 py-2 font-semibold text-navy-950 focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        Aller au contenu
      </a>
      <header className="sticky top-0 z-40 border-b border-line bg-navy-950/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-6 gap-y-2 px-4 py-3">
          <NavLink to="/" className="flex items-center gap-2 font-semibold tracking-tight">
            <span className="flex size-8 items-center justify-center rounded-lg border border-line bg-navy-900 font-mono text-signal" aria-hidden="true">
              N
            </span>
            Parcours NSI
          </NavLink>
          <nav aria-label="Navigation principale" className="order-3 w-full overflow-x-auto sm:order-none sm:w-auto">
            <ul className="flex gap-1">
              {NAV.map(({ to, label, icon: Icon, end }) => (
                <li key={to}>
                  <NavLink
                    to={to}
                    end={end}
                    className={({ isActive }) =>
                      `flex items-center gap-2 whitespace-nowrap rounded-lg px-3 py-1.5 text-sm transition-colors ${
                        isActive ? 'bg-navy-800 text-fg shadow-[inset_0_-2px_0_var(--color-signal)]' : 'text-muted hover:bg-navy-900 hover:text-fg'
                      }`
                    }
                  >
                    <Icon className="size-4" aria-hidden="true" />
                    {label}
                  </NavLink>
                </li>
              ))}
            </ul>
          </nav>
          <p className="ml-auto flex items-center gap-2 text-sm" aria-label={`${xp} points d’expérience, niveau ${level}`}>
            <span className="chip border-xp/40 text-xp">
              <Sparkles className="size-3.5" aria-hidden="true" />
              {xp} XP
            </span>
            <span className="chip border-line text-muted">Niv. {level}</span>
          </p>
        </div>
      </header>
      {!persistent && (
        <p className="bg-warn/15 px-4 py-2 text-center text-sm text-warn" role="status">
          Ton navigateur bloque l’enregistrement local : ta progression sera perdue en fermant l’onglet. Pense à l’exporter (Réglages).
        </p>
      )}
      <main id="contenu" ref={mainRef} tabIndex={-1} className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 outline-none">
        <Outlet />
      </main>
      <footer className="border-t border-line px-4 py-6 text-center text-xs text-muted">
        Progression enregistrée uniquement dans ce navigateur · aucune donnée envoyée à un serveur
      </footer>
    </div>
  )
}
