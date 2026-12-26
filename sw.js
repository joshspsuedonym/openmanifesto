// Keeps OpenManifesto working offline. Files come from the cache and refresh in the background.
// Change V whenever a file changes. Other apps on the same site keep their own caches, so only ours are deleted.
const V = 'openmanifesto-35';
const FILES = [
  './',
  'index.html',
  'manifest.webmanifest',
  'icons/icon.svg',
  'icons/icon-192.png',
  'icons/icon-512.png',
  'css/fonts.css',
  'css/style.css',
  'js/lessons.js',
  'js/marx.js',
  'js/after-marx.js',
  'js/reform.js',
  'js/anarchism.js',
  'js/accelerationism.js',
  'js/liberation.js',
  'js/ecology.js',
  'js/art.js',
  'js/american-left.js',
  'js/economics.js',
  'js/middle-east.js',
  'js/asia.js',
  'js/africa.js',
  'js/liberties.js',
  'js/latin-america.js',
  'js/antifascism.js',
  'js/unions.js',
  'js/courses.js',
  'js/guide.js',
  'js/paths.js',
  'js/debates.js',
  'js/timeline.js',
  'js/words.js',
  'js/app.js',
  'fonts/rubik-latin.woff2',
  'fonts/rubik-latin-ext.woff2',
];
self.addEventListener('install', e => {
  self.skipWaiting();
  // 'reload' skips the browser's own cache, which can hold files from before the update for ten minutes
  e.waitUntil(caches.open(V).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('openmanifesto-') && k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  e.respondWith(caches.open(V).then(async c => {
    const hit = await c.match(r, { ignoreSearch: true });
    const net = fetch(r).then(res => { if (res.ok) c.put(r, res.clone()); return res; });
    if (hit) { e.waitUntil(net.catch(() => {})); return hit; }
    return net;
  }));
});
