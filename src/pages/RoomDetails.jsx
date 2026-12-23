import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Link, useParams } from 'react-router-dom'
import { api } from '../api/client'
import { useRoom } from '../hooks/useRooms'
import StatusBadge from '../components/StatusBadge'
import ErrorState from '../components/ErrorState'

export default function RoomDetails() {
  const { id } = useParams()
  const { data: room, isPending, isError, error, refetch } = useRoom(id)

  const [active, setActive] = useState(0)
  const { data: booked = [] } = useQuery({
    queryKey: ['booked', id],
    queryFn: () => api(`/rooms/${id}/booked`),
  })

  if (isPending) {
    return (
      <div className="animate-pulse space-y-4" aria-busy="true">
        <div className="h-72 rounded-lg bg-stone-200 dark:bg-stone-800" />
        <div className="h-8 w-1/2 rounded bg-stone-200 dark:bg-stone-800" />
        <div className="h-4 w-2/3 rounded bg-stone-200 dark:bg-stone-800" />
      </div>
    )
  }

  if (isError) {
    return (
      <div className="space-y-4">
        <ErrorState message={error.message} onRetry={refetch} />
        <p className="text-center">
          <Link to="/" className="text-sm underline">
            Back to all rooms
          </Link>
        </p>
      </div>
    )
  }

  return (
    <article className="grid gap-8 md:grid-cols-2">
      <div>
        <img
          src={room.images[active]}
          alt={`${room.name}, view ${active + 1}`}
          width="800"
          height="520"
          className="w-full rounded-lg object-cover"
        />
        <div className="mt-3 grid grid-cols-3 gap-3">
          {room.images.map((src, i) => (
            <button
              key={i}
              type="button"
              onClick={() => setActive(i)}
              aria-label={`Show view ${i + 1}`}
              aria-pressed={active === i}
              className={`overflow-hidden rounded-md border-2 ${active === i ? 'border-brass' : 'border-transparent'}`}
            >
              <img src={src} alt="" width="800" height="520" />
            </button>
          ))}
        </div>
      </div>
      <div>
        <div className="flex items-start justify-between gap-3">
          <h1 className="text-3xl">{room.name}</h1>
          <StatusBadge status={room.status} />
        </div>
        <p className="mt-1 text-sm text-stone-600 dark:text-stone-400">
          {room.type} · Sleeps {room.capacity}
        </p>
        <p className="mt-4 max-w-prose">{room.description}</p>

        <h2 className="mt-6 text-lg">Amenities</h2>
        <ul className="mt-2 grid list-disc grid-cols-2 gap-x-6 pl-5 text-sm">
          {room.amenities.map((a) => (
            <li key={a}>{a}</li>
          ))}
        </ul>

        {booked.length > 0 && (
          <p className="mt-4 text-sm">
            Already booked: {booked.map((x) => `${x.checkIn} to ${x.checkOut}`).join(', ')}
          </p>
        )}

        <p className="mt-6 text-xl font-medium">
          ${room.price}{' '}
          <span className="text-sm font-normal text-stone-600 dark:text-stone-400">/ night</span>
        </p>
        <Link to={`/checkout?roomId=${room.id}`} className="btn-primary mt-4">
          Book this room
        </Link>
      </div>
    </article>
  )
}
