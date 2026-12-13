// Shared target-size compression for images and PDFs.
//
// Targets are decimal bytes (1 KB = 1,000 bytes, 1 MB = 1,000,000 bytes) so a
// result that is "under 20KB" here also passes portals that count a KB as
// 1,024 bytes. Everything runs locally in the browser; files are not uploaded.

export const formatBytes = (bytes: number): string => {
  if (bytes < 1000) return `${bytes} Bytes`;
  if (bytes < 1000 * 1000) return `${(bytes / 1000).toFixed(1)} KB`;
  return `${(bytes / (1000 * 1000)).toFixed(2)} MB`;
};

type ProgressFn = (percent: number) => void;

// ---------------------------------------------------------------------------
// Images: binary-search JPEG quality at each dimension scale, shrinking the
// dimensions only when even the lowest usable quality is over target.
// ---------------------------------------------------------------------------

export interface ImageTargetResult {
  blob: Blob;
  /** True when blob.size <= targetBytes. */
  reachedTarget: boolean;
  /** True when the original file was already at/under target (returned as-is). */
  alreadyUnder: boolean;
  width: number;
  height: number;
  /** JPEG quality used (0-1); null when the original was returned unchanged. */
  quality: number | null;
}

const MIN_QUALITY = 0.05;
// Prefer shrinking dimensions over crushing quality below a floor: a 700px
// photo at 45% quality looks far better than a 2000px photo at 6%. The floor
// relaxes for large targets, where preserving dimensions matters more.
const qualityFloorFor = (targetBytes: number): number => {
  if (targetBytes <= 100_000) return 0.42;
  if (targetBytes <= 250_000) return 0.38;
  if (targetBytes <= 600_000) return 0.3;
  return 0.25;
};
const MAX_QUALITY = 0.95;
const MAX_DIMENSION = 4096;
const MIN_LONGEST_SIDE = 48;

async function decodeImage(file: File): Promise<{ source: CanvasImageSource; width: number; height: number; close: () => void }> {
  if (typeof createImageBitmap === "function") {
    try {
      const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
      return { source: bitmap, width: bitmap.width, height: bitmap.height, close: () => bitmap.close() };
    } catch {
      // Fall through to the <img> decoder (older browsers / odd formats).
    }
  }
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    await new Promise<void>((resolve, reject) => {
      img.onload = () => resolve();
      img.onerror = () => reject(new Error("Could not read this image. Try a JPG, PNG or WebP file."));
      img.src = url;
    });
    return { source: img, width: img.naturalWidth, height: img.naturalHeight, close: () => URL.revokeObjectURL(url) };
  } catch (error) {
    URL.revokeObjectURL(url);
    throw error;
  }
}

function encodeJpeg(
  source: CanvasImageSource,
  width: number,
  height: number,
  quality: number,
): Promise<Blob> {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d");
  if (!context) return Promise.reject(new Error("Could not prepare a canvas to compress this image."));
  // JPEG has no transparency: flatten onto white instead of black.
  context.fillStyle = "#ffffff";
  context.fillRect(0, 0, width, height);
  context.imageSmoothingEnabled = true;
  context.imageSmoothingQuality = "high";
  context.drawImage(source, 0, 0, width, height);
  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        canvas.width = 0;
        canvas.height = 0;
        if (blob) resolve(blob);
        else reject(new Error("Could not encode this image as JPEG."));
      },
      "image/jpeg",
      quality,
    );
  });
}

/**
 * Compress an image to at/under `targetBytes` when feasible.
 *
 * At each dimension scale we first probe the lowest quality: if that is
 * still over target, dimensions shrink (estimated from the size ratio) and
 * we retry. If the lowest quality fits, quality is binary-searched upward
 * so the result is the highest quality that still fits at that scale.
 * When nothing fits, the smallest result found is returned with
 * `reachedTarget: false` — never a fake success.
 */
