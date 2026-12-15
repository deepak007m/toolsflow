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
    /^\/(favicon|apple-touch-icon|logo-|icon-)[^/]*\.(png|webp)$/.test(f),
);
// Route HTML is precached by extensionless route only — precaching the
// .html twin as well doubled first-visit downloads and starved the
// MODNet model download behind hundreds of precache fetches on phones.
const routes = files
  .filter((f) => f.endsWith(".html") && !f.endsWith("/index.html") && f !== "/offline.html")
  .map((f) => f.replace(/\.html$/, ""));
const hash = createHash("sha256");
for (const f of precache) { hash.update(f); hash.update(readFileSync(join(dist, f))); }
// SW logic changes must bust the version too, or installed PWAs keep
// the old fetch handler indefinitely.
hash.update(readFileSync(join(process.cwd(), "scripts/generate-sw.ts")));
const version = hash.digest("hex").slice(0, 12);

const sw = `// ToolsFlow offline service worker — generated at build, do not edit.
const VERSION = ${JSON.stringify(version)};
const PRECACHE = ${JSON.stringify([...new Set(["/", ...precache, ...routes])])};
const SHELL = "tf-shell-" + VERSION;
const RUNTIME = "tf-runtime-" + VERSION;
// Persistent, unversioned: MODNet assets (~18MB identity) must survive
// deploys — deleting them with the runtime cache forced phones to
// re-download the model after every release. Keep name in sync with
// MODNET_CACHE in src/lib/modnetBackground.ts.
const MODNET = "tf-modnet-v1";

self.addEventListener("install", (e) => {
  e.waitUntil(
    caches.open(SHELL)
      .then(async (c) => {
        // Low priority + small batches: precache must never starve
        // user-initiated downloads (e.g. the MODNet model) on a
        // slow phone connection.
        const queue = [...PRECACHE];
        const workers = Array.from({ length: 4 }, async () => {
          for (let u = queue.shift(); u; u = queue.shift()) {
            try { await c.add(new Request(u, { priority: "low" })); } catch (err) {}
          }
        });
        await Promise.all(workers);
      })
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith("tf-") && k !== SHELL && k !== RUNTIME && k !== MODNET).map((k) => caches.delete(k))))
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
          const net = fetch(request).then((r) => { if (r.ok || r.type === "opaque") c.put(request, r.clone()).catch(() => {}); return r; }).catch(() => hit);
          return hit || net;
        })
      );
    }
    return;
  }
  if (url.pathname === "/sw.js") return;

  // MODNet assets: cache-first from the persistent cache. Range
  // requests (download resume in preloadModnet) bypass the SW —
  // caching a 206 would throw, and a cached full response must not
  // answer a resume request. On a cache miss the network fetch is
  // retried here, then surfaces as a rejected fetch the page's
  // retry loop understands.
  if (url.pathname.startsWith("/modnet/") || url.pathname.startsWith("/modnet-models/")) {
    // Range resume and preloadModnet's no-store retries go straight
    // to the network: routing multi-MB downloads through the SW only
    // added a failure point (its plain-text 504 body was parsed as
    // config JSON by transformers.js — "Unexpected token 'M'").
    if (request.headers.has("range") || request.cache === "no-store") return;
    e.respondWith(
      caches.open(MODNET).then(async (c) => {
        const hit = await c.match(url.pathname);
        const hitType = hit ? (hit.headers.get("content-type") || "") : "";
        // Never serve an HTML error page, or a non-JSON body as a
        // .json config, or a text body as WASM.
        const hitBad = hit && (hitType.includes("text/html") ||
          (url.pathname.endsWith(".json") && !hitType.includes("json")) ||
          (url.pathname.endsWith(".wasm") && hitType.includes("text")));
        if (hit && !hitBad) return hit;
        if (hit) c.delete(url.pathname).catch(() => {});
        try {
          let r = null;
          let lastErr = null;
          for (let attempt = 0; attempt < 3; attempt++) {
            if (attempt > 0) await new Promise((res) => setTimeout(res, 400 * attempt));
            try {
              r = await fetch(request);
              if (r.status < 500) break;
              lastErr = new Error("HTTP " + r.status);
            } catch (err) { lastErr = err; r = null; }
          }
          if (!r || r.status >= 500) throw lastErr || new Error("MODNet fetch failed");
          // NEVER await cache.put before returning: put consumes the
          // cloned stream, and tee backpressure stalls delivery of
          // multi-MB files to the page (model download appeared to
          // hang on phones). Cache in the background instead. Skip
          // the put for no-store requests — preloadModnet caches the
          // assembled file itself. No e.waitUntil here: calling it
          // after an await can throw InvalidStateError on Android
          // Chrome, which the catch below turned into a 504 and the
          // page saw "TypeError: Failed to fetch".
          if (r.ok && request.cache !== "no-store" && !(r.headers.get("content-type") || "").includes("text/html")) {
            c.put(url.pathname, r.clone()).catch(() => {});
          }
          return r;
        } catch (err) {
          // A rejected fetch is retryable by the page; a plain-text
          // 504 body is not — transformers.js JSON-parsed it as
          // config and died with "Unexpected token 'M'".
          return Response.error();
        }
      })
    );
    return;
  }

  // Navigations: network-first, then cached route, then app shell, then offline page.
  if (request.mode === "navigate") {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 2500);
    e.respondWith(
      fetch(request, { signal: ctrl.signal })
        .then((r) => { clearTimeout(timer);
          if (r.ok) { const copy = r.clone(); caches.open(SHELL).then((c) => c.put(request, copy)).catch(() => {}); }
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
        .then((r) => { if (r.ok) c.put(request, r.clone()).catch(() => {}); return r; })
        .catch(() => hit);
      return hit || net;
    })
  );
});
`;
writeFileSync(join(dist, "sw.js"), sw);
console.log(`sw.js: version ${version}, precache ${new Set(["/", ...precache, ...routes]).size} urls`);
if (!existsSync(join(dist, "offline.html"))) throw new Error("offline.html missing from dist");
