import { useEffect, useRef, useState } from "react";
import { Helmet } from "react-helmet";
import {
  AlertTriangle, CheckCircle2, Download, FileImage, Loader2, RotateCcw, Upload, X,
} from "lucide-react";
import { Link } from "react-router-dom";
import { toast } from "sonner";
import { DownloadGate } from "@/components/DownloadGate";
import { ToolPageSections } from "@/components/ToolPageSections";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { Slider } from "@/components/ui/slider";
import { toolsContent } from "@/data/toolsData";
import { formatBytes } from "@/lib/compressToTarget";
import { detectHeicBrand, isHeicFileName } from "@/lib/heic";

const content = toolsContent["heic-to-jpg"];
const MAX_FILES = 10;
const MAX_FILE_SIZE = 30_000_000; // 30 MB

type ItemStatus = "queued" | "converting" | "done" | "error";

interface HeicItem {
  id: string;
  file: File;
  status: ItemStatus;
  error?: string;
  blob?: Blob;
  previewUrl?: string;
  dimensions?: string;
}

const outputName = (name: string) => `${name.replace(/\.(heic|heif)$/i, "")}.jpg`;

const HeicToJpg = () => {
  const [items, setItems] = useState<HeicItem[]>([]);
  const [quality, setQuality] = useState([90]);
  const [converting, setConverting] = useState(false);
  const [error, setError] = useState("");
  const [gateAction, setGateAction] = useState<(() => void) | null>(null);
  const [gateFileName, setGateFileName] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);
  const itemsRef = useRef<HeicItem[]>([]);
  itemsRef.current = items;

  // Revoke preview URLs when the page unmounts.
  useEffect(
    () => () => {
      itemsRef.current.forEach((item) => {
        if (item.previewUrl) URL.revokeObjectURL(item.previewUrl);
      });
    },
    [],
  );

  const addFiles = async (files: FileList | File[]) => {
    const incoming = Array.from(files);
    if (!incoming.length) return;
    setError("");
    const accepted: HeicItem[] = [];
    const rejected: string[] = [];

    for (const file of incoming) {
      if (items.length + accepted.length >= MAX_FILES) {
        rejected.push(`${file.name} (batch limit of ${MAX_FILES} reached)`);
        continue;
      }
      if (file.size > MAX_FILE_SIZE) {
        rejected.push(`${file.name} (over 30 MB)`);
        continue;
      }
      let brand: string | null = null;
      try {
        brand = detectHeicBrand(await file.slice(0, 64).arrayBuffer());
      } catch {
        brand = null;
      }
      const looksHeic =
        brand !== null ||
        isHeicFileName(file.name) ||
        file.type === "image/heic" ||
        file.type === "image/heif";
      if (!looksHeic) {
        rejected.push(`${file.name} (not a HEIC/HEIF file)`);
        continue;
      }
      accepted.push({
        id: `${file.name}-${file.size}-${file.lastModified}-${Math.random()}`,
        file,
        status: "queued",
      });
    }

    if (accepted.length) setItems((prev) => [...prev, ...accepted]);
    if (rejected.length) {
      const message = `Skipped: ${rejected.join(", ")}.`;
      setError(message);
      toast.error(message);
    }
  };

  const removeItem = (id: string) => {
    setItems((prev) => {
      const item = prev.find((i) => i.id === id);
      if (item?.previewUrl) URL.revokeObjectURL(item.previewUrl);
      return prev.filter((i) => i.id !== id);
    });
  };

  const resetAll = () => {
    items.forEach((item) => {
      if (item.previewUrl) URL.revokeObjectURL(item.previewUrl);
    });
    setItems([]);
    setError("");
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const changeQuality = (value: number[]) => {
    setQuality(value);
    // Existing results were encoded at the old quality — clear them so the
    // download always matches the slider.
    setItems((prev) =>
      prev.map((item) => {
        if (item.status !== "done") return item;
        if (item.previewUrl) URL.revokeObjectURL(item.previewUrl);
        return { ...item, status: "queued" as ItemStatus, blob: undefined, previewUrl: undefined, dimensions: undefined };
      }),
    );
  };

  const convertAll = async () => {
    const pending = items.filter((i) => i.status === "queued" || i.status === "error");
    if (!pending.length || converting) return;
    setConverting(true);
    setError("");

    let heic2any: typeof import("heic2any").default;
    try {
      // Heavy decoder (~1.3 MB) loads only when the user actually converts.
      heic2any = (await import("heic2any")).default;
    } catch {
      setConverting(false);
      const message =
        "The HEIC decoder could not be loaded. Check your connection and try again — your photos were not uploaded.";
      setError(message);
      toast.error(message);
      return;
    }

    let doneCount = 0;
    for (const item of pending) {
      setItems((prev) =>
        prev.map((i) => (i.id === item.id ? { ...i, status: "converting", error: undefined } : i)),
      );
      try {
        const result = await heic2any({
          blob: item.file,
          toType: "image/jpeg",
          quality: quality[0] / 100,
        });
        const blob = Array.isArray(result) ? result[0] : result;
        if (!blob) throw new Error("Decoder returned no image.");
        const previewUrl = URL.createObjectURL(blob);
        const dimensions = await new Promise<string>((resolve) => {
          const img = new Image();
          img.onload = () => resolve(`${img.naturalWidth} × ${img.naturalHeight}px`);
          img.onerror = () => resolve("");
          img.src = previewUrl;
        });
        doneCount++;
        setItems((prev) =>
          prev.map((i) =>
            i.id === item.id
              ? { ...i, status: "done", blob, previewUrl, dimensions: dimensions || undefined }
              : i,
          ),
        );
      } catch (conversionError) {
        const code =
          conversionError && typeof conversionError === "object" && "code" in conversionError
            ? String((conversionError as { code: unknown }).code)
            : "";
        const message =
          "Could not decode this file. It may be damaged, renamed from another format, or an unsupported HEIF variant." +
          (code ? ` (decoder error ${code})` : "");
        setItems((prev) =>
          prev.map((i) => (i.id === item.id ? { ...i, status: "error", error: message } : i)),
        );
      }
    }
    setConverting(false);
    if (doneCount > 0) {
      toast.success(`Converted ${doneCount} photo${doneCount === 1 ? "" : "s"} to JPG.`);
    }
  };

  const downloadItem = (item: HeicItem) => {
    if (!item.blob) return;
    const url = URL.createObjectURL(item.blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = outputName(item.file.name);
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const downloadAll = () => {
    const done = items.filter((i) => i.status === "done" && i.blob);
    done.forEach((item, index) => {
      window.setTimeout(() => downloadItem(item), index * 350);
    });
  };

  const doneItems = items.filter((i) => i.status === "done");
  const pendingCount = items.filter((i) => i.status === "queued" || i.status === "error").length;
  const progress = items.length
    ? Math.round((items.filter((i) => i.status === "done" || i.status === "error").length / items.length) * 100)
    : 0;

  return (
    <>
      <Helmet>
        <title>{content.title}</title>
        <meta name="description" content={content.metaDescription} />
        <link rel="canonical" href="https://toolsflow.deepakmahto.me/heic-to-jpg" />
        <meta property="og:title" content={content.title} />
        <meta property="og:description" content={content.metaDescription} />
        <meta property="og:url" content="https://toolsflow.deepakmahto.me/heic-to-jpg" />
      </Helmet>

      <div className="max-w-4xl mx-auto space-y-6 animate-in">
        <div>
          <h1 className="text-3xl font-bold mb-2">{content.name}</h1>
          <p className="text-muted-foreground">{content.shortDescription}</p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Upload className="h-5 w-5 text-primary" />Add HEIC photos
            </CardTitle>
            <CardDescription>
              Up to {MAX_FILES} .heic or .heif files, 30 MB each. Decoding happens in your
              browser — photos are never uploaded. The decoder library (about 1.3 MB) downloads
              once when you start the first conversion.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div
              className="flex flex-col items-center justify-center w-full h-48 border-2 border-dashed rounded-lg cursor-pointer bg-muted/30 hover:bg-muted/50 hover:border-primary/50 transition-colors"
              onClick={() => fileInputRef.current?.click()}
              onDragOver={(event) => event.preventDefault()}
              onDrop={(event) => {
                event.preventDefault();
                void addFiles(event.dataTransfer.files);
              }}
              role="button"
              tabIndex={0}
              aria-label="Add HEIC or HEIF files"
              onKeyDown={(event) => {
                if (event.key === "Enter" || event.key === " ") fileInputRef.current?.click();
              }}
            >
              <Upload className="h-10 w-10 text-muted-foreground mb-3" />
              <p className="mb-1 text-sm text-muted-foreground">
                <span className="font-semibold text-foreground">Click to upload</span> or drag and drop
              </p>
              <p className="text-xs text-muted-foreground">HEIC / HEIF only · up to {MAX_FILES} files · 30 MB each</p>
              <input
                ref={fileInputRef}
                type="file"
                className="hidden"
                accept=".heic,.heif,image/heic,image/heif"
                multiple
                onChange={(event) => {
                  if (event.target.files) void addFiles(event.target.files);
                  event.target.value = "";
                }}
                disabled={converting}
              />
            </div>

            {error && <p role="alert" className="text-sm text-destructive">{error}</p>}

            {items.length > 0 && (
              <ul className="space-y-3">
                {items.map((item) => (
                  <li key={item.id} className="flex gap-3 rounded-lg border p-3">
                    {item.previewUrl ? (
                      <img
                        src={item.previewUrl}
                        alt={`Converted JPG preview of ${item.file.name}`}
                        className="h-16 w-16 shrink-0 rounded-md object-cover"
                      />
                    ) : (
                      <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-md bg-muted/50">
                        {item.status === "converting" ? (
                          <Loader2 className="h-6 w-6 animate-spin text-primary" />
                        ) : item.status === "error" ? (
                          <AlertTriangle className="h-6 w-6 text-destructive" />
                        ) : (
                          <FileImage className="h-6 w-6 text-muted-foreground" />
                        )}
                      </div>
                    )}
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium">{item.file.name}</p>
                      <p className="text-xs text-muted-foreground">
                        HEIC {formatBytes(item.file.size)}
                        {item.status === "done" && item.blob && (
                          <>
                            {" → JPG "}
                            {formatBytes(item.blob.size)}
                            {item.dimensions ? ` · ${item.dimensions}` : ""}
                          </>
                        )}
                        {item.status === "queued" && " · ready to convert"}
                        {item.status === "converting" && " · converting…"}
                      </p>
                      {item.status === "error" && item.error && (
                        <p role="alert" className="mt-1 text-xs text-destructive">{item.error}</p>
                      )}
                      {item.status === "done" && (
                        <p className="mt-1 flex items-center gap-1 text-xs text-secondary">
                          <CheckCircle2 className="h-3.5 w-3.5" /> Converted — EXIF/GPS not carried over
                        </p>
                      )}
                    </div>
                    <div className="flex shrink-0 flex-col gap-2">
                      {item.status === "done" && item.blob && (
                        <Button
                          size="sm"
                          onClick={() => {
                            setGateFileName(outputName(item.file.name));
                            setGateAction(() => () => downloadItem(item));
                          }}
                        >
                          <Download className="mr-1.5 h-4 w-4" />JPG
                        </Button>
                      )}
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => removeItem(item.id)}
                        disabled={converting}
                        aria-label={`Remove ${item.file.name}`}
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>

        {items.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle>JPG quality</CardTitle>
              <CardDescription>
                90% suits most uses. Higher quality means a larger JPG. Changing quality clears
                existing results so downloads always match the slider.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-5">
              <div className="space-y-2">
                <div className="flex justify-between">
                  <Label>Quality: {quality[0]}%</Label>
                </div>
                <Slider
                  value={quality}
                  onValueChange={changeQuality}
                  min={50}
                  max={100}
                  step={1}
                  disabled={converting}
                  aria-label="JPG quality"
                />
              </div>
              {converting && (
                <div className="space-y-2" aria-live="polite">
                  <div className="flex justify-between text-sm">
                    <span>Converting on your device…</span>
                    <span>{progress}%</span>
                  </div>
                  <Progress value={progress} />
                </div>
              )}
              <div className="flex flex-wrap gap-3">
                <Button
                  className="flex-1"
                  size="lg"
                  onClick={() => void convertAll()}
                  disabled={converting || pendingCount === 0}
                >
                  {converting
                    ? "Converting…"
                    : pendingCount > 0
                      ? `Convert ${pendingCount} photo${pendingCount === 1 ? "" : "s"} to JPG`
                      : "All converted"}
                </Button>
                {doneItems.length > 1 && (
                  <Button
                    variant="outline"
                    size="lg"
                    disabled={converting}
                    onClick={() => {
                      setGateFileName(`${doneItems.length} JPG files`);
                      setGateAction(() => downloadAll);
                    }}
                  >
                    <Download className="mr-2 h-4 w-4" />Download all
                  </Button>
                )}
                <Button variant="outline" size="lg" onClick={resetAll} disabled={converting}>
                  <RotateCcw className="mr-2 h-4 w-4" />Clear
                </Button>
              </div>
              {doneItems.length > 1 && (
                <p className="text-xs text-muted-foreground">
                  Download all saves files one after another — your browser may ask permission for
                  multiple downloads.
                </p>
              )}
              <p className="text-xs text-muted-foreground">
                Honest limits: Live Photos convert to the still frame only, burst files convert
                the main image, and HDR/depth data is not preserved. On a low-memory phone,
                convert a few large photos at a time.
              </p>
            </CardContent>
          </Card>
        )}

        <p className="text-sm text-muted-foreground text-center">
          Your photos are decoded locally and never leave your browser. Need a smaller JPG or a
          metadata-free copy? Try the{" "}
          <Link className="text-primary hover:underline" to="/image-compressor">Image Compressor</Link>{" "}
          or{" "}
          <Link className="text-primary hover:underline" to="/exif-remover">EXIF Remover</Link>.
        </p>

        <ToolPageSections content={content} />

        <DownloadGate
          open={!!gateAction}
          onClose={() => setGateAction(null)}
          onConfirm={() => {
            gateAction?.();
            setGateAction(null);
          }}
          fileName={gateFileName}
        />
      </div>
    </>
  );
};

export default HeicToJpg;
