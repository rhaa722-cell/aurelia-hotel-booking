import { useQuery } from '@tanstack/react-query'
import { api } from '../api/client'

export const useRooms = () => useQuery({ queryKey: ['rooms'], queryFn: () => api('/rooms') })

export const useRoom = (id) =>
  useQuery({ queryKey: ['rooms', id], queryFn: () => api(`/rooms/${id}`) })
