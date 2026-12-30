// Diagrams in /content are cache-first: change this name when you replace one.
const CACHE = "otel-notes-v1";
const STATIC = /^\/(_next\/static|icons|content)\//;

self.addEventListener("install", (event) => {
    self.skipWaiting();
    event.waitUntil(caches.open(CACHE).then((cache) => cache.add("/")));
});

self.addEventListener("activate", (event) => {
    event.waitUntil(
        caches
            .keys()
            .then((names) =>
                Promise.all(
                    names
                        .filter((name) => name !== CACHE)
                        .map((name) => caches.delete(name)),
                ),
            )
            .then(() => self.clients.claim()),
    );
});

self.addEventListener("message", (event) => {
    if (typeof event.data?.visited !== "string") return;
    event.waitUntil(
        caches
            .open(CACHE)
            .then((cache) => cache.add(event.data.visited))
            .catch(() => {}),
    );
});

async function save(request, response) {
    if (response.ok) {
        const cache = await caches.open(CACHE);
        await cache.put(request, response);
    }
}

self.addEventListener("fetch", (event) => {
    const { request } = event;
    const url = new URL(request.url);
    if (request.method !== "GET" || url.origin !== self.location.origin) return;

    if (STATIC.test(url.pathname)) {
        event.respondWith(
            caches.match(request).then(
                (cached) =>
                    cached ||
                    fetch(request).then((response) => {
                        event.waitUntil(save(request, response.clone()));
                        return response;
                    }),
            ),
        );
    } else if (request.mode === "navigate") {
        event.respondWith(
            fetch(request)
                .then((response) => {
                    event.waitUntil(save(request, response.clone()));
                    return response;
                })
                .catch(
                    async () =>
                        (await caches.match(request)) ||
                        (await caches.match("/")) ||
                        Response.error(),
                ),
        );
    }
});
