/* Service worker de « Mon classeur » : met en cache la coque (pages, styles, script, icônes).
   Il ne touche jamais aux données : les appels à Cocon (autres origines, méthode POST) passent directement. */
const CACHE = "mon-classeur-v14";   // à changer à chaque mise en ligne (le préfixe « mon-classeur- » doit rester)
const COQUE = ["./", "index.html", "app.css", "app.js", "manifest.webmanifest", "icon-192.png", "icon-512.png"];
self.addEventListener("install", e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(COQUE.map(u => new Request(u, {cache: "reload"})))).then(() => self.skipWaiting())); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith("mon-classeur-") && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== "GET" || u.origin !== self.location.origin) return;
  e.respondWith(fetch(r, {cache: "no-cache"}).then(rep => { if (rep.ok) { const copie = rep.clone(); caches.open(CACHE).then(c => c.put(r, copie)); } return rep; })
    .catch(() => caches.open(CACHE).then(c => c.match(r).then(x => x || c.match("index.html")))));
});
