// Background replacement helpers for the passport photo tool.
//
// Two paths exist, and the UI must never blur them:
//  1. AI cutout — the existing Supabase `remove-background` edge function,
//     which forwards the photo to remove.bg. This UPLOADS the photo and is
//     only run after explicit consent in the UI.
//  2. On-device approximation — the flood-fill below. No upload, but it only
//     works when the original background is fairly plain and contrasts with
//     the subject. It is a fallback, not AI.

/** Validate the edge function's JSON payload and return the cutout data URL. */
export function extractCutoutImage(data: unknown): string {
  const payload = (data ?? {}) as { image?: unknown; error?: unknown; rateLimited?: unknown };
  if (payload.rateLimited) {
    throw new Error("Free background-removal limit reached for today.");
  }
  if (typeof payload.error === "string" && payload.error) {
    throw new Error(payload.error);
  }
  if (typeof payload.image !== "string" || !payload.image.startsWith("data:image/")) {
    throw new Error("Background removal returned no image.");
  }
  return payload.image;
}

export interface FloodFillResult {
  /** Copy of the input RGBA buffer with background pixels made transparent. */
  data: Uint8ClampedArray;
  /** Share of pixels classified as background, 0..1. */
  backgroundFraction: number;
}

const dist = (data: Uint8ClampedArray, i: number, r: number, g: number, b: number) => {
  const dr = data[i] - r;
  const dg = data[i + 1] - g;
  const db = data[i + 2] - b;
  return Math.sqrt(dr * dr + dg * dg + db * db);
};

function median(values: number[]): number {
  const sorted = [...values].sort((a, b) => a - b);
  return sorted[Math.floor(sorted.length / 2)] ?? 0;
}

/**
 * Edge-connected flood fill: starting from the top and side borders (never
 * the bottom, where shoulders usually touch the frame), walk into pixels
 * whose colour is close to the border colour, allowing a slow gradient
 * (wall shading) as long as it stays near that reference colour.
 *
 * Throws when the result is implausible — almost nothing or almost
 * everything classified as background — so callers keep the original photo
 * instead of shipping a mangled cutout.
 */
export function floodFillRemoveBackground(
  rgba: Uint8ClampedArray,
  width: number,
  height: number,
): FloodFillResult {
  if (width < 2 || height < 2 || rgba.length < width * height * 4) {
    throw new Error("Image is too small to process.");
  }
  const data = new Uint8ClampedArray(rgba);

  // Reference background colour: median of sampled top/side border pixels.
  const rs: number[] = [];
  const gs: number[] = [];
  const bs: number[] = [];
  const sample = (x: number, y: number) => {
    const i = (y * width + x) * 4;
    rs.push(data[i]);
    gs.push(data[i + 1]);
    bs.push(data[i + 2]);
  };
  const stepX = Math.max(1, Math.floor(width / 64));
  const stepY = Math.max(1, Math.floor(height / 64));
  for (let x = 0; x < width; x += stepX) sample(x, 0);
  for (let y = 0; y < height; y += stepY) {
    sample(0, y);
    sample(width - 1, y);
  }
  const refR = median(rs);
  const refG = median(gs);
  const refB = median(bs);

  const isBg = new Uint8Array(width * height);
  const queue = new Int32Array(width * height);
  let head = 0;
  let tail = 0;
  const seed = (x: number, y: number) => {
    const p = y * width + x;
    if (isBg[p]) return;
    if (dist(data, p * 4, refR, refG, refB) > 70) return;
    isBg[p] = 1;
    queue[tail++] = p;
  };
  for (let x = 0; x < width; x++) seed(x, 0);
  for (let y = 0; y < height; y++) {
    seed(0, y);
    seed(width - 1, y);
  }
  if (tail === 0) {
    throw new Error("No plain background found at the photo edges.");
  }

  let bgCount = tail;
  while (head < tail) {
    const p = queue[head++];
    const x = p % width;
    const y = (p - x) / width;
    const i = p * 4;
    const neighbours = [
      x > 0 ? p - 1 : -1,
      x < width - 1 ? p + 1 : -1,
      y > 0 ? p - width : -1,
      y < height - 1 ? p + width : -1,
    ];
    for (const n of neighbours) {
      if (n < 0 || isBg[n]) continue;
      const ni = n * 4;
      const refDist = dist(data, ni, refR, refG, refB);
      const localDist = dist(data, ni, data[i], data[i + 1], data[i + 2]);
      // Near the reference colour, or a small step along a shaded wall that
      // still stays in the reference colour's neighbourhood. The cap is
      // what stops the fill leaking into skin, hair and clothing.
      if (refDist <= 52 || (localDist <= 16 && refDist <= 95)) {
        isBg[n] = 1;
        queue[tail++] = n;
        bgCount++;
      }
    }
  }

  const backgroundFraction = bgCount / (width * height);
  if (backgroundFraction < 0.03) {
    throw new Error("Could not separate the background — it may be too busy or too close to your colours.");
  }
  if (backgroundFraction > 0.9) {
    throw new Error("Background detection covered almost the whole photo, so it was discarded.");
  }

  // Apply transparency, with a one-pixel feather on subject pixels that
  // touch the background and are close to its colour (softens light-hair
  // edges instead of leaving a hard halo).
  for (let p = 0; p < width * height; p++) {
    const i = p * 4;
    if (isBg[p]) {
      data[i + 3] = 0;
      continue;
    }
    const x = p % width;
    const touchesBg =
      (x > 0 && isBg[p - 1]) ||
      (x < width - 1 && isBg[p + 1]) ||
      (p >= width && isBg[p - width]) ||
      (p < width * (height - 1) && isBg[p + width]);
    if (touchesBg) {
      const refDist = dist(data, i, refR, refG, refB);
      const keep = Math.min(1, Math.max(0.25, (refDist - 35) / 70));
      data[i + 3] = Math.round(data[i + 3] * keep);
    }
  }

  return { data, backgroundFraction };
}
