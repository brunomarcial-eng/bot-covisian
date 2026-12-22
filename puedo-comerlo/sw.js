// Service worker de «¿Puedo comerlo?»: guarda la app en el móvil para que abra y funcione SIN COBERTURA
// (por ejemplo, dentro de un supermercado).
//
// - Al instalarse, guarda la app entera (PRECACHE: pantallas, motor, guía, estilos, letras, iconos y el lector
//   de códigos de barras). La lista y la versión las escribe `node scripts/sw.mjs`; una prueba avisa si se
//   olvida regenerarla.
// - El lector de texto de fotos (vendor/tesseract-*, ~6 MB) se guarda la primera vez que se usa o cuando la app
//   lo prepara para usarlo sin cobertura (src/sinconexion.js).
// - Las funciones /api/* y lo de fuera (Open Food Facts, catálogo de Supabase) NO pasan por aquí: van siempre
//   a la red, y la app sabe qué hacer si no hay.

// <precache> — generado por scripts/sw.mjs, no editar a mano
const VERSION = '2038eef1d478';
const PRECACHE = [
  './index.html',
  './styles.css',
  './manifest.webmanifest',
  './icon.svg',
  './icon-192.png',
  './icon-512.png',
  './icon-maskable-512.png',
  './apple-touch-icon.png',
  './src/app.js',
  './src/capture/barcode.js',
  './src/capture/camera.js',
  './src/capture/catalogo-fila.js',
  './src/capture/catalogo.js',
  './src/capture/image.js',
  './src/capture/ocr.js',
  './src/capture/off.js',
  './src/capture/producto.js',
  './src/capture/reader.js',
  './src/config.js',
  './src/engine/classify.js',
  './src/engine/claves.js',
  './src/engine/etiqueta.js',
  './src/engine/foods.js',
  './src/engine/index.js',
  './src/engine/levels.js',
  './src/engine/lexicon.js',
  './src/engine/normalize.js',
  './src/engine/paginas.js',
  './src/engine/temas.js',
  './src/pendientes.js',
  './src/sinconexion.js',
  './src/store.js',
  './src/ui/ajustes.js',
  './src/ui/art-ui.js',
  './src/ui/art/art-css.js',
  './src/ui/art/base.js',
  './src/ui/art/categorias.js',
  './src/ui/art/destellos.js',
  './src/ui/art/extras.js',
  './src/ui/art/mesa.js',
  './src/ui/art/piezas.js',
  './src/ui/art/platos.js',
  './src/ui/aviso.js',
  './src/ui/buscar.js',
  './src/ui/claves.js',
  './src/ui/components.js',
  './src/ui/dom.js',
  './src/ui/entries.js',
  './src/ui/etiqueta-ui.js',
  './src/ui/feedback.js',
  './src/ui/ficha.js',
  './src/ui/firma.js',
  './src/ui/fuera.js',
  './src/ui/historial.js',
  './src/ui/home.js',
  './src/ui/instalar.js',
  './src/ui/lista.js',
  './src/ui/nudges.js',
  './src/ui/onboarding.js',
  './src/ui/panel.js',
  './src/ui/photo.js',
  './src/ui/phrase.js',
  './src/ui/profile-fields.js',
  './src/ui/recalc.js',
  './src/ui/resultado.js',
  './src/ui/router.js',
  './src/ui/super.js',
  './src/ui/tone.js',
  './src/ui/visor.js',
  './src/visitas.js',
  './fonts/fraunces-latin-var.woff2',
  './fonts/sourcesans3-latin-var.woff2',
  './vendor/zxing-0.21.3/zxing.min.js',
  './vendor/zxing-wasm-3.1.8/reader.js',
  './vendor/zxing-wasm-3.1.8/share.js',
  './vendor/zxing-wasm-3.1.8/zxing_reader.wasm',
];
const VENDOR_DIRS = ['tesseract-6.0.1', 'tesseract-core-6.0.0', 'tesseract-spa-1.0.0', 'zxing-0.21.3', 'zxing-wasm-3.1.8'];
// </precache>

const APP_CACHE = `pc-app-${VERSION}`;
const VENDOR_CACHE = 'pc-vendor-v1';

self.addEventListener('install', (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(APP_CACHE);
      await cache.addAll(PRECACHE.map((p) => new Request(p, { cache: 'reload' })));
      await self.skipWaiting();
    })(),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(keys.filter((k) => k.startsWith('pc-app-') && k !== APP_CACHE).map((k) => caches.delete(k)));
      // Librerías de versiones que ya no se usan (llevan la versión en la carpeta): fuera, que ocupan.
      if (keys.includes(VENDOR_CACHE)) {
        const vendor = await caches.open(VENDOR_CACHE);
        for (const req of await vendor.keys()) {
          const dir = new URL(req.url).pathname.split('/vendor/')[1]?.split('/')[0];
          if (!VENDOR_DIRS.includes(dir)) await vendor.delete(req);
        }
      }
      await self.clients.claim();
    })(),
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  // Las funciones y el catálogo (que va a IndexedDB) van directos a la red.
  if (url.pathname.startsWith('/api/') || url.pathname.startsWith('/catalogo/')) return;
  // El recuento anónimo de visitas (Vercel) va a la red; sin cobertura, simplemente no cuenta.
  if (url.pathname.startsWith('/_vercel/')) return;
  // Las páginas públicas para buscadores (embarazo/, sitemap.xml, robots.txt) no son la app: van a la red.
  if (url.pathname.startsWith('/embarazo') || url.pathname === '/sitemap.xml' || url.pathname === '/robots.txt') return;

  // Abrir la app (cualquier ruta con #): siempre la página guardada; si no la hay, la red.
  if (req.mode === 'navigate') {
    event.respondWith(
      (async () => {
        const cache = await caches.open(APP_CACHE);
        return (await cache.match('./index.html')) || fetch(req);
      })(),
    );
    return;
  }

  // Librerías grandes (vendor/): se guardan la primera vez que se piden. Llevan la versión en la carpeta.
  if (url.pathname.startsWith('/vendor/')) {
    event.respondWith(
      (async () => {
        const app = await caches.open(APP_CACHE);
        const hit = (await app.match(req, { ignoreSearch: true })) || (await caches.match(req, { cacheName: VENDOR_CACHE }));
        if (hit) return hit;
        const res = await fetch(req);
        if (res.ok) {
          const vendor = await caches.open(VENDOR_CACHE);
          await vendor.put(req, res.clone());
        }
        return res;
      })(),
    );
    return;
  }

  // El resto de la app: lo guardado; si algo no está (no debería), la red.
  event.respondWith(
    (async () => {
      const cache = await caches.open(APP_CACHE);
      return (await cache.match(req, { ignoreSearch: true })) || fetch(req);
    })(),
  );
});
