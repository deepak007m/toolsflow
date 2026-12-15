// On-device AI background removal with MODNet (Apache-2.0 portrait matting)
// via transformers.js. Replaces the old remove.bg edge-function path: the
// photo NEVER leaves the device, there is no per-image cost, no daily
// limit and no API key.
//
// Loading strategy (lazy, but preloaded early — see preloadModnet):
//  - All assets are self-hosted same-origin (public/modnet +
//    public/modnet-models). The CDN/HF path failed on a real phone;
//    same-origin removes CDN/HF/CORS/CSP as failure points.
//  - Wire size is ~8MB total after brotli (lib 0.23 + WASM 2.56 +
//    model 5.19MB) — still slow on a weak phone connection, and a
//    single dropped connection used to kill the whole download with
//    "TypeError: Failed to fetch". So assets are downloaded by
//    preloadModnet() with per-file retry + Range resume into a
//    PERSISTENT Cache Storage bucket (tf-modnet-v1) that the service
//    worker serves cache-first and never deletes on deploy (the old
//    versioned runtime cache was wiped every deploy, forcing a full
//    re-download). Preload starts when a photo is loaded, while the
//    user is still cropping — not when they tap Auto background.
//  - device is pinned to WASM: MODNet on WebGPU produced blotchy masks
//    with holes in independent testing; WASM is slower but correct.
//  - dtype "q8" = model_quantized.onnx (6.6MB vs 25.9MB fp32).
const TRANSFORMERS_URL = "/modnet/transformers.min.js";
const MODEL_ID = "modnet";

/** Persistent cache shared with the service worker (scripts/generate-sw.ts).
 *  Keep the name in sync there. Never versioned per deploy. */
export const MODNET_CACHE = "tf-modnet-v1";

interface ModnetAsset { url: string; size: number; type: string }
// Exact identity sizes (for progress + resume validation). Small config
// files first, then the large binaries: every asset downloads in
// parallel (below), and the JSON configs must be cached before the
// pipeline ever runs — a config fetch that failed in the service
// worker used to surface as "Unexpected token 'M' ... is not valid
// JSON" when the SW's plain-text 504 body was parsed as config.
const MODNET_ASSETS: ModnetAsset[] = [
  { url: "/modnet-models/modnet/config.json", size: 83, type: "application/json" },
  { url: "/modnet-models/modnet/preprocessor_config.json", size: 365, type: "application/json" },
  { url: "/modnet/ort-wasm-simd-threaded.mjs", size: 20856, type: "text/javascript" },
  { url: "/modnet/transformers.min.js", size: 888173, type: "text/javascript" },
  { url: "/modnet-models/modnet/onnx/model_quantized.onnx", size: 6632188, type: "application/octet-stream" },
  { url: "/modnet/ort-wasm-simd-threaded.wasm", size: 11133407, type: "application/wasm" },
];
const MODNET_TOTAL_BYTES = MODNET_ASSETS.reduce((s, a) => s + a.size, 0);

export interface ModnetProgress {
  phase: "downloading" | "processing";
  /** 0..100 while the model downloads; null when indeterminate. */
  percent: number | null;
}

type ProgressListener = (p: ModnetProgress) => void;

// The pipeline is created once per page load; the progress listener is
// swapped per call so whichever tool triggered the download sees it.
let segmenterPromise: Promise<(input: string) => Promise<unknown>> | null = null;
let activeListener: ProgressListener | null = null;
let preloadPromise: Promise<boolean> | null = null;

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

/**
 * Download one asset with retry + resume. First attempt is a normal
 * (brotli-compressed) fetch; the reader yields decoded identity bytes,
 * so if the connection drops mid-stream the retry can Range-resume
 * from the exact byte offset already received instead of restarting
 * an 11MB file from zero. Throws after 4 attempts.
 */
