/**
 * FOUNDRY's service worker.
 *
 * The worker exists so the product can be installed; it does not cache the
 * office. Office state changes every second and a cached answer would be a
 * lie, so every request goes to the network. Only the shell's own files are
 * kept, and they are revalidated on every use.
 */
const SHELL = 'foundry-shell-v1';
const SHELL_FILES = ['./', './index.html', './app.css', './app.js', './model.js', './manifest.webmanifest'];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(SHELL)
      .then((cache) => cache.addAll(SHELL_FILES).catch(() => undefined))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== SHELL).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  /* The office is never cached. */
  if (url.pathname.startsWith('/api/')) return;
  event.respondWith(
    fetch(request)
      .then((response) => {
        const copy = response.clone();
        caches.open(SHELL).then((cache) => cache.put(request, copy)).catch(() => undefined);
        return response;
      })
      .catch(() => caches.match(request).then((hit) => hit || Response.error())),
  );
});
