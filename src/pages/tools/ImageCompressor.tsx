import { useState, useRef, useCallback } from "react";
import { Helmet } from "react-helmet";
import imageCompression from "browser-image-compression";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Upload, Download, ImageIcon, Zap, Settings2, Target, ArrowRight, RefreshCw } from "lucide-react";
import { toast } from "sonner";
import { Progress } from "@/components/ui/progress";
import { AdPlaceholder } from "@/components/AdPlaceholder";
import { ToolPageSections } from "@/components/ToolPageSections";
import { toolsContent } from "@/data/toolsData";
import { Link } from "react-router-dom";

const content = toolsContent["image-compressor"];

type CompressionMode = "low" | "medium" | "high" | "target";

const PRESET_TARGETS = [20, 50, 100, 200];

const MODE_CONFIG: Record<Exclude<CompressionMode, "target">, { quality: number; label: string; desc: string }> = {
  low: { quality: 0.92, label: "Low Compression", desc: "Best visual quality, minimal size reduction" },
  medium: { quality: 0.7, label: "Medium Compression", desc: "Balanced quality and file size" },
  high: { quality: 0.4, label: "High Compression", desc: "Maximum size reduction" },
};

const formatBytes = (bytes: number) => {
  if (bytes === 0) return "0 Bytes";
  if (bytes < 1024) return bytes + " Bytes";
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB";
  return (bytes / (1024 * 1024)).toFixed(2) + " MB";
};