async function downloadAsset(
  asset: ModnetAsset,
  onBytes: (receivedTotal: number) => void,
): Promise<Blob> {
  const chunks: Uint8Array[] = [];
  let received = 0;
  let lastError: unknown = null;
  for (let attempt = 0; attempt < 4; attempt++) {
    if (attempt > 0) await sleep(800 * attempt);
    try {
      const headers: Record<string, string> =
        received > 0 && received < asset.size ? { Range: `bytes=${received}-` } : {};
      // First attempt may use the immutable HTTP cache (fastest path
      // when Cache Storage was evicted but HTTP cache survived);
      // retries/resume bypass it so a poisoned entry cannot loop.
      const res = await fetch(asset.url, {
        headers,
        cache: attempt === 0 && received === 0 ? "force-cache" : "no-store",
        priority: "high",
      } as RequestInit);
      if (res.status === 200 && received > 0) {
        // Server ignored Range — restart this file cleanly.
        chunks.length = 0;
        received = 0;
      } else if (res.status === 206) {
        const start = Number(/bytes (\d+)-/.exec(res.headers.get("content-range") ?? "")?.[1]);
        if (start !== received) {
          chunks.length = 0;
          received = 0;
          throw new Error(`Resume offset mismatch for ${asset.url}`);
        }
      } else if (!res.ok) {
        throw new Error(`HTTP ${res.status} for ${asset.url}`);
      }
      if ((res.headers.get("content-type") ?? "").includes("text/html")) {
        // SPA fallback / error page masquerading as the asset — never
        // cache it, it would poison every later attempt.
        throw new Error(`Wrong content-type (HTML) for ${asset.url}`);
      }
      if (!res.body) {
        const buf = new Uint8Array(await res.arrayBuffer());
        chunks.length = 0;
        chunks.push(buf);
        received = buf.length;
      } else {
        const reader = res.body.getReader();
        for (;;) {
          const { done, value } = await reader.read();
          if (done) break;
          if (value) {
            chunks.push(value);
            received += value.length;
            onBytes(received);
          }
        }
      }
      if (received === asset.size) {
        const blob = new Blob(chunks as BlobPart[], { type: asset.type });
        // Validate content, not just size: a plain-text error body
        // cached as config.json is exactly what produced the
        // "Unexpected token 'M'" pipeline failure.
        if (asset.type === "application/json") JSON.parse(await blob.text());
        if (asset.url.endsWith(".wasm")) {
          const magic = new Uint8Array(await blob.slice(0, 4).arrayBuffer());
          if (!(magic[0] === 0 && magic[1] === 0x61 && magic[2] === 0x73 && magic[3] === 0x6d)) {
            throw new Error(`Bad WASM magic for ${asset.url}`);
          }
        }
        onBytes(asset.size);
        return blob;
      }
      if (received > asset.size) {
        throw new Error(`Oversize download for ${asset.url}: ${received}/${asset.size}`);
      }
      // Stream ended early (dropped connection) — loop resumes by Range.
      lastError = new Error(`Short download for ${asset.url}: ${received}/${asset.size}`);
    } catch (e) {
      lastError = e;
    }
  }
  throw lastError instanceof Error ? lastError : new Error(`Download failed: ${asset.url}`);
}

/**
 * Download + cache every MODNet asset into the persistent cache the
 * service worker serves from, so pipeline creation afterwards is a
 * cache hit (fast, offline-capable, survives deploys/reinstalls of
 * the app shell). Safe to call repeatedly; concurrent calls share one
 * download. Automatic (non-forced) preloads respect Data Saver and
 * 2G connections. Resolves false when skipped or when downloads fail
 * (callers may still attempt the pipeline, which retries on its own).
 */
