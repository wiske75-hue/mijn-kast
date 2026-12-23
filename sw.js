/* Zorgt dat de app zonder internet opent. Verhoog VERSIE bij elke nieuwe versie.
   Andere apps op hetzelfde adres (…github.io) hebben hun eigen cache: enkel "mijn-kast-…" opruimen. */
const VERSIE = 'mijn-kast-v30', KNIP = 'mijn-kast-knip-1', GEDEELD = 'mijn-kast-gedeeld';
const BESTANDEN = ['./', 'style.css', 'app.js', 'store.js', 'vorm.js', 'hulp.js', 'looks.js', 'vandaag.js', 'studio.js', 'beste.js', 'kleuradvies.js', 'figuur.js', 'vormen.js', 'vorm-scherm.js', 'gaten.js', 'advies-scherm.js', 'poppetje.js', 'minijij.js', 'inspo.js', 'plezier.js', 'iconen.js', 'stickers.js', 'stickerboek.js', 'stapel.js', 'samenstel.js', 'bouwer.js', 'inspo-scherm.js', 'inzicht.js', 'jaar.js', 'profiel.js', 'koffer.js', 'pak-scherm.js', 'inzicht-scherm.js', 'weer.js', 'foto.js', 'knip.js', 'knip-worker.js', 'stylist.js', 'backup.js', 'manifest.webmanifest',
  'icons/icon-192.png', 'icons/icon-512.png', 'fonts/jakarta-latin.woff2', 'fonts/jakarta-latin-ext.woff2', 'fonts/fredoka-latin.woff2', 'fonts/fredoka-latin-ext.woff2'];
self.addEventListener('install', e => e.waitUntil(caches.open(VERSIE).then(c => c.addAll(BESTANDEN.map(b => new Request(b, { cache: 'reload' }))))));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('mijn-kast-') && k !== VERSIE && k !== KNIP && k !== GEDEELD).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('message', e => { if (e.data === 'vernieuw') self.skipWaiting(); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  /* een foto die je vanuit een andere app deelt: even klaarleggen en de app openen. Ze verlaat je toestel niet. */
  if (e.request.method === 'POST' && u.origin === location.origin && u.searchParams.has('deel')) {
    e.respondWith((async () => { await caches.delete(GEDEELD); const f = await e.request.formData().then(d => d.getAll('foto').find(x => x && x.size && x.size < 6e7 && /^image\//.test(x.type))).catch(() => null); if (f) await (await caches.open(GEDEELD)).put('foto', new Response(f, { headers: { 'content-type': f.type } })); return Response.redirect('./?gedeeld=1', 303); })());
    return;
  }
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  /* de uitkniphulp (8 MB) pas bewaren bij het eerste gebruik */
  if (u.pathname.includes('/vendor/knip/')) {
    e.respondWith(caches.open(KNIP).then(async c => { const h = await c.match(e.request); if (h) return h; const r = await fetch(e.request); if (r.ok) await c.put(e.request, r.clone()).catch(() => {}); return r; }));
    return;
  }
  e.respondWith(caches.open(VERSIE).then(async c => (await c.match(e.request.mode === 'navigate' ? './' : e.request, { ignoreSearch: true })) || fetch(e.request)));
});
