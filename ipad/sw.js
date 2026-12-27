const CACHE='skipp-ipad-hq-v702-1',files=['index.html','app.js','styles.css','premium-ui.css','premium-ui.js','voice64-index.js','manifest.json','icon-192.png','icon-180.png','icon-512.png','assets/skip-theme-muted.webp','assets/skip-theme-emerald.webp'];
async function notify(msg){for(const c of await clients.matchAll({includeUncontrolled:true}))c.postMessage(msg)}
async function cacheApp(){
 const cache=await caches.open(CACHE);
 try{await cache.addAll(files);await notify('cached')}catch(e){await notify('cache-error');throw e}
}
self.addEventListener('install',e=>e.waitUntil(cacheApp().then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(clients.claim()));
self.addEventListener('message',e=>{if(e.data==='cache')e.waitUntil(cacheApp())});
self.addEventListener('fetch',e=>{
 const url=new URL(e.request.url),base=new URL(self.registration.scope);
 if(e.request.method!=='GET'||url.origin!==base.origin||!url.pathname.startsWith(base.pathname))return;
 const f=url.pathname.slice(base.pathname.length)||'index.html';
 if(files.includes(f))e.respondWith(caches.open(CACHE).then(async c=>await c.match(f)||fetch(e.request)))
});