export function preloadModnet(
  onProgress?: ProgressListener,
  opts: { force?: boolean } = {},
): Promise<boolean> {
  if (preloadPromise) {
    if (onProgress) activeListener = onProgress;
    return preloadPromise;
  }
  const conn = (navigator as { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
  if (!opts.force && (conn?.saveData || /(^|-)2g$/.test(conn?.effectiveType ?? ""))) {
    return Promise.resolve(false);
  }
  preloadPromise = (async () => {
    try {
      if (!("caches" in window)) return false;
      // Ask for persistent storage so Android doesn't evict the
      // ~18MB model cache under storage pressure between visits.
      navigator.storage?.persist?.().catch(() => {});
      const cache = await caches.open(MODNET_CACHE);
      const perAsset = new Map<string, number>();
      const report = () => {
        const done = [...perAsset.values()].reduce((s, n) => s + n, 0);
        const percent = Math.min(100, Math.round((done / MODNET_TOTAL_BYTES) * 100));
        (onProgress ?? activeListener)?.({ phase: "downloading", percent });
      };
      const missing: ModnetAsset[] = [];
      for (const asset of MODNET_ASSETS) {
        const hit = await cache.match(asset.url);
        // Validate exact size: a corrupt/partial/HTML entry trusted
        // forever makes every later attempt fail with an opaque
        // "Failed to fetch" (seen on a real Android PWA). Evict and
        // re-download anything that is not byte-exact.
        const hitSize = hit ? (await hit.clone().blob()).size : -1;
        if (hit && hitSize === asset.size) perAsset.set(asset.url, asset.size);
        else {
          if (hit) await cache.delete(asset.url);
          perAsset.set(asset.url, 0);
          missing.push(asset);
        }
      }
      report();
      if (missing.length === 0) return true;
      // All assets in parallel over HTTP/2: the two-at-a-time queue
      // left the tiny JSON configs last, so a failed large download
      // abandoned the queue and the pipeline then fetched config
      // itself — the exact path that produced the invalid-JSON error.
      const queue = [...missing];
      const workers = Array.from({ length: queue.length }, async () => {
        for (let asset = queue.shift(); asset; asset = queue.shift()) {
          const blob = await downloadAsset(asset, (n) => {
            perAsset.set(asset.url, Math.min(n, asset.size));
            report();
          });
          // Cache-put failure (storage quota on low-end Android) must
          // not fail the download: the pipeline can still fetch over
          // the network / HTTP cache. Previously a QuotaExceededError
          // here silently aborted the whole preload.
          try {
            await cache.put(
              asset.url,
              new Response(blob, {
                headers: { "Content-Type": asset.type, "Content-Length": String(asset.size) },
              }),
            );
          } catch { /* quota — non-fatal */ }
          perAsset.set(asset.url, asset.size);
          report();
        }
      });
      // allSettled, not all: one failed asset must not abandon the
      // others mid-download (orphaned workers kept competing with
      // the pipeline fetch that followed).
      const results = await Promise.allSettled(workers);
      if (results.some((r) => r.status === "rejected")) {
        preloadPromise = null; // allow an immediate retry
        return false;
      }
      return true;
    } catch {
      // Allow a later call to retry; partial files resume by Range only
      // within downloadAsset, completed files stay cached.
      preloadPromise = null;
      return false;
    }
  })();
  return preloadPromise;
}

/**
 * Start the model download while the user is still reading/uploading,
 * not after they tap Auto background. Non-forced: respects Data Saver
 * and 2G. Safe to call on every passport/background-remover mount.
 */
export function preloadModnetIdle(): void {
  const start = () => { void preloadModnet(); };
  const ric = (window as { requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => void }).requestIdleCallback;
  if (ric) ric(start, { timeout: 2500 });
  else setTimeout(start, 1200);
}

async function loadSegmenter(attempt = 0): Promise<(input: string) => Promise<unknown>> {
  // Cache-bust retries: Chrome's module map retains a failed dynamic
  // import, so re-importing the same URL after a network drop returns
  // the same rejection forever. A query suffix forces a fresh fetch
  // (the SW matches on pathname, so the cached copy still serves).
  const importUrl = attempt === 0 ? TRANSFORMERS_URL : `${TRANSFORMERS_URL}?retry=${attempt}`;
  let transformers;
  try {
    transformers = await import(/* @vite-ignore */ importUrl);
  } catch (e) {
    throw new Error(`stage=import-lib ${e instanceof Error ? e.message : String(e)}`);
  }
  const { pipeline, env } = transformers;
  env.allowLocalModels = true;
  env.allowRemoteModels = false;
  env.localModelPath = "/modnet-models/";
  // The persistent tf-modnet-v1 cache (preloadModnet + SW) already
  // stores every asset; transformers' own Cache Storage copy would
  // double the storage quota use for the model.
  env.useBrowserCache = false;
  if (env.backends?.onnx?.wasm) {
    // Single thread: multi-thread WASM needs cross-origin isolation
    // (COEP), which would break fonts/embeds elsewhere on the site.
    env.backends.onnx.wasm.numThreads = 1;
    // Point at the plain WASM build (11MB) instead of the default JSEP
    // build (21.6MB, WebGPU-oriented) that ships beside the library.
    env.backends.onnx.wasm.wasmPaths = {
      wasm: "/modnet/ort-wasm-simd-threaded.wasm",
      mjs: "/modnet/ort-wasm-simd-threaded.mjs",
    };
  }
  try {
    return await pipeline("background-removal", MODEL_ID, {
    device: "wasm",
    dtype: "q8",
    progress_callback: (event: { status?: string; file?: string; progress?: number }) => {
      if (!activeListener) return;
      if (event.status === "progress" && typeof event.progress === "number") {
        // The .onnx file is ~99% of the download; config files are noise.
        if (event.file?.endsWith(".onnx")) {
          activeListener({ phase: "downloading", percent: Math.min(100, Math.round(event.progress)) });
        }
      } else if (event.status === "initiate" || event.status === "download") {
        activeListener({ phase: "downloading", percent: null });
      }
    },
    });
  } catch (e) {
    throw new Error(`stage=pipeline ${e instanceof Error ? e.message : String(e)}`);
  }
}

function getSegmenter(): Promise<(input: string) => Promise<unknown>> {
  if (!segmenterPromise) {
    segmenterPromise = (async () => {
      // Retry transient network failures (the phone "Failed to fetch"
      // case) instead of failing the whole cutout on one dropped
      // connection. Cached assets make retries cheap.
      let lastError: unknown = null;
      for (let attempt = 0; attempt < 3; attempt++) {
        if (attempt > 0) {
          await sleep(1000 * attempt);
          // A JSON parse failure means a poisoned/error body was
          // served as config — evict the whole model cache and
          // re-download clean instead of trusting it again.
          if (/json|unexpected token/i.test(String(lastError))) {
            try { await caches.delete(MODNET_CACHE); } catch { /* ignore */ }
          }
          preloadPromise = null;
          await preloadModnet(activeListener ?? undefined, { force: true });
        }
        try {
          return await loadSegmenter(attempt);
        } catch (e) {
          lastError = e;
          const msg = e instanceof Error ? e.message : String(e);
          if (!/fetch|network|http|load|json|unexpected token|504|modnet asset/i.test(msg)) break;
        }
      }
      throw lastError;
    })().catch((e) => {
      // Let the next attempt retry instead of caching failure.
      segmenterPromise = null;
      throw e;
    });
  }
  return segmenterPromise;
}

/** Downscale very large photos before inference; MODNet works at 512px
 *  internally, and the cutout only needs to cover the export size. */
async function prepareInput(input: Blob, maxDim = 1600): Promise<Blob> {
  const bitmap = await createImageBitmap(input).catch(() => null);
  if (!bitmap) return input;
  const scale = Math.min(1, maxDim / Math.max(bitmap.width, bitmap.height));
  if (scale === 1) {
    bitmap.close();
    return input;
  }
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  return new Promise<Blob>((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("Could not prepare the photo."))), "image/png"),
  );
}

