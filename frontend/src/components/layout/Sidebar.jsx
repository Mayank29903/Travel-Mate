import React from 'react'
import { Link } from 'react-router-dom'
import { CalendarDays, House, Map, User } from 'lucide-react'

const items = [
  { to: '/', label: 'Home', icon: House },
  { to: '/planner', label: 'Planner', icon: Map },
  { to: '/itineraries', label: 'Saved Trips', icon: CalendarDays },
  { to: '/profile', label: 'Profile', icon: User },
]

export function Sidebar() {
  return (
    <aside className="hidden w-64 shrink-0 rounded-2xl border border-dark-100 bg-white p-3 lg:block">
      <nav className="space-y-1" aria-label="Sidebar">
        {items.map((item) => {
          const Icon = item.icon
          return (
            <Link
              key={item.to}
              to={item.to}
              className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-dark-700 transition hover:bg-dark-100"
            >
              <Icon className="h-4 w-4 text-primary-600" />
              {item.label}
            </Link>
          )
        })}
      </nav>
    </aside>
  )
}

export default Sidebar
