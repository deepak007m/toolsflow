import { useCallback, useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Slider } from "@/components/ui/slider";
import { Move, ZoomIn, Loader2, TriangleAlert } from "lucide-react";
import { TfDropUploadIcon, TfDownloadIcon, TfPrintSheetIcon } from "@/components/icons/icons";
import { CoffeeCard } from "@/components/widgets";
import { toast } from "sonner";
import { autoBackgroundForSpec, type PassportSpec } from "@/data/passportSpecs";
import { assertCutoutKeepsSubject, floodFillRemoveBackground } from "@/lib/passportBackground";
import { preloadModnet, preloadModnetIdle, removeBackgroundModnet, type ModnetProgress } from "@/lib/modnetBackground";
import { recordFile } from "@/lib/localData";
import { track } from "@/lib/analytics";
import { ErrorActions } from "@/components/ErrorActions";
import { ActionButton, CopyButton } from "@/components/ActionFeedback";
import { SpecBadge, type SpecMeasurements } from "@/components/SpecBadge";

const COFFEE_KEY = "toolsflow:coffee-ask-shown";

type BgMode = "original" | "auto";
type CutoutSource = "ai" | "device";

interface Cutout {
  img: HTMLImageElement;
  source: CutoutSource;
  photoId: number;
}

/** Render the cropped photo onto a canvas at exact output pixels. */
export function renderPhoto(
  img: HTMLImageElement,
  spec: PassportSpec,
  zoom: number,
  offsetX: number, // -1..1 fraction of output width
  offsetY: number,
  bg: string,
): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = spec.pxW;
  canvas.height = spec.pxH;
  // Background fills the full frame first; the (possibly cut-out) subject is
  // then drawn with exactly the same crop transform as the original photo,
  // so switching Original/Auto never changes the framing.
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, spec.pxW, spec.pxH);
  // Base scale: cover the frame; zoom multiplies it.
  const base = Math.max(spec.pxW / img.naturalWidth, spec.pxH / img.naturalHeight);
  const scale = base * zoom;
  const w = img.naturalWidth * scale;
  const h = img.naturalHeight * scale;
  const x = (spec.pxW - w) / 2 + offsetX * spec.pxW;
  const y = (spec.pxH - h) / 2 + offsetY * spec.pxH;
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(img, x, y, w, h);
  return canvas;
}

/** Tile copies at true physical size on a 4x6 inch sheet at 300 DPI. */
export function renderPrintSheet(photo: HTMLCanvasElement, spec: PassportSpec, paper: "4x6" | "a4" = "4x6"): HTMLCanvasElement {
  const sheetW = paper === "a4" ? 2480 : 1800; // A4 210mm / 6in at 300dpi
  const sheetH = paper === "a4" ? 3508 : 1200; // A4 297mm / 4in at 300dpi
  const dpi = 300;
  const copyW = Math.round((spec.mmW / 25.4) * dpi);
  const copyH = Math.round((spec.mmH / 25.4) * dpi);
  const cols = Math.max(1, Math.floor(sheetW / copyW));
  const rows = Math.max(1, Math.floor(sheetH / copyH));
  const gapX = cols > 1 ? Math.floor((sheetW - cols * copyW) / (cols + 1)) : 0;
  const gapY = rows > 1 ? Math.floor((sheetH - rows * copyH) / (rows + 1)) : 0;
  const totalW = cols * copyW + (cols - 1) * gapX;
  const totalH = rows * copyH + (rows - 1) * gapY;
  const startX = Math.round((sheetW - totalW) / 2);
  const startY = Math.round((sheetH - totalH) / 2);
  const canvas = document.createElement("canvas");
  canvas.width = sheetW;
  canvas.height = sheetH;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, sheetW, sheetH);
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const x = startX + c * (copyW + gapX);
      const y = startY + r * (copyH + gapY);
      ctx.drawImage(photo, x, y, copyW, copyH);
      ctx.strokeStyle = "#cccccc";
      ctx.lineWidth = 1;
      ctx.strokeRect(x + 0.5, y + 0.5, copyW - 1, copyH - 1);
    }
  }
  return canvas;
}