interface RawCutout {
  data: Uint8ClampedArray;
  width: number;
  height: number;
  channels: number;
  toBlob: () => Promise<Blob>;
}

/**
 * Sanity/face protection for a MODNet cutout. Unlike flood-fill (which can
 * leak into skin and blow the face out, hence its strict 5% guard), a
 * matting model failing looks like "no subject found" — so reject only
 * catastrophic results: almost everything or almost nothing transparent,
 * or the central face ellipse mostly transparent. A wider shot where the
 * head is smaller than the ellipse still passes.
 */
function assertModnetCutoutSane(img: RawCutout, afterRepair = false): void {
  const { data, width, height, channels } = img;
  if (channels !== 4 || width < 2 || height < 2) {
    throw new Error("Background removal returned an unexpected image.");
  }
  let transparent = 0;
  const total = width * height;
  for (let i = 3; i < data.length; i += 4) {
    if (data[i] < 10) transparent++;
  }
  const fraction = transparent / total;
  if (!afterRepair && fraction < 0.02) {
    throw new Error("No background could be separated — the subject may fill the whole frame.");
  }
  if (fraction > 0.95) {
    throw new Error("Background removal could not find the subject, so it was discarded.");
  }
  let faceTotal = 0;
  let faceTransparent = 0;
  const step = Math.max(1, Math.floor(Math.min(width, height) / 120));
  for (let y = 0; y < height; y += step) {
    for (let x = 0; x < width; x += step) {
      const ex = (x / width - 0.5) / 0.24;
      const ey = (y / height - 0.4) / 0.3;
      if (ex * ex + ey * ey >= 1) continue;
      faceTotal++;
      if (data[(y * width + x) * 4 + 3] < 128) faceTransparent++;
    }
  }
  if (faceTotal > 0 && faceTransparent / faceTotal > 0.5) {
    throw new Error("Background removal could not find the face area, so it was discarded.");
  }
}

