import { useState, useRef, useCallback } from "react";
import { Helmet } from "react-helmet";
import imageCompression from "browser-image-compression";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Upload, Download, ImageIcon, Zap, Settings2, Target, ArrowRight, RefreshCw } from "lucide-react";
import { DownloadGate } from "@/components/DownloadGate";
import { toast } from "sonner";
import { Progress } from "@/components/ui/progress";

import { ToolPageSections } from "@/components/ToolPageSections";
import { toolsContent } from "@/data/toolsData";
import { ProcessingOverlay } from "@/components/ProcessingOverlay";
import { Link } from "react-router-dom";
import { compressImageToTarget, formatBytes } from "@/lib/compressToTarget";
import { imageTargetPresets } from "@/data/targetPresetIndex";

const content = toolsContent["image-compressor"];

type CompressionMode = "low" | "medium" | "high" | "target";

const PRESET_TARGETS = [
  { kb: 20, label: "20 KB" },
  { kb: 50, label: "50 KB" },
  { kb: 100, label: "100 KB" },
  { kb: 200, label: "200 KB" },
  { kb: 500, label: "500 KB" },
  { kb: 1000, label: "1 MB" },
];

const MODE_CONFIG: Record<Exclude<CompressionMode, "target">, { quality: number; label: string; desc: string }> = {
  low: { quality: 0.92, label: "Low Compression", desc: "Best visual quality, minimal size reduction" },
  medium: { quality: 0.7, label: "Medium Compression", desc: "Balanced quality and file size" },
  high: { quality: 0.4, label: "High Compression", desc: "Maximum size reduction" },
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
  const [showComplete, setShowComplete] = useState(false);
  const [showError, setShowError] = useState(false);
  const [targetOutcome, setTargetOutcome] = useState<{ reached: boolean; targetKB: number } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const createPreview = useCallback((file: Blob): Promise<string> => {
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = (e) => resolve(e.target?.result as string);
      reader.readAsDataURL(file);
    });
  }, []);

  const compressWithQuality = useCallback(async (file: File, quality: number): Promise<Blob> => {
    return await imageCompression(file, {
      maxSizeMB: 10, maxWidthOrHeight: 4096, useWebWorker: true, initialQuality: quality,
      onProgress: (p: number) => setProgress(p),
    });
  }, []);

  const compressToTargetSize = useCallback(async (file: File, targetKB: number): Promise<Blob> => {
    // Decimal target (1 KB = 1,000 bytes) so the result also passes portals
    // that count a KB as 1,024 bytes. Quality is binary-searched first;
    // dimensions shrink before quality drops below a floor, so results stay clean.
    const result = await compressImageToTarget(file, targetKB * 1000, setProgress);
    setTargetOutcome({ reached: result.reachedTarget, targetKB });
    if (result.alreadyUnder) toast.info("File is already smaller than the target size — returned unchanged.");
    return result.blob;
  }, []);

  const handleCompress = useCallback(async (file: File, selectedMode: CompressionMode, target?: number) => {
    setLoading(true); setProgress(0); setCompressedBlob(null); setCompressedPreview(""); setShowComplete(false); setShowError(false); setTargetOutcome(null);
    try {
      const result = selectedMode === "target"
        ? await compressToTargetSize(file, target || targetSizeKB)
        : await compressWithQuality(file, MODE_CONFIG[selectedMode].quality);
      setCompressedBlob(result); setCompressedSize(result.size);
      const preview = await createPreview(result);
      setCompressedPreview(preview);
      setLoading(false); setShowComplete(true);
      setTimeout(() => setShowComplete(false), 1500);
      const reduction = Math.round(((file.size - result.size) / file.size) * 100);
      if (selectedMode === "target" && result.size > (target || targetSizeKB) * 1000) {
        toast.warning(`Could not reach the target size. Smallest version: ${formatBytes(result.size)}.`);
      } else {
        toast.success(`Compressed! ${reduction}% size reduction`);
      }
    } catch (error) {
      console.error("Compression error:", error);
      setLoading(false); setShowError(true);
      setTimeout(() => setShowError(false), 2000);
      toast.error("Failed to compress image. Please try again.");
    }
  }, [compressToTargetSize, compressWithQuality, createPreview, targetSizeKB]);

  const processFile = useCallback(async (file: File) => {
    if (!file.type.startsWith("image/")) { toast.error("Please upload a valid image file (JPG, PNG, or WEBP)"); return; }
    if (file.size > 20 * 1024 * 1024) { toast.error("File is too large. Maximum size is 20MB."); return; }
    setOriginalFile(file); setOriginalSize(file.size);
    setDownloadName(file.name.replace(/\.[^.]+$/, "") + "_compressed");
    const preview = await createPreview(file);
    setOriginalPreview(preview); setCompressedBlob(null); setCompressedPreview("");
    await handleCompress(file, mode);
  }, [createPreview, handleCompress, mode]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => { const file = e.target.files?.[0]; if (file) processFile(file); };
  const handleDrop = (e: React.DragEvent) => { e.preventDefault(); setIsDragging(false); const file = e.dataTransfer.files?.[0]; if (file) processFile(file); };
  const handleModeChange = (newMode: CompressionMode) => { setMode(newMode); if (originalFile && newMode !== "target") handleCompress(originalFile, newMode); };
  const handleTargetSelect = (kb: number) => { setTargetSizeKB(kb); setCustomTarget(String(kb)); setMode("target"); if (originalFile) handleCompress(originalFile, "target", kb); };
  const handleCustomTargetApply = () => {
    const val = parseInt(customTarget);
    if (!val || val < 1 || val > 50000) { toast.error("Enter a valid target size (1–50,000 KB)"); return; }
    setTargetSizeKB(val); setMode("target"); if (originalFile) handleCompress(originalFile, "target", val);
  };

  const downloadCompressed = () => {
    if (!compressedBlob || !originalFile) return;
    const ext = compressedBlob.type === "image/png" ? "png" : compressedBlob.type === "image/webp" ? "webp" : "jpg";
    const url = URL.createObjectURL(compressedBlob);
    const link = document.createElement("a"); link.href = url; link.download = `${downloadName}.${ext}`; link.click();
    URL.revokeObjectURL(url); toast.success("Download started!");
  };

  const [gateAction, setGateAction] = useState<(() => void) | null>(null);
  const openGate = (action: () => void) => setGateAction(() => action);

  const savingsPercent = originalSize && compressedSize ? Math.round(((originalSize - compressedSize) / originalSize) * 100) : 0;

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

      <ProcessingOverlay isProcessing={loading} progress={progress} message="Compressing your image..." isComplete={showComplete} isError={showError} />

      <div className="max-w-4xl mx-auto space-y-6 animate-in">
        <div>
          <h1 className="text-3xl font-bold mb-2">{content.name}</h1>
          <p className="text-muted-foreground">{content.shortDescription}</p>
        </div>
        

        {/* Upload */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><Upload className="h-5 w-5 text-primary" />Upload Image</CardTitle>
            <CardDescription>Supports JPG, PNG, WEBP – up to 20MB</CardDescription>
          </CardHeader>
          <CardContent>
            <div
              className={`flex flex-col items-center justify-center w-full h-48 border-2 border-dashed rounded-lg cursor-pointer transition-all ${isDragging ? "border-primary bg-primary/10" : "border-border bg-muted/30 hover:bg-muted/50 hover:border-primary/50"}`}
              onClick={() => fileInputRef.current?.click()}
              onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={handleDrop}
            >
              <Upload className="h-10 w-10 text-muted-foreground mb-3" />
              <p className="mb-1 text-sm text-muted-foreground"><span className="font-semibold text-foreground">Click to upload</span> or drag & drop</p>
              <p className="text-xs text-muted-foreground">JPG, PNG, WEBP (MAX. 20MB)</p>
              <input ref={fileInputRef} type="file" className="hidden" accept="image/jpeg,image/png,image/webp" onChange={handleFileChange} />
            </div>
          </CardContent>
        </Card>

        {/* Options */}
        {originalFile && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2"><Settings2 className="h-5 w-5 text-primary" />Compression Options</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-3">
                <Label className="text-base font-semibold">Compression Mode</Label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {(Object.entries(MODE_CONFIG) as [Exclude<CompressionMode, "target">, typeof MODE_CONFIG["low"]][]).map(([key, config]) => (
                    <button key={key} onClick={() => handleModeChange(key)} disabled={loading}
                      className={`p-4 rounded-lg border-2 text-left transition-all ${mode === key ? "border-primary bg-primary/10" : "border-border hover:border-primary/40"} disabled:opacity-50`}>
                      <p className="font-medium text-sm">{config.label}</p>
                      <p className="text-xs text-muted-foreground mt-1">{config.desc}</p>
                    </button>
                  ))}
                </div>
              </div>
              <div className="space-y-3">
                <Label className="text-base font-semibold flex items-center gap-2"><Target className="h-4 w-4 text-secondary" />Compress to Target Size</Label>
                <div className="flex flex-wrap gap-2">
                  {PRESET_TARGETS.map(({ kb, label }) => (
                    <Button key={kb} variant={mode === "target" && targetSizeKB === kb ? "default" : "outline"} size="sm" onClick={() => handleTargetSelect(kb)} disabled={loading}>{label}</Button>
                  ))}
                </div>
                <div className="flex gap-2 items-end">
                  <div className="flex-1">
                    <Label className="text-xs text-muted-foreground">Custom target (KB)</Label>
                    <Input type="number" value={customTarget} onChange={(e) => setCustomTarget(e.target.value)} placeholder="e.g. 150" min={1} max={50000} disabled={loading} />
                  </div>
                  <Button onClick={handleCustomTargetApply} disabled={loading} variant="secondary"><Zap className="h-4 w-4 mr-1" />Compress</Button>
                </div>
                <p className="text-xs text-muted-foreground">Targets use 1 KB = 1,000 bytes, so results also pass portals that count 1 KB as 1,024 bytes. Target mode outputs JPG.</p>
              </div>
              {loading && (
                <div className="space-y-2">
                  <div className="flex items-center gap-2"><RefreshCw className="h-4 w-4 animate-spin text-primary" /><Label>Compressing... {progress}%</Label></div>
                  <Progress value={progress} />
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {/* Preview */}
        {originalPreview && compressedPreview && !loading && (
          <Card className="animate-fade-in">
            <CardHeader><CardTitle className="flex items-center gap-2"><ImageIcon className="h-5 w-5 text-primary" />Before & After Preview</CardTitle></CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <p className="text-sm font-medium text-center text-muted-foreground">Original ({formatBytes(originalSize)})</p>
                  <div className="rounded-lg overflow-hidden border border-border bg-muted/20"><img src={originalPreview} alt="Original" className="w-full aspect-[4/3] max-h-64 object-contain" loading="lazy" decoding="async" /></div>
                </div>
                <div className="space-y-2">
                  <p className="text-sm font-medium text-center text-secondary">Compressed ({formatBytes(compressedSize)})</p>
                  <div className="rounded-lg overflow-hidden border border-secondary/30 bg-muted/20"><img src={compressedPreview} alt="Compressed" className="w-full aspect-[4/3] max-h-64 object-contain" loading="lazy" decoding="async" /></div>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Results */}
        {compressedBlob && !loading && (
          <Card className="animate-fade-in">
            <CardHeader><CardTitle>Compression Results</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              {targetOutcome && (
                <p role="status" className={`rounded-lg p-3 text-sm ${targetOutcome.reached ? "bg-primary/10" : "bg-destructive/10"}`}>
                  {targetOutcome.reached
                    ? `Target reached: ${formatBytes(compressedSize)} is at or under ${targetOutcome.targetKB >= 1000 ? "1 MB" : `${targetOutcome.targetKB} KB`}.`
                    : `Target not reached: the smallest version found is ${formatBytes(compressedSize)}, still over ${targetOutcome.targetKB >= 1000 ? "1 MB" : `${targetOutcome.targetKB} KB`}. Cropping tighter or resizing to smaller dimensions first usually fixes this.`}
                </p>
              )}
              <div className="grid grid-cols-3 gap-4 text-center">
                <div className="p-3 rounded-lg bg-muted/50"><p className="text-xs text-muted-foreground">Original</p><p className="text-lg font-bold">{formatBytes(originalSize)}</p></div>
                <div className="p-3 rounded-lg bg-muted/50"><p className="text-xs text-muted-foreground">Compressed</p><p className="text-lg font-bold text-secondary">{formatBytes(compressedSize)}</p></div>
                <div className="p-3 rounded-lg bg-primary/10"><p className="text-xs text-muted-foreground">Reduction</p><p className="text-lg font-bold text-primary">{savingsPercent}%</p></div>
              </div>
              <div className="space-y-3">
                <div><Label className="text-xs text-muted-foreground">File name</Label><Input value={downloadName} onChange={(e) => setDownloadName(e.target.value)} /></div>
                <Button onClick={() => openGate(downloadCompressed)} className="w-full animate-scale-in" size="lg"><Download className="h-4 w-4 mr-2" />Download Compressed Image</Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Target-size preset pages */}
        <Card>
          <CardHeader><CardTitle className="text-xl"><h2>Compress to an Exact Size</h2></CardTitle></CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground mb-3">Form or portal demanding a specific limit? Open the matching preset page — compression to that size starts as soon as you drop the image.</p>
            <div className="flex flex-wrap gap-2">
              {imageTargetPresets.map((preset) => (
                <Link key={preset.slug} to={preset.path} className="rounded-full border border-border/60 px-3 py-1.5 text-sm font-medium hover:border-primary/40 hover:text-primary transition-colors">
                  Under {preset.label}
                </Link>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* SEO */}
        <Card>
          <CardHeader><CardTitle className="text-xl"><h2>Free Online Image Compressor – Reduce Image Size Instantly</h2></CardTitle></CardHeader>
          <CardContent className="space-y-4 text-muted-foreground text-sm leading-relaxed">
            <p>Need to <strong>compress image to 20KB</strong> for an online form or government application? Our free image compressor tool lets you <strong>reduce image size online</strong> with precision. Choose from preset compression modes or set an exact target file size — whether it's 20KB, 50KB, 100KB, or any custom value.</p>
            <p>Unlike basic compressors, this tool uses a <strong>smart compression engine</strong> that gradually reduces quality step-by-step to hit your target while maintaining the best possible visual quality. It supports JPG, PNG, and WEBP formats and processes everything locally in your browser — your images are never uploaded to any server.</p>
            <p>This <strong>image compressor free</strong> tool is perfect for students uploading documents, professionals preparing passport-size photos, or anyone who needs to meet strict file size requirements. The side-by-side preview lets you compare quality before downloading, and the rename feature makes organizing files easy. Works on desktop, tablet, and mobile — no installation required.</p>
            <p>Whether you need to reduce an image for WhatsApp DP, email attachments, or online submissions, our tool handles it all. Compress images in seconds with full control over quality and file size.</p>
          </CardContent>
        </Card>

        {/* Popular Tools */}
        <Card>
          <CardHeader><CardTitle className="text-xl"><h2>Popular Tools</h2></CardTitle></CardHeader>
          <CardContent>
            <div className="grid sm:grid-cols-3 gap-3">
              {popularTools.map((tool, i) => (
                <Link key={i} to={tool.path} className="flex items-center justify-between p-3 rounded-lg border border-border/50 hover:border-primary/30 hover:bg-muted/50 transition-all group">
                  <span className="font-medium text-sm group-hover:text-primary transition-colors">{tool.name}</span>
                  <ArrowRight className="h-4 w-4 text-muted-foreground group-hover:text-primary transition-colors" />
                </Link>
              ))}
            </div>
          </CardContent>
        </Card>

        <ToolPageSections content={content} />

        <DownloadGate
          open={!!gateAction}
          onClose={() => setGateAction(null)}
          onConfirm={() => { gateAction?.(); setGateAction(null); }}
          fileName={downloadName ? `${downloadName}` : "Compressed image"}
        />
      </div>
    </>
  );
};

export default ImageCompressor;
