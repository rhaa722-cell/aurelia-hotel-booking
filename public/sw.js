// One worker does two jobs: offline support (this file) and the mock API (MSW).
// A page can only have one worker, so MSW's worker is loaded into this one.
const STATIC = 'aurelia-static-v1'

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(STATIC).then((cache) =>
      Promise.all(['/', '/offline.html', '/favicon.svg'].map((u) => cache.add(u).catch(() => {})))
    )
  )
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k.startsWith('aurelia-static-') && k !== STATIC).map((k) => caches.delete(k))))
  )
})

self.addEventListener('fetch', (event) => {
  const { request } = event
  if (request.method !== 'GET') return
  const url = new URL(request.url)
  if (url.origin !== self.location.origin) return

  // Pages: network first, so users get new deploys. Offline: saved app shell, else the fallback page.
  if (request.mode === 'navigate') {
    event.stopImmediatePropagation() // keeps MSW's listener from also answering
    event.respondWith(
      fetch(request)
        .then((res) => {
          if (res.ok) {
            const copy = res.clone()
            caches.open(STATIC).then((c) => c.put('/', copy))
          }
          return res
        })
        .catch(async () => (await caches.match('/')) || (await caches.match('/offline.html')))
    )
    return
  }

  // Built files have hashed names, so cache first is safe.
  if (url.pathname.startsWith('/assets/')) {
    event.stopImmediatePropagation()
    event.respondWith(
      caches.match(request).then(
        (hit) =>
          hit ||
          fetch(request).then((res) => {
            if (res.ok) {
              const copy = res.clone()
              caches.open(STATIC).then((c) => c.put(request, copy))
            }
            return res
          })
      )
    )
  }
})

importScripts('/mockServiceWorker.js')
