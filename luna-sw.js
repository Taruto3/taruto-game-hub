const key='taruto-luna-v5',assets=['luna.html','luna.webmanifest','luna-180.png','luna-192.png','luna-512.png'].map(p=>new URL(p,self.location.href).href)
self.addEventListener('install',evt=>evt.waitUntil((async()=>{
 const box=await caches.open(key)
 await box.addAll(assets.map(url=>new Request(url,{cache:'reload'})))
 await self.skipWaiting()
})()))
self.addEventListener('activate',evt=>evt.waitUntil((async()=>{
 for(const k of await caches.keys())if(k.startsWith('taruto-luna-v')&&k!==key)await caches.delete(k)
 await self.clients.claim()
})()))
self.addEventListener('fetch',evt=>{
 if(evt.request.method!=='GET')return
 const url=new URL(evt.request.url);url.search='';url.hash=''
 if(!assets.includes(url.href))return
 evt.respondWith((async()=>{
 const box=await caches.open(key),saved=await box.match(url.href)
 try{
  const response=await fetch(evt.request,{cache:'no-cache'})
  if(response.ok&&!response.redirected){
   const copy=response.clone()
   await box.put(url.href,copy).catch(()=>{})
  }
  return response.ok?response:saved||response
 }catch(err){if(saved)return saved;throw err}
 })())
})
