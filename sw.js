// Once internet, olmazsa saklanan kopya. veri.json'u sayfa kendisi saklar.
const A="ders-defteri-3",D=["./","index.html","stil.css","uygulama.js","manifest.json","simge-192.png"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(A).then(c=>c.addAll(D)));self.skipWaiting()});
self.addEventListener("activate",e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==A&&x.startsWith("ders-defteri-")).map(x=>caches.delete(x)))).then(()=>clients.claim())));
self.addEventListener("fetch",e=>{const u=new URL(e.request.url);if(e.request.method!=="GET"||u.origin!==location.origin||u.pathname.endsWith("veri.json"))return;
e.respondWith(fetch(e.request).then(r=>{if(r.ok){const k=r.clone();e.waitUntil(caches.open(A).then(c=>c.put(e.request,k)))}return r}).catch(async()=>await caches.match(e.request,{ignoreSearch:true})||Response.error()))});
