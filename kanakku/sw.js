/* Keeps the app and its reader on the phone, so it opens fast and reads receipts without a signal. */
const V = 'kanakku-3', BIG = 'kanakku-reader-1', SHELL = ['./', 'app.css', 'app.js', 'store.js', 'kinds.js', 'elephant.js', 'sound.js', 'scan.js', 'files.js', 'parse.js', 'stores.js', 'statement.js', 'bill.js', 'gift.js', 'demo.js', 'sample.jpg', 'icon-180.png', 'icon-192.png', 'f/baloo.woff2', 'f/baloo-ml.woff2', 'f/atk.woff2', 'f/mono.woff2', 'engine/reader.js', 'engine/ort.wasm.min.js'];
const isBig = p => /\/engine\/.+\.(gz|onnx|txt)$/.test(p);
addEventListener('message', e => e.data === 'now' && skipWaiting());
addEventListener('install', e => { e.waitUntil(caches.open(V).then(c => c.addAll(SHELL.map(u => new Request(u, { cache: 'reload' }))))); });
addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('kanakku') && x !== V && x !== BIG).map(x => caches.delete(x)))).then(() => clients.claim())));
addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin || !u.pathname.startsWith(new URL(registration.scope).pathname)) return;
  if (isBig(u.pathname)) return e.respondWith(caches.open(BIG).then(async c => (await c.match(e.request)) || fetch(e.request).then(r => { if (r.ok && r.status === 200) c.put(e.request, r.clone()).catch(() => 0); return r; })));
  /* one version at a time: everything comes from the same set, so old and new files never mix */
  e.respondWith((async () => { const c = await caches.open(V); return (await c.match(e.request.mode === 'navigate' ? './' : e.request, { ignoreSearch: true })) || fetch(e.request); })());
});
