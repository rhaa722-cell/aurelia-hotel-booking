import { useAuthStore } from '../store/authStore'
import { useBookings, useUpdate } from '../lib/useBookings'
import { today } from '../lib/booking'
import { downloadInvoice } from '../lib/invoice'
import ErrorState from '../components/ErrorState'
import EmptyState from '../components/EmptyState'

export default function MyBookings() {
  const user = useAuthStore((s) => s.user)
  const { data, isPending, error, refetch } = useBookings(user.id)
  const update = useUpdate()

  if (isPending) return <p aria-busy="true">Loading your bookings...</p>
  if (error) return <ErrorState message={error.message} onRetry={refetch} />

  const isPast = (b) => b.checkOut < today() || ['Cancelled', 'Checked-out'].includes(b.status)
  const groups = [
    ['Upcoming stays', data.filter((b) => !isPast(b))],
    ['Past and cancelled', data.filter(isPast)],
  ]

  return (
    <section>
      <h1 className="text-3xl">My bookings</h1>
      {data.length === 0 && <EmptyState title="No bookings yet" message="Book a room and it will show here." />}
      {groups.map(([title, list]) =>
        list.length ? (
          <div key={title} className="mt-6 space-y-3">
            <h2 className="text-xl">{title}</h2>
            {list.map((b) => (
              <article key={b.id} className="card flex flex-wrap items-center justify-between gap-3 p-4">
                <div>
                  <h3 className="font-medium">{b.roomName}</h3>
                  <p className="text-sm">{b.checkIn} to {b.checkOut} · ${b.total.toFixed(2)} · {b.status}</p>
                </div>
                <div className="flex gap-2">
                {b.status !== 'Cancelled' && (
                  <button type="button" className="btn-ghost" onClick={() => downloadInvoice(b)}>
                    Invoice (PDF)
                  </button>
                )}
                {b.status === 'Confirmed' && b.checkIn >= today() && (
                  <button type="button" className="btn-ghost" onClick={() => update(`/bookings/${b.id}`, 'Cancelled', 'Booking cancelled.')}>
                    Cancel
                  </button>
                )}
                </div>
              </article>
            ))}
          </div>
        ) : null
      )}
    </section>
  )
}
