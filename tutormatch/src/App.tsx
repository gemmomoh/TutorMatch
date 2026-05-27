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
import ProfilePage from './pages/ProfilePage'
import FundWalletPage from './pages/FundWalletPage'
import PayPage from './pages/PayPage'
import TutorDashboardPage from './pages/TutorDashboardPage'
import BookingsPage from './pages/BookingsPage'
import TutorPublicProfilePage from './pages/TutorPublicProfilePage'
import LessonPage from './pages/LessonPage'
import AdminPage from './pages/AdminPage'
import MessagesPage from './pages/MessagesPage'
import TransactionHistoryPage from './pages/TransactionHistoryPage'
import './App.css'

function RootRedirect() {
  const { user, loading } = useAuth()
  if (loading) return <div style={{ minHeight: 'calc(100vh - 68px)' }} />
  return user ? <Navigate to="/dashboard" replace /> : <HomePage />
}

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth()
  if (loading) return <div style={{ minHeight: 'calc(100vh - 68px)' }} />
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
            <Route path="profile" element={
              <ProtectedRoute><ProfilePage /></ProtectedRoute>
            } />
            <Route path="become-tutor" element={
              <ProtectedRoute><BecomeTutorPage /></ProtectedRoute>
            } />
            <Route path="fund-wallet" element={
              <ProtectedRoute><FundWalletPage /></ProtectedRoute>
            } />
            <Route path="pay" element={
              <ProtectedRoute><PayPage /></ProtectedRoute>
            } />
            <Route path="tutor/dashboard" element={
              <ProtectedRoute><TutorDashboardPage /></ProtectedRoute>
            } />
            <Route path="bookings" element={
              <ProtectedRoute><BookingsPage /></ProtectedRoute>
            } />
            <Route path="messages" element={
              <ProtectedRoute><MessagesPage /></ProtectedRoute>
            } />
            <Route path="transactions" element={
              <ProtectedRoute><TransactionHistoryPage /></ProtectedRoute>
            } />
            <Route path="tutor/:uid" element={<TutorPublicProfilePage />} />
            <Route path="lesson/:id" element={<LessonPage />} />
            <Route path="admin" element={<AdminPage />} />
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
