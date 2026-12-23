import { Link, Navigate, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { api } from '../api/client'
import { useAuthStore, homeFor } from '../store/authStore'
import { toast } from '../store/toastStore'

const schema = z
  .object({
    name: z.string().min(2, 'Name must be at least 2 characters'),
    email: z.string().min(1, 'Email is required').email('Enter a valid email address'),
    password: z.string().min(6, 'Password must be at least 6 characters'),
    confirm: z.string().min(1, 'Please confirm your password'),
  })
  .refine((v) => v.password === v.confirm, {
    message: 'Passwords do not match',
    path: ['confirm'],
  })

const fields = [
  { name: 'name', label: 'Full name', type: 'text', autoComplete: 'name' },
  { name: 'email', label: 'Email', type: 'email', autoComplete: 'email' },
  { name: 'password', label: 'Password', type: 'password', autoComplete: 'new-password' },
  { name: 'confirm', label: 'Confirm password', type: 'password', autoComplete: 'new-password' },
]

export default function Signup() {
  const navigate = useNavigate()
  const user = useAuthStore((s) => s.user)
  const login = useAuthStore((s) => s.login)

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { name: '', email: '', password: '', confirm: '' },
  })

  if (user) return <Navigate to={homeFor(user.role)} replace />

  const onSubmit = async ({ name, email, password }) => {
    try {
      const { token, user: u } = await api('/signup', { method: 'POST', body: { name, email, password } })
      login(token, u)
      toast.success('Your account has been created.')
      navigate(homeFor(u.role), { replace: true })
    } catch (err) {
      toast.error(err.message)
    }
  }

  return (
    <section className="mx-auto max-w-md">
      <h1 className="text-3xl">Create an account</h1>

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="card mt-6 space-y-4 p-6">
        {fields.map((f) => (
          <div key={f.name}>
            <label htmlFor={f.name} className="mb-1 block text-sm font-medium">
              {f.label}
            </label>
            <input
              id={f.name}
              type={f.type}
              autoComplete={f.autoComplete}
              aria-invalid={!!errors[f.name]}
              aria-describedby={errors[f.name] ? `${f.name}-error` : undefined}
              className={`input ${errors[f.name] ? 'input-error' : ''}`}
              {...register(f.name)}
            />
            {errors[f.name] && (
              <p id={`${f.name}-error`} className="mt-1 text-sm text-red-700 dark:text-red-400">
                {errors[f.name].message}
              </p>
            )}
          </div>
        ))}

        <button type="submit" disabled={isSubmitting} className="btn-primary w-full">
          {isSubmitting ? 'Creating account...' : 'Sign up'}
        </button>

        <p className="text-center text-sm text-stone-600 dark:text-stone-400">
          Already have an account?{' '}
          <Link to="/login" className="underline">
            Sign in
          </Link>
        </p>
      </form>
    </section>
  )
}
