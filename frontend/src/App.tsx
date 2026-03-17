import { Navigate, Route, Routes } from 'react-router-dom'
import { AppLayout } from './components/layout/AppLayout'
import { ProtectedRoute } from './components/layout/ProtectedRoute'
import { DashboardCreatePage } from './pages/DashboardCreatePage'
import { DashboardEditorPage } from './pages/DashboardEditorPage'
import { DashboardsPage } from './pages/DashboardsPage'
import { DatasourceCreatePage } from './pages/DatasourceCreatePage'
import { DatasourcesPage } from './pages/DatasourcesPage'
import { LoginPage } from './pages/LoginPage'
import { PanelEditPage } from './pages/PanelEditPage'
import { PanelsPage } from './pages/PanelsPage'
import { QueryEditorPage } from './pages/QueryEditorPage'
import { UserSettingsPage } from './pages/UserSettingsPage'

function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />

      <Route element={<ProtectedRoute />}>
        <Route element={<AppLayout />}>
          <Route path="/" element={<Navigate to="/dashboards" replace />} />
          <Route path="/datasources" element={<DatasourcesPage />} />
          <Route path="/datasources/new" element={<DatasourceCreatePage />} />
          <Route path="/panels" element={<PanelsPage />} />
          <Route path="/panels/new" element={<QueryEditorPage />} />
          <Route path="/panels/:id/edit" element={<PanelEditPage />} />
          <Route path="/query" element={<Navigate to="/panels/new" replace />} />
          <Route path="/dashboards" element={<DashboardsPage />} />
          <Route path="/dashboards/new" element={<DashboardCreatePage />} />
          <Route path="/dashboards/:id" element={<DashboardEditorPage />} />
          <Route path="/settings" element={<UserSettingsPage />} />
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

export default App
