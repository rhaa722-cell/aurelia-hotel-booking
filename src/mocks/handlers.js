import { http, HttpResponse, delay } from 'msw'
import { rooms, demoUsers } from './data'
import { today, addDays, overlaps, priceFor, nightsBetween } from '../lib/booking'

// Roughly 1 in 10 list requests fails, so loading and error states can be tested.
const FAIL_RATE = 0.1

const USERS_KEY = 'hb-users'

function getUsers() {
  try {
    const extra = JSON.parse(localStorage.getItem(USERS_KEY) || '[]')
    return [...demoUsers, ...extra]
  } catch {
    return [...demoUsers]
  }
}

function saveUser(user) {
  const extra = JSON.parse(localStorage.getItem(USERS_KEY) || '[]')
  localStorage.setItem(USERS_KEY, JSON.stringify([...extra, user]))
}

function session(user) {
  const { password, ...safe } = user
  const token = btoa(JSON.stringify({ id: user.id, role: user.role, t: Date.now() }))
  return { token, user: safe }
}

async function maybeFail() {
  await delay(300 + Math.random() * 700)
  if (Math.random() < FAIL_RATE) {
    return HttpResponse.json({ message: 'The server had a problem. Please try again.' }, { status: 500 })
  }
  return null
}

const BOOKINGS_KEY = 'hb-bookings'

// Past sample stays so the analytics charts have data on a first visit.
const history = Array.from({ length: 40 }, (_, i) => {
  const checkIn = addDays(today(), -150 + i * 4 - (i % 3))
  return { id: `h-${i}`, roomId: ((i * 5) % 12) + 1, checkIn, checkOut: addDays(checkIn, 1 + (i % 4)), status: 'Checked-out' }
})

function getBookings() {
  let list = JSON.parse(localStorage.getItem(BOOKINGS_KEY) || 'null') || [
    { id: 'b-1', roomId: 2, checkIn: today(), checkOut: addDays(today(), 3), status: 'Confirmed' },
    { id: 'b-2', roomId: 4, checkIn: addDays(today(), 5), checkOut: addDays(today(), 8), status: 'Confirmed' },
  ]
  if (!list.some((b) => b.id === 'h-0')) list = [...history, ...list]
  localStorage.setItem(BOOKINGS_KEY, JSON.stringify(list))
  return list
}

const STATUS_KEY = 'hb-room-status'
const getRooms = () => {
  const saved = JSON.parse(localStorage.getItem(STATUS_KEY) || '{}')
  return rooms.map((r) => ({ ...r, status: saved[r.id] || r.status }))
}
const setRoomStatus = (id, status) => {
  const saved = JSON.parse(localStorage.getItem(STATUS_KEY) || '{}')
  localStorage.setItem(STATUS_KEY, JSON.stringify({ ...saved, [id]: status }))
}
const withDetails = (b) => {
  const room = rooms.find((r) => r.id === b.roomId)
  return {
    guestName: 'Sample guest',
    ...b,
    roomName: room.name,
    roomType: room.type,
    total: b.total ?? priceFor(room.price, b.checkIn, b.checkOut, 1, []).total,
  }
}
const active = (b) => !['Cancelled', 'Checked-out'].includes(b.status)

const isTaken = (roomId, checkIn, checkOut) =>
  getBookings().some(
    (b) => b.roomId === roomId && active(b) && overlaps(checkIn, checkOut, b.checkIn, b.checkOut)
  )

