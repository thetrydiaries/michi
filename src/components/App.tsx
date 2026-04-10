import { lazy, Suspense, useState } from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import AuthScreen from './Auth/AuthScreen'
import FeedScreen from './Feed/FeedScreen'
import { useAuth } from '../hooks/useAuth'

const AddSheet = lazy(() => import('./Add/AddSheet'))
const DetailView = lazy(() => import('./Detail/DetailView'))

export default function App() {
  // ============ TEST MODE (DELETE BEFORE PRODUCTION) ============
  const TEST_MODE = false
  // ============ END TEST MODE ============

  const { session: realSession, loading: realLoading } = useAuth()
  
  // Use test session if TEST_MODE is on, otherwise use real auth
  const session = TEST_MODE ? { user: { id: 'test-123', email: 'test@example.com' } } : realSession
  const loading = TEST_MODE ? false : realLoading
  
  const [addOpen, setAddOpen] = useState(false)

  if (loading) {
    return (
      <div className="app-container" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '100dvh' }}>
        <span style={{ fontFamily: '"Playfair Display", serif', fontSize: 28, color: '#2C4A3E' }}>
          michi
        </span>
      </div>
    )
  }

  return (
    <BrowserRouter>
      <div className="app-container">
        <Suspense fallback={
          <div style={{ minHeight: '100dvh', backgroundColor: '#FAF6EE', display: 'flex',
            alignItems: 'center', justifyContent: 'center' }}>
            <span style={{ fontFamily: '"Playfair Display", serif', fontSize: 28, color: '#2C4A3E' }}>
              michi
            </span>
          </div>
        }>
          <Routes>
            <Route
              path="/"
              element={session
                ? <FeedScreen onAddOpen={() => setAddOpen(true)} />
                : <Navigate to="/auth" replace />}
            />
            <Route
              path="/auth"
              element={session ? <Navigate to="/" replace /> : <AuthScreen />}
            />
            <Route
              path="/item/:id"
              element={session ? <DetailView /> : <Navigate to="/auth" replace />}
            />
          </Routes>
          <AddSheet isOpen={addOpen} onClose={() => setAddOpen(false)} />
        </Suspense>
      </div>
    </BrowserRouter>
  )
}
