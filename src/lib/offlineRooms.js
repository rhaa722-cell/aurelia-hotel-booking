// Keeps the last room list on the device, for the offline banner and the offline page.
const NAME = 'aurelia-api'
const KEY = '/cached/rooms'

export async function saveRooms(rooms) {
  try {
    const cache = await caches.open(NAME)
    await cache.put(KEY, new Response(JSON.stringify(rooms), { headers: { 'Content-Type': 'application/json' } }))
  } catch {
    /* Cache API unavailable: skip */
  }
}

export async function readRooms() {
  try {
    const hit = await (await caches.open(NAME)).match(KEY)
    return hit ? await hit.json() : null
  } catch {
    return null
  }
}
