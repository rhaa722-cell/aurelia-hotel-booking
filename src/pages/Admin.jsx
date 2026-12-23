import { useState } from 'react'
import { useBookings } from '../lib/useBookings'
import { today, addDays, nightsBetween } from '../lib/booking'
import { rooms } from '../mocks/data'
import ErrorState from '../components/ErrorState'

function Bars({ title, data, format = (v) => v }) {
  const max = Math.max(1, ...data.map(([, v]) => v))
  return (
    <div className="card p-4">
      <h2 className="text-lg">{title}</h2>
      {data.length === 0 && <p className="mt-2 text-sm">No bookings in this range.</p>}
      <ul className="mt-3 space-y-2 text-sm">
        {data.map(([label, value]) => (
          <li key={label}>
            <div className="flex justify-between"><span>{label}</span><span>{format(value)}</span></div>
            <div className="h-3 rounded bg-brand dark:bg-brass" style={{ width: `${(value / max) * 100}%` }} aria-hidden="true" />
          </li>
        ))}
      </ul>
    </div>
  )
}

export default function Admin() {
  const [from, setFrom] = useState(addDays(today(), -150))
  const [to, setTo] = useState(addDays(today(), 30))
  const { data, isPending, error, refetch } = useBookings()

  if (isPending) return <p aria-busy="true">Loading analytics...</p>
  if (error) return <ErrorState message={error.message} onRetry={refetch} />

  const live = data.filter((b) => b.status !== 'Cancelled')
  const end = addDays(to || today(), 1) // the "to" day is included
  const days = nightsBetween(from, end)
  const sold = live.reduce(
    (sum, b) => sum + nightsBetween(b.checkIn > from ? b.checkIn : from, b.checkOut < end ? b.checkOut : end),
    0
  )
  const occupancy = days ? (sold / (days * rooms.length)) * 100 : 0
  const inRange = live.filter((b) => b.checkIn >= from && b.checkIn < end)
  const group = (key, value) => {
    const totals = {}
    inRange.forEach((b) => (totals[key(b)] = (totals[key(b)] || 0) + value(b)))
    return Object.entries(totals).sort()
  }
  const revenue = inRange.reduce((s, b) => s + b.total, 0)

  return (
    <section className="space-y-6">
      <h1 className="text-3xl">Admin dashboard</h1>
      <div className="flex flex-wrap gap-4">
        <label className="text-sm font-medium">From<input type="date" className="input mt-1" value={from} onChange={(e) => setFrom(e.target.value)} /></label>
        <label className="text-sm font-medium">To<input type="date" className="input mt-1" value={to} min={from} onChange={(e) => setTo(e.target.value)} /></label>
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        {[['Occupancy rate', `${occupancy.toFixed(1)}%`], ['Revenue', `$${Math.round(revenue)}`], ['Bookings', inRange.length]].map(([k, v]) => (
          <div key={k} className="card p-4"><p className="text-sm">{k}</p><p className="text-2xl font-semibold">{v}</p></div>
        ))}
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <Bars title="Monthly revenue (by check-in)" data={group((b) => b.checkIn.slice(0, 7), (b) => b.total)} format={(v) => `$${Math.round(v)}`} />
        <Bars title="Bookings by room type" data={group((b) => b.roomType, () => 1)} />
      </div>
    </section>
  )
}