/**
 * Repair MODNet mask holes before compositing. The quantized model
 * collapses on bright skin / light clothing against a contrasting
 * background (verified on a real blue-background, white-shirt portrait:
 * chin alpha mean 77, neck 0, shirt 40 — the face blows out to the spec
 * colour). The original RGB survives under the transparent pixels, so
 * restoring alpha restores the subject.
 *
 * v2 (15 Dec, yellow-wall phone failure): the old repair forced alpha
 * inside a wide face ellipse + torso trapezoid for any pixel far from a
 * single per-channel border median. On a yellow wall with a grey shirt
 * that median is a Franken-colour far from the actual wall, so the wall
 * beside the jaw/shoulders was restored as a yellow blob with an
 * ellipse-shaped edge, while grey shoulders outside the trapezoid
 * stayed faded. Raw model alpha on the wall was 0 — the repair created
 * the blob. Geometry priors are now only a narrow, colour-gated rescue;
 * the main passes are colour-cluster based:
 *
 *  1. Alpha remap — semi-opaque subject pixels solid, faint haze zero.
 *  2. Interior hole fill — transparent regions not connected to the
 *     border are inside the subject, never background.
 *  3. Background-blob removal — pixels whose colour matches a border
 *     background cluster (and not a subject colour), connected to the
 *     border, are background even if the model kept them.
 *  4. Subject-colour region growing — from confident subject pixels,
 *     flood into faded pixels whose colour matches a subject colour
 *     cluster (skin, hair, shirt…) and is clearly not background.
 *     This restores grey/white shoulders wherever they are, without
 *     restoring the wall beside them.
 *  5. Edge peel/decontamination against the nearest background
 *     cluster colour.
 *
 * v3 (15 Dec, grey-oval cap photo): raw model alpha on the wall was 0
 * and face/cap/shirt were solid — repair v2 created the blob. Subject
 * region growing at colour distance <72 flooded from cap-shadow /
 * shirt-highlight grey clusters into the grey wall, and unconditional
 * hole fill + the face-rescue ellipse could restore enclosed wall.
 * v3 trusts confident model background: low-alpha pixels are only
 * restored on an exact subject-colour match, growing distance is
 * tight, hole fill is colour-gated, and there is NO ellipse rescue.
 */
interface ColourCluster { r: number; g: number; b: number; count: number }

function buildClusters(
  data: Uint8ClampedArray,
  include: (p: number) => boolean,
  total: number,
  step: number,
  maxClusters: number,
  minFrac = 0.004,
): ColourCluster[] {
  const bins = new Map<number, ColourCluster>();
  let sampled = 0;
  for (let p = 0; p < total; p += step) {
    if (!include(p)) continue;
    sampled++;
    const i = p * 4;
    const key = ((data[i] >> 5) << 6) | ((data[i + 1] >> 5) << 3) | (data[i + 2] >> 5);
    let bin = bins.get(key);
    if (!bin) {
      bin = { r: 0, g: 0, b: 0, count: 0 };
      bins.set(key, bin);
    }
    bin.r += data[i];
    bin.g += data[i + 1];
    bin.b += data[i + 2];
    bin.count++;
  }
  const minCount = Math.max(12, sampled * minFrac);
  return [...bins.values()]
    .filter((bin) => bin.count >= minCount)
    .sort((a, b) => b.count - a.count)
    .slice(0, maxClusters)
    .map((bin) => ({
      r: bin.r / bin.count,
      g: bin.g / bin.count,
      b: bin.b / bin.count,
      count: bin.count,
    }));
}