function downloadCanvas(canvas: HTMLCanvasElement, filename: string) {
  canvas.toBlob(
    (blob) => {
      if (!blob) return;
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = filename;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 2000);
    },
    "image/jpeg",
    0.92,
  );
}

/** Encode JPG at the highest quality that fits maxKB (binary search). */
async function encodeJpegUnderKB(canvas: HTMLCanvasElement, maxKB: number): Promise<Blob | null> {
  const encode = (q: number) => new Promise<Blob | null>((res) => canvas.toBlob(res, "image/jpeg", q));
  let lo = 0.3, hi = 0.92, best: Blob | null = null;
  const first = await encode(hi);
  if (first && first.size <= maxKB * 1024) return first;
  for (let i = 0; i < 7; i++) {
    const mid = (lo + hi) / 2;
    const blob = await encode(mid);
    if (!blob) break;
    if (blob.size <= maxKB * 1024) { best = blob; lo = mid; } else { hi = mid; }
  }
  return best ?? (await encode(0.3));
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error("Could not read the processed image."));
    image.src = src;
  });
}

export const PassportPhotoTool = ({ spec, initialFile }: { spec: PassportSpec; initialFile?: File | null }) => {
  const [img, setImg] = useState<HTMLImageElement | null>(null);
  const [sourceFile, setSourceFile] = useState<File | null>(null);
  const [zoom, setZoom] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [bg, setBg] = useState(spec.bgHex);
  const [dragOver, setDragOver] = useState(false);
  const [showCoffee, setShowCoffee] = useState(false);
  const [downloaded, setDownloaded] = useState(false);
  const [mode, setMode] = useState<BgMode>("original");
  const [cutout, setCutout] = useState<Cutout | null>(null);
  const [bgProgress, setBgProgress] = useState<ModnetProgress | null>(null);
  const [processing, setProcessing] = useState<CutoutSource | null>(null);
  const [autoError, setAutoError] = useState<string | null>(null);
  const [measured, setMeasured] = useState<SpecMeasurements | null>(null);
  const [maxKB, setMaxKB] = useState<number>(0); // 0 = no limit
  const previewRef = useRef<HTMLCanvasElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const dragRef = useRef<{ px: number; py: number; ox: number; oy: number } | null>(null);
  const photoIdRef = useRef(0);
  const objectUrlRef = useRef<string | null>(null);

  const autoBg = autoBackgroundForSpec(spec);
  const cachedCutout = cutout && cutout.photoId === photoIdRef.current ? cutout : null;
  const activeImg = mode === "auto" && cachedCutout ? cachedCutout.img : img;
  const activeBg = mode === "auto" && cachedCutout ? autoBg.hex : bg;

  const loadFile = useCallback((file: File) => {
    if (!file.type.startsWith("image/")) {
      toast.error("Please choose an image file (JPG or PNG).");
      return;
    }
    const url = URL.createObjectURL(file);
    const image = new Image();
    image.onload = () => {
      if (objectUrlRef.current) URL.revokeObjectURL(objectUrlRef.current);
      objectUrlRef.current = url;
      photoIdRef.current += 1;
      setImg(image);
      setSourceFile(file);
      setZoom(1);
      setOffset({ x: 0, y: 0 });
      // New photo: any cached cutout belongs to the old one.
      setCutout(null);
      setMode("original");
      setDownloaded(false);
      // Start the resumable model download now, while the user crops,
      // instead of making them wait after tapping Auto background.
      // Skips itself on Data Saver / 2G.
      void preloadModnet();
      setAutoError(null);
      toast.success("Photo loaded — drag to position, zoom to frame your head.");
    };
    image.onerror = () => {
      URL.revokeObjectURL(url);
      toast.error("Could not read that image.");
    };
    image.src = url;
  }, []);

  useEffect(() => {
    if (initialFile) loadFile(initialFile);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialFile]);

  // Start the ~8MB model download at idle on page open (skips Data
  // Saver/2G), so Auto background is ready by upload/crop time
  // instead of starting the download after the tap.
  useEffect(() => {
    if (!autoBackgroundForSpec(spec).restricted) preloadModnetIdle();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [spec.slug]);

  useEffect(() => {
    track("passport_country", { country: spec.slug });
    setBg(spec.bgHex);
    if (autoBackgroundForSpec(spec).restricted) {
      setMode("original");
    }
  }, [spec]);

  // Live preview = exact output render.
  useEffect(() => {
    const canvas = previewRef.current;
    if (!canvas || !activeImg) return;
    const rendered = renderPhoto(activeImg, spec, zoom, offset.x, offset.y, activeBg);
    canvas.width = rendered.width;
    canvas.height = rendered.height;
    canvas.getContext("2d")!.drawImage(rendered, 0, 0);
  }, [activeImg, spec, zoom, offset, activeBg]);

  // Measure the exact download for the spec check: JPG file size and the
  // background colour/plainness sampled from the top edge of the render.
  useEffect(() => {
    if (!activeImg) { setMeasured(null); return; }
    const t = setTimeout(() => {
      const rendered = renderPhoto(activeImg, spec, zoom, offset.x, offset.y, activeBg);
      const ctx = rendered.getContext("2d", { willReadFrequently: true })!;
      // Sample the two top corners only — the head occupies the centre.
      const stripH = Math.max(2, Math.round(rendered.height * 0.06));
      const cornerW = Math.round(rendered.width * 0.22);
      const left = ctx.getImageData(0, 0, cornerW, stripH).data;
      const right = ctx.getImageData(rendered.width - cornerW, 0, cornerW, stripH).data;
      const data = new Uint8ClampedArray(left.length + right.length);
      data.set(left); data.set(right, left.length);
      let n = 0, sr = 0, sg = 0, sb = 0, sr2 = 0, sg2 = 0, sb2 = 0;
      for (let i = 0; i < data.length; i += 16) { // every 4th pixel
        const r = data[i], g = data[i + 1], b = data[i + 2];
        n++; sr += r; sg += g; sb += b; sr2 += r * r; sg2 += g * g; sb2 += b * b;
      }
      const mean = [sr / n, sg / n, sb / n];
      const spread = [sr2 / n - mean[0] ** 2, sg2 / n - mean[1] ** 2, sb2 / n - mean[2] ** 2]
        .reduce((a, v) => a + Math.sqrt(Math.max(0, v)), 0) / 3;
      const bgHex = "#" + mean.map((v) => Math.round(v).toString(16).padStart(2, "0")).join("");
      rendered.toBlob((blob) => {
        if (blob) setMeasured({ fileSizeKB: blob.size / 1024, bgHex, bgSpread: spread, bgMode: mode });
      }, "image/jpeg", 0.92);
    }, 300);
    return () => clearTimeout(t);
  }, [activeImg, spec, zoom, offset, activeBg, mode]);

  const maybeShowCoffee = () => {
    try {
      if (!sessionStorage.getItem(COFFEE_KEY)) {
        sessionStorage.setItem(COFFEE_KEY, "1");
        setShowCoffee(true);
      }
    } catch {
      setShowCoffee(true);
    }
  };

  const handleDownload = async () => {
    if (!activeImg) return;
    const rendered = renderPhoto(activeImg, spec, zoom, offset.x, offset.y, activeBg);
    if (maxKB > 0) {
      const blob = await encodeJpegUnderKB(rendered, maxKB);
      if (blob) {
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `${spec.slug}-photo-${spec.pxW}x${spec.pxH}-under-${maxKB}kb.jpg`;
        a.click();
        setTimeout(() => URL.revokeObjectURL(url), 2000);
        const kb = Math.round(blob.size / 1024);
        if (kb <= maxKB) toast.success(`Downloaded ${spec.pxW}×${spec.pxH}px JPG at ${kb} KB (under ${maxKB} KB).`);
        else toast.error(`Smallest clean JPG is ${kb} KB — over your ${maxKB} KB target. Try a plainer background.`);
      }
    } else {
      downloadCanvas(rendered, `${spec.slug}-photo-${spec.pxW}x${spec.pxH}.jpg`);
      toast.success(`Downloaded ${spec.pxW}×${spec.pxH}px JPG.`);
    }
    track("passport_download", { country: spec.slug });
    setDownloaded(true);
    maybeShowCoffee();
  };

  const handlePrintSheet = (paper: "4x6" | "a4" = "4x6") => {
    if (!activeImg) return;
    const photo = renderPhoto(activeImg, spec, zoom, offset.x, offset.y, activeBg);
    downloadCanvas(renderPrintSheet(photo, spec, paper), `${spec.slug}-photo-${paper}-print-sheet.jpg`);
    toast.success(paper === "a4"
      ? "A4 print sheet downloaded — print on A4 at 100% scale (not fit-to-page), then cut along the lines."
      : "Print sheet downloaded — print at 4×6 inch, 100% scale, then cut along the lines.");
    track("print_sheet_download", { country: spec.slug });
    setDownloaded(true);
    maybeShowCoffee();
  };

  /** On-device flood-fill approximation. No upload; plain backgrounds only. */
  const runDeviceCutout = useCallback(async (): Promise<HTMLImageElement> => {
    if (!img) throw new Error("Load a photo first.");
    const maxDim = 1600;
    const scale = Math.min(1, maxDim / Math.max(img.naturalWidth, img.naturalHeight));
    const w = Math.max(2, Math.round(img.naturalWidth * scale));
    const h = Math.max(2, Math.round(img.naturalHeight * scale));
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d", { willReadFrequently: true })!;
    ctx.drawImage(img, 0, 0, w, h);
    const imageData = ctx.getImageData(0, 0, w, h);
    const result = floodFillRemoveBackground(imageData.data, w, h);
    assertCutoutKeepsSubject(result.data, w, h);
    ctx.putImageData(new ImageData(result.data, w, h), 0, 0);
    return loadImage(canvas.toDataURL("image/png"));
  }, [img]);

  const applyCutout = useCallback((cutoutImg: HTMLImageElement, source: CutoutSource, photoId: number) => {
    setCutout({ img: cutoutImg, source, photoId });
    setMode("auto");
    setAutoError(null);
  }, []);

  const runDevice = async () => {
    const photoId = photoIdRef.current;
    setProcessing("device");
    setAutoError(null);
    try {
      // Let the loading state paint before the synchronous pixel walk.
      await new Promise((r) => setTimeout(r, 30));
      const cutoutImg = await runDeviceCutout();
      if (photoIdRef.current !== photoId) return;
      applyCutout(cutoutImg, "device", photoId);
      toast.success(`Background replaced on-device with ${autoBg.label} — check the edges.`);
    } catch (e) {
      if (photoIdRef.current !== photoId) return;
      const msg = e instanceof Error ? e.message : "On-device background replacement failed.";
      setAutoError(`${msg} Your original photo is unchanged — try the AI cutout, or re-shoot against a plain wall.`);
      setMode("original");
    } finally {
      setProcessing(null);
    }
  };

  /** AI cutout with MODNet, entirely on-device — the photo is never uploaded. */
  const runAi = async () => {
    if (!img || !sourceFile) return;
    const photoId = photoIdRef.current;
    setProcessing("ai");
    setAutoError(null);
    setBgProgress({ phase: "downloading", percent: null });
    try {
      const cutoutImg = await loadImage(
        await removeBackgroundModnet(sourceFile, (p) => {
          if (photoIdRef.current === photoId) setBgProgress(p);
        }),
      );
      if (photoIdRef.current !== photoId) return;
      applyCutout(cutoutImg, "ai", photoId);
      toast.success(`Background replaced on your device with ${autoBg.label} — check hair and shoulder edges.`);
    } catch (e) {
      if (photoIdRef.current !== photoId) return;
      const msg = e instanceof Error ? e.message : "AI background removal failed.";
      // Honest fallback: try the plain-background approximation rather than
      // leaving the user stuck, and say plainly that this is what happened.
      try {
        const cutoutImg = await runDeviceCutout();
        if (photoIdRef.current !== photoId) return;
        applyCutout(cutoutImg, "device", photoId);
        toast.warning(`AI cutout unavailable (${msg}) Used the on-device approximation instead — check the edges carefully.`);
      } catch {
        if (photoIdRef.current !== photoId) return;
        setAutoError(`AI cutout failed (${msg}) and the on-device approximation could not separate this background either. Your original photo is unchanged — re-shoot against a plain wall for the safest result.`);
        setMode("original");
      }
    } finally {
      setProcessing(null);
      setBgProgress(null);
    }
  };

  const selectMode = (next: BgMode) => {
    if (processing) return;
    if (next === "original") {
      setMode("original");
      return;
    }
    if (autoBg.restricted) return;
    if (cachedCutout) {
      // Cached per photo: toggling back never re-processes.
      setMode("auto");
    } else {
      // Runs on-device; first use downloads the model (progress shown).
      void runAi();
    }
  };

  const onPointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    dragRef.current = { px: e.clientX, py: e.clientY, ox: offset.x, oy: offset.y };
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const onPointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const d = dragRef.current;
    if (!d) return;
    const rect = e.currentTarget.getBoundingClientRect();
    setOffset({
      x: Math.max(-1, Math.min(1, d.ox + (e.clientX - d.px) / rect.width)),
      y: Math.max(-1, Math.min(1, d.oy + (e.clientY - d.py) / rect.height)),
    });
  };
  const onPointerUp = () => {
    dragRef.current = null;
  };

  return (
    <Card className="border-border/50 shadow-card">
      <CardContent className="p-4 md:p-6 space-y-5">
        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => { const f = e.target.files?.[0]; if (f) { recordFile(f); loadFile(f); } e.target.value = ""; }}
        />
        {!img ? (
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
            onDragLeave={() => setDragOver(false)}
            onDrop={(e) => { e.preventDefault(); setDragOver(false); const f = e.dataTransfer.files?.[0]; if (f) { recordFile(f); loadFile(f); } }}
            className={`w-full rounded-[22px] border-2 border-dashed p-10 text-center transition-colors ${dragOver ? "border-secondary bg-secondary/5" : "border-border hover:border-secondary/60"}`}
          >
            <TfDropUploadIcon className="mx-auto h-11 w-11 text-secondary mb-3" />
            <span className="block font-semibold">Drop your photo here, or tap to choose</span>
            <span className="block text-sm text-muted-foreground mt-1">
              Everything runs in your browser, including Auto background — your photo is never
              uploaded. No sign-up, no watermark, free.
            </span>
          </button>
        ) : (
          <div className="grid md:grid-cols-[minmax(0,320px)_1fr] gap-6 items-start">
            <div className="relative mx-auto w-full max-w-[320px]">
              <canvas
                ref={previewRef}
                onPointerDown={onPointerDown}
                onPointerMove={onPointerMove}
                onPointerUp={onPointerUp}
                className="w-full rounded-xl border border-border cursor-move touch-none select-none bg-white"
                style={{ aspectRatio: `${spec.pxW} / ${spec.pxH}` }}
                aria-label="Photo preview — drag to reposition"
              />
              {/* Head guide overlay */}
              <div className="pointer-events-none absolute inset-0" aria-hidden>
                <div
                  className="absolute left-1/2 -translate-x-1/2 rounded-[50%] border-2 border-dashed border-primary/70"
                  style={{
                    top: `${spec.headTopPct}%`,
                    width: `${spec.headWidthPct}%`,
                    height: `${spec.headHeightPct}%`,
                  }}
                />
              </div>
              <p className="text-xs text-muted-foreground text-center mt-2 flex items-center justify-center gap-1">
                <Move className="h-3 w-3" /> Drag photo to position · dashed oval = head guide
              </p>
            </div>
            <div className="space-y-5">
              <div>
                <label className="text-sm font-medium flex items-center gap-2 mb-2">
                  <ZoomIn className="h-4 w-4" /> Zoom
                </label>
                <Slider value={[zoom]} min={0.6} max={3} step={0.01} onValueChange={([v]) => setZoom(v)} />
                <p className="text-xs text-muted-foreground mt-1">{spec.headRule}</p>
              </div>

              <div>
                <span className="text-sm font-medium block mb-2">Background</span>
                <div className="inline-flex rounded-full border border-border p-1" role="group" aria-label="Background mode">
                  <button
                    type="button"
                    aria-pressed={mode === "original"}
                    disabled={!!processing}
                    onClick={() => selectMode("original")}
                    className={`px-4 py-2.5 min-h-11 rounded-full text-sm font-medium transition-colors ${mode === "original" ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"}`}
                  >
                    Original
                  </button>
                  <button
                    type="button"
                    aria-pressed={mode === "auto" || processing === "ai"}
                    disabled={!!processing || autoBg.restricted}
                    title={autoBg.restricted ? "Background replacement is banned for this document" : undefined}
                    onClick={() => selectMode("auto")}
                    className={`px-4 py-2.5 min-h-11 rounded-full text-sm font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed ${mode === "auto" || processing === "ai" ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"}`}
                  >
                    Auto background
                  </button>
                </div>

                {autoBg.restricted && (
                  <p className="text-xs mt-2 flex items-start gap-1.5 text-amber-700 dark:text-amber-400">
                    <TriangleAlert className="h-3.5 w-3.5 mt-0.5 shrink-0" />
                    <span>
                      {spec.country} bans removing or replacing the background with editing software,
                      so Auto background is disabled here. Photograph against a genuinely plain{" "}
                      {autoBg.label} wall and use this tool only to crop and size.
                    </span>
                  </p>
                )}

                {processing === "ai" && (
                  <div className="mt-3 rounded-[14px] border border-border bg-muted/40 p-4 space-y-2" role="status">
                    <p className="text-sm flex items-center gap-2">
                      <Loader2 className="h-4 w-4 animate-spin shrink-0" />
                      {bgProgress?.phase === "downloading"
                        ? `Downloading the on-device AI model${bgProgress.percent !== null && bgProgress.percent !== undefined ? ` — ${bgProgress.percent}%` : "…"}`
                        : "Removing background on your device…"}
                    </p>
                    {bgProgress?.phase === "downloading" && bgProgress.percent !== null && bgProgress.percent !== undefined && (
                      <div className="h-2 rounded-full bg-border overflow-hidden" aria-hidden>
                        <div className="h-full bg-primary transition-all" style={{ width: `${bgProgress.percent}%` }} />
                      </div>
                    )}
                    <p className="text-xs text-muted-foreground">
                      Your photo is never uploaded — the AI runs in this tab. First use downloads
                      the model (~8 MB compressed, resumable if your connection drops); it is cached, so later photos start in
                      seconds and work offline.
                    </p>
                  </div>
                )}

                {processing === "device" && (
                  <p className="text-xs text-muted-foreground mt-2 flex items-center gap-2" role="status">
                    <Loader2 className="h-3.5 w-3.5 animate-spin" /> Replacing background on device…
                  </p>
                )}

                {autoError && (
                  <p className="text-xs mt-2 flex items-start gap-1.5 text-destructive" role="alert">
                    <TriangleAlert className="h-3.5 w-3.5 mt-0.5 shrink-0" />
                    <span>{autoError}<ErrorActions onRetry={() => void runAi()} retryLabel="Retry background" /></span>
                  </p>
                )}

                {mode === "auto" && cachedCutout ? (
                  <div className="mt-3 space-y-2">
                    <div className="flex items-center gap-2">
                      <span
                        className="h-11 px-3 rounded-lg border border-primary ring-2 ring-primary/30 text-xs font-medium inline-flex items-center"
                        style={{ backgroundColor: autoBg.hex, color: "#111" }}
                      >
                        {autoBg.label} {autoBg.hex}
                      </span>
                      <span className="text-xs text-muted-foreground">
                        {cachedCutout.source === "ai"
                          ? "AI cutout, done on your device — nothing was uploaded"
                          : "On-device approximation — nothing was uploaded"}
                      </span>
                    </div>
                    <p className="text-xs text-muted-foreground flex items-start gap-1.5">
                      <TriangleAlert className="h-3.5 w-3.5 mt-0.5 shrink-0" />
                      <span>
                        Check hair and shoulder edges at full size before submitting — cutouts can
                        trim fine hair, and some authorities restrict digitally edited backgrounds.
                        Switch to Original any time; toggling back reuses this result without
                        re-processing.
                      </span>
                    </p>
                    <button
                      type="button"
                      disabled={!!processing}
                      onClick={() => (cachedCutout.source === "ai" ? runDevice() : void runAi())}
                      className="text-xs text-primary hover:underline disabled:opacity-50"
                    >
                      {cachedCutout.source === "ai"
                        ? "Redo with the on-device approximation instead"
                        : "Try the AI cutout instead (still on your device)"}
                    </button>
                  </div>
                ) : mode === "original" && !processing ? (
                  <div className="mt-3">
                    <span className="text-xs text-muted-foreground block mb-2">Edge fill colour (empty edges only)</span>
                    <div className="flex gap-2">
                      {[
                        { label: "White", hex: "#ffffff" },
                        { label: "Light grey", hex: "#e8e8e8" },
                        { label: "Light blue", hex: "#dbeafe" },
                      ].map((c) => (
                        <button
                          key={c.hex}
                          type="button"
                          onClick={() => setBg(c.hex)}
                          className={`h-11 px-3 rounded-lg border text-xs font-medium ${bg === c.hex ? "border-primary ring-2 ring-primary/30" : "border-border"}`}
                          style={{ backgroundColor: c.hex, color: "#111" }}
                        >
                          {c.label}
                        </button>
                      ))}
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">
                      Required background: {spec.background}. Fill only covers empty edges — shoot
                      against a plain wall for best results
                      {autoBg.restricted ? "." : ", or switch to Auto background above."}
                    </p>
                  </div>
                ) : null}
              </div>

              <div className="flex flex-wrap items-center gap-2 text-sm">
                <span className="text-muted-foreground">Portal file-size limit?</span>
                {[0, 20, 50, 100, 240].map((kb) => (
                  <button key={kb} type="button" onClick={() => setMaxKB(kb)}
                    aria-pressed={maxKB === kb}
                    className={`h-9 px-3 rounded-full border text-xs font-medium ${maxKB === kb ? "border-primary ring-2 ring-primary/30" : "border-border"}`}>
                    {kb === 0 ? "No limit" : `Under ${kb} KB`}
                  </button>
                ))}
                {spec.fileMaxKB ? <span className="text-xs text-muted-foreground">Official limit here: {spec.fileMinKB ? `${spec.fileMinKB}–` : "under "}{spec.fileMaxKB} KB</span> : null}
              </div>
              <div className="flex flex-wrap gap-3">
                <ActionButton size="lg" className="rounded-full" disabled={!!processing} disabledReason="Wait for background processing to finish" onAction={handleDownload} doneLabel="Downloaded" workingLabel="Preparing…">
                  <TfDownloadIcon className="mr-2 h-5 w-5" /> Download JPG ({spec.pxW}×{spec.pxH})
                </ActionButton>
                <ActionButton size="lg" variant="outline" className="rounded-full" disabled={!!processing} disabledReason="Wait for background processing to finish" onAction={() => handlePrintSheet("4x6")} doneLabel="Downloaded" workingLabel="Preparing…">
                  <TfPrintSheetIcon className="mr-2 h-5 w-5" /> 4×6 print sheet
                </ActionButton>
                <ActionButton size="lg" variant="outline" className="rounded-full" disabled={!!processing} disabledReason="Wait for background processing to finish" onAction={() => handlePrintSheet("a4")} doneLabel="Downloaded" workingLabel="Preparing…">
                  <TfPrintSheetIcon className="mr-2 h-5 w-5" /> A4 print sheet
                </ActionButton>
                <Button size="lg" variant="ghost" className="rounded-full" disabled={!!processing} title={processing ? "Wait for background processing to finish" : undefined} onClick={() => fileRef.current?.click()}>
                  Change photo
                </Button>
              </div>
              {processing && <p className="text-sm text-muted-foreground" role="status">Background processing is running — download unlocks when it finishes.</p>}
              {downloaded && (
                <div className="flex flex-wrap items-center gap-2 text-sm">
                  <span className="font-semibold">Done. One-tap redo:</span>
                  <button type="button" className="tf-btn-coffee-outline"
                    onClick={() => { setZoom(1); setOffset({ x: 0, y: 0 }); setDownloaded(false); track("passport_redo", { country: spec.slug }); }}>
                    Redo this photo
                  </button>
                  <button type="button" className="tf-btn-coffee-outline"
                    onClick={() => fileRef.current?.click()}>
                    New photo, same country
                  </button>
                  <a className="tf-btn-coffee-outline" href="/passport-photo">Different country</a>
                  <span className="text-muted-foreground">Saved you money? Share it:</span>
                  <a className="tf-btn-coffee-outline" target="_blank" rel="noreferrer"
                     onClick={() => track("share_click", { country: spec.slug })}
                     href={`https://wa.me/?text=${encodeURIComponent(`Free ${spec.country} passport photo, exact official size, no watermark: https://toolsflow.deepakmahto.me/passport-photo/${spec.slug}`)}`}>
                    WhatsApp
                  </a>
                  <a className="tf-btn-coffee-outline" target="_blank" rel="noreferrer"
                     onClick={() => track("share_click", { country: spec.slug })}
                     href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(`Free ${spec.country} passport photo in your browser — no upload, no watermark`)}&url=${encodeURIComponent(`https://toolsflow.deepakmahto.me/passport-photo/${spec.slug}`)}`}>
                    Share on X
                  </a>
                  <CopyButton className="tf-btn-coffee-outline"
                    text={`https://toolsflow.deepakmahto.me/passport-photo/${spec.slug}`}
                    onCopied={() => track("share_click", { country: spec.slug })} />
                </div>
              )}
              {showCoffee && <CoffeeCard onDismiss={() => setShowCoffee(false)} />}
              {/* Sticky mobile download bar: crop controls scroll, download stays reachable */}
              <div className="fixed inset-x-0 bottom-[calc(var(--tf-tabbar-h)+1rem+env(safe-area-inset-bottom))] z-40 border-t border-border bg-background/95 px-4 py-3 backdrop-blur md:hidden">
                <div className="flex gap-2">
                  <ActionButton className="h-12 flex-1 rounded-full" disabled={!!processing} disabledReason="Wait for background processing to finish" onAction={handleDownload} doneLabel="Downloaded" workingLabel="Preparing…">
                    <TfDownloadIcon className="mr-2 h-5 w-5" /> Download JPG
                  </ActionButton>
                  <ActionButton variant="outline" className="h-12 flex-1 rounded-full" disabled={!!processing} disabledReason="Wait for background processing to finish" onAction={() => handlePrintSheet("4x6")} doneLabel="Downloaded" workingLabel="Preparing…">
                    <TfPrintSheetIcon className="mr-2 h-5 w-5" /> Print sheet
                  </ActionButton>
                </div>
              </div>
              <div className="h-40 md:hidden" aria-hidden />
            </div>
          </div>
        )}
        <SpecBadge spec={spec} measured={measured} />
      </CardContent>
    </Card>
  );
};
