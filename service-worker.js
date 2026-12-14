const ONBELLEK_ADI = "yasam-panelim-v7";
const DOSYALAR = [
  "./",
  "./index.html",
  "./style.css",
  "./app.js",
  "./manifest.json",
  "./icon-192.png",
  "./icon-512.png"
];

self.addEventListener("install", function (olay) {
  olay.waitUntil(
    caches.open(ONBELLEK_ADI).then(function (onbellek) {
      return onbellek.addAll(DOSYALAR);
    })
  );
  self.skipWaiting();
});

self.addEventListener("activate", function (olay) {
  olay.waitUntil(
    caches.keys().then(function (isimler) {
      return Promise.all(
        isimler.map(function (isim) {
          if (isim !== ONBELLEK_ADI) return caches.delete(isim);
        })
      );
    }).then(function () {
      return self.clients.claim();
    })
  );
});

self.addEventListener("fetch", function (olay) {
  if (olay.request.method !== "GET") return;
  try {
    var url = new URL(olay.request.url);
    if (url.pathname.indexOf("/api/") === 0) return;
  } catch (e) {}

  olay.respondWith(
    fetch(olay.request, { cache: "no-store" })
      .then(function (yanit) {
        if (yanit && yanit.ok) {
          const kopya = yanit.clone();
          caches.open(ONBELLEK_ADI).then(function (onbellek) {
            onbellek.put(olay.request, kopya);
          });
        }
        return yanit;
      })
      .catch(function () {
        return caches.match(olay.request);
      })
  );
});
