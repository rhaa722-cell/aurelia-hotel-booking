import { Suspense, lazy, useEffect } from 'react'
import { BrowserRouter, Route, Routes, Outlet } from 'react-router-dom'
import Navbar from './components/Navbar'
import ToastHost from './components/ToastHost'
import ProtectedRoute from './components/ProtectedRoute'
import { useThemeStore } from './store/themeStore'
import Home from './pages/Home'
const RoomDetails = lazy(() => import('./pages/RoomDetails'))
const Checkout = lazy(() => import('./pages/Checkout'))
const MyBookings = lazy(() => import('./pages/MyBookings'))
const Reception = lazy(() => import('./pages/Reception'))
const Admin = lazy(() => import('./pages/Admin'))
import Login from './pages/Login'
import Signup from './pages/Signup'
import NotFound from './pages/NotFound'

function Layout() {
  const dark = useThemeStore((s) => s.dark)

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark)
  }, [dark])

  return (
    <div className="min-h-screen bg-stone-50 text-stone-900 dark:bg-stone-950 dark:text-stone-100">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-2 focus:top-2 focus:z-50 focus:rounded focus:bg-white focus:px-3 focus:py-2 focus:text-stone-900"
      >
        Skip to content
      </a>
      <Navbar />
      <main id="main" className="mx-auto max-w-6xl px-4 py-8">
        <Suspense fallback={<p aria-busy="true">Loading...</p>}>
          <Outlet />
        </Suspense>
      </main>
      <ToastHost />
    </div>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<Home />} />
          <Route path="/rooms/:id" element={<RoomDetails />} />
          <Route
            path="/checkout"
            element={
              <ProtectedRoute roles={['guest']}>
                <Checkout />
              </ProtectedRoute>
            }
          />
          <Route
            path="/my-bookings"
            element={
              <ProtectedRoute roles={['guest']}>
                <MyBookings />
              </ProtectedRoute>
            }
          />
          <Route
            path="/reception"
            element={
              <ProtectedRoute roles={['receptionist', 'admin']}>
                <Reception />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin"
            element={
              <ProtectedRoute roles={['admin']}>
                <Admin />
              </ProtectedRoute>
            }
          />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}
