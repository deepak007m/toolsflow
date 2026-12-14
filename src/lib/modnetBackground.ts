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
// Exact identity sizes (for progress + resume validation). Largest first
// so the long pole starts immediately.
const MODNET_ASSETS: ModnetAsset[] = [
  { url: "/modnet/ort-wasm-simd-threaded.wasm", size: 11133407, type: "application/wasm" },
  { url: "/modnet-models/modnet/onnx/model_quantized.onnx", size: 6632188, type: "application/octet-stream" },
  { url: "/modnet/transformers.min.js", size: 888173, type: "text/javascript" },
  { url: "/modnet/ort-wasm-simd-threaded.mjs", size: 20856, type: "text/javascript" },
  { url: "/modnet-models/modnet/preprocessor_config.json", size: 365, type: "application/json" },
  { url: "/modnet-models/modnet/config.json", size: 83, type: "application/json" },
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
      const res = await fetch(asset.url, { headers, cache: "no-store", priority: "high" } as RequestInit);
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
      if (received >= asset.size) {
        onBytes(asset.size);
        return new Blob(chunks as BlobPart[], { type: asset.type });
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
      // Two at a time: parallel enough for HTTP/2, gentle on weak links.
      const queue = [...missing];
      const workers = Array.from({ length: Math.min(2, queue.length) }, async () => {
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
      await Promise.all(workers);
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
          preloadPromise = null;
          await preloadModnet(activeListener ?? undefined, { force: true });
        }
        try {
          return await loadSegmenter(attempt);
        } catch (e) {
          lastError = e;
          const msg = e instanceof Error ? e.message : String(e);
          if (!/fetch|network|HTTP 5|load/i.test(msg)) break;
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
 * collapses on bright skin / white clothing against a contrasting
 * background (verified on a real blue-background, white-shirt portrait:
 * chin alpha mean 77, neck 0, shirt 40 — the face blows out to the spec
 * colour). The original RGB survives under the transparent pixels, so
 * restoring alpha restores the subject. Three passes:
 *
 *  1. Alpha remap — push semi-opaque subject pixels solid, keep a soft
 *     ramp for hair edges, drop faint background haze to zero.
 *  2. Interior hole fill — transparent regions not connected to the
 *     image border are inside the subject, never background.
 *  3. Face-ellipse + torso force-opaque — inside the central ellipse
 *     (and the widening neck/shirt trapezoid below it), force alpha up
 *     for pixels whose colour is far from the measured background
 *     colour. The colour gate is what stops this restoring actual
 *     background beside the jaw/shoulders: blue wall stays removed,
 *     skin and white shirt (both far from blue) come back. On a white
 *     background, skin is still far from white and is restored; a white
 *     shirt is near the background colour and stays as the model left
 *     it, which composites invisibly on a light spec background.
 */
function repairCutoutAlpha(img: RawCutout): void {
  const { data, width: w, height: h } = img;
  const total = w * h;

  // Background reference colour: median of border pixels the model is
  // confident are background. Falls back to all border pixels.
  const border: number[] = [];
  const collect = (x: number, y: number) => border.push(y * w + x);
  for (let x = 0; x < w; x += 2) {
    collect(x, 0);
    collect(x, h - 1);
  }
  for (let y = 0; y < h; y += 2) {
    collect(0, y);
    collect(w - 1, y);
  }
  const confident = border.filter((p) => data[p * 4 + 3] < 10);
  const refPixels = confident.length >= 20 ? confident : border;
  const channelMedian = (c: number) => {
    const values = refPixels.map((p) => data[p * 4 + c]).sort((a, b) => a - b);
    return values[Math.floor(values.length / 2)] ?? 0;
  };
  const bgR = channelMedian(0);
  const bgG = channelMedian(1);
  const bgB = channelMedian(2);

  // Original model alpha, kept for the torso/edge passes below.
  const origAlpha = new Uint8Array(total);
  for (let p = 0; p < total; p++) origAlpha[p] = data[p * 4 + 3];

  // 1. Alpha remap — sharp. The old soft ramp (8–110, pow 0.8) left wide
  // semi-transparent bands: shoulders faded into the spec colour and the
  // cut line looked blurry. Now the transition band is narrow and steep,
  // so edges read as a clean cut with ~1px of anti-aliasing.
  for (let p = 0; p < total; p++) {
    const i = p * 4 + 3;
    const a = data[i];
    if (a <= 16) data[i] = 0;
    else if (a >= 72) data[i] = 255;
    else data[i] = Math.round(255 * Math.pow((a - 16) / 56, 1.35));
  }

  // 2. Interior hole fill: flood transparent pixels from the border;
  // anything transparent the flood cannot reach is a subject hole.
  const reached = new Uint8Array(total);
  const queue = new Int32Array(total);
  let head = 0;
  let tail = 0;
  const seed = (p: number) => {
    if (reached[p] || data[p * 4 + 3] >= 128) return;
    reached[p] = 1;
    queue[tail++] = p;
  };
  for (let x = 0; x < w; x++) {
    seed(x);
    seed((h - 1) * w + x);
  }
  for (let y = 0; y < h; y++) {
    seed(y * w);
    seed(y * w + w - 1);
  }
  while (head < tail) {
    const p = queue[head++];
    const x = p % w;
    if (x > 0) seed(p - 1);
    if (x < w - 1) seed(p + 1);
    if (p >= w) seed(p - w);
    if (p < total - w) seed(p + w);
  }
  for (let p = 0; p < total; p++) {
    if (!reached[p] && data[p * 4 + 3] < 128) data[p * 4 + 3] = 255;
  }

  // 3. Face ellipse + torso, gated by distance from the background
  // colour. NO wide feather: the old 0.05-width torso feather plus a
  // narrow trapezoid left the shoulders/body semi-transparent (visible
  // fade at the bottom corners). The torso now widens fast enough to
  // cover real shoulders, reaches the frame edges at the bottom, and is
  // solid inside — the colour gate (plus a whisper of model alpha below
  // the neck) is what keeps actual background out, not feathering.
  for (let y = 0; y < h; y++) {
    const fy = y / h;
    // Torso half-width (fraction of width): neck → shoulders → frame edge.
    const torsoHalf =
      fy <= 0.52 ? 0 : 0.2 + 0.32 * Math.sqrt(Math.min(1, (fy - 0.52) / 0.28));
    for (let x = 0; x < w; x++) {
      const p = y * w + x;
      const i = p * 4;
      if (data[i + 3] >= 255) continue;
      const fx = x / w;
      const ex = (fx - 0.5) / 0.24;
      const ey = (fy - 0.4) / 0.3;
      const r = Math.sqrt(ex * ex + ey * ey);
      let region = 0;
      if (r < 1) region = r <= 0.94 ? 1 : (1 - r) / 0.06;
      // No model-alpha requirement: the white-shirt chest measures
      // alpha ~0 in the raw mask, so gating on it re-blows the body.
      // The colour gate alone keeps the actual background out.
      if (torsoHalf > 0) {
        const dx = Math.abs(fx - 0.5);
        if (dx < torsoHalf) {
          const edge = torsoHalf - dx;
          region = Math.max(region, edge >= 0.004 ? 1 : edge / 0.004);
        }
      }
      if (region <= 0) continue;
      const dr = data[i] - bgR;
      const dg = data[i + 1] - bgG;
      const db = data[i + 2] - bgB;
      const dist = Math.sqrt(dr * dr + dg * dg + db * db);
      const colourGate = Math.min(1, Math.max(0, (dist - 25) / 35));
      const forced = Math.round(255 * region * colourGate);
      if (forced > data[i + 3]) data[i + 3] = forced;
    }
  }

  // 4. Edge cleanup — kill the coloured fringe and sharpen the cut.
  // Boundary pixels are blends of subject + background colour (the blue
  // line along jaw/shoulders on a blue backdrop). A boundary pixel whose
  // colour is still close to the background is mostly background: drop
  // it. Remaining semi-transparent boundary pixels are decontaminated by
  // unmixing the background colour out of their RGB.
  // Peel up to 3 layers: the fringe is 2–3px wide, and only the
  // outermost pixel touches transparency on the first pass.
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
      const dr = data[i] - bgR;
      const dg = data[i + 1] - bgG;
      const db = data[i + 2] - bgB;
      const dist = Math.sqrt(dr * dr + dg * dg + db * db);
      if (dist < 95) {
        data[i + 3] = 0;
        continue;
      }
      if (dist < 130) data[i + 3] = Math.min(a, 48);
      // Decontaminate: obs = c·fg + (1−c)·bg  ⇒  fg = (obs − (1−c)·bg)/c
      const c = Math.max(a, origAlpha[p]) / 255;
      if (c > 0.15 && c < 0.98) {
        data[i] = Math.min(255, Math.max(0, Math.round((data[i] - (1 - c) * bgR) / c)));
        data[i + 1] = Math.min(255, Math.max(0, Math.round((data[i + 1] - (1 - c) * bgG) / c)));
        data[i + 2] = Math.min(255, Math.max(0, Math.round((data[i + 2] - (1 - c) * bgB) / c)));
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
    await preloadModnet(onProgress, { force: true });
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