function repairCutoutAlpha(img: RawCutout): void {
  const { data, width: w, height: h } = img;
  const total = w * h;

  const origAlpha = new Uint8Array(total);
  for (let p = 0; p < total; p++) origAlpha[p] = data[p * 4 + 3];

  const isBorder = (p: number) => {
    const x = p % w;
    const y = (p / w) | 0;
    return x === 0 || y === 0 || x === w - 1 || y === h - 1;
  };
  const dist2 = (r: number, g: number, b: number, c: ColourCluster) => {
    const dr = r - c.r;
    const dg = g - c.g;
    const db = b - c.b;
    return dr * dr + dg * dg + db * db;
  };
  const nearestDist = (clusters: ColourCluster[], r: number, g: number, b: number) => {
    let best = Infinity;
    for (const c of clusters) {
      const d = dist2(r, g, b, c);
      if (d < best) best = d;
    }
    return Math.sqrt(best);
  };
  // Subject colours first: alpha >= 56, not >= 160 — faded clothing the
  // model half-believes (white shirt alpha ~40-114) must still teach us
  // its colour, or region growing has no shirt colour to grow into.
  const subjectRaw = buildClusters(data, (p) => origAlpha[p] >= 56, total, 2, 20, 0.001);
  // Background clusters from the TOP and upper-side borders only.
  // Passport shoulders touch the bottom/lower-side borders, so a grey
  // shirt otherwise becomes a "background" cluster and gets removed;
  // the top border is background in any sane portrait. Multiple
  // clusters — real walls are gradients; one median matches none.
  // A cluster needs >= 3% of confident border pixels, else stray
  // skin/shirt edge pixels become "background" and eat the face.
  const isBgBorder = (p: number) => {
    const x = p % w;
    const y = (p / w) | 0;
    return y === 0 || ((x === 0 || x === w - 1) && y < h * 0.35);
  };
  let confidentTop = 0;
  for (let p = 0; p < total; p++) {
    if (isBgBorder(p) && origAlpha[p] < 10) confidentTop++;
  }
  let bgClusters =
    confidentTop >= (w + h * 0.7) * 0.25
      ? buildClusters(data, (p) => isBgBorder(p) && origAlpha[p] < 10, total, 1, 14, 0.03)
      : buildClusters(data, (p) => isBorder(p) && origAlpha[p] < 10, total, 1, 14, 0.03);
  if (bgClusters.length === 0) {
    bgClusters = buildClusters(data, isBorder, total, 1, 14, 0.03);
  }
  // Subject clusters minus background colours: a kept background blob
  // must not teach us that wall-yellow is a subject colour.
  let subjectClusters = subjectRaw.filter(
    (c) => nearestDist(bgClusters, c.r, c.g, c.b) > 32,
  );
  if (subjectClusters.length === 0) {
    subjectClusters = buildClusters(data, (p) => origAlpha[p] >= 28, total, 2, 20, 0.001)
      .filter((c) => nearestDist(bgClusters, c.r, c.g, c.b) > 32);
  }

  // Colour-distance lookup per 8-step colour bin (32^3 bins): per-pixel
  // cluster distance over a 1600px photo would be ~100M operations on a
  // phone; the bin cache makes it a table lookup. 8-step bins keep the
  // distance error under ~7, inside the gate margins (coarser bins
  // misclassified shirt/skin and ate them — verified in testing).
  const binDistBg = new Float32Array(32768).fill(-1);
  const binDistSubj = new Float32Array(32768).fill(-1);
  const colourDists = (p: number): [number, number] => {
    const i = p * 4;
    const key = ((data[i] >> 3) << 10) | ((data[i + 1] >> 3) << 5) | (data[i + 2] >> 3);
    if (binDistBg[key] < 0) {
      const r = (data[i] & 0xf8) + 4;
      const g = (data[i + 1] & 0xf8) + 4;
      const b = (data[i + 2] & 0xf8) + 4;
      binDistBg[key] = bgClusters.length ? nearestDist(bgClusters, r, g, b) : 999;
      binDistSubj[key] = subjectClusters.length ? nearestDist(subjectClusters, r, g, b) : 999;
    }
    return [binDistBg[key], binDistSubj[key]];
  };

  // Collapse gate: repair exists for quantized-model collapse on
  // bright skin / light clothing. When the raw mask already has a
  // solid face + torso (cap/earphones/grey-wall photo: face 255,
  // shirt 244, wall 0), aggressive passes only create blobs and eat
  // white caps/shirts that match the background colour. Minimal path:
  // steep remap only, trust the model.
  const regionAlpha = (x0: number, x1: number, y0: number, y1: number) => {
    let sum = 0;
    let n = 0;
    for (let y = Math.floor(h * y0); y < h * y1; y++)
      for (let x = Math.floor(w * x0); x < w * x1; x++) { sum += origAlpha[y * w + x]; n++; }
    return n ? sum / n : 0;
  };
  const faceAlpha = regionAlpha(0.42, 0.58, 0.3, 0.48);
  const torsoAlpha = regionAlpha(0.35, 0.65, 0.78, 0.96);
  if (faceAlpha > 175 && torsoAlpha > 175) {
    for (let p = 0; p < total; p++) {
      const a = origAlpha[p];
      data[p * 4 + 3] = a <= 96 ? 0 : a >= 160 ? 255 : Math.round(255 * (a - 96) / 64);
    }
    return;
  }

  // 1. Alpha remap — narrow, steep transition so edges read as a clean
  // cut; threshold low enough that faded light clothing goes solid.
  for (let p = 0; p < total; p++) {
    const i = p * 4 + 3;
    const a = data[i];
    if (a <= 16) data[i] = 0;
    else if (a >= 88) data[i] = 255;
    else data[i] = Math.round(255 * Math.pow((a - 16) / 72, 1.3));
  }

  const flood = (
    seed: (p: number) => boolean,
    passable: (p: number) => boolean,
    visit: (p: number) => void,
  ) => {
    const reached = new Uint8Array(total);
    const queue = new Int32Array(total);
    let head = 0;
    let tail = 0;
    const push = (p: number) => {
      if (reached[p] || !passable(p)) return;
      reached[p] = 1;
      queue[tail++] = p;
    };
    for (let p = 0; p < total; p++) if (seed(p)) push(p);
    while (head < tail) {
      const p = queue[head++];
      visit(p);
      const x = p % w;
      if (x > 0) push(p - 1);
      if (x < w - 1) push(p + 1);
      if (p >= w) push(p - w);
      if (p < total - w) push(p + w);
    }
    return reached;
  };

  // 2. Interior hole fill.
  const reachedFromBorder = flood(
    isBorder,
    (p) => data[p * 4 + 3] < 128,
    () => {},
  );
  for (let p = 0; p < total; p++) {
    if (reachedFromBorder[p] || data[p * 4 + 3] >= 128) continue;
    // Colour-gated: an enclosed wall-coloured region (grey oval behind
    // a cap) is background, not a hole in the subject.
    const [dBg, dSubj] = colourDists(p);
    if (dSubj < 52 && dBg > dSubj + 18) data[p * 4 + 3] = 255;
  }

  // 3. Background-blob removal: border-connected pixels that match a
  // background cluster and do not match a subject colour are wall,
  // whatever alpha the model (or hole fill) gave them. Subject colours
  // are protected by the subject-distance margin, so a grey shirt in
  // front of a grey-ish wall survives.
  // Two tiers: exact background colour is wall whatever the model said;
  // near-background is only wall where the model was not confident —
  // otherwise the flood leaks through skin highlights (yellow wall vs
  // lit forehead) and eats the face, verified in testing.
  const bgLike = (p: number) => {
    const [dBg, dSubj] = colourDists(p);
    if (origAlpha[p] <= 200 && dBg < 34 && dBg + 30 < dSubj) return true;
    if (origAlpha[p] < 128 && dBg < 48 && dBg + 22 < dSubj) return true;
    // Pale wall the model half-kept beside the head/neck (alpha 40-88,
    // colour between wall and skin): remove above the shirt zone.
    // Below it, faded clothing lives and region growing decides.
    return origAlpha[p] < 88 && dBg < 64 && dBg + 8 < dSubj && p < total * 0.66;
  };
  flood(isBorder, bgLike, (p) => {
    if (data[p * 4 + 3] > 0) data[p * 4 + 3] = 0;
  });
  // Exact background colour is wall even when not border-connected
  // (enclosed oval/blob), unless the model is confident it is subject
  // AND it exactly matches a subject colour (white cap/shirt on a
  // white wall).
  for (let p = 0; p < total; p++) {
    if (data[p * 4 + 3] === 0) continue;
    const [dBg, dSubj] = colourDists(p);
    if (dBg < 40 && dBg + 26 < dSubj && origAlpha[p] <= 160) {
      data[p * 4 + 3] = 0;
    }
  }

  // 4. Subject-colour region growing: restore faded subject (shoulders,
  // neck, chin) connected to confident subject, gated by colour.
  if (subjectClusters.length > 0) {
    flood(
      (p) => data[p * 4 + 3] >= 255 && !bgLike(p),
      (p) => {
        if (data[p * 4 + 3] >= 255) return !bgLike(p);
        const [dBg, dSubj] = colourDists(p);
        // Tight: distance 72 flooded grey wall from grey clothing
        // clusters (v2 grey oval). Confident model background
        // (alpha <= 16) needs an exact subject-colour match.
        if (origAlpha[p] <= 16) return dSubj < 30 && dBg > dSubj + 40;
        return dSubj < 44 && dBg > dSubj + 30;
      },
      (p) => {
        if (data[p * 4 + 3] < 255) data[p * 4 + 3] = 255;
      },
    );
  }

  // 5. Edge cleanup: boundary pixels still matching the background are
  // mostly background (coloured fringe) — drop them; decontaminate the
  // rest by unmixing the nearest background cluster colour. Thresholds
  // are tighter than v1 so light-grey clothing edges are not eaten.
  for (let pass = 0; pass < 3; pass++) {
    const alphaCopy = new Uint8Array(total);
    for (let p = 0; p < total; p++) alphaCopy[p] = data[p * 4 + 3];
    const isEdge = (p: number, x: number) =>
      (x > 0 && alphaCopy[p - 1] < 64) ||
      (x < w - 1 && alphaCopy[p + 1] < 64) ||
      (p >= w && alphaCopy[p - w] < 64) ||
      (p < total - w && alphaCopy[p + w] < 64);
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const p = y * w + x;
        const i = p * 4;
        const a = alphaCopy[p];
        if (a === 0 || !isEdge(p, x)) continue;
        const [dBg, dSubj] = colourDists(p);
        if (dBg < 52 && dBg + 15 < dSubj) {
          data[i + 3] = 0;
          continue;
        }
        if (dBg < 78 && dBg + 15 < dSubj) data[i + 3] = Math.min(a, 48);
        // Decontaminate against nearest background cluster.
        let nearest: ColourCluster | null = null;
        let best = Infinity;
        for (const c of bgClusters) {
          const d = dist2(data[i], data[i + 1], data[i + 2], c);
          if (d < best) {
            best = d;
            nearest = c;
          }
        }
        const cMix = Math.max(a, origAlpha[p]) / 255;
        if (nearest && cMix > 0.15 && cMix < 0.98) {
          data[i] = Math.min(255, Math.max(0, Math.round((data[i] - (1 - cMix) * nearest.r) / cMix)));
          data[i + 1] = Math.min(255, Math.max(0, Math.round((data[i + 1] - (1 - cMix) * nearest.g) / cMix)));
          data[i + 2] = Math.min(255, Math.max(0, Math.round((data[i + 2] - (1 - cMix) * nearest.b) / cMix)));
        }
      }
    }
  }
}