export async function compressImageToTarget(
  file: File,
  targetBytes: number,
  onProgress?: ProgressFn,
): Promise<ImageTargetResult> {
  const decoded = await decodeImage(file);
  try {
    if (file.size <= targetBytes) {
      onProgress?.(100);
      return {
        blob: file,
        reachedTarget: true,
        alreadyUnder: true,
        width: decoded.width,
        height: decoded.height,
        quality: null,
      };
    }

    const QUALITY_FLOOR = qualityFloorFor(targetBytes);
    let scale = Math.min(1, MAX_DIMENSION / Math.max(decoded.width, decoded.height));
    let smallest: { blob: Blob; width: number; height: number; quality: number } | null = null;

    const dimsAt = (value: number) => ({
      width: Math.max(1, Math.round(decoded.width * value)),
      height: Math.max(1, Math.round(decoded.height * value)),
    });
    const trackSmallest = (blob: Blob, width: number, height: number, quality: number) => {
      if (!smallest || blob.size < smallest.blob.size) smallest = { blob, width, height, quality };
    };
    // Binary-search the highest quality in [low, high] that fits at this scale.
    // Caller guarantees `low` fits.
    const searchQuality = async (width: number, height: number, low: number, high: number, floorBlob: Blob) => {
      let best = { blob: floorBlob, width, height, quality: low };
      let lo = low;
      let hi = high;
      for (let i = 0; i < 8; i += 1) {
        const mid = (lo + hi) / 2;
        const candidate = await encodeJpeg(decoded.source, width, height, mid);
        if (candidate.size <= targetBytes) {
          best = { blob: candidate, width, height, quality: mid };
          lo = mid;
        } else {
          hi = mid;
        }
      }
      return best;
    };

    // Phase A: shrink dimensions until the quality floor fits, then search
    // quality upward from there.
    for (let attempt = 0; attempt < 8; attempt += 1) {
      const { width, height } = dimsAt(scale);
      onProgress?.(Math.min(70, 10 + attempt * 10));
      const floor = await encodeJpeg(decoded.source, width, height, QUALITY_FLOOR);
      trackSmallest(floor, width, height, QUALITY_FLOOR);
      if (floor.size <= targetBytes) {
        const best = await searchQuality(width, height, QUALITY_FLOOR, MAX_QUALITY, floor);
        onProgress?.(100);
        return { blob: best.blob, reachedTarget: true, alreadyUnder: false, width, height, quality: best.quality };
      }
      // Encoded size scales roughly with pixel count, hence the sqrt.
      const nextScale = scale * Math.sqrt(targetBytes / floor.size) * 0.95;
      const nextLongest = Math.max(decoded.width, decoded.height) * nextScale;
      if (nextLongest < MIN_LONGEST_SIDE || nextScale >= scale) break;
      scale = nextScale;
    }

    // Phase B: dimensions are at/near the floor; trade quality below the
    // preferred floor, shrinking further only if even minimum quality is over.
    for (let attempt = 0; attempt < 6; attempt += 1) {
      const { width, height } = dimsAt(scale);
      onProgress?.(Math.min(95, 75 + attempt * 4));
      const floor = await encodeJpeg(decoded.source, width, height, MIN_QUALITY);
      trackSmallest(floor, width, height, MIN_QUALITY);
      if (floor.size <= targetBytes) {
        const best = await searchQuality(width, height, MIN_QUALITY, QUALITY_FLOOR, floor);
        onProgress?.(100);
        return { blob: best.blob, reachedTarget: true, alreadyUnder: false, width, height, quality: best.quality };
      }
      const nextScale = scale * Math.sqrt(targetBytes / floor.size) * 0.92;
      const nextLongest = Math.max(decoded.width, decoded.height) * nextScale;
      if (nextLongest < MIN_LONGEST_SIDE || nextScale >= scale) break;
      scale = nextScale;
    }

    onProgress?.(100);
    if (!smallest) throw new Error("Could not compress this image.");
    return {
      blob: smallest.blob,
      reachedTarget: smallest.blob.size <= targetBytes,
      alreadyUnder: false,
      width: smallest.width,
      height: smallest.height,
      quality: smallest.quality,
    };
  } finally {
    decoded.close();
  }
}

// ---------------------------------------------------------------------------
// PDFs: structure/metadata optimisation first (lossless, keeps text). Only
// if that misses the target do we render pages to images at progressively
// stronger DPI/quality settings until one fits or the ladder runs out.
// ---------------------------------------------------------------------------

export interface PdfRenderSettings {
  dpi: number;
  jpegQuality: number;
}

export const PDF_COMPRESSION_LEVELS = {
  low: { label: "Low", description: "Best quality", dpi: 150, jpegQuality: 0.8 },
  medium: { label: "Medium", description: "Balanced size and quality", dpi: 120, jpegQuality: 0.7 },
  high: { label: "High", description: "Smallest file", dpi: 100, jpegQuality: 0.55 },
} as const;

export type PdfCompressionLevel = keyof typeof PDF_COMPRESSION_LEVELS;

