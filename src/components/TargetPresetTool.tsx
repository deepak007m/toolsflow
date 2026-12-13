import { useCallback, useEffect, useRef, useState } from "react";
import { AlertTriangle, CheckCircle2, Download, FileText, ImageIcon, RotateCcw, Upload } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { DownloadGate } from "@/components/DownloadGate";
import {
  compressImageToTarget,
  compressPdfToTarget,
  formatBytes,
} from "@/lib/compressToTarget";
import type { TargetPreset } from "@/data/targetPresets";
import { ErrorActions } from "@/components/ErrorActions";

interface ResultState {
  blob: Blob;
  reachedTarget: boolean;
  note: string | null;
  warning: string | null;
  previewUrl: string | null;
  downloadName: string;
}

const MAX_IMAGE_BYTES = 20 * 1024 * 1024;
const MAX_PDF_BYTES = 10_000_000;

/**
 * The working tool embedded on each target-size preset page. Compression
 * starts as soon as a file is chosen; the result states plainly whether the
 * target was reached.
 */
export const TargetPresetTool = ({ preset }: { preset: TargetPreset }) => {
  const isImage = preset.kind === "image";
  const [file, setFile] = useState<File | null>(null);
  const [result, setResult] = useState<ResultState | null>(null);
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState("");
  const [isDragging, setIsDragging] = useState(false);
  const [gateAction, setGateAction] = useState<(() => void) | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const runIdRef = useRef(0);

  useEffect(() => {
    return () => {
      if (result?.previewUrl) URL.revokeObjectURL(result.previewUrl);
    };
  }, [result?.previewUrl]);

  const reset = useCallback(() => {
    runIdRef.current += 1;
    setFile(null);
    setResult(null);
    setError("");
    setProgress(0);
    setLoading(false);
    if (fileInputRef.current) fileInputRef.current.value = "";
  }, []);

  const processFile = useCallback(
    async (selected: File) => {
      if (isImage) {
        if (!["image/jpeg", "image/png", "image/webp"].includes(selected.type)) {
          toast.error("Please choose a JPG, PNG or WebP image.");
          return;
        }
        if (selected.size > MAX_IMAGE_BYTES) {
          toast.error("File is too large. Maximum size is 20 MB.");
          return;
        }
      } else {
        if (selected.type !== "application/pdf") {
          toast.error("Please choose a PDF file.");
          return;
        }
        if (selected.size > MAX_PDF_BYTES) {
          toast.error("File is too large. Maximum size is 10 MB.");
          return;
        }
      }

      const runId = runIdRef.current + 1;
      runIdRef.current = runId;
      setFile(selected);
      setResult(null);
      setError("");
      setLoading(true);
      setProgress(0);

      try {
        if (isImage) {
          const compressed = await compressImageToTarget(selected, preset.targetBytes, setProgress);
          if (runIdRef.current !== runId) return;
          const baseName = selected.name.replace(/\.[^.]+$/, "");
          const ext = compressed.alreadyUnder
            ? (selected.name.split(".").pop() || "jpg").toLowerCase()
            : "jpg";
          setResult({
            blob: compressed.blob,
            reachedTarget: compressed.reachedTarget,
            note: compressed.alreadyUnder
              ? `Your image is already under ${preset.label}, so it was returned unchanged.`
              : `Output: ${compressed.width}×${compressed.height}px JPG${
                  compressed.quality !== null ? ` at ${Math.round(compressed.quality * 100)}% quality` : ""
                }.`,
            warning: compressed.reachedTarget
              ? null
              : `This image could not be brought under ${preset.label}. The smallest version found is ${formatBytes(compressed.blob.size)}. Cropping tighter to the subject or resizing to smaller dimensions first usually fixes this.`,
            previewUrl: URL.createObjectURL(compressed.blob),
            downloadName: `${baseName}_under-${preset.label.toLowerCase()}.${ext}`,
          });
        } else {
          const compressed = await compressPdfToTarget(selected, preset.targetBytes, setProgress);
          if (runIdRef.current !== runId) return;
          const baseName = selected.name.replace(/\.pdf$/i, "");
          setResult({
            blob: compressed.blob,
            reachedTarget: compressed.reachedTarget,
            note:
              compressed.method === "original"
                ? `Your PDF is already under ${preset.label}, so it was returned unchanged.`
                : compressed.method === "structure"
                  ? "Reached with lossless structure optimisation — text stays selectable."
                  : `Pages were rendered as images${compressed.pages ? ` (${compressed.pages} page${compressed.pages === 1 ? "" : "s"})` : ""} to reach this size.`,
            warning: compressed.reachedTarget
              ? compressed.warning
              : `This PDF could not be brought under ${preset.label}. The smallest version found is ${formatBytes(compressed.blob.size)}. Removing pages or splitting the document is the reliable next step.${compressed.warning ? ` ${compressed.warning}` : ""}`,
            previewUrl: null,
            downloadName: `${baseName}_under-${preset.label.toLowerCase()}.pdf`,
          });
        }
      } catch (compressionError) {
        if (runIdRef.current !== runId) return;
        console.error("Target compression error:", compressionError);
        const message = isImage
          ? "Could not compress this image. Try a different JPG, PNG or WebP file."
          : "Could not compress this PDF. Check that it is not damaged or password-protected, then try again.";
        setError(message);
        toast.error(message);
      } finally {
        if (runIdRef.current === runId) setLoading(false);
      }
    },
    [isImage, preset.label, preset.targetBytes],
  );

  const download = useCallback(() => {
    if (!result) return;
    const url = URL.createObjectURL(result.blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = result.downloadName;
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }, [result]);

  return (
    <div className="space-y-4">
      <div
        className={`flex flex-col items-center justify-center w-full min-h-44 border-2 border-dashed rounded-lg cursor-pointer transition-all px-4 py-6 text-center ${
          isDragging ? "border-primary bg-primary/10" : "border-border bg-muted/30 hover:bg-muted/50 hover:border-primary/50"
        }`}
        onClick={() => fileInputRef.current?.click()}
        onDragOver={(event) => {
          event.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={(event) => {
          event.preventDefault();
          setIsDragging(false);
          const dropped = event.dataTransfer.files?.[0];
          if (dropped) void processFile(dropped);
        }}
        role="button"
        tabIndex={0}
        onKeyDown={(event) => {
          if (event.key === "Enter" || event.key === " ") fileInputRef.current?.click();
        }}
        aria-label={isImage ? `Upload an image to compress under ${preset.label}` : `Upload a PDF to compress under ${preset.label}`}
      >
        <Upload className="h-10 w-10 text-muted-foreground mb-3" />
        <p className="mb-1 text-sm text-muted-foreground">
          <span className="font-semibold text-foreground">Click to upload</span> or drag &amp; drop
        </p>
        <p className="text-xs text-muted-foreground">
          {isImage
            ? `JPG, PNG or WebP up to 20 MB — compressed to under ${preset.label} automatically`
            : `PDF up to 10 MB — compressed to under ${preset.label} automatically`}
        </p>
        <input
          ref={fileInputRef}
          type="file"
          className="hidden"
          accept={isImage ? "image/jpeg,image/png,image/webp" : "application/pdf"}
          onChange={(event) => {
            const selected = event.target.files?.[0];
            event.target.value = "";
            if (selected) void processFile(selected);
          }}
        />
      </div>

      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
          <ErrorActions onRetry={() => fileInputRef.current?.click()} retryLabel="Choose another file" />
        </p>
      )}

      {file && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border p-3">
          <div className="flex min-w-0 items-center gap-2">
            {isImage ? (
              <ImageIcon className="h-5 w-5 shrink-0 text-primary" />
            ) : (
              <FileText className="h-5 w-5 shrink-0 text-primary" />
            )}
            <div className="min-w-0">
              <p className="truncate text-sm font-medium">{file.name}</p>
              <p className="text-xs text-muted-foreground">
                {formatBytes(file.size)} → target under {preset.label}
              </p>
            </div>
          </div>
          <Button variant="outline" size="sm" onClick={reset} disabled={loading}>
            <RotateCcw className="mr-2 h-4 w-4" />
            Replace file
          </Button>
        </div>
      )}

      {loading && (
        <div className="space-y-2" aria-live="polite">
          <div className="flex justify-between text-sm">
            <span>Compressing to under {preset.label}…</span>
            <span>{progress}%</span>
          </div>
          <Progress value={progress} />
        </div>
      )}

      {result && file && !loading && (
        <div className="space-y-4 rounded-lg border p-4 animate-fade-in">
          <div
            className={`flex items-start gap-2 rounded-lg p-3 text-sm ${
              result.reachedTarget
                ? "bg-primary/10 text-foreground"
                : "bg-destructive/10 text-foreground"
            }`}
            role="status"
          >
            {result.reachedTarget ? (
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
            ) : (
              <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-destructive" />
            )}
            <p>
              {result.reachedTarget ? (
                <>
                  <strong>Under {preset.label}:</strong> {formatBytes(file.size)} →{" "}
                  {formatBytes(result.blob.size)}.
                </>
              ) : (
                <>
                  <strong>Target not reached:</strong> smallest version is{" "}
                  {formatBytes(result.blob.size)}, still over {preset.label}.
                </>
              )}{" "}
              {result.note}
            </p>
          </div>

          {result.warning && (
            <p className="flex items-start gap-2 text-sm text-muted-foreground">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{result.warning}</span>
            </p>
          )}

          {result.previewUrl && (
            <div className="rounded-lg overflow-hidden border border-border bg-muted/20">
              <img
                src={result.previewUrl}
                alt={`Compressed image under ${preset.label}`}
                className="w-full h-auto max-h-64 object-contain"
              />
            </div>
          )}

          <div className="grid grid-cols-3 gap-3 text-center">
            <div className="p-3 rounded-lg bg-muted/50">
              <p className="text-xs text-muted-foreground">Original</p>
              <p className="text-base font-bold">{formatBytes(file.size)}</p>
            </div>
            <div className="p-3 rounded-lg bg-muted/50">
              <p className="text-xs text-muted-foreground">Target</p>
              <p className="text-base font-bold">under {preset.label}</p>
            </div>
            <div className="p-3 rounded-lg bg-primary/10">
              <p className="text-xs text-muted-foreground">Result</p>
              <p className="text-base font-bold text-primary">{formatBytes(result.blob.size)}</p>
            </div>
          </div>

          <Button className="w-full" size="lg" onClick={() => setGateAction(() => download)}>
            <Download className="mr-2 h-4 w-4" />
            Download {result.reachedTarget ? `under-${preset.label}` : "smallest version"}
          </Button>
          <p className="text-xs text-muted-foreground text-center">
            Processed locally in your browser — your file is not uploaded.
          </p>
        </div>
      )}

      <DownloadGate
        open={!!gateAction}
        onClose={() => setGateAction(null)}
        onConfirm={() => {
          gateAction?.();
          setGateAction(null);
        }}
        fileName={result?.downloadName ?? "Compressed file"}
      />
    </div>
  );
};
