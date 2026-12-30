const CACHE='folio-cv-public-22-3'
const urls=["account22.css","account22.js","supabase22.js","config22.js","./", "folio21.js?v=22", "folio21.css?v=21.1", "index.html", "about.html", "privacy.html", "faq.html", "info.css", "folio192.png", "folio512.png", "manifest.webmanifest", "canvas.js", "pdf.min.mjs", "pdf.worker.min.mjs", "words.json", "folio20.css?v=20.2", "upgrade.css", "five.css?v=16", "pages.css", "portrait.css", "ten.css", "eleven.css", "twelve.css", "v17.css?v=17", "privacy.css?v=18", "folio19.css?v=19", "studio.js?v=22", "fflate.js", "five.js?v=19", "import.js", "education.js?v=20.2", "pages.js?v=19", "portrait.js", "ten.js?v=21.1", "transfer.js?v=21.1", "eleven.js", "review.js", "twelve.js?v=20.2", "save.js", "export.js?v=17", "v17.js?v=22", "privacy.js?v=22", "folio19.js?v=22", "folio20.js?v=22", "features.js?v=20.2"].map(path=>new URL(path,self.registration.scope).href)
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
