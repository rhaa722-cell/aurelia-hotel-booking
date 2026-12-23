import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { api } from '../api/client'
import { useAuthStore, homeFor } from '../store/authStore'
import { toast } from '../store/toastStore'

const schema = z.object({
  email: z.string().min(1, 'Email is required').email('Enter a valid email address'),
  password: z.string().min(1, 'Password is required'),
})

const demo = [
  { label: 'Guest', email: 'guest@demo.com', password: 'guest123' },
  { label: 'Receptionist', email: 'reception@demo.com', password: 'reception123' },
  { label: 'Admin', email: 'admin@demo.com', password: 'admin123' },
]

export default function Login() {
  const navigate = useNavigate()
  const location = useLocation()
  const user = useAuthStore((s) => s.user)
  const login = useAuthStore((s) => s.login)

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(schema), defaultValues: { email: '', password: '' } })

  if (user) return <Navigate to={homeFor(user.role)} replace />

  const onSubmit = async (values) => {
    try {
      const { token, user: u } = await api('/login', { method: 'POST', body: values })
      login(token, u)
      toast.success(`Welcome back, ${u.name}.`)
      navigate(location.state?.from ? location.state.from.pathname + location.state.from.search : homeFor(u.role), { replace: true })
    } catch (err) {
      toast.error(err.message)
    }
  }

  const fill = (d) => {
    setValue('email', d.email, { shouldValidate: true })
    setValue('password', d.password, { shouldValidate: true })
  }

  return (
    <section className="mx-auto max-w-md">
      <h1 className="text-3xl">Sign in</h1>

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="card mt-6 space-y-4 p-6">
        <div>
          <label htmlFor="email" className="mb-1 block text-sm font-medium">
            Email
          </label>
          <input
            id="email"
            type="email"
            autoComplete="email"
            aria-invalid={!!errors.email}
            aria-describedby={errors.email ? 'email-error' : undefined}
            className={`input ${errors.email ? 'input-error' : ''}`}
            {...register('email')}
          />
          {errors.email && (
            <p id="email-error" className="mt-1 text-sm text-red-700 dark:text-red-400">
              {errors.email.message}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="password" className="mb-1 block text-sm font-medium">
            Password
          </label>
          <input
            id="password"
            type="password"
            autoComplete="current-password"
            aria-invalid={!!errors.password}
            aria-describedby={errors.password ? 'password-error' : undefined}
            className={`input ${errors.password ? 'input-error' : ''}`}
            {...register('password')}
          />
          {errors.password && (
            <p id="password-error" className="mt-1 text-sm text-red-700 dark:text-red-400">
              {errors.password.message}
            </p>
          )}
        </div>

        <button type="submit" disabled={isSubmitting} className="btn-primary w-full">
          {isSubmitting ? 'Signing in...' : 'Sign in'}
        </button>

        <p className="text-center text-sm text-stone-600 dark:text-stone-400">
          New here?{' '}
          <Link to="/signup" className="underline">
            Create an account
          </Link>
        </p>
      </form>

      <div className="card mt-6 p-4">
        <h2 className="text-base">Demo accounts</h2>
        <p className="mt-1 text-sm text-stone-600 dark:text-stone-400">
          Click a role to fill in its login details.
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          {demo.map((d) => (
            <button key={d.label} type="button" onClick={() => fill(d)} className="btn-ghost">
              {d.label}
            </button>
          ))}
        </div>
      </div>
    </section>
  )
}
