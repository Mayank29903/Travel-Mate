import React from 'react'

export function Footer() {
  return (
    <footer className="relative z-10 border-t border-dark-100/60 bg-white/80 backdrop-blur">
      <div className="mx-auto flex w-full max-w-7xl flex-col items-start justify-between gap-2 px-4 py-4 text-sm text-dark-600 sm:flex-row sm:items-center sm:px-6 lg:px-8">
        <p className="font-medium">
          <span className="bg-gradient-to-r from-primary-700 to-secondary-700 bg-clip-text text-transparent">
            TravelMate
          </span>{' '}
          - AI Trip Planner
        </p>
        <p className="text-dark-500">{new Date().getFullYear()} All rights reserved.</p>
      </div>
    </footer>
  )
}

export default Footer
