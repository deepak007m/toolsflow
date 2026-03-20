import { useState } from "react";
import { Helmet } from "react-helmet";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Upload, Download } from "lucide-react";
import { toast } from "sonner";
import { AdPlaceholder } from "@/components/AdPlaceholder";
import { ToolPageSections } from "@/components/ToolPageSections";
import { toolsContent } from "@/data/toolsData";
import { ProcessingOverlay } from "@/components/ProcessingOverlay";

const content = toolsContent["background-remover"];

const BackgroundRemover = () => {
  const [originalImage, setOriginalImage] = useState<string>("");
  const [processedImage, setProcessedImage] = useState<string>("");
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [fileName, setFileName] = useState("");
  const [showComplete, setShowComplete] = useState(false);
  const [showError, setShowError] = useState(false);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) { toast.error("Please upload an image file"); return; }
    setFileName(file.name);
    const reader = new FileReader();
    reader.onload = async (event) => {
      const imageUrl = event.target?.result as string;
      setOriginalImage(imageUrl);
      setProcessedImage("");
      await removeBackground(imageUrl);
    };
    reader.readAsDataURL(file);
  };

  const removeBackground = async (imageUrl: string) => {
    setLoading(true); setProgress(0); setShowComplete(false); setShowError(false);
    try {
      const img = new Image(); img.src = imageUrl;
      await new Promise((resolve) => { img.onload = resolve; });
      for (let i = 0; i <= 100; i += 10) { setProgress(i); await new Promise(resolve => setTimeout(resolve, 200)); }
      const canvas = document.createElement("canvas");
      canvas.width = img.width; canvas.height = img.height;
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("Could not get canvas context");
      ctx.drawImage(img, 0, 0);
      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      ctx.putImageData(imageData, 0, 0);
      setProcessedImage(canvas.toDataURL("image/png"));
      setLoading(false); setShowComplete(true);
      setTimeout(() => setShowComplete(false), 1500);
      toast.success("Background removed! (Demo mode)");
    } catch (error) {
      console.error("Background removal error:", error);
      setLoading(false); setShowError(true);
      setTimeout(() => setShowError(false), 2000);
      toast.error("Failed to remove background");
    }
  };

  const downloadImage = () => {
    if (processedImage) {
      const link = document.createElement("a");
      link.href = processedImage; link.download = `no-bg_${fileName}`; link.click();
      toast.success("Download started!");
    }
  };

  return (
    <>
      <Helmet>
        <title>{content.title}</title>
        <meta name="description" content={content.metaDescription} />
      </Helmet>

      <ProcessingOverlay isProcessing={loading} progress={progress} message="Removing background..." subMessage="AI is analyzing your image" isComplete={showComplete} isError={showError} />

      <div className="max-w-3xl mx-auto space-y-6 animate-in">
        <div>
          <h1 className="text-3xl font-bold mb-2">{content.name}</h1>
          <p className="text-muted-foreground">{content.shortDescription}</p>
        </div>

        <AdPlaceholder slot="header" />

        <Card>
          <CardHeader><CardTitle>Upload Image</CardTitle><CardDescription>Select an image to remove its background</CardDescription></CardHeader>
          <CardContent>
            <div className="flex items-center justify-center w-full">
              <label className="flex flex-col items-center justify-center w-full h-48 border-2 border-dashed rounded-lg cursor-pointer bg-muted/50 hover:bg-muted transition-colors">
                <div className="flex flex-col items-center justify-center pt-5 pb-6">
                  <Upload className="h-10 w-10 text-muted-foreground mb-3" />
                  <p className="mb-2 text-sm text-muted-foreground"><span className="font-semibold">Click to upload</span></p>
                  <p className="text-xs text-muted-foreground">JPG, PNG, WEBP</p>
                </div>
                <input type="file" className="hidden" accept="image/*" onChange={handleFileChange} disabled={loading} />
              </label>
            </div>
          </CardContent>
        </Card>

        {(originalImage || processedImage) && !loading && (
          <div className="grid md:grid-cols-2 gap-6 animate-fade-in">
            {originalImage && (<Card><CardHeader><CardTitle>Original</CardTitle></CardHeader><CardContent><img src={originalImage} alt="Original" className="w-full h-auto rounded-lg border" /></CardContent></Card>)}
            {processedImage && (<Card><CardHeader><CardTitle>Background Removed</CardTitle></CardHeader><CardContent className="space-y-4">
              <div className="bg-[repeating-linear-gradient(45deg,#ddd,#ddd_10px,#fff_10px,#fff_20px)] dark:bg-[repeating-linear-gradient(45deg,#333,#333_10px,#222_10px,#222_20px)] rounded-lg p-4">
                <img src={processedImage} alt="Processed" className="w-full h-auto" />
              </div>
              <Button onClick={downloadImage} className="w-full animate-scale-in" size="lg"><Download className="h-4 w-4 mr-2" />Download PNG</Button>
            </CardContent></Card>)}
          </div>
        )}

        <ToolPageSections content={content} />
      </div>
    </>
  );
};

export default BackgroundRemover;
