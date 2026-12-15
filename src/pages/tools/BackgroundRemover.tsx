import { useState, useCallback, useEffect } from "react";
import { Helmet } from "react-helmet";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Upload, Download, ImageIcon } from "lucide-react";
import { DownloadGate } from "@/components/DownloadGate";
import { toast } from "sonner";

import { ToolPageSections } from "@/components/ToolPageSections";
import { toolsContent } from "@/data/toolsData";
import { ProcessingOverlay } from "@/components/ProcessingOverlay";
import { preloadModnetIdle, removeBackgroundModnet, type ModnetProgress } from "@/lib/modnetBackground";
import { floodFillRemoveBackground } from "@/lib/passportBackground";

const content = toolsContent["background-remover"];

/** Plain-background flood-fill fallback if the AI model cannot run. */
async function floodFillFallback(file: File): Promise<string> {
  const bitmap = await createImageBitmap(file);
  const maxDim = 1600;
  const scale = Math.min(1, maxDim / Math.max(bitmap.width, bitmap.height));
  const w = Math.max(2, Math.round(bitmap.width * scale));
  const h = Math.max(2, Math.round(bitmap.height * scale));
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d", { willReadFrequently: true })!;
  ctx.drawImage(bitmap, 0, 0, w, h);
  bitmap.close();
  const imageData = ctx.getImageData(0, 0, w, h);
  const result = floodFillRemoveBackground(imageData.data, w, h);
  ctx.putImageData(new ImageData(result.data, w, h), 0, 0);
  return canvas.toDataURL("image/png");
}

