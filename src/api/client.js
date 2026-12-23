import { useAuthStore } from '../store/authStore'

export async function api(path, options = {}) {
  const token = useAuthStore.getState().token

  const res = await fetch(`/api${path}`, {
    method: options.method || 'GET',
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: options.body ? JSON.stringify(options.body) : undefined,
  })

  const data = await res.json().catch(() => null)
  if (!res.ok) throw new Error(data?.message || 'Something went wrong. Please try again.')
  return data
}
