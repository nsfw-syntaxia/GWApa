import { defineConfig, type Plugin } from "vite";

const PUBLIC = ["favicon.svg", "manifest.webmanifest", "icons/icon-192.png", "icons/icon-512.png", "icons/apple-touch-icon.png"];

/** Writes sw.js with the list of built files, so the app opens without a connection. */
function offline(): Plugin {
  return {
    name: "offline",
    apply: "build",
    enforce: "post",
    generateBundle(_options, bundle) {
      // woff is only a fallback for browsers that can't run service workers anyway
      const files = [...Object.keys(bundle).filter((f) => !f.endsWith(".woff")), ...PUBLIC];
      this.emitFile({
        type: "asset",
        fileName: "sw.js",
        source: `const CACHE = "gwapa-${Date.now()}";
const FILES = ${JSON.stringify(files)};
self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith("gwapa-") && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});
self.addEventListener("fetch", (e) => {
  const { request } = e;
  if (request.method !== "GET" || !request.url.startsWith(self.registration.scope)) return;
  if (request.mode === "navigate") {
    // newest page when online, saved page when not
    e.respondWith(fetch(request).catch(() => caches.match("index.html", { cacheName: CACHE })));
    return;
  }
  e.respondWith(caches.match(request, { cacheName: CACHE, ignoreVary: true }).then((hit) => hit || fetch(request)));
});
`,
      });
    },
  };
}

export default defineConfig({
  base: "/GWApa/",
  plugins: [offline()],
});
