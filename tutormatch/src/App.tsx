import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider } from './contexts/AuthContext'
import { useAuth } from './contexts/AuthContext'
import Layout from './layouts/Layout'
import HomePage from './pages/HomePage'
import DashboardPage from './pages/DashboardPage'
import CategoryPage from './pages/CategoryPage'
import TutorProfilePage from './pages/TutorProfilePage'
import AuthPage from './pages/AuthPage'
import BecomeTutorPage from './pages/BecomeTutorPage'
import './App.css'

function RootRedirect() {
  const { user, loading } = useAuth()
  if (loading) return null
  return user ? <Navigate to="/dashboard" replace /> : <HomePage />
}

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth()
  if (loading) return null
  return user ? <>{children}</> : <Navigate to="/login" replace />
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<Layout />}>
            <Route index element={<RootRedirect />} />
            <Route path="dashboard" element={
              <ProtectedRoute><DashboardPage /></ProtectedRoute>
            } />
            <Route path="become-tutor" element={
              <ProtectedRoute><BecomeTutorPage /></ProtectedRoute>
            } />
            <Route path="subjects/:categorySlug" element={<CategoryPage />} />
            <Route path="subjects/:categorySlug/:tutorSlug" element={<TutorProfilePage />} />
          </Route>
          <Route path="login" element={<AuthPage mode="login" />} />
          <Route path="signup" element={<AuthPage mode="signup" />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}
