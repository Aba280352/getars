// נוצר ב-build.mjs. רשת קודם, ואם אין רשת מהמטמון
const V = 'getars-myac2w1v', FILES = ["./","css/fonts.css","css/site.css","js/app.js","js/world.js","manifest.webmanifest","img/freha.webp","img/joke1.webp","img/joke2.webp","img/n1.webp","img/n2.webp","img/n3.webp","img/n4.webp","img/n5.webp","img/n6.webp","img/pouch.webp","img/w01.webp","img/w02.webp","img/w03.webp","img/w04.webp","img/w05.webp","img/w06.webp","img/w07.webp","img/w08.webp","img/w09.webp","img/w10.webp","fonts/assistant-hebrew-400-normal.woff2","fonts/assistant-hebrew-600-normal.woff2","fonts/assistant-hebrew-700-normal.woff2","fonts/assistant-latin-400-normal.woff2","fonts/assistant-latin-600-normal.woff2","fonts/assistant-latin-700-normal.woff2","fonts/discovery-bold.woff2","fonts/discovery-medium.woff2","fonts/karantina-hebrew-700-normal.woff2","fonts/karantina-latin-700-normal.woff2","icons/apple-touch-icon.png","icons/icon-192.png","icons/icon-512.png","icons/icon-maskable.png","vendor/three.module.js","vendor/three.core.js"];
self.addEventListener('install', (e) => { self.skipWaiting(); e.waitUntil(caches.open(V).then((c) => Promise.allSettled(FILES.map((f) => c.add(f))))); });
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== V).map((k) => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith(fetch(e.request).then((r) => { if (r.ok) { const cp = r.clone(); caches.open(V).then((c) => c.put(e.request, cp)); } return r; }).catch(() => caches.match(e.request, { ignoreSearch: true }).then((r) => r || caches.match('./'))));
});
