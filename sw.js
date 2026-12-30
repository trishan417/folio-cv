const CACHE='folio-cv-public-23-1'
const urls=["folio23.js","folio23.css","account22.css","account22.js?v=23","supabase22.js","config22.js","./", "folio21.js?v=23", "folio21.css?v=21.1", "index.html", "about.html", "privacy.html", "faq.html", "info.css?v=23", "folio192.png", "folio512.png", "manifest.webmanifest", "canvas.js", "pdf.min.mjs", "pdf.worker.min.mjs", "words.json", "folio20.css?v=20.2", "upgrade.css", "five.css?v=16", "pages.css", "portrait.css", "ten.css", "eleven.css", "twelve.css", "v17.css?v=17", "privacy.css?v=18", "folio19.css?v=19", "studio.js?v=23", "fflate.js", "five.js?v=19", "import.js", "education.js?v=20.2", "pages.js?v=19", "portrait.js?v=23", "ten.js?v=23", "transfer.js?v=23", "eleven.js", "review.js", "twelve.js?v=20.2", "save.js", "export.js?v=17", "v17.js?v=22", "privacy.js?v=23", "folio19.js?v=23", "folio20.js?v=23", "features.js?v=23"].map(path=>new URL(path,self.registration.scope).href)
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(CACHE)
 await cache.addAll(urls.map(url=>new Request(url,{cache:'reload'})))
})()))
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const key of await caches.keys())if(key.startsWith('folio-cv-public-')&&key!==CACHE)await caches.delete(key)
 await self.clients.claim()
})()))
self.addEventListener('fetch',event=>{
 const req=event.request
 if(req.method!=='GET'||!urls.includes(req.url))return
 event.respondWith((async()=>{
 const cache=await caches.open(CACHE)
 if(req.mode==='navigate'){
 try{const live=await fetch(req);if(live.ok)return live}catch{}
 }
 return (await cache.match(req))||fetch(req)
 })())
})
