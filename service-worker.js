/* ==========================================================================
   THREADS BY ANSHIKA — Production Service Worker
   ==========================================================================
   Strategies:
   - HTML Navigations      : Network-First -> cached index.html -> offline.html
   - Static App Shell      : Cache-First (CSS, JS, manifest, icons)
   - Product/Gallery Images: Stale-While-Revalidate (bounded cache size)
   - Google Fonts          : Stale-While-Revalidate
   - Videos & Submissions  : Network-Only (never cache large .mp4s or POSTs)
   ========================================================================== */

const CACHE_VERSION = 'v1.0.18';
const STATIC_CACHE = `tba-static-${CACHE_VERSION}`;
const IMAGE_CACHE = `tba-images-${CACHE_VERSION}`;
const FONT_CACHE = `tba-fonts-${CACHE_VERSION}`;
const MAX_IMAGE_ENTRIES = 45;

// Core App Shell assets (relative paths for GitHub Pages & subpath compatibility)
const CORE_SHELL_ASSETS = [
  './',
  './index.html',
  './feedback.html',
  './testimonials.html',
  './faqs.html',
  './privacy-policy.html',
  './terms.html',
  './shipping-delivery.html',
  './about-custom-orders.html',
  './support.html',
  './offline.html',
  './manifest.webmanifest',
  './css/styles.css',
  './js/config.js',
  './js/products.js',
  './js/gallery-data.js',
  './js/firebase-config.js',
  './js/app.js',
  './js/modules/utils.js',
  './js/modules/firebase-client.js',
  './js/modules/theme.js',
  './js/modules/whatsapp.js',
  './js/modules/contact.js',
  './js/modules/navigation.js',
  './js/modules/animations.js',
  './js/modules/showcase.js',
  './js/modules/product-details.js',
  './js/modules/custom-order.js',
  './js/modules/gallery.js',
  './js/modules/lightbox.js',
  './js/modules/falling-threads.js',
  './js/modules/pwa-install.js',
  './js/modules/pwa-update.js',
  './js/modules/cms-loader.js',
  './js/modules/pages.js',
  './images/favicon.png',
  './images/logo.jpeg',
  './images/icons/icon-192.png',
  './images/icons/icon-512.png',
  './images/icons/icon-maskable-512.png',
  './images/icons/apple-touch-icon.png',
];

// Brand & product visuals pre-cached opportunistically without blocking install
const PRECACHE_IMAGES = [
  './images/photo-hoop.jpeg',
  './images/birthday-hoop.jpeg',
  './images/couple-hoop.jpeg',
  './images/photo-hoop-2.jpeg',
  './images/anniversary-hoop.jpeg',
  './images/personalised-hoop.jpeg',
  './images/custom-hoop.jpeg',
  './images/save-the-date-hoop.jpeg',
  './images/family-photo-hoop.jpeg',
  './images/birthday-floral-hoop.jpeg',
  './images/made-with-love-hoop.jpeg',
  './images/gallery-video-poster.jpg',
  './images/ms-web-solutions-logo.jpg',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    (async () => {
      const staticCache = await caches.open(STATIC_CACHE);
      await staticCache.addAll(CORE_SHELL_ASSETS);

      const imageCache = await caches.open(IMAGE_CACHE);
      await Promise.allSettled(
        PRECACHE_IMAGES.map(async (url) => {
          const existing = await imageCache.match(url);
          if (!existing) {
            await imageCache.add(url);
          }
        })
      );
    })()
  );
});

self.addEventListener('activate', (event) => {
  const activeCaches = new Set([STATIC_CACHE, IMAGE_CACHE, FONT_CACHE]);
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(
        keys
          .filter((key) => !activeCaches.has(key))
          .map((oldKey) => caches.delete(oldKey))
      );
      await self.clients.claim();
    })()
  );
});

self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});

async function trimCache(cacheName, maxEntries) {
  try {
    const cache = await caches.open(cacheName);
    const keys = await cache.keys();
    if (keys.length > maxEntries) {
      const excess = keys.length - maxEntries;
      for (let i = 0; i < excess; i++) {
        await cache.delete(keys[i]);
      }
    }
  } catch {
    // Ignore cache trim errors
  }
}

function isCacheableResponse(response) {
  return Boolean(response && response.ok && response.status === 200 && response.type !== 'opaque');
}

