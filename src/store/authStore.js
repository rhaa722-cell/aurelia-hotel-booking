import { create } from 'zustand'
import { persist } from 'zustand/middleware'

// Session (token + user) is saved in localStorage, so it survives a page refresh.
export const useAuthStore = create(
  persist(
    (set) => ({
      token: null,
      user: null,
      login: (token, user) => set({ token, user }),
      logout: () => set({ token: null, user: null }),
    }),
    { name: 'hb-auth' }
  )
)

export function homeFor(role) {
  if (role === 'admin') return '/admin'
  if (role === 'receptionist') return '/reception'
  return '/'
}
