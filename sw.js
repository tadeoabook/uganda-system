const CACHE = 'udbms-v4-no-banner';
const FILES = ['./', './index.html', './manifest.json'];

self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(CACHE).then(c => c.addAll(FILES)).then(()=> self.skipWaiting())
  );
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(keys => Promise.all(keys.map(k => {
      if(k !== CACHE) return caches.delete(k);
    }))).then(()=> self.clients.claim())
  );
});

// OFFLINE FIRST: Serve from cache, if not in cache go to network
self.addEventListener('fetch', e => {
  // Don't cache Firebase - let it fail offline, app uses localStorage
  if(e.request.url.includes('firebaseio.com')){
    return;
  }
  e.respondWith(
    caches.match(e.request).then(cached => {
      if(cached) return cached;
      return fetch(e.request).then(res => {
        let copy = res.clone();
        caches.open(CACHE).then(c => c.put(e.request, copy));
        return res;
      }).catch(()=> caches.match('./index.html'));
    })
  );
});
