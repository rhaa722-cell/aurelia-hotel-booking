export const SERVICES = [
  { id: 'breakfast', label: 'Breakfast (per guest, per night)', price: 12, perGuestNight: true },
  { id: 'pickup', label: 'Airport pickup', price: 25 },
  { id: 'late', label: 'Late check-out', price: 20 },
]
export const TAX_RATE = 0.12

// Dates are 'YYYY-MM-DD' strings, so they compare correctly and avoid timezone bugs.
export const today = () => {
  const d = new Date()
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10)
}
export const addDays = (date, n) =>
  new Date(Date.parse(date) + n * 86400000).toISOString().slice(0, 10)

export const nightsBetween = (a, b) =>
  a && b ? Math.max(0, Math.round((Date.parse(b) - Date.parse(a)) / 86400000)) : 0

// The check-out day is free, so another guest can check in on that day.
export const overlaps = (aIn, aOut, bIn, bOut) => aIn < bOut && aOut > bIn

export function priceFor(rate, checkIn, checkOut, guests, serviceIds) {
  const nights = nightsBetween(checkIn, checkOut)
  const room = nights * rate
  const extras = SERVICES.filter((s) => serviceIds.includes(s.id)).reduce(
    (sum, s) => sum + (nights === 0 ? 0 : s.perGuestNight ? s.price * guests * nights : s.price),
    0
  )
  const tax = Math.round((room + extras) * TAX_RATE * 100) / 100
  return { nights, room, extras, tax, total: room + extras + tax }
}