const BackgroundRemover = () => {
  const [originalImage, setOriginalImage] = useState<string>("");
  const [processedImage, setProcessedImage] = useState<string>("");
  const [loading, setLoading] = useState(false);
  const [bgProgress, setBgProgress] = useState<ModnetProgress | null>(null);
  const [fileName, setFileName] = useState("");
  const [showComplete, setShowComplete] = useState(false);
  const [showError, setShowError] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  // Warm the model cache at idle so the first removal is not gated
  // on the full download (skips Data Saver/2G).
  useEffect(() => { preloadModnetIdle(); }, []);

  const processFile = async (file: File) => {
    if (!file.type.startsWith("image/")) {
      toast.error("Please choose a valid image file (JPG, PNG, or WEBP)");
      return;
    }
    setFileName(file.name);
    const reader = new FileReader();
    reader.onload = (event) => setOriginalImage(event.target?.result as string);
    reader.readAsDataURL(file);
    await removeBackground(file);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) processFile(file);
    e.target.value = "";
  };

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) processFile(file);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback(() => setIsDragging(false), []);

  const removeBackground = async (file: File) => {
    setLoading(true);
    setBgProgress({ phase: "downloading", percent: null });
    setShowComplete(false);
    setShowError(false);
    setProcessedImage("");
    try {
      // MODNet portrait matting, entirely on-device: the photo is never
      // uploaded, and there is no daily limit. First use downloads the
      // model (~8MB compressed, resumable), cached for later runs.
      const image = await removeBackgroundModnet(file, setBgProgress);
      setProcessedImage(image);
      setLoading(false);
      setBgProgress(null);
      setShowComplete(true);
      setTimeout(() => setShowComplete(false), 1500);
      toast.success("Background removed on your device — nothing was uploaded.");
    } catch (error: unknown) {
      const msg = error instanceof Error ? error.message : "Failed to remove background";
      try {
        const image = await floodFillFallback(file);
        setProcessedImage(image);
        setLoading(false);
        setBgProgress(null);
        toast.warning(`AI cutout unavailable (${msg}) Used the plain-background approximation instead — check the edges.`);
      } catch {
        console.error("Background removal error:", error);
        setLoading(false);
        setBgProgress(null);
        setShowError(true);
        setTimeout(() => setShowError(false), 2000);
        toast.error(msg);
      }
    }
  };

  const downloadImage = () => {
    if (!processedImage) return;
    const link = document.createElement("a");
    link.href = processedImage;
    link.download = `no-bg_${fileName.replace(/\.[^.]+$/, "")}.png`;
    link.click();
    toast.success("Download started!");
  };

  const [gateAction, setGateAction] = useState<(() => void) | null>(null);
  const openGate = (action: () => void) => setGateAction(() => action);

  const overlayProgress =
    bgProgress?.phase === "downloading"
      ? Math.round((bgProgress.percent ?? 0) * 0.8)
      : bgProgress?.phase === "processing"
        ? 90
        : 0;
  const overlayMessage =
    bgProgress?.phase === "downloading"
      ? `Downloading AI model${bgProgress.percent !== null ? ` — ${bgProgress.percent}%` : ""}`
      : "Removing background on your device";

  return (
    <>
      <Helmet>
        <title>Free Background Remover Online – AI, No Upload | ToolsFlow</title>
        <meta name="description" content="Remove backgrounds from photos instantly with on-device AI. Your image never leaves your browser — no upload, no watermark, no daily limit, no signup. Free transparent PNG download." />
      </Helmet>

      <ProcessingOverlay
        isProcessing={loading}
        progress={overlayProgress}
        message={overlayMessage}
        subMessage="Runs in your browser — first use downloads the model, then it is cached"
        isComplete={showComplete}
        isError={showError}
      />

      <div className="max-w-3xl mx-auto space-y-6 animate-in">
        <div>
          <h1 className="text-3xl font-bold mb-2">Free Background Remover Online</h1>
          <p className="text-muted-foreground">
            Remove image backgrounds instantly with AI that runs on your device. Your photo is
            never uploaded — get a transparent PNG in seconds, unlimited and free.
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Choose Image</CardTitle>
            <CardDescription>Drag & drop or click to select an image (JPG, PNG, WEBP)</CardDescription>
          </CardHeader>
          <CardContent>
            <div
              className={`flex items-center justify-center w-full transition-colors ${isDragging ? "border-primary bg-primary/5" : ""}`}
              onDrop={handleDrop}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
            >
              <label className={`flex flex-col items-center justify-center w-full h-48 border-2 border-dashed rounded-lg cursor-pointer bg-muted/50 hover:bg-muted transition-colors ${isDragging ? "border-primary" : ""}`}>
                <div className="flex flex-col items-center justify-center pt-5 pb-6">
                  {isDragging ? (
                    <ImageIcon className="h-10 w-10 text-primary mb-3 animate-bounce" />
                  ) : (
                    <Upload className="h-10 w-10 text-muted-foreground mb-3" />
                  )}
                  <p className="mb-2 text-sm text-muted-foreground">
                    <span className="font-semibold">{isDragging ? "Drop your image here" : "Click to choose or drag & drop"}</span>
                  </p>
                  <p className="text-xs text-muted-foreground">JPG, PNG, WEBP — processed on your device, never uploaded</p>
                </div>
                <input
                  type="file"
                  className="hidden"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleFileChange}
                  disabled={loading}
                />
              </label>
            </div>
          </CardContent>
        </Card>

        {(originalImage || processedImage) && !loading && (
          <div className="grid md:grid-cols-2 gap-6 animate-fade-in">
            {originalImage && (
              <Card>
                <CardHeader><CardTitle className="text-lg">Original</CardTitle></CardHeader>
                <CardContent>
                  <img src={originalImage} alt="Original image" className="w-full aspect-[4/3] object-contain rounded-lg border" loading="lazy" decoding="async" />
                </CardContent>
              </Card>
            )}
            {processedImage && (
              <Card>
                <CardHeader><CardTitle className="text-lg">Background Removed</CardTitle></CardHeader>
                <CardContent className="space-y-4">
                  <div className="bg-[repeating-conic-gradient(#e0e0e0_0%_25%,#fff_0%_50%)] dark:bg-[repeating-conic-gradient(#333_0%_25%,#222_0%_50%)] bg-[length:20px_20px] rounded-lg p-4">
                    <img src={processedImage} alt="Image with background removed" className="w-full aspect-[4/3] object-contain" loading="lazy" decoding="async" />
                  </div>
                  <Button onClick={() => openGate(downloadImage)} className="w-full animate-scale-in" size="lg">
                    <Download className="h-4 w-4 mr-2" />
                    Download PNG
                  </Button>
                </CardContent>
              </Card>
            )}
          </div>
        )}

        <p className="text-xs text-center text-muted-foreground">
          Free tool • Unlimited • No signup required • Nothing uploaded
        </p>

        <ToolPageSections content={content} />

        <DownloadGate
          open={!!gateAction}
          onClose={() => setGateAction(null)}
          onConfirm={() => { gateAction?.(); setGateAction(null); }}
          fileName={fileName ? `no-bg_${fileName.replace(/\.[^.]+$/, "")}.png` : "Transparent PNG"}
        />
      </div>
    </>
  );
};

export default BackgroundRemover;
