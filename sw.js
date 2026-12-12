var CACHE = "fr-e8a4f95a", ASSETS = ["/", "/irregular-income/", "/tr/", "/tr/duzensiz-gelir/", "/de/", "/de/unregelmaessiges-einkommen/", "/es/", "/es/ingresos-irregulares/", "/fr/", "/fr/revenus-irreguliers/", "/pt/", "/pt/renda-variavel/", "/app.js?v=e8a4f95a", "/app.css?v=e8a4f95a", "/icons/icon-192.png", "/icons/icon-512.png"];
self.addEventListener("install", function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(ASSETS); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener("activate", function (e) {
  e.waitUntil(caches.keys().then(function (ks) {
    return Promise.all(ks.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
// Sayfalar: önce ağ, yoksa önbellek. Diğer dosyalar: önce önbellek.
self.addEventListener("fetch", function (e) {
  var r = e.request;
  if (r.method !== "GET" || new URL(r.url).origin !== location.origin) return;
  if (r.mode === "navigate") {
    e.respondWith(fetch(r).then(function (res) {
      var copy = res.clone(); caches.open(CACHE).then(function (c) { c.put(r, copy); }); return res;
    }).catch(function () { return caches.match(r).then(function (m) { return m || caches.match("/"); }); }));
  } else {
    e.respondWith(caches.match(r).then(function (m) { return m || fetch(r); }));
  }
});
