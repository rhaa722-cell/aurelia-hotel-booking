import { useState } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom'
import { api } from '../api/client'
import { useRoom } from '../hooks/useRooms'
import { useAuthStore } from '../store/authStore'
import { toast } from '../store/toastStore'
import ErrorState from '../components/ErrorState'
import { SERVICES, priceFor, overlaps, today, addDays } from '../lib/booking'

export default function Checkout() {
  const [params] = useSearchParams()
  const id = params.get('roomId')
  return id ? <BookingForm id={id} /> : <Navigate to="/" replace />
}

function BookingForm({ id }) {
  const navigate = useNavigate()
  const client = useQueryClient()
  const user = useAuthStore((s) => s.user)
  const { data: room, isPending, isError, error, refetch } = useRoom(id)
  const booked = useQuery({ queryKey: ['booked', id], queryFn: () => api(`/rooms/${id}/booked`) })
  const [checkIn, setCheckIn] = useState('')
  const [checkOut, setCheckOut] = useState('')
  const [guests, setGuests] = useState(1)
  const [services, setServices] = useState([])
  const [payment, setPayment] = useState('hotel')
  const [saving, setSaving] = useState(false)

  if (isPending) return <p aria-busy="true">Loading room...</p>
  if (isError) return <ErrorState message={error.message} onRetry={refetch} />

  // The price is derived on every render, so it can never go out of date.
  const price = priceFor(room.price, checkIn, checkOut, guests, services)
  const clash = price.nights > 0 && booked.data?.some((b) => overlaps(checkIn, checkOut, b.checkIn, b.checkOut))
  const badDates = checkIn && checkOut && price.nights === 0
  const past = checkIn && checkIn < today()
  const ready = price.nights > 0 && !past && !clash && guests >= 1 && guests <= room.capacity

  const toggle = (s) => setServices((list) => (list.includes(s) ? list.filter((x) => x !== s) : [...list, s]))

  const submit = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      await api('/bookings', {
        method: 'POST',
        body: { roomId: room.id, userId: user.id, guestName: user.name, checkIn, checkOut, guests, services, payment },
      })
      client.invalidateQueries({ queryKey: ['booked'] })
      client.invalidateQueries({ queryKey: ['availability'] })
      toast.success(`${room.name} booked from ${checkIn} to ${checkOut}.`)
      navigate('/')
    } catch (err) {
      toast.error(err.message)
      booked.refetch()
      setSaving(false)
    }
  }

  const money = (n) => `$${n.toFixed(2)}`

  return (
    <form onSubmit={submit} className="grid gap-6 md:grid-cols-2">
      <div className="card space-y-4 p-6">
        <h1 className="text-3xl">Book {room.name}</h1>
        <label className="block text-sm font-medium">
          Check-in
          <input type="date" required className="input mt-1" min={today()} value={checkIn} onChange={(e) => setCheckIn(e.target.value)} />
        </label>
        <label className="block text-sm font-medium">
          Check-out
          <input type="date" required className="input mt-1" min={addDays(checkIn || today(), 1)} value={checkOut} onChange={(e) => setCheckOut(e.target.value)} />
        </label>
        <label className="block text-sm font-medium">
          Guests (max {room.capacity})
          <input type="number" required className="input mt-1" min="1" max={room.capacity} value={guests} onChange={(e) => setGuests(Number(e.target.value))} />
        </label>
        <fieldset className="space-y-2 text-sm">
          <legend className="font-medium">Extra services</legend>
          {SERVICES.map((s) => (
            <label key={s.id} className="flex gap-2">
              <input type="checkbox" checked={services.includes(s.id)} onChange={() => toggle(s.id)} />
              {s.label}: ${s.price}
            </label>
          ))}
        </fieldset>
        <label className="block text-sm font-medium">
          Payment
          <select className="input mt-1" value={payment} onChange={(e) => setPayment(e.target.value)}>
            <option value="hotel">Pay at hotel</option>
            <option value="demo-card">Demo card (no real charge)</option>
          </select>
        </label>
      </div>

      <div className="card h-fit space-y-2 p-6" aria-live="polite">
        <h2 className="text-xl">Price summary</h2>
        <p className="flex justify-between"><span>{price.nights} night(s) x ${room.price}</span><span>{money(price.room)}</span></p>
        <p className="flex justify-between"><span>Services</span><span>{money(price.extras)}</span></p>
        <p className="flex justify-between"><span>Tax (12%)</span><span>{money(price.tax)}</span></p>
        <p className="flex justify-between border-t pt-2 text-lg font-semibold"><span>Total</span><span>{money(price.total)}</span></p>
        {clash && <p role="alert" className="text-sm text-red-700 dark:text-red-400">This room is already booked for part of these dates.</p>}
        {(badDates || past) && <p role="alert" className="text-sm text-red-700 dark:text-red-400">Choose a future check-in and a later check-out.</p>}
        <button type="submit" disabled={!ready || saving} className="btn-primary w-full">
          {saving ? 'Booking...' : 'Confirm booking'}
        </button>
        <Link to={`/rooms/${room.id}`} className="block text-center text-sm underline">Back to room</Link>
      </div>
    </form>
  )
}
