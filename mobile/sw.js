const prefix = "hamset-" + self.registration.scope + "-",
  cacheName = prefix + "632c28fce2e5189a";
const scope=self.registration.scope;
const files = [
  ...["media/hd/1138.mp4", "media/hd/2001.mp4", "media/hd/4056.mp4", "media/hd/6012.mp4", "media/hd/2005.mp4", "media/hd/4003.mp4", "media/hd/4004.mp4", "media/hd/6020.mp4", "media/hd/1008.mp4", "media/hd/2006.mp4", "media/hd/1009.mp4", "media/hd/7051.mp4", "media/hd/3119.mp4", "media/hd/3003.mp4", "media/hd/4148.mp4", "media/hd/4142.mp4", "media/hd/6032.mp4", "media/hd/5021.mp4", "media/hd/6002.mp4", "media/hd/5094.mp4"],
  "index.html",
  "manifest.webmanifest",
  "icon192.png",
  "icon512.png",
  "icon180.png",
];
self.addEventListener("install", (e) =>
  e.waitUntil(
    caches
      .open(cacheName)
      .then((cache) =>
        cache.addAll(
          files.map(
            (f) =>
              new Request(new URL(f, self.registration.scope), {
                cache: "reload",
              }),
          ),
        ),
      ).then(() => self.skipWaiting()),
  ),
);
self.addEventListener("activate", (e) =>
  e.waitUntil(
    (async () => {
      for (const key of await caches.keys())
        if (key.startsWith(prefix) && key !== cacheName)
          await caches.delete(key);
      await self.clients.claim();
    })(),
  ),
);
self.addEventListener("fetch", (e) => {
  const url = new URL(e.request.url);
  if (
    e.request.method !== "GET" ||
    !url.href.startsWith(self.registration.scope)
  )
    return;
  const path =
    url.pathname.slice(new URL(self.registration.scope).pathname.length) ||
    "index.html";
  if (files.includes(path))e.respondWith(load(path,e.request));
});
async function load(file,request){
  const cached=await (await caches.open(cacheName)).match(new URL(file,scope))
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
