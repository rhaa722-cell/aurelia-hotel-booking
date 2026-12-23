import { useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from '../api/client'
import { toast } from '../store/toastStore'

export function useBookings(userId) {
  return useQuery({
    queryKey: ['bookings', userId || 'all'],
    queryFn: () => api(userId ? `/bookings?userId=${userId}` : '/bookings'),
  })
}

export function useUpdate() {
  const client = useQueryClient()
  return async (path, status, message) => {
    try {
      await api(path, { method: 'PATCH', body: { status } })
      toast.success(message)
    } catch (err) {
      toast.error(err.message)
    }
    client.invalidateQueries()
  }
}
