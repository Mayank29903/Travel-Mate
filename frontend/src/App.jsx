import React from 'react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { Toaster, toast } from 'react-hot-toast'
import { AuthProvider } from './context/AuthContext'
import { ItineraryProvider } from './context/ItineraryContext'
import { ErrorBoundary } from './components/common/ErrorBoundary'
import { ProtectedRoute } from './components/layout/ProtectedRoute'
import {
  Home,
  ItineraryDetail,
  Login,
  MapView,
  NotFound,
  Planner,
  Profile,
  Register,
  SavedItineraries,
} from './pages'
import { KONAMI_SEQUENCE } from './utils/constants'

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      staleTime: 3 * 60 * 1000,
      retry: 1,
    },
  },
})

function AppShell() {
  const [partyMode, setPartyMode] = React.useState(false)
  const bufferRef = React.useRef([])

  React.useEffect(() => {
    const onKeyDown = (event) => {
      const normalizedKey = event.key.length === 1 ? event.key.toLowerCase() : event.key
      bufferRef.current = [...bufferRef.current, normalizedKey].slice(-KONAMI_SEQUENCE.length)
      const matches = KONAMI_SEQUENCE.every((key, index) => bufferRef.current[index] === key)
      if (matches) {
        setPartyMode(true)
        toast.success('Konami code unlocked: explorer mode enabled')
        window.setTimeout(() => setPartyMode(false), 4000)
      }
    }

    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  return (
    <div className={partyMode ? 'animate-pulse' : ''}>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/planner" element={<Planner />} />
        <Route path="/map" element={<MapView />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        <Route element={<ProtectedRoute />}>
          <Route path="/itineraries" element={<SavedItineraries />} />
          <Route path="/itinerary/:id" element={<ItineraryDetail />} />
          <Route path="/profile" element={<Profile />} />
        </Route>

        <Route path="/404" element={<NotFound />} />
        <Route path="*" element={<Navigate to="/404" replace />} />
      </Routes>
    </div>
  )
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <AuthProvider>
          <ItineraryProvider>
            <ErrorBoundary>
              <AppShell />
            </ErrorBoundary>
            <Toaster
              position="top-right"
              toastOptions={{
                duration: 3500,
                style: {
                  background: '#ffffff',
                  color: '#1e293b',
                  border: '1px solid #e2e8f0',
                },
              }}
            />
          </ItineraryProvider>
        </AuthProvider>
      </BrowserRouter>
    </QueryClientProvider>
  )
}
