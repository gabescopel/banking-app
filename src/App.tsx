import { Navigate, Route, Routes } from 'react-router-dom'
import { ROUTES, ROUTE_SEGMENTS } from '@/constants'
import { AppLayout } from '@/components/layout/app-layout'
import { ProtectedRoute } from '@/components/routing/protected-route'
import { DashboardPage } from '@/pages/dashboard-page'
import { LoginPage } from '@/pages/login-page'
import { RegisterPage } from '@/pages/register-page'
import { TransferPage } from '@/pages/transfer-page'

export function App() {
  return (
    <Routes>
      <Route path={ROUTES.login} element={<LoginPage />} />
      <Route path={ROUTES.register} element={<RegisterPage />} />
      <Route
        path={ROUTES.home}
        element={
          <ProtectedRoute>
            <AppLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<DashboardPage />} />
        <Route path={ROUTE_SEGMENTS.transfer} element={<TransferPage />} />
      </Route>
      <Route path='*' element={<Navigate to={ROUTES.home} replace />} />
    </Routes>
  )
}
