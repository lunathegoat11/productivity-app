// Network first, so updates show up at once; cached copy when offline.
const CACHE = 'learn-v5';
const FILES = ['./', 'index.html', 'css/style.css', 'js/app.js', 'js/engine.js', 'js/content.js', 'js/content-2.js', 'js/challenge.js', 'js/community.js', 'js/account.js', 'js/icons.js', 'fonts/geist.woff2', 'fonts/geist-mono.woff2', 'js/feed.js', 'js/feed-view.js', 'js/explore.js', 'icon.svg', 'manifest.webmanifest'];

self.addEventListener('install', (e) => e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES))));
self.addEventListener('activate', (e) =>
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k))))));
self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin || /\/(api|auth)\//.test(url.pathname)) return;
  e.respondWith(
    fetch(e.request)
      .then((r) => {
        if (r.ok) {
          const copy = r.clone();
          e.waitUntil(caches.open(CACHE).then((c) => c.put(e.request, copy)));
        }
        return r;
      })
      .catch(async () => (await caches.match(e.request)) || Response.error()));
});
