// On-device AI background removal with MODNet (Apache-2.0 portrait matting)
// via transformers.js. Replaces the old remove.bg edge-function path: the
// photo NEVER leaves the device, there is no per-image cost, no daily
// limit and no API key.
//
// Loading strategy (all lazy — nothing here runs until the user picks
// Auto background / opens the Background Remover and processes a photo):
//  - transformers.js is dynamically imported from a pinned CDN build, so
//    the ~900KB library and the ~11MB ONNX WASM runtime stay out of the
//    app bundle and out of the service-worker precache.
//  - The quantized MODNet model (~6.6MB) downloads from Hugging Face on
//    first use and is cached by transformers.js in Cache Storage, so
//    later runs start in seconds and work offline.
//  - device is pinned to WASM: MODNet on WebGPU produced blotchy masks
//    with holes in independent testing; WASM is slower but correct.
//  - dtype "q8" = model_quantized.onnx (6.6MB vs 25.9MB fp32).

// Self-hosted same-origin (public/modnet + public/modnet-models): the CDN/HF
// path failed on Deepak's phone (model download error) — same-origin removes
// CDN/HF/CORS/CSP as failure points and lets the SW runtime-cache the files.
const TRANSFORMERS_URL = "/modnet/transformers.min.js";
const MODEL_ID = "modnet";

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

async function loadSegmenter(): Promise<(input: string) => Promise<unknown>> {
  // @vite-ignore: intentionally a runtime CDN import, not bundled.
  const transformers = await import(/* @vite-ignore */ TRANSFORMERS_URL);
  const { pipeline, env } = transformers;
  env.allowLocalModels = true;
  env.allowRemoteModels = false;
  env.localModelPath = "/modnet-models/";
  env.useBrowserCache = true;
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
  return pipeline("background-removal", MODEL_ID, {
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
}

function getSegmenter(): Promise<(input: string) => Promise<unknown>> {
  if (!segmenterPromise) {
    segmenterPromise = loadSegmenter().catch((e) => {
      // Let the next attempt retry the download instead of caching failure.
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
function assertModnetCutoutSane(img: RawCutout): void {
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
  if (fraction < 0.02) {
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
    const segmenter = await getSegmenter();
    const prepared = await prepareInput(input);
    const url = URL.createObjectURL(prepared);
    try {
      onProgress?.({ phase: "processing", percent: null });
      const output = await segmenter(url);
      const img = (Array.isArray(output) ? output[0] : output) as RawCutout;
      assertModnetCutoutSane(img);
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
    const detail = e instanceof Error ? `${e.name}: ${e.message}`.slice(0, 160) : String(e).slice(0, 160);
    throw new Error(
      `On-device AI background removal could not run (${detail}). Check your connection and try again.`,
    );
  } finally {
    activeListener = null;
  }
}
