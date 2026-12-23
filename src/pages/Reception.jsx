import { useBookings, useUpdate } from '../lib/useBookings'
import { useRooms } from '../hooks/useRooms'
import { today } from '../lib/booking'
import ErrorState from '../components/ErrorState'

export default function Reception() {
  const bookings = useBookings()
  const rooms = useRooms()
  const update = useUpdate()

  if (bookings.isPending || rooms.isPending) return <p aria-busy="true">Loading...</p>
  const failed = bookings.isError ? bookings : rooms.isError ? rooms : null
  if (failed) return <ErrorState message={failed.error.message} onRetry={failed.refetch} />

  const t = today()
  const arrivals = bookings.data.filter((b) => b.status === 'Confirmed' && b.checkIn <= t && b.checkOut > t)
  const inHouse = bookings.data.filter((b) => b.status === 'Checked-in')

  const list = (title, items, next, label) => (
    <div className="card p-4">
      <h2 className="text-xl">{title} ({items.length})</h2>
      {items.length === 0 && <p className="mt-2 text-sm">Nothing here right now.</p>}
      {items.map((b) => (
        <div key={b.id} className="mt-3 flex items-center justify-between gap-3 text-sm">
          <span>{b.guestName} · {b.roomName} · until {b.checkOut}</span>
          <button type="button" className="btn-primary" onClick={() => update(`/bookings/${b.id}`, next, `${label} done.`)}>
            {label}
          </button>
        </div>
      ))}
    </div>
  )

  return (
    <section className="space-y-6">
      <h1 className="text-3xl">Receptionist panel</h1>
      <div className="grid gap-4 md:grid-cols-2">
        {list('Arrivals today', arrivals, 'Checked-in', 'Check in')}
        {list('In house', inHouse, 'Checked-out', 'Check out')}
      </div>
      <h2 className="text-xl">Room status</h2>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {rooms.data.map((r) => (
          <label key={r.id} className="card p-3 text-sm font-medium">
            {r.name}
            <select className="input mt-1" value={r.status} onChange={(e) => update(`/rooms/${r.id}`, e.target.value, `${r.name} is now ${e.target.value}.`)}>
              {['Available', 'Booked', 'Occupied', 'Cleaning'].map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </label>
        ))}
      </div>
    </section>
  )
}
