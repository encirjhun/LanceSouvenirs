const CACHE_NAME = 'lance-souvenirs-v1';
const ASSETS_TO_CACHE = [
    './',
    './index.html',
    './shop.html',
    './login.html',
    './orders.html',
    './admin.html',
    'https://fonts.googleapis.com/css2?family=Playfair+Display:wght@700;800&family=Inter:wght@300;400;600&display=swap',
    'https://placehold.co/192x192/2d3436/ffffff?text=LS'
];

self.addEventListener('install', event => {
    self.skipWaiting();
    event.waitUntil(
        caches.open(CACHE_NAME)
            .then(cache => cache.addAll(ASSETS_TO_CACHE))
    );
});

self.addEventListener('activate', event => {
    event.waitUntil(
        caches.keys().then(keys => Promise.all(
            keys.map(key => {
                if (key !== CACHE_NAME) {
                    return caches.delete(key);
                }
            })
        ))
    );
    self.clients.claim();
});

self.addEventListener('fetch', event => {
    const url = new URL(event.request.url);

    // 1. Handle API Requests (localhost:3000)
    // Catch network errors to prevent "Uncaught (in promise)" in the SW
    if (url.port === '3000') {
        event.respondWith(
            fetch(event.request)
                .catch(error => {
                    // Return a 503 response so the frontend handles it gracefully
                    return new Response(JSON.stringify({ error: 'Network Error' }), {
                        headers: { 'Content-Type': 'application/json' },
                        status: 503,
                        statusText: 'Service Unavailable'
                    });
                })
        );
        return;
    }

    // 2. Handle Static Assets (Stale-While-Revalidate)
    event.respondWith(
        caches.match(event.request).then(cachedResponse => {
            const networkFetch = fetch(event.request).then(response => {
                if (response && response.status === 200 && response.type === 'basic') {
                    const responseClone = response.clone();
                    caches.open(CACHE_NAME).then(cache => cache.put(event.request, responseClone));
                }
                return response;
            }).catch(() => { /* Ignore network errors for assets if cached */ });

            return cachedResponse || networkFetch;
        })
    );
});