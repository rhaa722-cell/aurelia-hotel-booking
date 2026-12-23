// Simple room illustrations drawn as SVG, so photos need no network and work offline.
const walls = ['#d9e4dd', '#e8ded1', '#d6dee8', '#ecd9d3']
const img = (n) => {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 520" width="800" height="520">
<rect width="800" height="520" fill="${walls[n % 4]}"/><rect y="390" width="800" height="130" fill="#9c7a5b"/>
<rect x="${n % 2 ? 60 : 540}" y="70" width="200" height="180" fill="#bfe0f0" stroke="#fff" stroke-width="12"/>
<rect x="220" y="220" width="360" height="130" rx="16" fill="#0F5257"/><rect x="200" y="320" width="400" height="90" rx="10" fill="#fff"/>
<rect x="250" y="285" width="130" height="50" rx="14" fill="#f4efe6"/><rect x="420" y="285" width="130" height="50" rx="14" fill="#f4efe6"/>
<rect x="200" y="370" width="400" height="55" fill="#B8893B"/>
<rect x="${n % 2 ? 660 : 110}" y="330" width="60" height="80" fill="#7a5c43"/><circle cx="${n % 2 ? 690 : 140}" cy="295" r="38" fill="#f3d48b"/></svg>`
  return `data:image/svg+xml,${encodeURIComponent(svg)}`
}

const make = (id, name, type, price, capacity, status, amenities, description) => ({
  id,
  name,
  type,
  price,
  capacity,
  status,
  amenities,
  description,
  images: [img(id), img(id + 1), img(id + 2)],
})

const basic = ['Free Wi-Fi', 'Air conditioning', 'Flat-screen TV']
const plus = [...basic, 'Breakfast included', 'Minibar']
const luxe = [...plus, 'Balcony', 'Bathtub', 'Room service 24/7']

export const rooms = [
  make(1, 'Garden Standard', 'Standard', 70, 2, 'Available', basic, 'A calm room overlooking the hotel garden, with a queen bed and a work desk.'),
  make(2, 'City View Standard', 'Standard', 80, 2, 'Booked', basic, 'Bright room on a higher floor with a view over the city.'),
  make(3, 'Budget Single', 'Standard', 55, 1, 'Available', basic, 'A compact single room, ideal for solo travellers on a short stay.'),
  make(4, 'Deluxe King', 'Deluxe', 130, 2, 'Available', plus, 'Spacious room with a king bed, sitting area and a large bathroom.'),
  make(5, 'Deluxe Twin', 'Deluxe', 125, 2, 'Occupied', plus, 'Two single beds, perfect for friends or colleagues travelling together.'),
  make(6, 'Skyline Deluxe', 'Deluxe', 150, 3, 'Cleaning', plus, 'Top floor room with floor-to-ceiling windows and a skyline view.'),
  make(7, 'Business Double', 'Deluxe', 115, 2, 'Available', plus, 'Quiet room with an ergonomic desk, fast Wi-Fi and a coffee station.'),
  make(8, 'Family Suite', 'Family', 210, 5, 'Available', luxe, 'Two connected rooms with a living area, ideal for families.'),
  make(9, 'Courtyard Family Room', 'Family', 180, 4, 'Booked', plus, 'Ground floor family room that opens onto a private courtyard.'),
  make(10, 'Executive Suite', 'Suite', 290, 3, 'Available', luxe, 'Separate bedroom and lounge, with a dining table and a city view.'),
  make(11, 'Honeymoon Suite', 'Suite', 320, 2, 'Available', luxe, 'Romantic suite with a freestanding bathtub and a private balcony.'),
  make(12, 'Presidential Suite', 'Suite', 480, 4, 'Cleaning', luxe, 'Our largest suite, with two bedrooms, a private lounge and a terrace.'),
]

// Demo accounts for the three roles.
export const demoUsers = [
  { id: 'u-guest', name: 'Ayesha Guest', email: 'guest@demo.com', password: 'guest123', role: 'guest' },
  { id: 'u-reception', name: 'Bilal Reception', email: 'reception@demo.com', password: 'reception123', role: 'receptionist' },
  { id: 'u-admin', name: 'Sana Admin', email: 'admin@demo.com', password: 'admin123', role: 'admin' },
]
