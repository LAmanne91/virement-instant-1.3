const CACHE_NAME = "fake-transfert-v6";
const CORE_ASSETS = [
  "./",
  "./index.html",
  "./logo-ca.png",
  "./logo-bnp.png",
  "./logo-revolut.png",
  "./logo-hsbc.png",
  "./logo-pennylane.png",
  "./logo-cb-visa-mc.png",
  "./apple-pay.mp3",
  "./apple-pay.wav",
  "./apple-pay-failed.mp3"
];

self.addEventListener("install", function (event) {
  event.waitUntil(
    caches.open(CACHE_NAME).then(function (cache) {
      return Promise.all(
        CORE_ASSETS.map(function (url) {
          return cache.add(url).catch(function () {});
        })
      );
    })
  );
  self.skipWaiting();
});

self.addEventListener("activate", function (event) {
  event.waitUntil(
    caches.keys().then(function (names) {
      return Promise.all(
        names
          .filter(function (name) { return name !== CACHE_NAME; })
          .map(function (name) { return caches.delete(name); })
      );
    })
  );
  self.clients.claim();
});

self.addEventListener("fetch", function (event) {
  if (event.request.method !== "GET") return;
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;

  event.respondWith(
    caches.match(event.request).then(function (cached) {
      if (cached) return cached;
      return fetch(event.request)
        .then(function (res) {
          if (res && res.ok) {
            const clone = res.clone();
            caches.open(CACHE_NAME).then(function (cache) {
              cache.put(event.request, clone).catch(function () {});
            });
          }
          return res;
        })
        .catch(function () {
          return caches.match("./index.html");
        });
    })
  );
});
