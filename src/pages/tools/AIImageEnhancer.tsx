import { useState, useRef, useCallback } from "react";
import { Helmet } from "react-helmet";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Upload, Download, ImageIcon, Zap } from "lucide-react";
import { DownloadGate } from "@/components/DownloadGate";
import { toast } from "sonner";
import { AdPlaceholder } from "@/components/AdPlaceholder";
import { ToolPageSections } from "@/components/ToolPageSections";
import { toolsContent } from "@/data/toolsData";
import { ProcessingOverlay } from "@/components/ProcessingOverlay";

const content = toolsContent["ai-image-enhancer"];

const AIImageEnhancer = () => {
  const [originalFile, setOriginalFile] = useState<File | null>(null);
  const [originalPreview, setOriginalPreview] = useState("");
  const [enhancedPreview, setEnhancedPreview] = useState("");
  const [scale, setScale] = useState<2 | 4>(2);
  const [sharpen, setSharpen] = useState(true);
  const [denoise, setDenoise] = useState(true);
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [showComplete, setShowComplete] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const processFile = useCallback(async (file: File) => {
    if (!file.type.startsWith("image/")) { toast.error("Please upload an image file"); return; }
    if (file.size > 10 * 1024 * 1024) { toast.error("Max file size is 10MB"); return; }
    setOriginalFile(file);
    const url = URL.createObjectURL(file);
    setOriginalPreview(url);
    setEnhancedPreview("");
    setShowComplete(false);
  }, []);

  const enhance = useCallback(async () => {
    if (!originalFile) return;
    setLoading(true); setProgress(0); setShowComplete(false);

    try {
      const img = new Image();
      const url = URL.createObjectURL(originalFile);
      await new Promise<void>((resolve, reject) => { img.onload = () => resolve(); img.onerror = reject; img.src = url; });
      URL.revokeObjectURL(url);

      setProgress(20);

      const canvas = document.createElement("canvas");
      const newW = img.width * scale;
      const newH = img.height * scale;
      canvas.width = newW; canvas.height = newH;
      const ctx = canvas.getContext("2d")!;
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";
      ctx.drawImage(img, 0, 0, newW, newH);
      setProgress(50);

      if (sharpen || denoise) {
        const imageData = ctx.getImageData(0, 0, newW, newH);
        const data = imageData.data;

        if (denoise) {
          // Simple box blur for noise reduction
          const copy = new Uint8ClampedArray(data);
          for (let y = 1; y < newH - 1; y++) {
            for (let x = 1; x < newW - 1; x++) {
              for (let c = 0; c < 3; c++) {
                const i = (y * newW + x) * 4 + c;
                const avg = (
                  copy[i] * 4 +
                  copy[((y - 1) * newW + x) * 4 + c] +
                  copy[((y + 1) * newW + x) * 4 + c] +
                  copy[(y * newW + x - 1) * 4 + c] +
                  copy[(y * newW + x + 1) * 4 + c]
                ) / 8;
                data[i] = Math.round(avg);
              }
            }
          }
          setProgress(70);
        }

        if (sharpen) {
          // Unsharp mask
          const copy2 = new Uint8ClampedArray(data);
          const amount = 0.5;
          for (let y = 1; y < newH - 1; y++) {
            for (let x = 1; x < newW - 1; x++) {
              for (let c = 0; c < 3; c++) {
                const i = (y * newW + x) * 4 + c;
                const blur = (
                  copy2[((y - 1) * newW + x) * 4 + c] +
                  copy2[((y + 1) * newW + x) * 4 + c] +
                  copy2[(y * newW + x - 1) * 4 + c] +
                  copy2[(y * newW + x + 1) * 4 + c]
                ) / 4;
                data[i] = Math.min(255, Math.max(0, Math.round(copy2[i] + (copy2[i] - blur) * amount)));
              }
            }
          }
        }
        ctx.putImageData(imageData, 0, 0);
        setProgress(90);
      }

      const result = canvas.toDataURL("image/png");
      setEnhancedPreview(result);
      setProgress(100);
      setLoading(false);
      setShowComplete(true);
      setTimeout(() => setShowComplete(false), 1500);
      toast.success(`Image enhanced to ${scale}x!`);
    } catch (err) {
      console.error(err);
      setLoading(false);
      toast.error("Enhancement failed");
    }
  }, [originalFile, scale, sharpen, denoise]);

  const download = () => {
    if (!enhancedPreview) return;
    const link = document.createElement("a");
    link.href = enhancedPreview;
    link.download = `enhanced_${scale}x_${originalFile?.name || "image.png"}`;
    link.click();
    toast.success("Download started!");
  };

  const [gateAction, setGateAction] = useState<(() => void) | null>(null);
  const openGate = (action: () => void) => setGateAction(() => action);


  return (
    <>
      <Helmet>
        <title>{content.title}</title>
        <meta name="description" content={content.metaDescription} />
      </Helmet>
      <ProcessingOverlay isProcessing={loading} progress={progress} message="Enhancing your image..." isComplete={showComplete} />
      <div className="max-w-4xl mx-auto space-y-6 animate-in">
        <div>
          <h1 className="text-3xl font-bold mb-2">{content.name}</h1>
          <p className="text-muted-foreground">{content.shortDescription}</p>
        </div>
        <AdPlaceholder slot="header" />

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><Upload className="h-5 w-5 text-primary" />Upload Image</CardTitle>
            <CardDescription>Upload an image to enhance (max 10MB)</CardDescription>
          </CardHeader>
          <CardContent>
            <div
              className={`flex flex-col items-center justify-center w-full h-48 border-2 border-dashed rounded-lg cursor-pointer transition-all ${isDragging ? "border-primary bg-primary/10" : "border-border bg-muted/30 hover:bg-muted/50 hover:border-primary/50"}`}
              onClick={() => fileInputRef.current?.click()}
              onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={(e) => { e.preventDefault(); setIsDragging(false); const f = e.dataTransfer.files?.[0]; if (f) processFile(f); }}
            >
              <Upload className="h-10 w-10 text-muted-foreground mb-3" />
              <p className="text-sm text-muted-foreground"><span className="font-semibold text-foreground">Click to upload</span> or drag & drop</p>
              <input ref={fileInputRef} type="file" className="hidden" accept="image/*" onChange={(e) => { const f = e.target.files?.[0]; if (f) processFile(f); }} />
            </div>
          </CardContent>
        </Card>

        {originalFile && (
          <Card>
            <CardHeader><CardTitle className="flex items-center gap-2"><Zap className="h-5 w-5 text-primary" />Enhancement Options</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label className="font-semibold">Upscale</Label>
                <div className="flex gap-3">
                  <Button variant={scale === 2 ? "default" : "outline"} onClick={() => setScale(2)}>2x Upscale</Button>
                  <Button variant={scale === 4 ? "default" : "outline"} onClick={() => setScale(4)}>4x Upscale</Button>
                </div>
              </div>
              <div className="flex gap-6">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" checked={sharpen} onChange={(e) => setSharpen(e.target.checked)} className="rounded" />
                  <span className="text-sm">Sharpening</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" checked={denoise} onChange={(e) => setDenoise(e.target.checked)} className="rounded" />
                  <span className="text-sm">Noise Reduction</span>
                </label>
              </div>
              <Button onClick={enhance} className="w-full" size="lg" disabled={loading}>
                <Zap className="h-4 w-4 mr-2" />Enhance Image
              </Button>
            </CardContent>
          </Card>
        )}

        {originalPreview && enhancedPreview && !loading && (
          <Card className="animate-fade-in">
            <CardHeader><CardTitle className="flex items-center gap-2"><ImageIcon className="h-5 w-5 text-primary" />Before & After</CardTitle></CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <p className="text-sm font-medium text-center text-muted-foreground">Original</p>
                  <div className="rounded-lg overflow-hidden border border-border bg-muted/20"><img src={originalPreview} alt="Original" className="w-full h-auto max-h-64 object-contain" /></div>
                </div>
                <div className="space-y-2">
                  <p className="text-sm font-medium text-center text-primary">Enhanced ({scale}x)</p>
                  <div className="rounded-lg overflow-hidden border border-primary/30 bg-muted/20"><img src={enhancedPreview} alt="Enhanced" className="w-full h-auto max-h-64 object-contain" /></div>
                </div>
              </div>
              <Button onClick={() => openGate(download)} className="w-full mt-4" size="lg">
                <Download className="h-4 w-4 mr-2" />Download Enhanced Image
              </Button>
            </CardContent>
          </Card>
        )}

        <ToolPageSections content={content} />

        <DownloadGate
          open={!!gateAction}
          onClose={() => setGateAction(null)}
          onConfirm={() => { gateAction?.(); setGateAction(null); }}
          fileName={originalFile ? `enhanced_${scale}x_${originalFile.name}` : "Enhanced image"}
        />
      </div>
    </>
  );
};

export default AIImageEnhancer;
