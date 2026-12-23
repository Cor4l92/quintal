const CACHE = "quintal-__VERSAO__";
const ARQUIVOS = [/*ARQUIVOS*/];
self.addEventListener("install", (e) => e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ARQUIVOS.map((u) => new Request(u, { cache: "reload" })))).then(() => self.skipWaiting())));
self.addEventListener("activate", (e) => e.waitUntil(caches.keys().then((l) => Promise.all(l.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener("fetch", (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== location.origin) return;
  // Página: rede primeiro (para receber atualização), com 3 s de paciência.
  if (e.request.mode === "navigate") {
    e.respondWith((async () => {
      const guardada = await caches.match("/");
      const rede = fetch(e.request).then((r) => (r.ok ? r : guardada || r));
      if (!guardada) return rede;
      return Promise.race([rede, new Promise((ok) => setTimeout(() => ok(guardada.clone()), 3000))]).catch(() => guardada);
    })());
    return;
  }
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then((r) => r || fetch(e.request)));
});
