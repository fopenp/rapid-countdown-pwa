const PERCORSO="/rapid-countdown-pwa";
const VERSIONE="v1";
const NOME_CACHE=`rapid-countdown-pwa-${VERSIONE}`;

const URLS = [
    `${PERCORSO}/`,
    `${PERCORSO}/index.html`,
    `${PERCORSO}/index.js`,
    `${PERCORSO}/index.css`,
    `${PERCORSO}/icona-csc-pwa.svg`,
    `${PERCORSO}/icone/fopenp-rapid-countdown-icona-01-512x512.png`,
    `${PERCORSO}/icone/fopenp-rapid-countdown-icona-01-256x256.png`,
    `${PERCORSO}/icone/fopenp-rapid-countdown-icona-01-180x180.png`,
    `${PERCORSO}/icone/fopenp-rapid-countdown-icona-01-152x152.png`,
    `${PERCORSO}/icone/fopenp-rapid-countdown-icona-01-128x128.png`,
    `${PERCORSO}/icone/fopenp-rapid-countdown-icona-01-120x120.png`,
    `${PERCORSO}/icone/fopenp-rapid-countdown-icona-01-76x76.png`,
    `${PERCORSO}/icone/fopenp-rapid-countdown-icona-01-64x64.png`,
    `${PERCORSO}/icone/fopenp-rapid-countdown-icona-01-60x60.png`,
    `${PERCORSO}/icone/fopenp-rapid-countdown-icona-01-48x48.png`,
    `${PERCORSO}/suoni/suono-01-1sec.mp3`,
    `${PERCORSO}/manifest.json`
];

self.addEventListener("install", (ev) => {
    ev.waitUntil(
        (async () => {
            const cache = await caches.open(NOME_CACHE);
            cache.addAll(URLS);
        })()
    );
});

self.addEventListener("activate", (ev) => {
    ev.waitUntil(
        (async () => {
            const nomi = await caches.keys();
            await Promise.all(
                nomi.map((nome) => {
                    if (nome !== NOME_CACHE) {
                        return caches.delete(nome);
                    }
                })
            );
            await clients.claim();
        })()
    );
});

self.addEventListener("fetch", (ev) => {
    if (ev.request.mode === "navigate") {
        ev.respondWith(caches.match(`${PERCORSO}/`));
        return;
    }

    ev.respondWith(
        (async () => {
            const cache = await caches.open(NOME_CACHE);
            const rispostaCachata = await cache.match(ev.request.url);
            if (rispostaCachata) {
                return rispostaCachata;
            }
            return new Response(null, { status: 404 });
        })()
    );
});
