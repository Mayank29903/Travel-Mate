import React from 'react'
import { Link } from 'react-router-dom'
import { Compass, PlaneTakeoff, Sparkles } from 'lucide-react'
import { Layout } from '../components/layout/Layout'
import { Card } from '../components/common/Card'
import { RegisterForm } from '../components/auth/RegisterForm'
import { Button } from '../components/common/Button'

const OrbScene = React.lazy(() => import('../components/effects/OrbScene'))

export function Register() {
  return (
    <Layout>
      <div className="mx-auto grid w-full max-w-5xl gap-4 md:grid-cols-[1fr_1.1fr]">
        <Card className="reveal-up overflow-hidden border-primary-200/60 bg-gradient-to-br from-primary-800 via-primary-900 to-dark-900 p-4 text-white md:hidden">
          <p className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs">
            <Sparkles className="h-3.5 w-3.5" />
            Build unforgettable journeys
          </p>
          <p className="mt-3 text-sm text-primary-100">
            Create your profile and start generating AI-powered itineraries in minutes.
          </p>
        </Card>

        <Card className="hidden overflow-hidden border-0 bg-gradient-to-br from-primary-800 via-primary-900 to-dark-900 p-0 text-white md:block">
          <React.Suspense fallback={null}>
            <OrbScene
              variant="auth"
              primaryColor="#7aa1b8"
              secondaryColor="#c3a563"
              speed={0.0018}
              particleCount={150}
              className="opacity-80"
            />
          </React.Suspense>
          <div className="relative h-full min-h-[32rem] p-8">
            <div className="absolute -right-20 -top-20 h-52 w-52 rounded-full bg-white/15 blur-3xl" />
            <div className="absolute -left-20 bottom-0 h-52 w-52 rounded-full bg-secondary-300/15 blur-3xl" />
            <div className="relative space-y-6">
              <p className="reveal-up inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs">
                <Sparkles className="h-3.5 w-3.5" />
                Build unforgettable journeys
              </p>
              <h1 className="reveal-up-delay-1 text-4xl font-extrabold leading-tight">
                Create an account
                <br />
                and launch your first route.
              </h1>
              <p className="reveal-up-delay-2 max-w-sm text-sm text-slate-100">
                Personalized places, optimized daily plans, downloadable PDFs, and one-click share
                cards.
              </p>
              <div className="flex items-center gap-3 rounded-xl border border-white/20 bg-white/10 p-3 text-sm">
                <PlaneTakeoff className="h-5 w-5 text-secondary-200" />
                Generate a complete itinerary in minutes.
              </div>
              <div className="inline-flex rounded-full border border-white/20 bg-dark-900/40 px-3 py-1 text-xs text-slate-200">
                Subtle Three.js background enabled
              </div>
            </div>
          </div>
        </Card>

        <Card className="reveal-up-delay-1 space-y-5 border-dark-100 bg-white/95 p-6 shadow-xl shadow-dark-100/60 sm:p-8">
          <div className="space-y-2">
            <div className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-secondary-500 text-dark-900">
              <Compass className="h-5 w-5" />
            </div>
            <h1 className="text-2xl font-bold text-dark-900">Create account</h1>
            <p className="text-sm text-dark-600">Start planning, saving, and sharing trips.</p>
          </div>
          <RegisterForm />
          <div className="rounded-xl bg-dark-50 p-3">
            <p className="text-sm text-dark-600">
              Already registered?{' '}
              <Link className="font-semibold text-primary-600 hover:text-primary-700" to="/login">
                Login
              </Link>
            </p>
          </div>
          <Link to="/">
            <Button variant="ghost" className="w-full">
              Back to home
            </Button>
          </Link>
        </Card>
      </div>
    </Layout>
  )
}

export default Register
