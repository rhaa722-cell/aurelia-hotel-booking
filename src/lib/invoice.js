import { rooms } from '../mocks/data'
import { SERVICES, priceFor } from './booking'

// jsPDF is loaded only when someone clicks "Invoice", so it does not slow the first page load.
export async function downloadInvoice(b) {
  const { jsPDF } = await import('jspdf')
  const room = rooms.find((r) => r.id === b.roomId)
  const guests = b.guests || 1
  const p = priceFor(room.price, b.checkIn, b.checkOut, guests, b.services || [])
  const doc = new jsPDF()
  const line = (text, y, right) => (right ? doc.text(text, 190, y, { align: 'right' }) : doc.text(text, 20, y))

  doc.setFontSize(20)
  line('Aurelia Hotel', 25)
  doc.setFontSize(11)
  line(`Invoice ${b.id}`, 35)
  line(`Guest: ${b.guestName}`, 43)
  line(`Room: ${room.name} (${room.type})`, 51)
  line(`Stay: ${b.checkIn} to ${b.checkOut}, ${guests} guest(s)`, 59)

  let y = 77
  const row = (label, amount) => {
    line(label, y)
    line(amount, y, true)
    y += 9
  }
  row(`${p.nights} night(s) x $${room.price}`, `$${p.room.toFixed(2)}`)
  SERVICES.filter((s) => (b.services || []).includes(s.id)).forEach((s) =>
    row(s.label, `$${(s.perGuestNight ? s.price * guests * p.nights : s.price).toFixed(2)}`)
  )
  row('Tax (12%)', `$${p.tax.toFixed(2)}`)
  doc.setFontSize(13)
  row('Total', `$${p.total.toFixed(2)}`)
  doc.save(`invoice-${b.id}.pdf`)
}
