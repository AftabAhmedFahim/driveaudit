import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import { DrivesProvider } from './context/DrivesContext'
import ProtectedRoute from './components/ProtectedRoute'
import Landing from './pages/Landing'
import AuthPage from './pages/AuthPage'
import Dashboard from './pages/Dashboard'
import OAuthCallback from './pages/OAuthCallback'
import Privacy from './pages/Privacy'

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <DrivesProvider>
          <Routes>
            <Route path="/" element={<Landing />} />
            <Route path="/login" element={<AuthPage mode="login" />} />
            <Route path="/signup" element={<AuthPage mode="signup" />} />
            <Route path="/privacy" element={<Privacy />} />
            <Route path="/oauth/callback" element={
              <ProtectedRoute><OAuthCallback /></ProtectedRoute>
            } />
            <Route path="/dashboard" element={
              <ProtectedRoute><Dashboard /></ProtectedRoute>
            } />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </DrivesProvider>
      </AuthProvider>
    </BrowserRouter>
  )
}
