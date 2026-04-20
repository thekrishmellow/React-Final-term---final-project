import { useState, useEffect } from 'react'
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import { supabase } from './api/supabase'
import Home from './pages/Home'
import ModelDetail from './pages/ModelDetail'
import ModelComparator from './pages/ModelComparator'
import Learning from './pages/Learning'
import AuthPage from './pages/AuthPage'
import ErrorBoundary from './components/common/ErrorBoundary'
import NotFound from './components/common/NotFound'
import CursorGlow from './components/common/CursorGlow'
import { useLocation } from 'react-router-dom'
import { Loader2 } from 'lucide-react'

// Scroll-to-top on route change
function ScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])
  return null
}

function App() {
  const [session, setSession] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // Get initial session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session)
      setLoading(false)
    })

    // Listen for auth state changes
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session)
    })

    return () => subscription.unsubscribe()
  }, [])

  if (loading) {
    return (
      <div className="min-h-screen bg-[#000000] flex flex-col items-center justify-center">
        <Loader2 className="w-10 h-10 text-emerald-500 animate-spin mb-4" />
        <p className="text-textSecondary font-medium animate-pulse">Initializing Application...</p>
      </div>
    )
  }

  // If no session, enforce the Auth split-screen page
  if (!session) {
    return (
      <ErrorBoundary>
        <CursorGlow />
        <AuthPage />
      </ErrorBoundary>
    )
  }

  // Application Routes (Authenticated)
  return (
    <ErrorBoundary>
      <Router>
        <ScrollToTop />
        <CursorGlow />
        <div className="relative z-10 min-h-screen bg-background text-textPrimary selection:bg-primary/30 selection:text-white">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/model/:id" element={<ModelDetail />} />
            <Route path="/compare" element={<ModelComparator />} />
            <Route path="/learning" element={<Learning />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </div>
      </Router>
    </ErrorBoundary>
  )
}

export default App
