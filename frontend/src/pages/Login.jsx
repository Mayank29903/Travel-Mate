import React from 'react'
import { Link } from 'react-router-dom'
import { Compass, MapPinned, Sparkles } from 'lucide-react'
import { Layout } from '../components/layout/Layout'
import { Card } from '../components/common/Card'
import { LoginForm } from '../components/auth/LoginForm'
import { Button } from '../components/common/Button'

export function Login() {
  return (
    <Layout>
      <div className="mx-auto grid w-full max-w-5xl gap-4 md:grid-cols-[1fr_1.1fr]">
        <Card className="hidden overflow-hidden border-0 bg-dark-900 p-0 text-white md:block">
          <div className="relative h-full min-h-[32rem] p-8">
            <div className="absolute -right-20 -top-20 h-52 w-52 rounded-full bg-primary-400/30 blur-3xl" />
            <div className="absolute -left-20 bottom-0 h-52 w-52 rounded-full bg-secondary-400/20 blur-3xl" />
            <div className="relative space-y-6">
              <p className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs">
                <Sparkles className="h-3.5 w-3.5" />
                Welcome back explorer
              </p>
              <h1 className="text-4xl font-extrabold leading-tight">
                Pick up your trip
                <br />
                exactly where you left off.
              </h1>
              <p className="max-w-sm text-sm text-slate-200">
                Your saved routes, custom POI picks, and generated day plans are one login away.
              </p>
              <div className="flex items-center gap-3 rounded-xl border border-white/20 bg-white/10 p-3 text-sm">
                <MapPinned className="h-5 w-5 text-secondary-300" />
                Live map routes and itinerary cards ready for sharing.
              </div>
            </div>
          </div>
        </Card>

        <Card className="space-y-5 border-dark-100 bg-white/95 p-6 shadow-xl shadow-dark-100/60 sm:p-8">
          <div className="space-y-2">
            <div className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-primary-500 text-white">
              <Compass className="h-5 w-5" />
            </div>
            <h1 className="text-2xl font-bold text-dark-900">Login</h1>
            <p className="text-sm text-dark-600">Access your itineraries and profile.</p>
          </div>
          <LoginForm />
          <div className="rounded-xl bg-dark-50 p-3">
            <p className="text-sm text-dark-600">
              New here?{' '}
              <Link className="font-semibold text-primary-600 hover:text-primary-700" to="/register">
                Create an account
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

export default Login
