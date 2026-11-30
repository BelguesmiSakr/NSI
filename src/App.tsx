import { HashRouter, Navigate, Route, Routes } from 'react-router-dom'
import { ProgressProvider } from './state/progress.tsx'
import { Layout } from './components/Layout.tsx'
import { DashboardPage } from './pages/DashboardPage.tsx'
import { PathPage } from './pages/PathPage.tsx'
import { StationPage } from './pages/StationPage.tsx'
import { DiagnosticPage } from './pages/DiagnosticPage.tsx'
import { SettingsPage } from './pages/SettingsPage.tsx'
import { NotFoundPage } from './pages/NotFoundPage.tsx'

export function App() {
  return (
    <ProgressProvider>
      <HashRouter>
        <Routes>
          <Route element={<Layout />}>
            <Route index element={<DashboardPage />} />
            <Route path="parcours" element={<PathPage />} />
            <Route path="station/:id" element={<StationPage />} />
            <Route path="station/:id/:section" element={<StationPage />} />
            <Route path="echauffement" element={<DiagnosticPage />} />
            <Route path="diagnostic" element={<Navigate to="/echauffement" replace />} />
            <Route path="reglages" element={<SettingsPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Route>
        </Routes>
      </HashRouter>
    </ProgressProvider>
  )
}
