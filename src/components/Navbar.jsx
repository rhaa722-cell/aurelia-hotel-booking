import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useAuthStore } from '../store/authStore'
import { useThemeStore } from '../store/themeStore'
import { toast } from '../store/toastStore'

const links = [
  { to: '/', label: 'Rooms', roles: null },
  { to: '/my-bookings', label: 'My bookings', roles: ['guest'] },
  { to: '/reception', label: 'Reception', roles: ['receptionist', 'admin'] },
  { to: '/admin', label: 'Analytics', roles: ['admin'] },
]

const linkClass = ({ isActive }) =>
  `text-sm ${
    isActive
      ? 'font-medium text-brand dark:text-brass'
      : 'text-stone-600 hover:text-stone-900 dark:text-stone-400 dark:hover:text-stone-100'
  }`

export default function Navbar() {
  const user = useAuthStore((s) => s.user)
  const logout = useAuthStore((s) => s.logout)
  const dark = useThemeStore((s) => s.dark)
  const toggleTheme = useThemeStore((s) => s.toggle)
  const navigate = useNavigate()

  const visible = links.filter((l) => !l.roles || (user && l.roles.includes(user.role)))

  const handleLogout = () => {
    logout()
    toast.success('You have been signed out.')
    navigate('/login')
  }

  return (
    <header className="border-b border-stone-200 bg-white dark:border-stone-800 dark:bg-stone-900">
      <nav
        aria-label="Main"
        className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-6 gap-y-3 px-4 py-4"
      >
        <Link to="/" className="font-display text-xl text-brand dark:text-brass">
          Aurelia Hotel
        </Link>

        <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
          {visible.map((l) => (
            <NavLink key={l.to} to={l.to} end={l.to === '/'} className={linkClass}>
              {l.label}
            </NavLink>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button type="button" onClick={toggleTheme} className="btn-ghost" aria-pressed={dark}>
            {dark ? 'Light mode' : 'Dark mode'}
          </button>
          {user ? (
            <>
              <span className="text-sm text-stone-600 dark:text-stone-400">
                {user.name} <span className="capitalize">({user.role})</span>
              </span>
              <button type="button" onClick={handleLogout} className="btn-ghost">
                Sign out
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="btn-ghost">
                Sign in
              </Link>
              <Link to="/signup" className="btn-primary">
                Sign up
              </Link>
            </>
          )}
        </div>
      </nav>
    </header>
  )
}
