const CACHE_NAME = 'bourbon-ledger-v10';
const ASSETS = ["./", "./index.html", "./manifest.json", "./icons/icon-72x72.png", "./icons/icon-96x96.png", "./icons/icon-128x128.png", "./icons/icon-144x144.png", "./icons/icon-152x152.png", "./icons/icon-192x192.png", "./icons/icon-384x384.png", "./icons/icon-512x512.png"];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE_NAME).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== CACHE_NAME).map(x => caches.delete(x)))).then(() => self.clients.claim())); });
// network-first for the app page so updates show up; cache fallback offline. Never touch API calls.
// Network-first, bypassing the browser HTTP cache so new versions show up immediately; cache is the offline fallback.
// Fetch by URL (not the Request) because a navigate-mode Request can't be re-fetched with custom options.
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  const key = e.request.mode === 'navigate' ? './index.html' : e.request;
  e.respondWith(fetch(e.request.url, { cache: 'no-cache' }).then(r => {
    if (r.ok) { const c = r.clone(); caches.open(CACHE_NAME).then(ca => ca.put(key, c)); }
    return r;
  }).catch(() => caches.match(key).then(r => r || caches.match('./index.html'))));
});