// Gentlest first. Each rung renders every page, so the ladder is only walked
// as far as needed.
const PDF_RENDER_LADDER: PdfRenderSettings[] = [
  { dpi: 150, jpegQuality: 0.8 },
  { dpi: 130, jpegQuality: 0.72 },
  { dpi: 110, jpegQuality: 0.62 },
  { dpi: 95, jpegQuality: 0.54 },
  { dpi: 80, jpegQuality: 0.46 },
  { dpi: 68, jpegQuality: 0.38 },
  { dpi: 56, jpegQuality: 0.3 },
  { dpi: 45, jpegQuality: 0.22 },
];

interface PdfJsViewport {
  width: number;
  height: number;
}

interface PdfJsPage {
  getViewport: (options: { scale: number }) => PdfJsViewport;
  render: (options: { canvasContext: CanvasRenderingContext2D; viewport: PdfJsViewport }) => { promise: Promise<void> };
  cleanup: () => void;
}

interface PdfJsDocument {
  numPages: number;
  getPage: (pageNumber: number) => Promise<PdfJsPage>;
  destroy: () => Promise<void>;
}

interface PdfJsLibrary {
  GlobalWorkerOptions: { workerSrc: string };
  getDocument: (options: { data: ArrayBuffer }) => { promise: Promise<PdfJsDocument> };
}

const getPdfJs = () => (window as unknown as { pdfjsLib?: PdfJsLibrary }).pdfjsLib;

const loadPdfJs = async () => {
  if (getPdfJs()) return;
  await new Promise<void>((resolve, reject) => {
    const script = document.createElement("script");
    script.src = "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js";
    script.onload = () => {
      const pdfjsLib = getPdfJs();
      if (!pdfjsLib) {
        reject(new Error("PDF rendering library could not be loaded."));
        return;
      }
      pdfjsLib.GlobalWorkerOptions.workerSrc =
        "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js";
      resolve();
    };
    script.onerror = () => reject(new Error("PDF rendering library could not be loaded."));
    document.head.appendChild(script);
  });
};

/**
 * Lossless pass: strip document metadata and rewrite with object streams.
 * Keeps selectable text, links and vector content intact.
 */
export async function optimizePdfStructure(file: File): Promise<Blob> {
  const { PDFDict, PDFDocument, PDFName } = await import("pdf-lib");
  const document = await PDFDocument.load(await file.arrayBuffer());
  const infoReference = document.context.trailerInfo.Info;
  if (infoReference) {
    const info = document.context.lookup(infoReference, PDFDict);
    for (const key of info.keys()) info.delete(key);
  }
  document.catalog.delete(PDFName.of("Metadata"));
  const bytes = await document.save({ useObjectStreams: true });
  return new Blob([bytes], { type: "application/pdf" });
}

/**
 * Render every page to a JPEG image inside a new PDF. This is the strong
 * path: it can shrink scanned/image-heavy PDFs a lot, but pages become
 * pictures — selectable text, links and form fields are lost.
 */
export async function renderPdfWithSettings(
  file: File,
  settings: PdfRenderSettings,
  onProgress?: ProgressFn,
): Promise<{ blob: Blob; pages: number }> {
  await loadPdfJs();
  const pdfjsLib = getPdfJs();
  if (!pdfjsLib) throw new Error("PDF rendering library could not be loaded.");
  const { jsPDF } = await import("jspdf");
  const source = await pdfjsLib.getDocument({ data: await file.arrayBuffer() }).promise;
  let output: InstanceType<typeof jsPDF> | null = null;

  try {
    for (let pageNumber = 1; pageNumber <= source.numPages; pageNumber += 1) {
      const page = await source.getPage(pageNumber);
      const scale = settings.dpi / 72;
      const viewport = page.getViewport({ scale });
      const canvas = document.createElement("canvas");
      const context = canvas.getContext("2d");
      if (!context) throw new Error("Could not prepare a canvas to render this PDF.");
      canvas.width = Math.max(1, Math.floor(viewport.width));
      canvas.height = Math.max(1, Math.floor(viewport.height));
      // JPEG pages need an opaque background; render onto white.
      context.fillStyle = "#ffffff";
      context.fillRect(0, 0, canvas.width, canvas.height);
      await page.render({ canvasContext: context, viewport }).promise;

      const width = viewport.width / scale;
      const height = viewport.height / scale;
      if (!output) {
        output = new jsPDF({
          unit: "pt",
          format: [width, height],
          orientation: width > height ? "landscape" : "portrait",
          compress: true,
        });
      } else {
        output.addPage([width, height], width > height ? "landscape" : "portrait");
      }
      output.addImage(canvas.toDataURL("image/jpeg", settings.jpegQuality), "JPEG", 0, 0, width, height);
      canvas.width = 0;
      canvas.height = 0;
      page.cleanup();
      onProgress?.(Math.round((pageNumber / source.numPages) * 100));
    }

    if (!output) throw new Error("This PDF does not contain any pages.");
    return { blob: new Blob([output.output("arraybuffer")], { type: "application/pdf" }), pages: source.numPages };
  } finally {
    await source.destroy();
  }
}

