import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom'

import {
  Orbit,
  Compass,
  Users,
  ChevronDown,
  UserRound,
  LogOut,
} from 'lucide-react'

import { useAuth } from '../../context/AuthContext'

const API_URL = import.meta.env.VITE_API_URL

const navLinks = [
  { name: 'Explore', path: '/explore', icon: Compass },
  { name: 'My Communities', path: '/my-communities', icon: Users },
]

interface ProfileData {
  name: string
  username: string
  avatarImage: string
}

const defaultProfile: ProfileData = {
  name: '',
  username: '',
  avatarImage: '',
}

function Navigation() {
  const [profileMenuOpen, setProfileMenuOpen] = useState(false)
  const [profile, setProfile] = useState<ProfileData>(defaultProfile)

  const { user, isAuthenticated, logout } = useAuth()

  const navigate = useNavigate()
  const location = useLocation()

  // Fetch the latest profile directly from the backend.
  const fetchProfile = async () => {
    if (!isAuthenticated) {
      setProfile(defaultProfile)
      return
    }

    try {
      const response = await fetch(`${API_URL}/profile`, {
        method: 'GET',
        credentials: 'include',
      })

      if (!response.ok) {
        throw new Error('Unable to fetch profile.')
      }

      const data = await response.json()
      const serverProfile = data.profile

      if (serverProfile) {
        setProfile({
          name: serverProfile.name || '',
          username: serverProfile.username || '',
          avatarImage: serverProfile.avatarImage || '',
        })
      }
    } catch (error) {
      console.error('Failed to fetch navbar profile:', error)
    }
  }

  // Fetch profile after login and whenever the route changes.
  useEffect(() => {
    fetchProfile()
  }, [isAuthenticated, location.pathname])

  // Listen for profile/avatar updates while the app is open.
  useEffect(() => {
    const handleProfileUpdate = () => {
      fetchProfile()
    }

    window.addEventListener('circleUpProfileUpdated', handleProfileUpdate)

    return () => {
      window.removeEventListener(
        'circleUpProfileUpdated',
        handleProfileUpdate,
      )
    }
  }, [isAuthenticated])

  // Close dropdown when authentication changes.
  useEffect(() => {
    setProfileMenuOpen(false)
  }, [isAuthenticated])

  const displayName =
    profile.name || user?.name || 'User'

  const displayEmail = user?.email || ''

  const avatarImage = profile.avatarImage || ''

  const avatarInitials = displayName
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('')

  // Logout
  const handleLogout = async () => {
    setProfileMenuOpen(false)

    try {
      await logout()
      setProfile(defaultProfile)
    } catch (error) {
      console.error('Logout failed:', error)
    } finally {
      navigate('/login', { replace: true })
    }
  }

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-surface/90 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-5">

        {/* Logo */}
        <Link to="/" className="flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-white">
            <Orbit size={22} />
          </div>

          <span className="text-xl font-extrabold tracking-tight text-text">
            Circle<span className="text-primary">Up</span>
          </span>
        </Link>

        {/* Navigation Links */}
        <nav className="hidden items-center gap-2 md:flex">
          {navLinks.map((item) => {
            const Icon = item.icon

            return (
              <NavLink
                key={item.path}
                to={item.path}
                className={({ isActive }) =>
                  `flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-medium transition ${
                    isActive
                      ? 'bg-primary/10 text-primary'
                      : 'text-muted hover:bg-app-bg hover:text-text'
                  }`
                }
              >
                <Icon size={18} />
                {item.name}
              </NavLink>
            )
          })}
        </nav>

        {/* Right Actions */}
        <div className="flex items-center gap-3">

          {/* Guest Actions */}
          {!isAuthenticated && (
            <>
              <Link
                to="/login"
                className="hidden items-center rounded-xl px-4 py-2 text-sm font-semibold text-text transition hover:bg-app-bg sm:flex"
              >
                Login
              </Link>

              <Link
                to="/signup"
                className="hidden rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-primary-hover sm:block"
              >
                Join CircleUp
              </Link>
            </>
          )}

          {/* Authenticated User Profile */}
          {isAuthenticated && user && (
            <div className="relative">

              <button
                type="button"
                onClick={() => setProfileMenuOpen(!profileMenuOpen)}
                aria-label="Open profile menu"
                aria-expanded={profileMenuOpen}
                className={`flex items-center gap-2 rounded-xl border px-2 py-1.5 transition ${
                  profileMenuOpen
                    ? 'border-primary/30 bg-primary/5'
                    : 'border-border hover:bg-app-bg'
                }`}
              >

                {/* Profile Avatar */}
                <div className="flex h-9 w-9 items-center justify-center overflow-hidden rounded-xl bg-gradient-to-br from-violet-500 to-indigo-600 text-sm font-bold text-white shadow-sm">
                  {avatarImage ? (
                    <img
                      src={avatarImage}
                      alt={displayName}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    avatarInitials
                  )}
                </div>

                <div className="hidden text-left sm:block">
                  <p className="max-w-28 truncate text-sm font-semibold text-text">
                    {displayName}
                  </p>

                  <p className="text-[11px] text-muted">
                    My Account
                  </p>
                </div>

                <ChevronDown
                  size={15}
                  className={`hidden text-muted transition-transform sm:block ${
                    profileMenuOpen ? 'rotate-180' : ''
                  }`}
                />

              </button>

              {/* Dropdown Menu */}
              {profileMenuOpen && (
                <div className="absolute right-0 top-full mt-3 w-60 overflow-hidden rounded-2xl border border-border bg-surface p-2 shadow-xl shadow-black/10">

                  {/* User Information */}
                  <div className="flex items-center gap-3 border-b border-border px-3 py-3">

                    <div className="flex h-10 w-10 items-center justify-center overflow-hidden rounded-xl bg-gradient-to-br from-violet-500 to-indigo-600 text-sm font-bold text-white">
                      {avatarImage ? (
                        <img
                          src={avatarImage}
                          alt={displayName}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        avatarInitials
                      )}
                    </div>

                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-text">
                        {displayName}
                      </p>

                      <p className="truncate text-xs text-muted">
                        {displayEmail}
                      </p>
                    </div>

                  </div>

                  {/* My Profile */}
                  <Link
                    to="/profile"
                    onClick={() => setProfileMenuOpen(false)}
                    className="mt-2 flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium text-text transition hover:bg-primary/10 hover:text-primary"
                  >
                    <UserRound size={18} />
                    My Profile
                  </Link>

                  {/* Logout */}
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium text-red-500 transition hover:bg-red-50"
                  >
                    <LogOut size={18} />
                    Logout
                  </button>

                </div>
              )}

            </div>
          )}

        </div>
      </div>
    </header>
  )
}

export default Navigation