// files and version are supplied by offline.mjs for this build only.
const scope=self.registration.scope
const prefix='hamset-library-preview:'+scope+':'
const downloads='hamset-downloads:'+scope
const cacheName=prefix+version
self.addEventListener('install',event=>event.waitUntil((async()=>{
  const cache=await caches.open(cacheName)
  await cache.addAll(files.map(file=>new Request(new URL(file,scope),{cache:'reload'})))
  await self.skipWaiting()
})()))
self.addEventListener('activate',event=>event.waitUntil((async()=>{
  for(const name of await caches.keys())if(name.startsWith(prefix)&&name!==cacheName)await caches.delete(name)
  const cache=await caches.open(downloads)
  const valid=new Set(Object.entries(videos).map(([file,hash])=>new URL(file+'?v='+hash,scope).href))
  for(const key of await cache.keys())if(!valid.has(key.url))await cache.delete(key)
  await self.clients.claim()
})()))
async function load(file,request){
  const hash=videos[file]
  const cached=await (await caches.open(hash?downloads:cacheName)).match(new URL(hash?file+'?v='+hash:file,scope))
  if(!cached)return fetch(request)
  const range=request.headers.get('range')
  if(!range || !file.endsWith('.mp4'))return cached
  const match=/^bytes=(\d+)-(\d*)$/.exec(range)
  if(!match)return fetch(request)
  const body=await cached.blob()
  const start=Number(match[1]),end=match[2]?Math.min(Number(match[2]),body.size-1):body.size-1
  if(start>end)return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+body.size}})
  return new Response(body.slice(start,end+1),{status:206,headers:{
    'Content-Range':'bytes '+start+'-'+end+'/'+body.size,'Content-Type':'video/mp4',
    'Content-Length':String(end-start+1),'Accept-Ranges':'bytes'
  }})
}
self.addEventListener('fetch',event=>{
  const request=event.request
  if(request.method!=='GET'||!request.url.startsWith(scope))return
  const path=request.url.slice(scope.length).split('?')[0]||'index.html'
  if(files.includes(path)||Object.hasOwn(videos,path))event.respondWith(load(path,request))
})