export interface PdfTargetResult {
  blob: Blob;
  reachedTarget: boolean;
  /** How the returned file was produced. "rendered" means pages are images. */
  method: "original" | "structure" | "rendered";
  pages: number | null;
  /** Set when the strong render path was needed or could not run. */
  warning: string | null;
}

export const PDF_RASTER_WARNING =
  "To reach this size, pages were converted to images. The PDF will look the same, but text is no longer selectable or searchable, and links/form fields are removed. Keep your original if you need editable text.";

/**
 * Compress a PDF to at/under `targetBytes` when feasible: lossless structure
 * pass first, then progressively stronger page renders. Returns the smallest
 * result found with `reachedTarget: false` when the target cannot be met.
 */
export async function compressPdfToTarget(
  file: File,
  targetBytes: number,
  onProgress?: ProgressFn,
): Promise<PdfTargetResult> {
  if (file.size <= targetBytes) {
    onProgress?.(100);
    return { blob: file, reachedTarget: true, method: "original", pages: null, warning: null };
  }

  onProgress?.(5);
  let smallest: PdfTargetResult = {
    blob: new Blob([file], { type: "application/pdf" }),
    reachedTarget: false,
    method: "original",
    pages: null,
    warning: null,
  };

  const optimized = await optimizePdfStructure(file);
  onProgress?.(15);
  if (optimized.size < smallest.blob.size) {
    smallest = { blob: optimized, reachedTarget: optimized.size <= targetBytes, method: "structure", pages: null, warning: null };
  }
  if (smallest.reachedTarget) {
    onProgress?.(100);
    return smallest;
  }

  // Pick a starting rung from how far the file has to shrink, so a 9 MB file
  // aiming at 1 MB does not waste time rendering at near-print quality first.
  const ratio = targetBytes / file.size;
  let startIndex = 0;
  if (ratio <= 0.12) startIndex = 5;
  else if (ratio <= 0.22) startIndex = 4;
  else if (ratio <= 0.38) startIndex = 3;
  else if (ratio <= 0.6) startIndex = 2;
  else if (ratio <= 0.85) startIndex = 1;

  let renderError: string | null = null;
  let bestRendered: PdfTargetResult | null = null;

  const tryRung = async (index: number): Promise<PdfTargetResult> => {
    const settings = PDF_RENDER_LADDER[index];
    const { blob, pages } = await renderPdfWithSettings(file, settings, (pagePercent) => {
      // Map page progress of this rung into the overall 15-98 band.
      const rungSpan = 83 / Math.max(1, PDF_RENDER_LADDER.length - startIndex);
      const base = 15 + (index - startIndex) * rungSpan;
      onProgress?.(Math.min(98, Math.round(base + (pagePercent / 100) * rungSpan)));
    });
    return {
      blob,
      reachedTarget: blob.size <= targetBytes,
      method: "rendered",
      pages,
      warning: PDF_RASTER_WARNING,
    };
  };

  try {
    for (let index = startIndex; index < PDF_RENDER_LADDER.length; index += 1) {
      const result = await tryRung(index);
      if (!bestRendered || result.blob.size < bestRendered.blob.size) bestRendered = result;
      if (result.reachedTarget) {
        // Lots of headroom at a strong rung: try one gentler rung for better
        // quality, and keep it only if it still fits.
        if (result.blob.size < targetBytes * 0.6 && index > 0) {
          try {
            const gentler = await tryRung(index - 1);
            if (gentler.reachedTarget) bestRendered = gentler;
          } catch {
            // Keep the fitting result we already have.
          }
        }
        break;
      }
    }
  } catch (error) {
    console.warn("Page-based PDF compression was unavailable:", error);
    renderError =
      "Page-based compression could not be completed (the PDF renderer failed to load or the file could not be rendered), so only PDF metadata and structure were optimized.";
  }

  if (bestRendered && bestRendered.blob.size < smallest.blob.size) smallest = bestRendered;
  if (renderError && smallest.method !== "rendered") smallest = { ...smallest, warning: renderError };
  smallest.reachedTarget = smallest.blob.size <= targetBytes;
  onProgress?.(100);
  return smallest;
}
