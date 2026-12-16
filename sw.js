const C='sigma-v3';
const CORE=['./','./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png','./apple-touch-icon.png','./favicon.png'];
const OK=[self.location.origin,'https://fonts.googleapis.com','https://fonts.gstatic.com','https://www.gstatic.com'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(CORE.map(u=>new Request(u,{cache:'reload'})))));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;
  let u;try{u=new URL(r.url)}catch(_){return}
  if(!OK.includes(u.origin))return;
  // Страница: сначала сеть (чтобы обновления приходили сразу), без сети — из кэша
  if(r.mode==='navigate'||(u.origin===self.location.origin&&/\/(index\.html)?$/.test(u.pathname))){
    e.respondWith(fetch(r,{cache:'no-cache'}).then(res=>{if(res.ok){const cp=res.clone();caches.open(C).then(c=>c.put('./index.html',cp))}return res})
      .catch(()=>caches.match('./index.html')));return}
  e.respondWith(caches.open(C).then(async c=>{const hit=await c.match(r,{ignoreSearch:u.origin===self.location.origin});
    const net=fetch(r).then(res=>{if(res.ok||res.type==='opaque')c.put(r,res.clone());return res}).catch(()=>hit||Response.error());
    if(hit){e.waitUntil(net.catch(()=>{}));return hit}return net}))});
