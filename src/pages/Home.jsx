import { useEffect, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { useSearchParams } from 'react-router-dom'
import { api } from '../api/client'
import { today, addDays } from '../lib/booking'
import { saveRooms, readRooms } from '../lib/offlineRooms'
import { useRooms } from '../hooks/useRooms'
import RoomCard from '../components/RoomCard'
import RoomCardSkeleton from '../components/RoomCardSkeleton'
import ErrorState from '../components/ErrorState'
import EmptyState from '../components/EmptyState'

export default function Home() {
  const { data: live, isPending, isError, error, refetch } = useRooms()
  const [saved, setSaved] = useState(null)
  useEffect(() => {
    if (live) saveRooms(live)
  }, [live])
  useEffect(() => {
    if (isError) readRooms().then(setSaved)
  }, [isError])
  const rooms = live || saved

  // Filters live in the URL, so a search survives refresh and can be shared.
  const [params, setParams] = useSearchParams()
  const get = (k) => params.get(k) || ''
  const set = (k, v) => {
    const next = new URLSearchParams(params)
    v ? next.set(k, v) : next.delete(k)
    setParams(next, { replace: true })
  }
  const checkIn = get('checkIn')
  const checkOut = get('checkOut')
  const hasDates = Boolean(checkIn && checkOut && checkOut > checkIn)
  const availability = useQuery({
    queryKey: ['availability', checkIn, checkOut],
    queryFn: () => api(`/availability?checkIn=${checkIn}&checkOut=${checkOut}`),
    enabled: hasDates,
  })
  const taken = hasDates ? availability.data?.unavailable || [] : []
  const shown = rooms?.filter(
    (r) =>
      !taken.includes(r.id) &&
      (!get('type') || r.type === get('type')) &&
      (!get('max') || r.price <= Number(get('max'))) &&
      (!get('guests') || r.capacity >= Number(get('guests')))
  )
  const field = (key, label, props) => (
    <label className="text-sm font-medium">
      {label}
      <input className="input mt-1" value={get(key)} onChange={(e) => set(key, e.target.value)} {...props} />
    </label>
  )

  return (
    <section>
      <h1 className="text-3xl sm:text-4xl">Find your room</h1>
      <p className="mt-2 max-w-prose text-stone-600 dark:text-stone-400">
        Browse our rooms and suites. Search by dates, type, price and guests.
      </p>

      <div className="card mt-6 grid gap-4 p-4 sm:grid-cols-2 lg:grid-cols-5">
        {field('checkIn', 'Check-in', { type: 'date', min: today() })}
        {field('checkOut', 'Check-out', { type: 'date', min: addDays(checkIn || today(), 1) })}
        <label className="text-sm font-medium">
          Room type
          <select className="input mt-1" value={get('type')} onChange={(e) => set('type', e.target.value)}>
            <option value="">All types</option>
            {['Standard', 'Deluxe', 'Family', 'Suite'].map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
        </label>
        {field('max', 'Max price ($)', { type: 'number', min: 0 })}
        {field('guests', 'Guests', { type: 'number', min: 1, max: 5 })}
      </div>

      <div className="mt-8">
        {isPending && (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3" aria-busy="true">
            {Array.from({ length: 6 }).map((_, i) => (
              <RoomCardSkeleton key={i} />
            ))}
          </div>
        )}

        {isError && !saved && <ErrorState message={error.message} onRetry={refetch} />}

        {!live && saved && (
          <p role="status" className="card mb-4 flex flex-wrap items-center justify-between gap-3 p-3 text-sm">
            Showing the room list saved on this device. We could not reach the server.
            <button type="button" className="btn-ghost" onClick={() => refetch()}>Try again</button>
          </p>
        )}

        {shown && shown.length === 0 && (
          <EmptyState title="No rooms found" message="Try changing your search." />
        )}

        {shown && shown.length > 0 && (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {shown.map((room) => (
              <RoomCard key={room.id} room={room} />
            ))}
          </div>
        )}
      </div>
    </section>
  )
}
