import { Suspense, lazy } from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import { DrivesProvider } from './context/DrivesContext'
import ProtectedRoute from './components/ProtectedRoute'

import Landing from './pages/Landing'
const AuthPage      = lazy(() => import('./pages/AuthPage'))
const Dashboard     = lazy(() => import('./pages/Dashboard'))
const OAuthCallback = lazy(() => import('./pages/OAuthCallback'))
const Privacy       = lazy(() => import('./pages/Privacy'))

function PageFallback() {
  return (
    <div className="w-full min-h-screen bg-[#0a0f0d] flex items-center justify-center">
      <div className="w-6 h-6 rounded-full border-2 border-[#3db274] border-t-transparent animate-spin" />
    </div>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <DrivesProvider>
          <Suspense fallback={<PageFallback />}>
            <Routes>
              <Route path="/" element={<Landing />} />
              <Route path="/login"   element={<AuthPage mode="login" />} />
              <Route path="/signup"  element={<AuthPage mode="signup" />} />
              <Route path="/privacy" element={<Privacy />} />
              <Route path="/oauth/callback" element={
                <ProtectedRoute><OAuthCallback /></ProtectedRoute>
              } />
              <Route path="/dashboard" element={
                <ProtectedRoute><Dashboard /></ProtectedRoute>
              } />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </Suspense>
        </DrivesProvider>
      </AuthProvider>
    </BrowserRouter>
  )
}
