import { useEffect, useRef, useState } from "react";
import { Helmet } from "react-helmet";
import {
  AlertTriangle, CheckCircle2, Download, MapPin, RotateCcw, ShieldCheck, Upload,
} from "lucide-react";
import { Link } from "react-router-dom";
import { toast } from "sonner";
import { DownloadGate } from "@/components/DownloadGate";
import { ToolPageSections } from "@/components/ToolPageSections";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { toolsContent } from "@/data/toolsData";
import { formatBytes } from "@/lib/compressToTarget";
import { hasAnyMetadata, parseImageMetadata, type MetadataReport } from "@/lib/exif";

const content = toolsContent["exif-remover"];
const MAX_FILE_SIZE = 30_000_000; // 30 MB
const ACCEPTED_TYPES = ["image/jpeg", "image/png", "image/webp"];

type OutputFormat = "jpeg" | "png";

interface StripResult {
  blob: Blob;
  previewUrl: string;
  reportAfter: MetadataReport;
  dimensions: string;
  format: OutputFormat;
}

const baseName = (name: string) => name.replace(/\.[^.]+$/, "");
const outputName = (name: string, format: OutputFormat) =>
  `${baseName(name)}_clean.${format === "jpeg" ? "jpg" : "png"}`;

async function decodeImage(file: File): Promise<ImageBitmap | HTMLImageElement> {
  // imageOrientation "from-image" bakes the EXIF rotation into the pixels,
  // so the stripped copy is not sideways once the orientation tag is gone.
  try {
    return await createImageBitmap(file, { imageOrientation: "from-image" });
  } catch {
    const url = URL.createObjectURL(file);
    try {
      return await new Promise<HTMLImageElement>((resolve, reject) => {
        const img = new Image();
        img.onload = () => resolve(img);
        img.onerror = () => reject(new Error("decode failed"));
        img.src = url;
      });
    } finally {
      // Keep the URL alive until drawImage has run in the caller via the
      // loaded element; revoke on a delay to be safe.
      window.setTimeout(() => URL.revokeObjectURL(url), 5000);
    }
  }
}

