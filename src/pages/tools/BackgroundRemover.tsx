import { useState, useCallback } from "react";
import { Helmet } from "react-helmet";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Upload, Download, ImageIcon } from "lucide-react";
import { DownloadGate } from "@/components/DownloadGate";
import { toast } from "sonner";

import { ToolPageSections } from "@/components/ToolPageSections";
import { toolsContent } from "@/data/toolsData";
import { ProcessingOverlay } from "@/components/ProcessingOverlay";
import { UsageLimitReached } from "@/components/UsageLimitReached";
import { supabase } from "@/integrations/supabase/client";
import browserImageCompression from "browser-image-compression";

const content = toolsContent["background-remover"];

const DAILY_LIMIT = 3;
const STORAGE_KEY = "bg_remover_usage";

function getUsageToday(): number {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return 0;
    const data = JSON.parse(raw);
    const today = new Date().toDateString();
    if (data.date !== today) return 0;
    return data.count || 0;
  } catch {
    return 0;
  }
}

function incrementUsage() {
  const today = new Date().toDateString();
  const current = getUsageToday();
  localStorage.setItem(STORAGE_KEY, JSON.stringify({ date: today, count: current + 1 }));
}

const BackgroundRemover = () => {
  const [originalImage, setOriginalImage] = useState<string>("");
  const [processedImage, setProcessedImage] = useState<string>("");
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [fileName, setFileName] = useState("");
  const [showComplete, setShowComplete] = useState(false);
  const [showError, setShowError] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [usageCount, setUsageCount] = useState(getUsageToday());

  const remaining = DAILY_LIMIT - usageCount;
  const limitReached = remaining <= 0;

  const processFile = async (file: File) => {
    if (!file.type.startsWith("image/")) {
      toast.error("Please upload a valid image file (JPG, PNG, or WEBP)");
      return;
    }

    if (limitReached) {
      toast.error("Free limit reached. Try again tomorrow.");
      return;
    }

    setFileName(file.name);

    const reader = new FileReader();
    reader.onload = (event) => setOriginalImage(event.target?.result as string);
    reader.readAsDataURL(file);

    let processedFile = file;
    if (file.size > 4 * 1024 * 1024) {
      try {
        processedFile = await browserImageCompression(file, {
          maxSizeMB: 4,
          maxWidthOrHeight: 4000,
          useWebWorker: true,
        });
      } catch {
        // Use original if compression fails
      }
    }

    await removeBackground(processedFile);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) processFile(file);
  };

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) processFile(file);
  }, [limitReached]);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback(() => setIsDragging(false), []);

  const removeBackground = async (file: File) => {
    setLoading(true);
    setProgress(0);
    setShowComplete(false);
    setShowError(false);
    setProcessedImage("");

    const progressInterval = setInterval(() => {
      setProgress((prev) => Math.min(prev + 5, 90));
    }, 500);

    try {
      const formData = new FormData();
      formData.append("image_file", file);

      const { data, error } = await supabase.functions.invoke("remove-background", {
        body: formData,
      });

      clearInterval(progressInterval);

      if (error) throw new Error(error.message || "Failed to remove background");

      if (data?.rateLimited) {
        toast.error("Free limit reached. Try again tomorrow.");
        setLoading(false);
        setShowError(true);
        setTimeout(() => setShowError(false), 2000);
        return;
      }

      if (data?.error) throw new Error(data.error);

      setProgress(100);
      setProcessedImage(data.image);
      incrementUsage();
      setUsageCount(getUsageToday());
      setLoading(false);
      setShowComplete(true);
      setTimeout(() => setShowComplete(false), 1500);
      toast.success("Background removed successfully!");
    } catch (error: unknown) {
      clearInterval(progressInterval);
      console.error("Background removal error:", error);
      setLoading(false);
      setShowError(true);
      setTimeout(() => setShowError(false), 2000);
      const msg = error instanceof Error ? error.message : "Failed to remove background";
      toast.error(msg);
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


  return (
    <>
      <Helmet>
        <title>Free Background Remover Online – AI Powered | ToolsFlow</title>
        <meta name="description" content="Remove backgrounds from images instantly with AI-powered background remover. Upload JPG or PNG, get transparent PNG in seconds. Free, fast, and high-quality. No signup required. Powered by ToolsFlow." />
      </Helmet>

      <ProcessingOverlay
        isProcessing={loading}
        progress={progress}
        message="Removing background..."
        subMessage="AI is analyzing your image"
        isComplete={showComplete}
        isError={showError}
      />

      <div className="max-w-3xl mx-auto space-y-6 animate-in">
        <div>
          <h1 className="text-3xl font-bold mb-2">Free Background Remover Online</h1>
          <p className="text-muted-foreground">
            Remove image backgrounds instantly with AI. Upload your photo, get a transparent PNG in seconds.
          </p>
          <p className="text-sm font-medium mt-2">
            You have used {usageCount}/{DAILY_LIMIT} free uses today
          </p>
        </div>

        

        {limitReached ? (
          <UsageLimitReached toolName="Background Remover" />
        ) : (
          <Card>
            <CardHeader>
              <CardTitle>Upload Image</CardTitle>
              <CardDescription>Drag & drop or click to select an image (JPG, PNG, WEBP — max 12MB)</CardDescription>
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
                      <span className="font-semibold">{isDragging ? "Drop your image here" : "Click to upload or drag & drop"}</span>
                    </p>
                    <p className="text-xs text-muted-foreground">JPG, PNG, WEBP (max 12MB)</p>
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
        )}

        {(originalImage || processedImage) && !loading && !limitReached && (
          <div className="grid md:grid-cols-2 gap-6 animate-fade-in">
            {originalImage && (
              <Card>
                <CardHeader><CardTitle className="text-lg">Original</CardTitle></CardHeader>
                <CardContent>
                  <img src={originalImage} alt="Original uploaded image" className="w-full aspect-[4/3] object-contain rounded-lg border" loading="lazy" decoding="async" />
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
          Free tool • Limited daily usage • No signup required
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
