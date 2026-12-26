/* LittleSteps World service worker: caches the app shell so it works fully offline. */
const CACHE = "littlesteps-__VERSION__";
const SHELL = ["./", "./index.html", "./manifest.webmanifest", "./icon.svg", "./icon-192.png", "./icon-512.png"];
self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL.map(u => new Request(u, { cache: "reload" })))).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  // Opening the app: take the newest page when there is internet, and the saved one when there is none or it is slow.
  if (e.request.mode === "navigate") {
    const fresh = fetch(e.request.url, { cache: "no-cache" }).then(res => {
      if (!res.ok) throw new Error("bad response");
      const copy = res.clone();
      e.waitUntil(caches.open(CACHE).then(c => c.put(e.request.url.split(/[?#]/)[0], copy)));
      return res;
    });
    const saved = () => caches.match(e.request, { ignoreSearch: true }).then(hit => hit || caches.match("./index.html"));
    const slow = new Promise(done => setTimeout(done, 4000)).then(saved).then(hit => hit || fresh);
    fresh.catch(() => {});
    e.respondWith(Promise.race([fresh, slow]).catch(saved));
    return;
  }
  e.respondWith(caches.match(e.request).then(hit => hit || fetch(e.request).then(res => {
    const copy = res.clone();
    if (res.ok && new URL(e.request.url).origin === location.origin) caches.open(CACHE).then(c => c.put(e.request, copy));
    return res;
  }).catch(() => caches.match("./index.html"))));
});
