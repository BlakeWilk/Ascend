// Ascend service worker: works offline and updates cleanly.
// Bump VERSION on every release (keep it in step with js/config.js) so phones pick up the new files.
const VERSION = '0.1.3';
const CACHE = 'ascend-' + VERSION;
const FONTS = 'ascend-fonts';
const ASSETS = [
  './',
  'index.html',
  'manifest.webmanifest',
  'css/app.css',
  'css/x-system.css',
  'css/x-hidden.css',
  'css/x-summons.css',
  'css/x-dungeons.css',
  'css/x-tree.css',
  'css/x-social.css',
  'js/config.js',
  'js/features/backgrounds.js',
  'js/core/data.js',
  'js/core/rules.js',
  'js/core/progress.js',
  'js/ui/notices.js',
  'js/features/ext.js',
  'js/features/avatar.js',
  'js/features/photos.js',
  'js/features/reminders.js',
  'js/features/chainbreaker.js',
  'js/features/charts.js',
  'js/features/goals.js',
  'js/features/moments.js',
  'js/features/x-system.js',
  'js/features/x-hidden.js',
  'js/features/x-summons.js',
  'js/features/x-dungeons.js',
  'js/features/x-tree.js',
  'js/features/x-social.js',
  'js/features/onboarding.js',
  'js/ui/render.js',
  'js/ui/events.js',
  'js/features/beta.js',
  'icons/icon-192.png',
  'icons/icon-512.png',
  'icons/icon-maskable-512.png',
  'icons/apple-touch-icon.png',
  'icons/favicon-32.png',
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ASSETS)));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys.filter((k) => k.startsWith('ascend-') && k !== CACHE && k !== FONTS).map((k) => caches.delete(k)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('message', (e) => {
  if (e.data && e.data.type === 'skip') self.skipWaiting();
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  // Google Fonts: serve what we have, refresh in the background.
  if (url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com') {
    e.respondWith(
      caches.open(FONTS).then(async (c) => {
        const hit = await c.match(req);
        const net = fetch(req)
          .then((r) => {
            if (r.ok || r.type === 'opaque') c.put(req, r.clone());
            return r;
          })
          .catch(() => hit);
        return hit || net;
      }),
    );
    return;
  }
  if (url.origin !== location.origin) return;
  // App files: from this version's cache first, network as a fallback. Page loads fall back to the app shell offline.
  e.respondWith(
    caches
      .match(req, { ignoreSearch: true })
      .then((hit) => hit || fetch(req).catch(() => (req.mode === 'navigate' ? caches.match('index.html') : undefined))),
  );
});
