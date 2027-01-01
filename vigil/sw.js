/* keeps the app and every sound it has played, so it opens with no signal */
const V = 'vigil-7', CORE = ['./', 'app/', 'css/vigil.css', 'js/bolt.js', 'js/scenes.js', 'js/scenery.js', 'js/sky.js', 'js/torch.js', 'js/audio.js', 'js/tube.js', 'js/app.js', 'js/drops.js', 'js/worklet.js', 'js/thunder-worker.js', 'fonts/marcellus-latin-400-normal.woff2', 'fonts/barlow-semi-condensed-latin-400-normal.woff2', 'fonts/barlow-semi-condensed-latin-500-normal.woff2', 'fonts/barlow-semi-condensed-latin-600-normal.woff2', 'icons/icon-180.png', 'icons/icon-192.png', 'icons/white-hdr.png', 'app/manifest.webmanifest', 'audio/rain-stone.mp3', 'audio/rain-downpour.mp3', 'audio/wind.mp3', 'audio/city.mp3', 'audio/thunder-g5.mp3', 'audio/thunder-h2.mp3', 'audio/thunder-g6.mp3'];
self.addEventListener('install', e => e.waitUntil(caches.open(V).then(c => Promise.allSettled(CORE.map(u => c.add(new Request(u, { cache: 'reload' }))))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('vigil-') && x !== V && x !== 'vigil-audio-1').map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin || !u.pathname.startsWith(new URL(self.registration.scope).pathname)) return;
  const audio = u.pathname.endsWith('.mp3'), key = u.origin + u.pathname;
  if (audio) return e.respondWith(caches.match(key).then(r => r || fetch(key).then(n => { if (n.status === 200) { const c = n.clone(); e.waitUntil(caches.open('vigil-audio-1').then(x => x.put(key, c))); } return n; })));
  /* pages and code: always check for the newest when online (past the browser's own 10-minute cache), the saved copy when not */
  e.respondWith(fetch(e.request, { cache: 'no-cache' }).then(n => { if (n.ok) { const c = n.clone(); e.waitUntil(caches.open(V).then(x => x.put(key, c))); } return n; }).catch(() => caches.match(key).then(r => r || caches.match(new URL('./', self.registration.scope).href))));
});
