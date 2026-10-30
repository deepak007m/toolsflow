import { useState, useRef } from "react";
import { Helmet } from "react-helmet";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Upload, Download } from "lucide-react";
import { DownloadGate } from "@/components/DownloadGate";
import { toast } from "sonner";
import { Checkbox } from "@/components/ui/checkbox";
import { AdPlaceholder } from "@/components/AdPlaceholder";
import { ToolPageSections } from "@/components/ToolPageSections";
import { toolsContent } from "@/data/toolsData";
import { ProcessingOverlay } from "@/components/ProcessingOverlay";

const content = toolsContent["image-resizer"];

const PRESETS = [
  { label: "Passport Size (India)", width: 413, height: 531 },
  { label: "Signature Size", width: 300, height: 80 },
  { label: "WhatsApp DP", width: 500, height: 500 },
  { label: "Instagram Post", width: 1080, height: 1080 },
  { label: "Facebook Cover", width: 820, height: 312 },
  { label: "Twitter Header", width: 1500, height: 500 },
];

const ImageResizer = () => {
  const [originalImage, setOriginalImage] = useState<HTMLImageElement | null>(null);
  const [width, setWidth] = useState(800);
  const [height, setHeight] = useState(600);
  const [maintainAspect, setMaintainAspect] = useState(true);
  const [originalAspect, setOriginalAspect] = useState(1);
  const [fileName, setFileName] = useState("");
  const [resized, setResized] = useState(false);
  const [loading, setLoading] = useState(false);
  const [showComplete, setShowComplete] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) { toast.error("Please upload an image file"); return; }
    setFileName(file.name); setResized(false);
    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => { setOriginalImage(img); setWidth(img.width); setHeight(img.height); setOriginalAspect(img.width / img.height); toast.success("Image loaded!"); };
      img.src = event.target?.result as string;
    };
    reader.readAsDataURL(file);
  };

  const handleWidthChange = (newWidth: number) => { setWidth(newWidth); if (maintainAspect && originalAspect) setHeight(Math.round(newWidth / originalAspect)); };
  const handleHeightChange = (newHeight: number) => { setHeight(newHeight); if (maintainAspect && originalAspect) setWidth(Math.round(newHeight * originalAspect)); };

  const applyPreset = (preset: typeof PRESETS[0]) => {
    setWidth(preset.width);
    setHeight(preset.height);
    setMaintainAspect(false);
    toast.success(`Preset applied: ${preset.label}`);
  };

  const resizeImage = () => {
    if (!originalImage || !canvasRef.current) return;
    setLoading(true); setShowComplete(false);
    requestAnimationFrame(() => {
      const canvas = canvasRef.current!;
      canvas.width = width; canvas.height = height;
      const ctx = canvas.getContext("2d");
      if (!ctx) { setLoading(false); return; }
      ctx.drawImage(originalImage, 0, 0, width, height);
      setResized(true); setLoading(false); setShowComplete(true);
      setTimeout(() => setShowComplete(false), 1500);
      toast.success("Image resized!");
    });
  };

  const downloadResized = () => {
    if (!canvasRef.current) return;
    canvasRef.current.toBlob((blob) => {
      if (blob) {
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url; link.download = `resized_${fileName}`; link.click(); URL.revokeObjectURL(url);
        toast.success("Download started!");
      }
    }, "image/png");
  };

  const [gateAction, setGateAction] = useState<(() => void) | null>(null);
  const openGate = (action: () => void) => setGateAction(() => action);


  return (
    <>
      <Helmet>
        <title>{content.title}</title>
        <meta name="description" content={content.metaDescription} />
      </Helmet>
      <ProcessingOverlay isProcessing={loading} message="Resizing your image..." isComplete={showComplete} />
      <div className="max-w-3xl mx-auto space-y-6 animate-in">
        <div>
          <h1 className="text-3xl font-bold mb-2">{content.name}</h1>
          <p className="text-muted-foreground">{content.shortDescription}</p>
        </div>
        <AdPlaceholder slot="header" />

        <Card>
          <CardHeader><CardTitle>Upload Image</CardTitle><CardDescription>Select an image to resize</CardDescription></CardHeader>
          <CardContent>
            <label className="flex flex-col items-center justify-center w-full h-48 border-2 border-dashed rounded-lg cursor-pointer bg-muted/50 hover:bg-muted transition-colors">
              <Upload className="h-10 w-10 text-muted-foreground mb-3" />
              <p className="text-sm text-muted-foreground"><span className="font-semibold">Click to upload</span></p>
              <p className="text-xs text-muted-foreground">Any image format</p>
              <input type="file" className="hidden" accept="image/*" onChange={handleFileChange} />
            </label>
          </CardContent>
        </Card>

        {originalImage && (
          <>
            {/* Presets */}
            <Card>
              <CardHeader><CardTitle>Quick Presets</CardTitle><CardDescription>Select a common size</CardDescription></CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {PRESETS.map((p) => (
                    <Button key={p.label} variant="outline" size="sm" onClick={() => applyPreset(p)} className="text-xs h-auto py-2 px-3">
                      <div className="text-left">
                        <div className="font-medium">{p.label}</div>
                        <div className="text-muted-foreground">{p.width}×{p.height}px</div>
                      </div>
                    </Button>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader><CardTitle>Dimensions</CardTitle><CardDescription>Original: {originalImage.width} × {originalImage.height}px</CardDescription></CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center space-x-2 mb-4">
                  <Checkbox id="aspect" checked={maintainAspect} onCheckedChange={(checked) => setMaintainAspect(checked as boolean)} />
                  <Label htmlFor="aspect" className="cursor-pointer">Maintain aspect ratio</Label>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2"><Label htmlFor="width">Width (px)</Label><Input id="width" type="number" value={width} onChange={(e) => handleWidthChange(parseInt(e.target.value) || 0)} min={1} /></div>
                  <div className="space-y-2"><Label htmlFor="height">Height (px)</Label><Input id="height" type="number" value={height} onChange={(e) => handleHeightChange(parseInt(e.target.value) || 0)} min={1} /></div>
                </div>
                <Button onClick={resizeImage} className="w-full" disabled={loading}>Resize Image</Button>
              </CardContent>
            </Card>

            <Card>
              <CardHeader><CardTitle>Preview</CardTitle></CardHeader>
              <CardContent className="space-y-4">
                <div className="bg-muted/50 rounded-lg p-4 flex items-center justify-center min-h-[200px]">
                  <canvas ref={canvasRef} className="max-w-full h-auto border border-border" />
                </div>
                {resized && (
                  <Button onClick={() => openGate(downloadResized)} className="w-full animate-scale-in" size="lg"><Download className="h-4 w-4 mr-2" />Download Resized Image</Button>
                )}
              </CardContent>
            </Card>
          </>
        )}

        <ToolPageSections content={content} />

        <DownloadGate
          open={!!gateAction}
          onClose={() => setGateAction(null)}
          onConfirm={() => { gateAction?.(); setGateAction(null); }}
          fileName={fileName ? `resized_${fileName}` : "Resized image"}
        />
      </div>
    </>
  );
};

export default ImageResizer;
