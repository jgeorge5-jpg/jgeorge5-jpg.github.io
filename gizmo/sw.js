/* Keeps the whole app on the phone so it opens with no signal.
   Pages and code: newest first, the saved copy if the network takes over 3 seconds. Pictures and fonts: saved copy first.
   Change SHELF whenever a picture or font changes. */
const SHELF = 'gizmo-1';
const FILES = ['./', 'style.css', 'facts.js', 'care.js', 'core.js', 'home.js', 'care-pages.js', 'more.js', 'start.js', 'manifest.webmanifest', 'fonts/baloo.woff2', 'fonts/atkinson.woff2', 'img/blink.webp', 'img/body_bandana.webp', 'img/body_beach.webp', 'img/body_birthday.webp', 'img/body_chef.webp', 'img/body_garden.webp', 'img/body_kasavu.webp', 'img/body_none.webp', 'img/body_pajamas.webp', 'img/body_puffer.webp', 'img/body_raincoat.webp', 'img/body_santa.webp', 'img/body_scarf.webp', 'img/body_sunday.webp', 'img/body_sweater.webp', 'img/fit_bandana.webp', 'img/fit_beach.webp', 'img/fit_birthday.webp', 'img/fit_chef.webp', 'img/fit_garden.webp', 'img/fit_kasavu.webp', 'img/fit_none.webp', 'img/fit_pajamas.webp', 'img/fit_puffer.webp', 'img/fit_raincoat.webp', 'img/fit_santa.webp', 'img/fit_scarf.webp', 'img/fit_sunday.webp', 'img/fit_sweater.webp', 'img/happy.webp', 'img/hat_bare.webp', 'img/hat_beanie.webp', 'img/hat_bow.webp', 'img/hat_chef.webp', 'img/hat_party.webp', 'img/hat_rain.webp', 'img/hat_santa.webp', 'img/hat_shades.webp', 'img/hat_straw.webp', 'img/head_bare.webp', 'img/head_beanie.webp', 'img/head_bow.webp', 'img/head_chef.webp', 'img/head_party.webp', 'img/head_rain.webp', 'img/head_santa.webp', 'img/head_shades.webp', 'img/head_straw.webp', 'img/icon-180.png', 'img/icon-192.png', 'img/icon-512.png', 'img/icon-mask.png', 'img/p_ball.webp', 'img/p_bed.webp', 'img/p_bone.webp', 'img/p_bowl.webp', 'img/p_brush.webp', 'img/p_cake.webp', 'img/p_camera.webp', 'img/p_clippers.webp', 'img/p_clock.webp', 'img/p_ears.webp', 'img/p_eyes.webp', 'img/p_firstaid.webp', 'img/p_gate.webp', 'img/p_hanger.webp', 'img/p_leash.webp', 'img/p_paper.webp', 'img/p_paw.webp', 'img/p_pill.webp', 'img/p_plant.webp', 'img/p_scale.webp', 'img/p_scissors.webp', 'img/p_shield.webp', 'img/p_toothbrush.webp', 'img/p_tub.webp', 'img/tail.webp'];
addEventListener('install', e => { skipWaiting(); e.waitUntil(caches.open(SHELF).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' }))))); });
addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('gizmo-') && n !== SHELF).map(n => caches.delete(n)))).then(() => clients.claim())));
addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin || !u.pathname.startsWith(new URL('./', location.href).pathname)) return;
  const saved = () => caches.match(e.request, { ignoreSearch: true }).then(r => r || (e.request.mode === 'navigate' ? caches.match('./') : undefined));
  const fresh = () => fetch(e.request).then(r => { if (r.ok) { const copy = r.clone(); e.waitUntil(caches.open(SHELF).then(c => c.put(e.request, copy))); } return r; });
  if (/\/(img|fonts)\//.test(u.pathname)) { e.respondWith(saved().then(r => r || fresh())); return; }
  e.respondWith((async () => {
    const net = fresh(); net.catch(() => {});
    const first = await Promise.race([net.catch(() => null), new Promise(r => setTimeout(r, 3000, null))]);
    return first || await saved() || net;
  })());
});
