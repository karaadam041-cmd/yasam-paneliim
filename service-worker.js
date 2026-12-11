const ONBELLEK_ADI = "yasam-panelim-v2";
const DOSYALAR = [
  "./",
  "./index.html",
  "./style.css",
  "./app.js",
  "./manifest.json"
];

self.addEventListener("install", function (olay) {
  olay.waitUntil(
    caches.open(ONBELLEK_ADI).then(function (onbellek) {
      return onbellek.addAll(DOSYALAR);
    })
  );
  self.skipWaiting();
});

self.addEventListener("fetch", function (olay) {
  if (olay.request.method !== "GET") return;

  olay.respondWith(
    fetch(olay.request, { cache: "no-store" })
      .then(function (yanit) {
        const kopya = yanit.clone();
        caches.open(ONBELLEK_ADI).then(function (onbellek) {
          onbellek.put(olay.request, kopya);
        });
        return yanit;
      })
      .catch(function () {
        return caches.match(olay.request);
      })
  );
});