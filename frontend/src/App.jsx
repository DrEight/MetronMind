import { Routes, Route, Navigate } from 'react-router-dom'
import { useAuthStore } from './store/authStore'

import Layout              from './components/Layout/Layout'
import ProtectedRoute      from './components/ProtectedRoute/ProtectedRoute'

import LoginPage           from './pages/Login/LoginPage'
import AdminDashboardPage  from './pages/AdminDashboard/AdminDashboardPage'
import ManagerDashboardPage from './pages/ManagerDashboard/ManagerDashboardPage'
import AssessmentDetailPage from './pages/AssessmentDetail/AssessmentDetailPage'
import ResultsPage         from './pages/Results/ResultsPage'
import QuestionnairePage   from './pages/Questionnaire/QuestionnairePage'
import DashboardPage       from './pages/Dashboard/DashboardPage'

/** Smart root redirect: send the user to their dashboard or to login. */
function RootRedirect() {
  const user = useAuthStore((state) => state.user)
  const accessToken = useAuthStore((state) => state.accessToken)
  if (!accessToken || !user) return <Navigate to="/login" replace />
  if (['admin', 'manager'].includes(user.role)) return <Navigate to="/dashboard" replace />
  return <Navigate to="/login" replace />
}

export default function App() {
  return (
    <Routes>
      {/* Public routes */}
      <Route path="/login"      element={<LoginPage />} />
      <Route path="/assessment" element={<QuestionnairePage />} />
      <Route path="/assessment/results" element={<ResultsPage candidate />} />

      {/* Root redirect */}
      <Route path="/" element={<RootRedirect />} />

      {/* Protected routes (wrapped in Layout with navbar + sidebar) */}
      <Route
        element={
          <ProtectedRoute>
            <Layout />
          </ProtectedRoute>
        }
      >
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/test" element={<QuestionnairePage selfMode />} />
        <Route path="/results/:id" element={<ResultsPage />} />
        {/* Admin */}
        <Route
          path="/admin"
          element={
            <ProtectedRoute requiredRole="admin">
              <AdminDashboardPage />
            </ProtectedRoute>
          }
        />

        {/* Manager */}
        <Route
          path="/manager"
          element={
            <ProtectedRoute requiredRole="manager">
              <ManagerDashboardPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/manager/assessments/:id"
          element={
            <AssessmentDetailPage />
          }
        />
        <Route
          path="/manager/results/:id"
          element={
            <ResultsPage />
          }
        />
      </Route>

      {/* Catch-all */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
