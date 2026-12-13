const CACHE = "kural-v11-demo-cloud";
const FILES = ["./","index.html","style.css","parser.js","growth.js","who-tables.js","app.js","offline.js","manifest.json","icon-192.png","icon-512.png","due.js","due-voice.js","sync.js"];
const URLS = new Set(FILES.map(f=>new URL(f,self.registration.scope).href));

self.addEventListener("install",e=>{
  e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()));
});
self.addEventListener("activate",e=>{
  e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith("kural-")&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));
});
self.addEventListener("fetch",e=>{
  if(e.request.method!=="GET" || !URLS.has(e.request.url))return;
  // Only the static worker app is cached; never cache API or supervisor responses.
  e.respondWith(caches.match(e.request).then(hit=>hit||fetch(e.request)));
});