export const handlers = [
  http.get('/api/bookings', async ({ request }) => {
    await delay(300)
    const userId = new URL(request.url).searchParams.get('userId')
    const list = getBookings().filter((b) => !userId || b.userId === userId)
    return HttpResponse.json(list.map(withDetails))
  }),

  http.patch('/api/bookings/:id', async ({ params, request }) => {
    await delay(400)
    const { status } = await request.json()
    const list = getBookings()
    const booking = list.find((b) => b.id === params.id)
    const from = { Cancelled: 'Confirmed', 'Checked-in': 'Confirmed', 'Checked-out': 'Checked-in' }
    if (!booking || booking.status !== from[status]) {
      return HttpResponse.json({ message: 'This booking can no longer be changed.' }, { status: 409 })
    }
    booking.status = status
    localStorage.setItem(BOOKINGS_KEY, JSON.stringify(list))
    if (status === 'Checked-in') setRoomStatus(booking.roomId, 'Occupied')
    if (status === 'Checked-out') setRoomStatus(booking.roomId, 'Cleaning')
    return HttpResponse.json(withDetails(booking))
  }),

  http.patch('/api/rooms/:id', async ({ params, request }) => {
    await delay(300)
    const { status } = await request.json()
    setRoomStatus(Number(params.id), status)
    return HttpResponse.json({ status })
  }),

  http.get('/api/availability', async ({ request }) => {
    await delay(300)
    const q = new URL(request.url).searchParams
    const unavailable = rooms
      .filter((r) => isTaken(r.id, q.get('checkIn'), q.get('checkOut')))
      .map((r) => r.id)
    return HttpResponse.json({ unavailable })
  }),

  http.get('/api/rooms/:id/booked', async ({ params }) => {
    await delay(300)
    const ranges = getBookings()
      .filter((b) => b.roomId === Number(params.id) && active(b) && b.checkOut > today())
      .map(({ checkIn, checkOut }) => ({ checkIn, checkOut }))
    return HttpResponse.json(ranges)
  }),

  http.post('/api/bookings', async ({ request }) => {
    await delay(700)
    const body = await request.json()
    const { roomId, checkIn, checkOut, guests, services } = body
    const room = rooms.find((r) => r.id === roomId)
    const fail = (message, status) => HttpResponse.json({ message }, { status })
    if (!room) return fail('Room not found.', 404)
    if (checkIn < today() || nightsBetween(checkIn, checkOut) < 1) return fail('Choose valid dates.', 400)
    if (guests < 1 || guests > room.capacity) return fail('Too many guests for this room.', 400)
    // Checked again here: the dates may have been taken after the page loaded.
    if (isTaken(roomId, checkIn, checkOut)) return fail('This room is already booked for those dates.', 409)
    const booking = {
      ...body,
      id: `b-${Date.now()}`,
      total: priceFor(room.price, checkIn, checkOut, guests, services).total,
      status: 'Confirmed',
    }
    localStorage.setItem(BOOKINGS_KEY, JSON.stringify([...getBookings(), booking]))
    return HttpResponse.json(booking, { status: 201 })
  }),

  http.post('/api/login', async ({ request }) => {
    await delay(500)
    const { email, password } = await request.json()
    const user = getUsers().find(
      (u) => u.email.toLowerCase() === String(email).toLowerCase() && u.password === password
    )
    if (!user) {
      return HttpResponse.json({ message: 'Invalid email or password.' }, { status: 401 })
    }
    return HttpResponse.json(session(user))
  }),

  http.post('/api/signup', async ({ request }) => {
    await delay(600)
    const { name, email, password } = await request.json()
    if (getUsers().some((u) => u.email.toLowerCase() === String(email).toLowerCase())) {
      return HttpResponse.json({ message: 'An account with this email already exists.' }, { status: 409 })
    }
    const user = { id: `u-${Date.now()}`, name, email, password, role: 'guest' }
    saveUser(user)
    return HttpResponse.json(session(user), { status: 201 })
  }),

  http.get('/api/rooms', async () => {
    const failed = await maybeFail()
    if (failed) return failed
    return HttpResponse.json(getRooms())
  }),

  http.get('/api/rooms/:id', async ({ params }) => {
    const failed = await maybeFail()
    if (failed) return failed
    const room = getRooms().find((r) => r.id === Number(params.id))
    if (!room) return HttpResponse.json({ message: 'Room not found.' }, { status: 404 })
    return HttpResponse.json(room)
  }),
]
