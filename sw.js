const CACHE = 'megan-shell-v14';
const ASSETS = ['./','./index.html','./style.css','./face.js','./skills.js','./tools.js','./memory.js','./controls.js','./menu.js','./web.js','./image.js','./mood.js','./history.js','./features.js','./app.js','./hud.js','./shell.js','./manifest.json','./icon-192.png','./icon-512.png'];
self.addEventListener('install', event => event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(ASSETS)).then(() => self.skipWaiting())));
self.addEventListener('activate', event => event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET' || new URL(event.request.url).origin !== location.origin) return;
  event.respondWith(caches.match(event.request).then(cached => {
    const fresh = fetch(event.request).then(response => { if (response.ok) caches.open(CACHE).then(c => c.put(event.request, response.clone())); return response; }).catch(() => cached);
    return cached || fresh;
  }));
});