const ExifRemover = () => {
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [report, setReport] = useState<MetadataReport | null>(null);
  const [format, setFormat] = useState<OutputFormat>("jpeg");
  const [quality, setQuality] = useState([92]);
  const [result, setResult] = useState<StripResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [gateAction, setGateAction] = useState<(() => void) | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const urlsRef = useRef<string[]>([]);

  useEffect(
    () => () => {
      urlsRef.current.forEach((url) => URL.revokeObjectURL(url));
    },
    [],
  );

  const trackUrl = (url: string) => {
    urlsRef.current.push(url);
    return url;
  };

  const clearResult = () => {
    if (result) URL.revokeObjectURL(result.previewUrl);
    setResult(null);
  };

  const handleFile = async (incoming?: File) => {
    if (!incoming) return;
    setError("");
    const nameOk = /\.(jpe?g|png|webp)$/i.test(incoming.name);
    if (!ACCEPTED_TYPES.includes(incoming.type) && !nameOk) {
      const message = /\.(heic|heif)$/i.test(incoming.name)
        ? "HEIC files are not read here — convert with the HEIC to JPG tool first; its output already has no EXIF."
        : "Please choose a JPG, PNG or WebP image.";
      setError(message);
      toast.error(message);
      return;
    }
    if (incoming.size > MAX_FILE_SIZE) {
      const message = "File must be 30 MB or smaller.";
      setError(message);
      toast.error(message);
      return;
    }
    try {
      const buffer = await incoming.arrayBuffer();
      const parsed = parseImageMetadata(buffer);
      if (parsed.format === "unknown") {
        const message =
          "This file does not look like a JPG, PNG or WebP image, even if the name says so.";
        setError(message);
        toast.error(message);
        return;
      }
      clearResult();
      if (previewUrl) URL.revokeObjectURL(previewUrl);
      setFile(incoming);
      setReport(parsed);
      setPreviewUrl(trackUrl(URL.createObjectURL(incoming)));
    } catch {
      const message = "Could not read this file. It may be damaged.";
      setError(message);
      toast.error(message);
    }
  };

  const reset = () => {
    clearResult();
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setFile(null);
    setPreviewUrl("");
    setReport(null);
    setError("");
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const strip = async () => {
    if (!file || loading) return;
    setLoading(true);
    setError("");
    try {
      const image = await decodeImage(file);
      const width = "naturalWidth" in image ? image.naturalWidth : image.width;
      const height = "naturalHeight" in image ? image.naturalHeight : image.height;
      if (!width || !height) throw new Error("empty image");
      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("canvas unavailable");
      if (format === "jpeg") {
        // JPG has no transparency — flatten onto white instead of black.
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, width, height);
      }
      ctx.drawImage(image, 0, 0);
      if ("close" in image) image.close();

      const blob = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob(resolve, `image/${format}`, format === "jpeg" ? quality[0] / 100 : undefined),
      );
      if (!blob) throw new Error("encode failed");

      // Verify with the same parser: the output must carry no metadata.
      const reportAfter = parseImageMetadata(await blob.arrayBuffer());
      clearResult();
      setResult({
        blob,
        previewUrl: trackUrl(URL.createObjectURL(blob)),
        reportAfter,
        dimensions: `${width} × ${height}px`,
        format,
      });
      if (hasAnyMetadata(reportAfter)) {
        toast.warning("Stripped, but the verifier still found metadata segments — see the result.");
      } else {
        toast.success("Metadata removed and verified clean.");
      }
    } catch {
      const message =
        "Could not process this image. It may be damaged or too large for this device's memory — try a smaller copy.";
      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  const download = () => {
    if (!result || !file) return;
    const url = URL.createObjectURL(result.blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = outputName(file.name, result.format);
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const foundMetadata = report ? hasAnyMetadata(report) : false;
  const verifiedClean = result ? !hasAnyMetadata(result.reportAfter) : false;

  return (
    <>
      <Helmet>
        <title>{content.title}</title>
        <meta name="description" content={content.metaDescription} />
        <link rel="canonical" href="https://toolsflow.deepakmahto.me/exif-remover" />
        <meta property="og:title" content={content.title} />
        <meta property="og:description" content={content.metaDescription} />
        <meta property="og:url" content="https://toolsflow.deepakmahto.me/exif-remover" />
      </Helmet>

      <div className="max-w-4xl mx-auto space-y-6 animate-in">
        <div>
          <h1 className="text-3xl font-bold mb-2">{content.name}</h1>
          <p className="text-muted-foreground">{content.shortDescription}</p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Upload className="h-5 w-5 text-primary" />Add a photo
            </CardTitle>
            <CardDescription>
              JPG, PNG or WebP up to 30 MB. The metadata is read and stripped in your browser —
              the photo is never uploaded, and GPS coordinates are never displayed.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div
              className="flex flex-col items-center justify-center w-full h-48 border-2 border-dashed rounded-lg cursor-pointer bg-muted/30 hover:bg-muted/50 hover:border-primary/50 transition-colors"
              onClick={() => fileInputRef.current?.click()}
              onDragOver={(event) => event.preventDefault()}
              onDrop={(event) => {
                event.preventDefault();
                void handleFile(event.dataTransfer.files[0]);
              }}
              role="button"
              tabIndex={0}
              aria-label="Add a JPG, PNG or WebP photo"
              onKeyDown={(event) => {
                if (event.key === "Enter" || event.key === " ") fileInputRef.current?.click();
              }}
            >
              <Upload className="h-10 w-10 text-muted-foreground mb-3" />
              <p className="mb-1 text-sm text-muted-foreground">
                <span className="font-semibold text-foreground">Click to upload</span> or drag and drop
              </p>
              <p className="text-xs text-muted-foreground">JPG · PNG · WebP · maximum 30 MB</p>
              <input
                ref={fileInputRef}
                type="file"
                className="hidden"
                accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
                onChange={(event) => {
                  void handleFile(event.target.files?.[0]);
                  event.target.value = "";
                }}
                disabled={loading}
              />
            </div>

            {error && <p role="alert" className="text-sm text-destructive">{error}</p>}

            {file && report && (
              <div className="flex flex-wrap items-start gap-4 rounded-lg border p-3">
                {previewUrl && (
                  <img
                    src={previewUrl}
                    alt={`Preview of ${file.name}`}
                    className="h-20 w-20 shrink-0 rounded-md object-cover"
                  />
                )}
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">{file.name}</p>
                  <p className="text-xs text-muted-foreground">
                    {report.format.toUpperCase()} · {formatBytes(file.size)}
                  </p>
                </div>
                <Button variant="outline" size="sm" onClick={reset} disabled={loading}>
                  <RotateCcw className="mr-2 h-4 w-4" />Replace file
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        {file && report && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <ShieldCheck className="h-5 w-5 text-primary" />Metadata found in this file
              </CardTitle>
              <CardDescription>
                {foundMetadata
                  ? "This is what anyone receiving the original file could read from it."
                  : "Our parser found no EXIF, XMP, IPTC, comment or text metadata in this file. You can still re-encode a clean copy below."}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {report.hasGps && (
                <p
                  role="alert"
                  className="flex items-start gap-2 rounded-lg border border-destructive/40 bg-destructive/10 p-3 text-sm"
                >
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-destructive" />
                  <span>
                    <strong>GPS location is embedded in this photo.</strong> Anyone with the
                    original file can read where it was taken. The coordinates are not shown
                    here, and stripping below removes them.
                  </span>
                </p>
              )}

              {report.fields.length > 0 && (
                <dl className="grid grid-cols-1 gap-x-6 gap-y-2 sm:grid-cols-2">
                  {report.fields.map((field) => (
                    <div key={field.label} className="flex justify-between gap-3 border-b border-border/50 pb-1.5 text-sm">
                      <dt className="text-muted-foreground">{field.label}</dt>
                      <dd className="text-right font-medium">{field.value}</dd>
                    </div>
                  ))}
                </dl>
              )}

              {report.segments.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {report.segments.map((segment) => (
                    <span
                      key={segment}
                      className="rounded-full border border-border/60 px-2.5 py-1 text-xs font-medium"
                    >
                      {segment}
                    </span>
                  ))}
                </div>
              )}

              <div className="space-y-3">
                <Label>Output format</Label>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <button
                    type="button"
                    onClick={() => { setFormat("jpeg"); clearResult(); }}
                    disabled={loading}
                    aria-pressed={format === "jpeg"}
                    className={`rounded-lg border-2 p-4 text-left transition-all disabled:opacity-50 ${format === "jpeg" ? "border-primary bg-primary/10" : "border-border hover:border-primary/40"}`}
                  >
                    <span className="block text-sm font-medium">JPG</span>
                    <span className="mt-1 block text-xs text-muted-foreground">
                      Small file for photos. Slight re-encode loss; transparency becomes white.
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => { setFormat("png"); clearResult(); }}
                    disabled={loading}
                    aria-pressed={format === "png"}
                    className={`rounded-lg border-2 p-4 text-left transition-all disabled:opacity-50 ${format === "png" ? "border-primary bg-primary/10" : "border-border hover:border-primary/40"}`}
                  >
                    <span className="block text-sm font-medium">PNG</span>
                    <span className="mt-1 block text-xs text-muted-foreground">
                      Lossless pixels and transparency kept. Much larger for camera photos.
                    </span>
                  </button>
                </div>
              </div>

              {format === "jpeg" && (
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <Label>JPG quality: {quality[0]}%</Label>
                  </div>
                  <Slider
                    value={quality}
                    onValueChange={(value) => { setQuality(value); clearResult(); }}
                    min={50}
                    max={100}
                    step={1}
                    disabled={loading}
                    aria-label="JPG quality"
                  />
                </div>
              )}

              <Button className="w-full" size="lg" onClick={() => void strip()} disabled={loading}>
                {loading ? "Removing metadata…" : "Remove metadata"}
              </Button>
              <p className="text-xs text-muted-foreground">
                Honest limits: the photo is decoded and re-encoded from pixels, so the colour
                profile is dropped (wide-gamut colours may shift slightly) and an animated
                WebP/PNG becomes its first frame. Anything visible in the photo itself stays.
              </p>
            </CardContent>
          </Card>
        )}

        {result && file && !loading && (
          <Card className="animate-fade-in">
            <CardHeader>
              <CardTitle>Clean copy ready</CardTitle>
              <CardDescription>
                {verifiedClean
                  ? "Verified: re-parsing the output found no EXIF, XMP, IPTC, comment or text metadata."
                  : "Warning: the verifier still found metadata segments in the output, listed below."}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex flex-wrap items-start gap-4">
                <img
                  src={result.previewUrl}
                  alt="Preview of the metadata-free copy"
                  className="h-24 w-24 shrink-0 rounded-md object-cover"
                />
                <div className="grid flex-1 grid-cols-1 gap-3 text-center sm:grid-cols-3">
                  <div className="rounded-lg bg-muted/50 p-3">
                    <p className="text-xs text-muted-foreground">Original</p>
                    <p className="text-lg font-bold">{formatBytes(file.size)}</p>
                  </div>
                  <div className="rounded-lg bg-muted/50 p-3">
                    <p className="text-xs text-muted-foreground">
                      Clean {result.format === "jpeg" ? "JPG" : "PNG"}
                    </p>
                    <p className="text-lg font-bold text-secondary">{formatBytes(result.blob.size)}</p>
                  </div>
                  <div className="rounded-lg bg-primary/10 p-3">
                    <p className="text-xs text-muted-foreground">Dimensions</p>
                    <p className="text-lg font-bold text-primary">{result.dimensions}</p>
                  </div>
                </div>
              </div>

              {verifiedClean ? (
                <p className="flex items-center gap-2 text-sm text-secondary">
                  <CheckCircle2 className="h-4 w-4" />
                  No metadata segments detected in the output file.
                </p>
              ) : (
                <p role="alert" className="flex items-start gap-2 text-sm text-destructive">
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                  Still present: {result.reportAfter.segments.join(", ") || "unknown segments"}.
                  Do not share this copy as metadata-free.
                </p>
              )}

              <Button
                className="w-full"
                size="lg"
                onClick={() => setGateAction(() => download)}
              >
                <Download className="mr-2 h-4 w-4" />
                Download {outputName(file.name, result.format)}
              </Button>
            </CardContent>
          </Card>
        )}

        <p className="text-sm text-muted-foreground text-center">
          Your photo is processed locally and never leaves your browser. iPhone HEIC photo?{" "}
          <Link className="text-primary hover:underline" to="/heic-to-jpg">
            Convert it to JPG first
          </Link>{" "}
          — the converted file already carries no EXIF.
        </p>

        <ToolPageSections content={content} />

        <DownloadGate
          open={!!gateAction}
          onClose={() => setGateAction(null)}
          onConfirm={() => {
            gateAction?.();
            setGateAction(null);
          }}
          fileName={file && result ? outputName(file.name, result.format) : "Clean image"}
        />
      </div>
    </>
  );
};

export default ExifRemover;
