import React from 'react'
import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { CheckCircle2, Compass, Map, Sparkles, Sun, TriangleAlert } from 'lucide-react'
import { Layout } from '../components/layout/Layout'
import { Button } from '../components/common/Button'
import { Card } from '../components/common/Card'
import { getBackendHealth } from '../services/systemService'
import { hasFrontendGoogleMapsKey } from '../utils/env'

const OrbScene = React.lazy(() => import('../components/effects/OrbScene'))

export function Home() {
  const healthQuery = useQuery({
    queryKey: ['backend-health'],
    queryFn: getBackendHealth,
    retry: 0,
    staleTime: 60 * 1000,
  })

  const frontendMapsReady = hasFrontendGoogleMapsKey()
  const backendOnline = healthQuery.isSuccess && healthQuery.data?.status === 'OK'
  const backendMapsReady = Boolean(healthQuery.data?.googleMapsConfigured)

  const highlights = [
    {
      title: 'AI ranking',
      text: 'Weighted scoring combines preference match, ratings, popularity, and distance.',
      accent: 'from-primary-500 to-primary-700',
    },
    {
      title: 'Live weather',
      text: 'See destination forecast while generating your itinerary and adjust plans quickly.',
      accent: 'from-secondary-400 to-secondary-600',
    },
    {
      title: 'Share-ready cards',
      text: 'Share day-by-day trip cards directly to social apps or copy clean text snippets.',
      accent: 'from-dark-500 to-dark-700',
    },
  ]

  return (
    <Layout>
      <section className="relative overflow-hidden rounded-[2rem] border border-dark-700/20 bg-gradient-to-br from-dark-900 via-primary-900 to-dark-800 p-6 text-white shadow-2xl shadow-dark-800/30 sm:p-10">
        <div className="absolute -right-14 -top-14 h-56 w-56 rounded-full bg-primary-300/30 blur-3xl" />
        <div className="absolute -left-16 bottom-0 h-56 w-56 rounded-full bg-secondary-300/20 blur-3xl" />
        <div className="relative grid items-center gap-8 lg:grid-cols-[1.15fr_0.85fr]">
          <div className="mx-auto max-w-3xl text-center lg:mx-0 lg:text-left">
            <p className="reveal-up inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-3 py-1 text-xs font-semibold text-primary-100 shadow-sm backdrop-blur">
              <Sparkles className="h-3.5 w-3.5" />
              AI Travel Planner
            </p>
            <h1 className="reveal-up-delay-1 mt-4 text-3xl font-extrabold tracking-tight text-white sm:text-6xl">
              Build your next trip with smart routes and live map guidance
            </h1>
            <p className="reveal-up-delay-2 mx-auto mt-4 max-w-2xl text-base text-primary-100 lg:mx-0">
              TravelMate ranks places by your interests, optimizes daily routes, and gives you a
              downloadable itinerary in minutes.
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3 lg:justify-start">
              <Link to="/planner">
                <Button
                  size="lg"
                  className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-secondary-400 to-secondary-500 px-8 py-6 text-base text-dark-900 hover:from-secondary-500 hover:to-secondary-600"
                >
                  <Compass className="h-4 w-4" />
                  Start planning
                </Button>
              </Link>
              <Link to="/itineraries">
                <Button
                  variant="outline"
                  size="lg"
                  className="inline-flex items-center gap-2 rounded-full border-white/40 bg-white/10 px-8 py-6 text-base text-white hover:bg-white/20"
                >
                  <Map className="h-4 w-4" />
                  Saved itineraries
                </Button>
              </Link>
            </div>
            <div className="mt-6 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs text-primary-100">
              <span className="h-2 w-2 rounded-full bg-emerald-300" />
              Confetti, weather, share cards, and AI POI ranking included
            </div>
          </div>

          <div className="float-soft glow-soft relative hidden min-h-[330px] overflow-hidden rounded-3xl border border-white/20 bg-white/5 backdrop-blur md:block">
            <React.Suspense fallback={null}>
              <OrbScene
                variant="hero"
                speed={0.0021}
                particleCount={180}
                className="opacity-85"
                primaryColor="#7aa1b8"
                secondaryColor="#c3a563"
              />
            </React.Suspense>
            <div className="absolute left-4 top-4 rounded-full border border-white/25 bg-dark-900/40 px-3 py-1 text-xs text-primary-100">
              Three.js orbit lab
            </div>
            <div className="absolute bottom-4 left-4 max-w-[16rem] rounded-2xl border border-white/20 bg-dark-900/45 px-3 py-2 text-xs text-slate-200">
              Move your cursor to bend the orbit and satellites in real time.
            </div>
            <div className="absolute bottom-4 right-4 rounded-full border border-white/25 bg-white/10 px-3 py-1 text-xs text-primary-100">
              Interactive fun
            </div>
          </div>
        </div>
      </section>

      <section className="mt-6 reveal-up">
        <Card hover={false} className="border-dark-100 bg-white/95">
          <h2 className="text-sm font-semibold text-dark-900">Live setup status</h2>
          <p className="mt-1 text-sm text-dark-600">
            This tells you why map/places are in demo mode when keys or backend are missing.
          </p>
          <div className="mt-4 grid grid-cols-1 gap-2 md:grid-cols-3">
            <div
              className={`rounded-xl border p-3 text-sm ${
                frontendMapsReady
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
                  : 'border-amber-200 bg-amber-50 text-amber-900'
              }`}
            >
              <p className="font-semibold">Frontend Maps Key</p>
              <p className="mt-1">{frontendMapsReady ? 'Configured' : 'Missing or placeholder'}</p>
            </div>
            <div
              className={`rounded-xl border p-3 text-sm ${
                backendOnline
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
                  : 'border-rose-200 bg-rose-50 text-rose-800'
              }`}
            >
              <p className="font-semibold">Backend API</p>
              <p className="mt-1">{backendOnline ? 'Connected' : 'Not reachable on localhost:5000'}</p>
            </div>
            <div
              className={`rounded-xl border p-3 text-sm ${
                backendMapsReady
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
                  : 'border-amber-200 bg-amber-50 text-amber-900'
              }`}
            >
              <p className="font-semibold">Backend Google Key</p>
              <p className="mt-1">{backendMapsReady ? 'Configured' : 'Using demo fallback data'}</p>
            </div>
          </div>
          {!backendOnline || !frontendMapsReady ? (
            <div className="mt-4 inline-flex items-center gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-900">
              <TriangleAlert className="h-4 w-4" />
              Add real keys in `.env` files and start backend for live routes and place search.
            </div>
          ) : (
            <div className="mt-4 inline-flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs text-emerald-900">
              <CheckCircle2 className="h-4 w-4" />
              Live mode is ready.
            </div>
          )}
        </Card>
      </section>

      <section className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-3">
        {highlights.map((item) => (
          <Card key={item.title} className="group reveal-up overflow-hidden p-0">
            <div className={`h-2 bg-gradient-to-r ${item.accent}`} />
            <div className="p-5">
              <h2 className="text-lg font-semibold text-dark-900">{item.title}</h2>
              <p className="mt-2 text-sm text-dark-600">{item.text}</p>
            </div>
          </Card>
        ))}
      </section>

      <section className="reveal-up mt-8 rounded-2xl border border-dark-100 bg-gradient-to-r from-white to-primary-50/40 p-5 shadow-sm">
        <h3 className="flex items-center gap-2 text-base font-semibold text-dark-900">
          <Sun className="h-4 w-4 text-secondary-600" />
          Bonus features enabled
        </h3>
        <p className="mt-2 text-sm text-dark-600">
          Confetti on itinerary generation, Konami code easter egg, travel-themed loading motion,
          and avatar customization are available in the app.
        </p>
      </section>
    </Layout>
  )
}

export default Home
