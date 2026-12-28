const version = 'notes-v1'
const root = new URL('./', self.location).href
self.addEventListener('install', event => {
  event.waitUntil(caches.open(version).then(cache => cache.add(root)).then(() => self.skipWaiting()))
})
self.addEventListener('activate', event => event.waitUntil(self.clients.claim()))
self.addEventListener('fetch', event => {
  if (event.request.mode !== 'navigate' || event.request.url.split('#')[0] !== root) return
  event.respondWith((async () => {
    const cache = await caches.open(version)
    try {
      const result = await fetch(root, {cache: 'no-cache', signal: AbortSignal.timeout(4500)})
      if (result.ok) {
        await cache.put(root, result.clone())
        return result
      }
    } catch {}
    return (await cache.match(root)) || Response.error()
  })())
})
