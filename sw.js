// Funcionamiento sin conexión: la app se guarda al abrirla; los modelos de rostro/fondo se guardan la primera vez que se usan.
// shortcut: caché sin límite de tamaño ni limpieza de entradas viejas salvo por versión; subir VERSION al publicar cambios.
const VERSION = 'fp-v1', SHELL = ['./', 'index.html', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(VERSION).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(caches.open(VERSION).then(async c => {
    const hit = await c.match(e.request, {ignoreSearch: false});
    const red = fetch(e.request).then(r => { if (r && r.ok) c.put(e.request, r.clone()); return r; }).catch(() => null);
    return hit || (await red) || (e.request.mode === 'navigate' ? c.match('./') : Response.error());
  }));
});