async function networkFirstHtml(request) {
  const cache = await caches.open(STATIC_CACHE);
  try {
    const networkResponse = await fetch(request);
    if (isCacheableResponse(networkResponse)) {
      const url = new URL(request.url);
      if (url.pathname.endsWith('/') || url.pathname.endsWith('/index.html')) {
        cache.put('./index.html', networkResponse.clone());
      } else {
        cache.put(request, networkResponse.clone());
      }
    }
    return networkResponse;
  } catch {
    const cachedExact = await cache.match(request, { ignoreSearch: true });
    if (cachedExact) return cachedExact;

    const url = new URL(request.url);
    if (url.pathname.endsWith('/') || url.pathname.endsWith('/index.html')) {
      const cachedHome = (await cache.match('./index.html')) || (await cache.match('./'));
      if (cachedHome) return cachedHome;
    }

    const offlinePage = await cache.match('./offline.html');
    return offlinePage || new Response('Offline', { status: 503, statusText: 'Service Unavailable' });
  }
}

async function cacheFirstStatic(request) {
  const cache = await caches.open(STATIC_CACHE);
  const cached = await cache.match(request, { ignoreSearch: false });
  if (cached) return cached;

  try {
    const networkResponse = await fetch(request);
    if (isCacheableResponse(networkResponse)) {
      cache.put(request, networkResponse.clone());
    }
    return networkResponse;
  } catch {
    return new Response('', { status: 504, statusText: 'Offline' });
  }
}

async function staleWhileRevalidate(request, cacheName, maxEntries = null) {
  const cache = await caches.open(cacheName);
  const cached = (await cache.match(request)) || (await caches.match(request));

  const networkPromise = fetch(request)
    .then(async (networkResponse) => {
      if (networkResponse && (networkResponse.ok || networkResponse.type === 'opaque')) {
        await cache.put(request, networkResponse.clone());
        if (maxEntries) {
          trimCache(cacheName, maxEntries);
        }
      }
      return networkResponse;
    })
    .catch(() => null);

  if (cached) {
    return cached;
  }

  const fresh = await networkPromise;
  return fresh || new Response('', { status: 504, statusText: 'Offline' });
}

self.addEventListener('fetch', (event) => {
  const { request } = event;

  // Never cache non-GET requests or Range requests (such as video streaming)
  if (request.method !== 'GET' || request.headers.has('range')) {
    return;
  }

  const url = new URL(request.url);

  // Skip non-HTTP(S) schemes (chrome-extension, mailto, tel, etc.)
  if (url.protocol !== 'http:' && url.protocol !== 'https:') {
    return;
  }

  // Never cache large video files
  if (request.destination === 'video' || url.pathname.endsWith('.mp4')) {
    return;
  }

  // Never cache requests carrying query parameters with customer form data
  if (url.origin === self.location.origin && (url.searchParams.has('customerName') || url.searchParams.has('customerWhatsapp'))) {
    return;
  }

  // Google Fonts: Stale-While-Revalidate
  if (
    url.origin === 'https://fonts.googleapis.com' ||
    url.origin === 'https://fonts.gstatic.com'
  ) {
    event.respondWith(staleWhileRevalidate(request, FONT_CACHE, 20));
    return;
  }

  // Only handle same-origin assets below
  if (url.origin !== self.location.origin) {
    return;
  }

  // Always use Network-First for Admin panel, Admin scripts, and Firebase config
  // so fresh Firebase configuration and Admin auth updates are never blocked by cache
  if (
    url.pathname.endsWith('/admin.html') ||
    url.pathname.includes('/js/admin/') ||
    url.pathname.endsWith('/js/firebase-config.js') ||
    url.pathname.endsWith('/js/modules/firebase-client.js')
  ) {
    event.respondWith(networkFirstHtml(request));
    return;
  }

  // HTML Navigation: Network-First with offline fallback
  if (
    request.mode === 'navigate' ||
    (request.headers.get('accept') || '').includes('text/html')
  ) {
    event.respondWith(networkFirstHtml(request));
    return;
  }

  // Images: Stale-While-Revalidate
  if (
    request.destination === 'image' ||
    /\.(png|jpe?g|webp|gif|svg|ico)$/i.test(url.pathname)
  ) {
    event.respondWith(staleWhileRevalidate(request, IMAGE_CACHE, MAX_IMAGE_ENTRIES));
    return;
  }

  // Static CSS / JS / Webmanifest: Cache-First
  if (
    request.destination === 'style' ||
    request.destination === 'script' ||
    request.destination === 'manifest' ||
    /\.(css|js|webmanifest)$/i.test(url.pathname)
  ) {
    event.respondWith(cacheFirstStatic(request));
  }
});
