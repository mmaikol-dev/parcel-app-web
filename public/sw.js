const CACHE_PREFIX = 'meridian-dispatch';
const STATIC_CACHE = `${CACHE_PREFIX}-static-v1`;
const OFFLINE_URL = '/offline.html';
const CORE_ASSETS = [
    OFFLINE_URL,
    '/manifest.webmanifest',
    '/icons/app-icon.svg',
    '/icons/icon-192.png',
    '/icons/icon-512.png',
    '/icons/icon-512-maskable.png',
    '/apple-touch-icon.png',
    '/favicon.svg',
];

self.addEventListener('install', (event) => {
    event.waitUntil(
        (async () => {
            const cache = await caches.open(STATIC_CACHE);

            await Promise.allSettled(
                CORE_ASSETS.map((asset) => cache.add(asset)),
            );

            try {
                const response = await fetch('/build/manifest.json', {
                    cache: 'no-cache',
                });

                if (response.ok) {
                    const manifest = await response.json();
                    const assets = new Set();

                    for (const entry of Object.values(manifest)) {
                        if (entry.file) {
                            assets.add(`/build/${entry.file}`);
                        }

                        for (const asset of entry.css ?? []) {
                            assets.add(`/build/${asset}`);
                        }

                        for (const asset of entry.assets ?? []) {
                            assets.add(`/build/${asset}`);
                        }
                    }

                    const fontsResponse = await fetch(
                        '/build/fonts-manifest.json',
                        { cache: 'no-cache' },
                    );

                    if (fontsResponse.ok) {
                        const fonts = await fontsResponse.json();

                        if (fonts.style?.file) {
                            assets.add(`/build/${fonts.style.file}`);
                        }

                        for (const preload of fonts.preloads ?? []) {
                            if (preload.file) {
                                assets.add(`/build/${preload.file}`);
                            }
                        }

                        for (const family of Object.values(
                            fonts.families ?? {},
                        )) {
                            for (const variant of Object.values(
                                family.variants ?? {},
                            )) {
                                for (const file of variant.files ?? []) {
                                    assets.add(`/build/${file.file}`);
                                }
                            }
                        }
                    }

                    await Promise.allSettled(
                        [...assets].map(async (asset) => {
                            await cache.add(asset);
                        }),
                    );
                }
            } catch {
                // Offline fallback and app icons remain available if assets cannot be listed.
            }

            await self.skipWaiting();
        })(),
    );
});

self.addEventListener('activate', (event) => {
    event.waitUntil(
        (async () => {
            const cacheNames = await caches.keys();

            await Promise.all(
                cacheNames
                    .filter(
                        (name) =>
                            name.startsWith(`${CACHE_PREFIX}-`) &&
                            name !== STATIC_CACHE,
                    )
                    .map((name) => caches.delete(name)),
            );

            await self.clients.claim();
        })(),
    );
});

self.addEventListener('fetch', (event) => {
    const request = event.request;

    if (request.method !== 'GET') {
        return;
    }

    const url = new URL(request.url);

    if (url.origin !== self.location.origin) {
        return;
    }

    if (request.mode === 'navigate') {
        event.respondWith(
            fetch(request).catch(async () => {
                return (
                    (await caches.match(OFFLINE_URL)) ??
                    new Response('You are offline.', {
                        headers: {
                            'Content-Type': 'text/plain; charset=utf-8',
                        },
                        status: 503,
                    })
                );
            }),
        );
        return;
    }

    const isStaticAsset =
        url.pathname.startsWith('/build/') ||
        url.pathname.startsWith('/icons/') ||
        url.pathname === '/manifest.webmanifest' ||
        url.pathname === '/apple-touch-icon.png' ||
        url.pathname === '/favicon.svg';

    if (!isStaticAsset) {
        return;
    }

    event.respondWith(
        (async () => {
            const cache = await caches.open(STATIC_CACHE);
            const cached = await cache.match(request);
            const network = fetch(request)
                .then(async (response) => {
                    if (response.ok) {
                        await cache.put(request, response.clone());
                    }

                    return response;
                })
                .catch(() => cached);

            return cached ?? network;
        })(),
    );
});
