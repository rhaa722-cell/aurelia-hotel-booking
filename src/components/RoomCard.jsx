import { Link } from 'react-router-dom'
import StatusBadge from './StatusBadge'

export default function RoomCard({ room }) {
  return (
    <article className="card overflow-hidden">
      <Link to={`/rooms/${room.id}`} className="block" aria-hidden="true" tabIndex={-1}>
        <img
          src={room.images[0]}
          alt=""
          width="400"
          height="260"
          loading="lazy"
          className="h-48 w-full object-cover"
        />
      </Link>
      <div className="p-4">
        <div className="flex items-start justify-between gap-2">
          <h2 className="text-lg leading-snug">
            <Link to={`/rooms/${room.id}`} className="hover:underline">
              {room.name}
            </Link>
          </h2>
          <StatusBadge status={room.status} />
        </div>
        <p className="mt-1 text-sm text-stone-600 dark:text-stone-400">
          {room.type} · Sleeps {room.capacity}
        </p>
        <p className="mt-3 font-medium">
          ${room.price}{' '}
          <span className="text-sm font-normal text-stone-600 dark:text-stone-400">/ night</span>
        </p>
      </div>
    </article>
  )
}
