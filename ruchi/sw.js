/* Keeps the app, its recipes and the photos she has seen on the phone, so it opens fast and works without a signal. */
const V = 'ruchi-1', PICS = 'ruchi-pics', SHELL = ['./', 'app.css', 'app.js', 'store.js', 'food.js', 'parse.js', 'live.js', 'amount.js', 'pookalam.js', 'sound.js', 'wrapped.js', 'gift.js', 'recipes.json', 'icon-180.png', 'icon-192.png', 'f/baloo.woff2', 'f/baloo-ml.woff2', 'f/atk.woff2'];
addEventListener('install', e => { skipWaiting(); e.waitUntil(caches.open(V).then(c => c.addAll(SHELL.map(u => new Request(u, {cache:'reload'}))))); });
addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('ruchi') && x !== V && x !== PICS).map(x => caches.delete(x)))).then(() => clients.claim())));
const trim = async () => { const c = await caches.open(PICS), k = await c.keys(); for (const r of k.slice(0, Math.max(0, k.length - 320))) await c.delete(r); };
addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET') return;
  if (u.hostname === 'wsrv.nl') return e.respondWith(caches.open(PICS).then(async c => (await c.match(e.request)) || fetch(e.request).then(r => { if (r.ok) { c.put(e.request, r.clone()); trim(); } return r; })));
  if (u.origin !== location.origin || !u.pathname.startsWith(new URL(registration.scope).pathname)) return;
  e.respondWith((async () => { const c = await caches.open(V); try { const slow = new Promise((_, no) => setTimeout(no, 3500, new Error('slow'))), r = await Promise.race([fetch(e.request), slow]); if (r.ok) c.put(e.request, r.clone()); return r; } catch { return (await c.match(e.request, {ignoreSearch:true})) || (e.request.mode === 'navigate' ? c.match('./') : fetch(e.request)); } })());
});
