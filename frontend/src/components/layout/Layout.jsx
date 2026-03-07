import React from 'react'
import { Header } from './Header'
import { Footer } from './Footer'

export function Layout({ children }) {
  return (
    <div className="relative flex min-h-screen flex-col overflow-hidden bg-gradient-to-b from-primary-50/70 via-white to-secondary-50/30">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_20%_0%,rgba(63,123,159,0.12),transparent_38%),radial-gradient(circle_at_90%_5%,rgba(180,131,46,0.12),transparent_30%)]" />
      <div className="pointer-events-none absolute -left-28 top-24 h-80 w-80 rounded-full bg-primary-300/20 blur-3xl" />
      <div className="pointer-events-none absolute -right-24 top-36 h-72 w-72 rounded-full bg-secondary-300/20 blur-3xl" />
      <div className="pointer-events-none absolute left-1/2 top-0 h-56 w-[40rem] -translate-x-1/2 rounded-full bg-white/80 blur-3xl" />
      <Header />
      <main className="relative z-10 mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8">
        {children}
      </main>
      <Footer />
    </div>
  )
}

export default Layout