const ImageCompressor = () => {
  const [originalFile, setOriginalFile] = useState<File | null>(null);
  const [originalPreview, setOriginalPreview] = useState<string>("");
  const [compressedBlob, setCompressedBlob] = useState<Blob | null>(null);
  const [compressedPreview, setCompressedPreview] = useState<string>("");
  const [originalSize, setOriginalSize] = useState(0);
  const [compressedSize, setCompressedSize] = useState(0);
  const [mode, setMode] = useState<CompressionMode>("medium");
  const [targetSizeKB, setTargetSizeKB] = useState<number>(100);
  const [customTarget, setCustomTarget] = useState<string>("100");
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [downloadName, setDownloadName] = useState("");
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const createPreview = useCallback((file: Blob): Promise<string> => {
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = (e) => resolve(e.target?.result as string);
      reader.readAsDataURL(file);
    });
  }, []);

  const compressWithQuality = useCallback(async (file: File, quality: number): Promise<Blob> => {
    const options = {
      maxSizeMB: 10,
      maxWidthOrHeight: 4096,
      useWebWorker: true,
      initialQuality: quality,
      onProgress: (p: number) => setProgress(p),
    };
    return await imageCompression(file, options);
  }, []);

  const compressToTargetSize = useCallback(async (file: File, targetKB: number): Promise<Blob> => {
    const targetBytes = targetKB * 1024;
    
    if (file.size <= targetBytes) {
      toast.info("File is already smaller than target size!");
      return file;
    }

    let quality = 0.9;
    let bestResult: Blob = file;
    let step = 0;
    const maxSteps = 15;

    setProgress(0);

    while (step < maxSteps && quality >= 0.05) {
      step++;
      setProgress(Math.round((step / maxSteps) * 90));

      const options = {
        maxSizeMB: targetKB / 1024,
        maxWidthOrHeight: 4096,
        useWebWorker: true,
        initialQuality: quality,
      };

      try {
        const result = await imageCompression(file, options);
        bestResult = result;

        if (result.size <= targetBytes) {
          setProgress(100);
          return result;
        }

        // Reduce quality more aggressively based on how far we are
        const ratio = result.size / targetBytes;
        if (ratio > 3) quality -= 0.15;
        else if (ratio > 1.5) quality -= 0.1;
        else quality -= 0.05;
      } catch {
        break;
      }
    }

    // Try with aggressive dimension reduction as last resort
    if (bestResult.size > targetBytes) {
      try {
        const scaleFactor = Math.sqrt(targetBytes / bestResult.size);
        const img = new Image();
        const url = URL.createObjectURL(file);
        await new Promise<void>((resolve) => { img.onload = () => resolve(); img.src = url; });
        URL.revokeObjectURL(url);

        const newWidth = Math.round(img.width * scaleFactor * 0.9);
        const newHeight = Math.round(img.height * scaleFactor * 0.9);

        const result = await imageCompression(file, {
          maxSizeMB: targetKB / 1024,
          maxWidthOrHeight: Math.max(newWidth, newHeight),
          useWebWorker: true,
          initialQuality: 0.6,
        });
        if (result.size < bestResult.size) bestResult = result;
      } catch { /* use best result */ }
    }

    setProgress(100);
    return bestResult;
  }, []);

  const handleCompress = useCallback(async (file: File, selectedMode: CompressionMode, target?: number) => {
    setLoading(true);
    setProgress(0);
    setCompressedBlob(null);
    setCompressedPreview("");

    try {
      let result: Blob;

      if (selectedMode === "target") {
        result = await compressToTargetSize(file, target || targetSizeKB);
      } else {
        result = await compressWithQuality(file, MODE_CONFIG[selectedMode].quality);
      }

      setCompressedBlob(result);
      setCompressedSize(result.size);
      const preview = await createPreview(result);
      setCompressedPreview(preview);

      const reduction = Math.round(((file.size - result.size) / file.size) * 100);
      toast.success(`Compressed! ${reduction}% size reduction`);
    } catch (error) {
      console.error("Compression error:", error);
      toast.error("Failed to compress image. Please try again.");
    } finally {
      setLoading(false);
    }
  }, [compressToTargetSize, compressWithQuality, createPreview, targetSizeKB]);

  const processFile = useCallback(async (file: File) => {
    if (!file.type.startsWith("image/")) {
      toast.error("Please upload a valid image file (JPG, PNG, or WEBP)");
      return;
    }
    if (file.size > 20 * 1024 * 1024) {
      toast.error("File is too large. Maximum size is 20MB.");
      return;
    }

    setOriginalFile(file);
    setOriginalSize(file.size);
    setDownloadName(file.name.replace(/\.[^.]+$/, "") + "_compressed");
    const preview = await createPreview(file);
    setOriginalPreview(preview);
    setCompressedBlob(null);
    setCompressedPreview("");

    await handleCompress(file, mode);
  }, [createPreview, handleCompress, mode]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) processFile(file);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) processFile(file);
  };

  const handleModeChange = (newMode: CompressionMode) => {
    setMode(newMode);
    if (originalFile && newMode !== "target") {
      handleCompress(originalFile, newMode);
    }
  };

  const handleTargetSelect = (kb: number) => {
    setTargetSizeKB(kb);
    setCustomTarget(String(kb));
    setMode("target");
    if (originalFile) handleCompress(originalFile, "target", kb);
  };

  const handleCustomTargetApply = () => {
    const val = parseInt(customTarget);
    if (!val || val < 1 || val > 50000) {
      toast.error("Enter a valid target size (1–50,000 KB)");
      return;
    }
    setTargetSizeKB(val);
    setMode("target");
    if (originalFile) handleCompress(originalFile, "target", val);
  };

  const downloadCompressed = () => {
    if (!compressedBlob || !originalFile) return;
    const ext = originalFile.name.split(".").pop() || "jpg";
    const url = URL.createObjectURL(compressedBlob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${downloadName}.${ext}`;
    link.click();
    URL.revokeObjectURL(url);
    toast.success("Download started!");
  };

  const savingsPercent = originalSize && compressedSize
    ? Math.round(((originalSize - compressedSize) / originalSize) * 100)
    : 0;

  const popularTools = [
    { name: "QR Code Generator", path: "/qr-generator" },
    { name: "Password Generator", path: "/password-generator" },
    { name: "Word Counter", path: "/word-counter" },
  ];

  return (
    <>
      <Helmet>
        <title>{content.title}</title>
        <meta name="description" content={content.metaDescription} />
      </Helmet>

      <div className="max-w-4xl mx-auto space-y-6 animate-in">
        <div>
          <h1 className="text-3xl font-bold mb-2">{content.name}</h1>
          <p className="text-muted-foreground">{content.shortDescription}</p>
        </div>

        <AdPlaceholder slot="header" />

        {/* Upload Area */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Upload className="h-5 w-5 text-primary" />
              Upload Image
            </CardTitle>
            <CardDescription>Supports JPG, PNG, WEBP – up to 20MB</CardDescription>
          </CardHeader>
          <CardContent>
            <div
              className={`flex flex-col items-center justify-center w-full h-48 border-2 border-dashed rounded-lg cursor-pointer transition-all ${
                isDragging
                  ? "border-primary bg-primary/10"
                  : "border-border bg-muted/30 hover:bg-muted/50 hover:border-primary/50"
              }`}
              onClick={() => fileInputRef.current?.click()}
              onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={handleDrop}
            >
              <Upload className="h-10 w-10 text-muted-foreground mb-3" />
              <p className="mb-1 text-sm text-muted-foreground">
                <span className="font-semibold text-foreground">Click to upload</span> or drag & drop
              </p>
              <p className="text-xs text-muted-foreground">JPG, PNG, WEBP (MAX. 20MB)</p>
              <input
                ref={fileInputRef}
                type="file"
                className="hidden"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleFileChange}
              />
            </div>
          </CardContent>
        </Card>

        {/* Compression Options */}
        {originalFile && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Settings2 className="h-5 w-5 text-primary" />
                Compression Options
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Mode Selection */}
              <div className="space-y-3">
                <Label className="text-base font-semibold">Compression Mode</Label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {(Object.entries(MODE_CONFIG) as [Exclude<CompressionMode, "target">, typeof MODE_CONFIG["low"]][]).map(
                    ([key, config]) => (
                      <button
                        key={key}
                        onClick={() => handleModeChange(key)}
                        disabled={loading}
                        className={`p-4 rounded-lg border-2 text-left transition-all ${
                          mode === key
                            ? "border-primary bg-primary/10"
                            : "border-border hover:border-primary/40"
                        } disabled:opacity-50`}
                      >
                        <p className="font-medium text-sm">{config.label}</p>
                        <p className="text-xs text-muted-foreground mt-1">{config.desc}</p>
                      </button>
                    )
                  )}
                </div>
              </div>

              {/* Target Size */}
              <div className="space-y-3">
                <Label className="text-base font-semibold flex items-center gap-2">
                  <Target className="h-4 w-4 text-secondary" />
                  Compress to Target Size
                </Label>
                <div className="flex flex-wrap gap-2">
                  {PRESET_TARGETS.map((kb) => (
                    <Button
                      key={kb}
                      variant={mode === "target" && targetSizeKB === kb ? "default" : "outline"}
                      size="sm"
                      onClick={() => handleTargetSelect(kb)}
                      disabled={loading}
                    >
                      {kb} KB
                    </Button>
                  ))}
                </div>
                <div className="flex gap-2 items-end">
                  <div className="flex-1">
                    <Label className="text-xs text-muted-foreground">Custom target (KB)</Label>
                    <Input
                      type="number"
                      value={customTarget}
                      onChange={(e) => setCustomTarget(e.target.value)}
                      placeholder="e.g. 150"
                      min={1}
                      max={50000}
                      disabled={loading}
                    />
                  </div>
                  <Button
                    onClick={handleCustomTargetApply}
                    disabled={loading}
                    variant="secondary"
                  >
                    <Zap className="h-4 w-4 mr-1" />
                    Compress
                  </Button>
                </div>
              </div>

              {/* Progress */}
              {loading && (
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <RefreshCw className="h-4 w-4 animate-spin text-primary" />
                    <Label>Compressing... {progress}%</Label>
                  </div>
                  <Progress value={progress} />
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {/* Live Preview */}
        {originalPreview && compressedPreview && !loading && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <ImageIcon className="h-5 w-5 text-primary" />
                Before & After Preview
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <p className="text-sm font-medium text-center text-muted-foreground">Original ({formatBytes(originalSize)})</p>
                  <div className="rounded-lg overflow-hidden border border-border bg-muted/20">
                    <img
                      src={originalPreview}
                      alt="Original"
                      className="w-full h-auto max-h-64 object-contain"
                      loading="lazy"
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <p className="text-sm font-medium text-center text-secondary">Compressed ({formatBytes(compressedSize)})</p>
                  <div className="rounded-lg overflow-hidden border border-secondary/30 bg-muted/20">
                    <img
                      src={compressedPreview}
                      alt="Compressed"
                      className="w-full h-auto max-h-64 object-contain"
                      loading="lazy"
                    />
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Results */}
        {compressedBlob && !loading && (
          <Card>
            <CardHeader>
              <CardTitle>Compression Results</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-3 gap-4 text-center">
                <div className="p-3 rounded-lg bg-muted/50">
                  <p className="text-xs text-muted-foreground">Original</p>
                  <p className="text-lg font-bold">{formatBytes(originalSize)}</p>
                </div>
                <div className="p-3 rounded-lg bg-muted/50">
                  <p className="text-xs text-muted-foreground">Compressed</p>
                  <p className="text-lg font-bold text-secondary">{formatBytes(compressedSize)}</p>
                </div>
                <div className="p-3 rounded-lg bg-primary/10">
                  <p className="text-xs text-muted-foreground">Reduction</p>
                  <p className="text-lg font-bold text-primary">{savingsPercent}%</p>
                </div>
              </div>

              {/* Download */}
              <div className="space-y-3">
                <div>
                  <Label className="text-xs text-muted-foreground">File name</Label>
                  <Input
                    value={downloadName}
                    onChange={(e) => setDownloadName(e.target.value)}
                    placeholder="compressed_image"
                  />
                </div>
                <Button onClick={downloadCompressed} className="w-full" size="lg">
                  <Download className="h-4 w-4 mr-2" />
                  Download Compressed Image
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* SEO Content */}
        <Card>
          <CardHeader>
            <CardTitle className="text-xl">
              <h2>Free Online Image Compressor – Reduce Image Size Instantly</h2>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 text-muted-foreground text-sm leading-relaxed">
            <p>
              Need to <strong>compress image to 20KB</strong> for an online form or government application? Our free image compressor tool lets you <strong>reduce image size online</strong> with precision. Choose from preset compression modes or set an exact target file size — whether it's 20KB, 50KB, 100KB, or any custom value.
            </p>
            <p>
              Unlike basic compressors, this tool uses a <strong>smart compression engine</strong> that gradually reduces quality step-by-step to hit your target while maintaining the best possible visual quality. It supports JPG, PNG, and WEBP formats and processes everything locally in your browser — your images are never uploaded to any server.
            </p>
            <p>
              This <strong>image compressor free</strong> tool is perfect for students uploading documents, professionals preparing passport-size photos, or anyone who needs to meet strict file size requirements. The side-by-side preview lets you compare quality before downloading, and the rename feature makes organizing files easy. Works on desktop, tablet, and mobile — no installation required.
            </p>
            <p>
              Whether you need to reduce an image for WhatsApp DP, email attachments, or online submissions, our tool handles it all. Compress images in seconds with full control over quality and file size.
            </p>
          </CardContent>
        </Card>

        {/* Popular Tools */}
        <Card>
          <CardHeader>
            <CardTitle className="text-xl">
              <h2>Popular Tools</h2>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid sm:grid-cols-3 gap-3">
              {popularTools.map((tool, i) => (
                <Link
                  key={i}
                  to={tool.path}
                  className="flex items-center justify-between p-3 rounded-lg border border-border/50 hover:border-primary/30 hover:bg-muted/50 transition-all group"
                >
                  <span className="font-medium text-sm group-hover:text-primary transition-colors">{tool.name}</span>
                  <ArrowRight className="h-4 w-4 text-muted-foreground group-hover:text-primary transition-colors" />
                </Link>
              ))}
            </div>
          </CardContent>
        </Card>

        <ToolPageSections content={content} />
      </div>
    </>
  );
};

export default ImageCompressor;
