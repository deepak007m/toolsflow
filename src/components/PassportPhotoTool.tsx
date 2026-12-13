import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Slider } from "@/components/ui/slider";
import { Upload, Download, Printer, X, Coffee, Move, ZoomIn } from "lucide-react";
import { toast } from "sonner";
import type { PassportSpec } from "@/data/passportSpecs";

const COFFEE_KEY = "toolsflow:coffee-ask-shown";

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
export function renderPrintSheet(photo: HTMLCanvasElement, spec: PassportSpec): HTMLCanvasElement {
  const sheetW = 1800; // 6in * 300dpi
  const sheetH = 1200; // 4in * 300dpi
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

export const PassportPhotoTool = ({ spec, initialFile }: { spec: PassportSpec; initialFile?: File | null }) => {
  const [img, setImg] = useState<HTMLImageElement | null>(null);
  const [zoom, setZoom] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [bg, setBg] = useState(spec.bgHex);
  const [dragOver, setDragOver] = useState(false);
  const [showCoffee, setShowCoffee] = useState(false);
  const previewRef = useRef<HTMLCanvasElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const dragRef = useRef<{ px: number; py: number; ox: number; oy: number } | null>(null);

  const loadFile = useCallback((file: File) => {
    if (!file.type.startsWith("image/")) {
      toast.error("Please choose an image file (JPG or PNG).");
      return;
    }
    const url = URL.createObjectURL(file);
    const image = new Image();
    image.onload = () => {
      setImg(image);
      setZoom(1);
      setOffset({ x: 0, y: 0 });
      toast.success("Photo loaded — drag to position, zoom to frame your head.");
    };
    image.onerror = () => toast.error("Could not read that image.");
    image.src = url;
  }, []);

  useEffect(() => {
    if (initialFile) loadFile(initialFile);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialFile]);

  useEffect(() => {
    setBg(spec.bgHex);
  }, [spec]);

  // Live preview = exact output render.
  useEffect(() => {
    const canvas = previewRef.current;
    if (!canvas || !img) return;
    const rendered = renderPhoto(img, spec, zoom, offset.x, offset.y, bg);
    canvas.width = rendered.width;
    canvas.height = rendered.height;
    canvas.getContext("2d")!.drawImage(rendered, 0, 0);
  }, [img, spec, zoom, offset, bg]);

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

  const handleDownload = () => {
    if (!img) return;
    downloadCanvas(renderPhoto(img, spec, zoom, offset.x, offset.y, bg), `${spec.slug}-photo-${spec.pxW}x${spec.pxH}.jpg`);
    toast.success(`Downloaded ${spec.pxW}×${spec.pxH}px JPG.`);
    maybeShowCoffee();
  };

  const handlePrintSheet = () => {
    if (!img) return;
    const photo = renderPhoto(img, spec, zoom, offset.x, offset.y, bg);
    downloadCanvas(renderPrintSheet(photo, spec), `${spec.slug}-photo-4x6-print-sheet.jpg`);
    toast.success("Print sheet downloaded — print at 4×6 inch, 100% scale, then cut along the lines.");
    maybeShowCoffee();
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
          onChange={(e) => e.target.files?.[0] && loadFile(e.target.files[0])}
        />
        {!img ? (
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
            onDragLeave={() => setDragOver(false)}
            onDrop={(e) => { e.preventDefault(); setDragOver(false); const f = e.dataTransfer.files?.[0]; if (f) loadFile(f); }}
            className={`w-full rounded-2xl border-2 border-dashed p-10 text-center transition-colors ${dragOver ? "border-primary bg-primary/5" : "border-border hover:border-primary/60"}`}
          >
            <Upload className="mx-auto h-10 w-10 text-primary mb-3" />
            <span className="block font-semibold">Drop your photo here, or tap to choose</span>
            <span className="block text-sm text-muted-foreground mt-1">
              Processed entirely in your browser — your photo is never uploaded. No sign-up, no watermark, free.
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
                <span className="text-sm font-medium block mb-2">Background fill (edges only)</span>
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
                      className={`h-9 px-3 rounded-lg border text-xs font-medium ${bg === c.hex ? "border-primary ring-2 ring-primary/30" : "border-border"}`}
                      style={{ backgroundColor: c.hex, color: "#111" }}
                    >
                      {c.label}
                    </button>
                  ))}
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                  Required background: {spec.background}. Fill only covers empty edges — shoot against a plain {spec.background.toLowerCase()} wall for best results, or use our{" "}
                  <Link to="/background-remover" className="text-primary hover:underline">Background Remover</Link> first.
                </p>
              </div>
              <div className="flex flex-wrap gap-3">
                <Button size="lg" onClick={handleDownload}>
                  <Download className="mr-2 h-4 w-4" /> Download JPG ({spec.pxW}×{spec.pxH})
                </Button>
                <Button size="lg" variant="outline" onClick={handlePrintSheet}>
                  <Printer className="mr-2 h-4 w-4" /> 4×6 print sheet
                </Button>
                <Button size="lg" variant="ghost" onClick={() => fileRef.current?.click()}>
                  Change photo
                </Button>
              </div>
              {showCoffee && (
                <div className="relative rounded-xl border border-amber-500/40 bg-amber-500/10 p-4 pr-10">
                  <button
                    type="button"
                    aria-label="Dismiss"
                    onClick={() => setShowCoffee(false)}
                    className="absolute right-2 top-2 text-muted-foreground hover:text-foreground"
                  >
                    <X className="h-4 w-4" />
                  </button>
                  <p className="text-sm">
                    Most sites charge ~$8 for this. ToolsFlow is free, built by one 18-year-old student.
                    If it helped, buy me a coffee.
                  </p>
                  <Button asChild size="sm" className="mt-3">
                    <Link to="/support-us"><Coffee className="mr-2 h-4 w-4" /> Buy me a coffee</Link>
                  </Button>
                </div>
              )}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};
