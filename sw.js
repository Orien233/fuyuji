const cacheName='fuyuji-7.3.0'
const assets = ['./','./index.html','./app.js','./resident.js','./atlas.js','./knowledge.js','./gallery.js','./library.js','./panels.css','./guests.css','./choices.js','./pixel.js','./guest-art.js','./guest-panel.js','./guest-life.js','./common.js','./sim.js','./society.js','./stories.js','./terrain-worker.js','./sound.js','./manifest.webmanifest','./isle-192.png','./isle-512.png']
self.addEventListener('install', event => event.waitUntil(
  caches.open(cacheName).then(cache => cache.addAll(assets.map(path => new Request(path,{cache:'reload'}))))
))
// Let existing simulations finish before taking over with a new engine.
self.addEventListener('activate', event => event.waitUntil((async()=>{
  for (const key of await caches.keys())
    if(key.startsWith('fuyuji-') && key!==cacheName) await caches.delete(key)
  await self.clients.claim()
})()))
self.addEventListener('fetch',event=>{
  if(event.request.method!=='GET') return
  const url=new URL(event.request.url)
  url.search=''
  if(!assets.some(path=>new URL(path,self.registration.scope).href===url.href)) return
  event.respondWith(caches.open(cacheName).then(async cache=>
    await cache.match(url.href) || fetch(event.request)))
})
