// Service worker minimale: salva l'app shell e la serve anche offline.
// Le chiamate alle API (altri domini) non passano di qui: i dati offline vengono da localStorage.
const CACHE = "weather-v1";

self.addEventListener("install", (event) => {
    self.skipWaiting();
    event.waitUntil(caches.open(CACHE).then((c) => c.addAll(["/", "/blue-sky.png"])));
});

self.addEventListener("activate", (event) => {
    event.waitUntil(
        caches
            .keys()
            .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
            .then(() => self.clients.claim())
    );
});

// Network-first per i file dello stesso dominio, con ricorso alla cache se offline
self.addEventListener("fetch", (event) => {
    const req = event.request;
    if (req.method !== "GET" || new URL(req.url).origin !== self.location.origin) return;
    event.respondWith(
        fetch(req)
            .then((res) => {
                const copy = res.clone();
                caches.open(CACHE).then((c) => c.put(req, copy));
                return res;
            })
            .catch(() => caches.match(req).then((r) => r || caches.match("/")))
    );
});
