import React from 'react'
import { Link, NavLink } from 'react-router-dom'
import { Compass, LogOut, UserCircle2 } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { Button } from '../common/Button'

const navItemClass = ({ isActive }) =>
  `rounded-full px-3 py-2 text-sm font-medium transition ${
    isActive
      ? 'bg-gradient-to-r from-primary-500 to-primary-600 text-white shadow-sm'
      : 'text-dark-700 hover:bg-white hover:text-dark-900'
  }`

export function Header() {
  const { isAuthenticated, user, logout } = useAuth()
  const [logoBroken, setLogoBroken] = React.useState(false)

  return (
    <header className="sticky top-0 z-30 border-b border-dark-100/60 bg-white/75 backdrop-blur-xl">
      <div className="mx-auto flex h-16 w-full max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link to="/" className="inline-flex items-center gap-2 text-dark-900">
          <span className="inline-flex h-10 w-10 items-center justify-center overflow-hidden rounded-2xl bg-gradient-to-br from-primary-500 to-secondary-400 shadow-sm ring-1 ring-primary-200 transition-transform hover:scale-105">
            {logoBroken ? (
              <span className="text-xs font-bold text-dark-900">TM</span>
            ) : (
              <img
                src="/brand-mark.svg"
                alt="TravelMate logo"
                className="h-10 w-10"
                onError={() => setLogoBroken(true)}
              />
            )}
          </span>
          <span className="text-lg font-bold tracking-tight">TravelMate</span>
        </Link>

        <nav
          className="hidden items-center gap-1 rounded-full border border-dark-100/70 bg-white/90 p-1 shadow-sm md:flex"
          aria-label="Primary"
        >
          <NavLink to="/" className={navItemClass}>
            Home
          </NavLink>
          <NavLink to="/planner" className={navItemClass}>
            Planner
          </NavLink>
          <NavLink to="/itineraries" className={navItemClass}>
            Saved
          </NavLink>
          <NavLink to="/profile" className={navItemClass}>
            Profile
          </NavLink>
        </nav>

        <div className="flex items-center gap-2">
          {isAuthenticated ? (
            <>
              <span className="hidden text-sm font-medium text-dark-600 sm:inline">
                {user?.name || user?.email || 'Traveler'}
              </span>
              <Button
                variant="outline"
                size="sm"
                onClick={logout}
                className="inline-flex items-center gap-1"
              >
                <LogOut className="h-4 w-4" />
                Logout
              </Button>
            </>
          ) : (
            <>
              <Link to="/login">
                <Button variant="ghost" size="sm" className="inline-flex items-center gap-1">
                  <UserCircle2 className="h-4 w-4" />
                  Login
                </Button>
              </Link>
              <Link to="/register">
                <Button
                  size="sm"
                  className="inline-flex items-center gap-1 rounded-full bg-gradient-to-r from-secondary-400 to-secondary-500 px-4 text-dark-900 hover:from-secondary-500 hover:to-secondary-600"
                >
                  <Compass className="h-4 w-4" />
                  Join
                </Button>
              </Link>
            </>
          )}
        </div>
      </div>
      <div className="mx-auto flex w-full max-w-7xl items-center gap-2 overflow-x-auto px-4 pb-3 md:hidden sm:px-6 lg:px-8">
        <NavLink to="/" className={navItemClass}>
          Home
        </NavLink>
        <NavLink to="/planner" className={navItemClass}>
          Planner
        </NavLink>
        <NavLink to="/itineraries" className={navItemClass}>
          Saved
        </NavLink>
        <NavLink to="/profile" className={navItemClass}>
          Profile
        </NavLink>
      </div>
    </header>
  )
}

export default Header