/**
 * Remove the background on-device. Returns a transparent PNG data URL.
 * Throws a user-readable Error; callers fall back to flood-fill.
 */
export async function removeBackgroundModnet(
  input: Blob,
  onProgress?: ProgressListener,
): Promise<string> {
  activeListener = onProgress ?? null;
  try {
    onProgress?.({ phase: "downloading", percent: null });
    // Resumable download into the persistent cache first (with real
    // percent progress); pipeline creation then reads from cache.
    // A preload failure is not fatal — getSegmenter retries itself.
    const preloaded = await preloadModnet(onProgress, { force: true });
    if (!preloaded) {
      // One clean retry before letting the pipeline fetch anything
      // itself; pipeline-first fetching is what hit the SW 504/JSON
      // failure. Still proceed afterwards (quota/no-cache case).
      await sleep(600);
      await preloadModnet(onProgress, { force: true });
    }
    const segmenter = await getSegmenter();
    const prepared = await prepareInput(input);
    const url = URL.createObjectURL(prepared);
    try {
      onProgress?.({ phase: "processing", percent: null });
      const output = await segmenter(url);
      const img = (Array.isArray(output) ? output[0] : output) as RawCutout;
      assertModnetCutoutSane(img);
      repairCutoutAlpha(img);
      // After repair the face must actually be there; if it is still
      // mostly transparent, reject so callers fall back instead of
      // compositing a blown-out face.
      assertModnetCutoutSane(img, true);
      const blob = await img.toBlob();
      return await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result as string);
        reader.onerror = () => reject(new Error("Could not read the processed image."));
        reader.readAsDataURL(blob);
      });
    } finally {
      URL.revokeObjectURL(url);
    }
  } catch (e) {
    if (e instanceof Error && /discarded|separated|unexpected|prepare/.test(e.message)) throw e;
    const detail = e instanceof Error ? `${e.name}: ${e.message}`.slice(0, 240) : String(e).slice(0, 240);
    throw new Error(
      `On-device AI background removal could not run (${detail}). Check your connection and try again.`,
    );
  } finally {
    activeListener = null;
  }
}
