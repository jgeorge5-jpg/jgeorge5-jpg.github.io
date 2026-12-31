/* Keeps the page itself on the phone, so songs in Files play without a signal. Newest version first, saved copy second. */
const SHELF = 'surge-1';
addEventListener('install', e => { skipWaiting(); e.waitUntil(caches.open(SHELF).then(c => c.addAll(['./', 'icon-180.png']))); });
addEventListener('activate', e => e.waitUntil(clients.claim()));
addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || (u.origin !== location.origin && !/^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname))) return;
  e.respondWith(fetch(e.request).then(r => {
    if (r.ok || r.type === 'opaque') { const copy = r.clone(); caches.open(SHELF).then(c => c.put(e.request, copy)); }
    return r;
  }).catch(async () => (await caches.match(e.request, {ignoreSearch:true})) || (e.request.mode === 'navigate' ? caches.match('./') : Response.error())));
});
