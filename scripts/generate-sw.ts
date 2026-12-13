import { createHash } from "crypto";
import { readdirSync, readFileSync, statSync, writeFileSync, existsSync } from "fs";
import { join, relative } from "path";

const dist = join(process.cwd(), "dist");
const walk = (dir: string): string[] =>
  readdirSync(dir).flatMap((f) => {
    const p = join(dir, f);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });

const files = walk(dist).map((p) => "/" + relative(dist, p).replace(/\\/g, "/"));
// Precache: app shell, all JS/CSS tool chunks, icons/logo, manifest, offline page,
// and every prerendered route HTML (so tools open offline on first visit after install).
// Skip big demo before/after images — runtime-cached on use instead.
const precache = files.filter(
  (f) =>
    f === "/index.html" ||
    f === "/offline.html" ||
    f === "/site.webmanifest" ||
    /^\/assets\/[^/]+\.(js|css)$/.test(f) ||
    /^\/[^/]+\.html$/.test(f) ||
    /^\/passport-photo\/[^/]+\.html$/.test(f) ||
    /^\/(favicon|apple-touch-icon|logo-|icon-)[^/]*\.(png|webp)$/.test(f),
);
const routes = precache
  .filter((f) => f.endsWith(".html") && f !== "/index.html" && f !== "/offline.html")
  .map((f) => f.replace(/\.html$/, ""));
const hash = createHash("sha256");
for (const f of precache) { hash.update(f); hash.update(readFileSync(join(dist, f))); }
const version = hash.digest("hex").slice(0, 12);

const sw = `// ToolsFlow offline service worker — generated at build, do not edit.
const VERSION = ${JSON.stringify(version)};
const PRECACHE = ${JSON.stringify([...new Set(["/", ...precache, ...routes])])};
const SHELL = "tf-shell-" + VERSION;
const RUNTIME = "tf-runtime-" + VERSION;

self.addEventListener("install", (e) => {
  e.waitUntil(
    caches.open(SHELL)
      .then((c) => Promise.allSettled(PRECACHE.map((u) => c.add(u))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith("tf-") && k !== SHELL && k !== RUNTIME).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("message", (e) => {
  if (e.data && e.data.type === "SKIP_WAITING") self.skipWaiting();
});

self.addEventListener("fetch", (e) => {
  const { request } = e;
  if (request.method !== "GET") return;
  const url = new URL(request.url);

  // Never intercept APIs / analytics / feedback (Supabase etc.)
  if (url.origin !== self.location.origin) {
    if (url.hostname === "fonts.googleapis.com" || url.hostname === "fonts.gstatic.com") {
      e.respondWith(
        caches.open(RUNTIME).then(async (c) => {
          const hit = await c.match(request);
          const net = fetch(request).then((r) => { if (r.ok || r.type === "opaque") c.put(request, r.clone()); return r; }).catch(() => hit);
          return hit || net;
        })
      );
    }
    return;
  }
  if (url.pathname === "/sw.js") return;

  // Navigations: network-first, then cached route, then app shell, then offline page.
  if (request.mode === "navigate") {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 2500);
    e.respondWith(
      fetch(request, { signal: ctrl.signal })
        .then((r) => { clearTimeout(timer);
          if (r.ok) { const copy = r.clone(); caches.open(SHELL).then((c) => c.put(request, copy)); }
          return r;
        })
        .catch(async () => {
          const c = await caches.open(SHELL);
          return (
            (await c.match(request, { ignoreSearch: true })) ||
            (await c.match(url.pathname)) ||
            (await c.match(url.pathname + ".html")) ||
            (await c.match("/")) ||
            (await c.match("/offline.html"))
          );
        })
    );
    return;
  }

  // Hashed assets: cache-first. Other same-origin: stale-while-revalidate.
  const hashed = url.pathname.startsWith("/assets/");
  e.respondWith(
    caches.open(hashed ? SHELL : RUNTIME).then(async (c) => {
      const hit = await c.match(request);
      if (hit && hashed) return hit;
      const net = fetch(request)
        .then((r) => { if (r.ok) c.put(request, r.clone()); return r; })
        .catch(() => hit);
      return hit || net;
    })
  );
});
`;
writeFileSync(join(dist, "sw.js"), sw);
console.log(`sw.js: version ${version}, precache ${new Set(["/", ...precache, ...routes]).size} urls`);
if (!existsSync(join(dist, "offline.html"))) throw new Error("offline.html missing from dist");
