import { useState } from "react";
import { Helmet } from "react-helmet";
import { jsPDF } from "jspdf";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Upload, Download, X } from "lucide-react";
import { toast } from "sonner";
import { AdPlaceholder } from "@/components/AdPlaceholder";
import { ToolPageSections } from "@/components/ToolPageSections";
import { DownloadGate } from "@/components/DownloadGate";
import { toolsContent } from "@/data/toolsData";
import { ProcessingOverlay } from "@/components/ProcessingOverlay";

const content = toolsContent["jpg-to-pdf"];

interface ImageFile { file: File; url: string; id: string; }

const JPGtoPDF = () => {
  const [images, setImages] = useState<ImageFile[]>([]);
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [showComplete, setShowComplete] = useState(false);
  const [showError, setShowError] = useState(false);
  const [pendingPdfUrl, setPendingPdfUrl] = useState<string | null>(null);
  const [gateAction, setGateAction] = useState<(() => void) | null>(null);
  const openGate = (action: () => void) => setGateAction(() => action);

  const downloadPdf = () => {
    if (!pendingPdfUrl) return;
    const link = document.createElement("a");
    link.href = pendingPdfUrl; link.download = "converted-images.pdf"; link.click();
    toast.success("Download started!");
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    const validFiles = files.filter((file) => file.type.startsWith("image/"));
    if (validFiles.length !== files.length) toast.error("Some files were not images and were skipped");
    const newImages = validFiles.map((file) => ({ file, url: URL.createObjectURL(file), id: Date.now().toString() + Math.random() }));
    setImages([...images, ...newImages]);
    toast.success(`${validFiles.length} image(s) added`);
  };

  const removeImage = (id: string) => { setImages(images.filter((img) => img.id !== id)); toast.success("Image removed"); };

  const convertToPDF = async () => {
    if (images.length === 0) { toast.error("Please add at least one image"); return; }
    setLoading(true); setProgress(0); setShowComplete(false); setShowError(false);
    try {
      const pdf = new jsPDF();
      let isFirstPage = true;
      for (let i = 0; i < images.length; i++) {
        const image = images[i];
        const img = new Image(); img.src = image.url;
        await new Promise((resolve) => { img.onload = resolve; });
        const pdfWidth = 210, pdfHeight = 297;
        const ratio = Math.min(pdfWidth / img.width, pdfHeight / img.height);
        const scaledWidth = img.width * ratio, scaledHeight = img.height * ratio;
        const x = (pdfWidth - scaledWidth) / 2, y = (pdfHeight - scaledHeight) / 2;
        if (!isFirstPage) pdf.addPage();
        isFirstPage = false;
        pdf.addImage(image.url, "JPEG", x, y, scaledWidth, scaledHeight);
        setProgress(Math.round(((i + 1) / images.length) * 100));
      }
      const blob = pdf.output("blob");
      const url = URL.createObjectURL(blob);
      setPendingPdfUrl(url);
      setLoading(false); setShowComplete(true);
      setTimeout(() => setShowComplete(false), 1500);
      openGate(downloadPdf);
      toast.success("PDF created! Your download is ready.");
    } catch (error) {
      console.error("PDF conversion error:", error);
      setLoading(false); setShowError(true);
      setTimeout(() => setShowError(false), 2000);
      toast.error("Failed to create PDF");
    }
  };

  return (
    <>
      <Helmet>
        <title>{content.title}</title>
        <meta name="description" content={content.metaDescription} />
      </Helmet>

      <ProcessingOverlay isProcessing={loading} progress={progress} message="Converting your file..." subMessage="Creating PDF from your images" isComplete={showComplete} isError={showError} />

      <div className="max-w-3xl mx-auto space-y-6 animate-in">
        <div>
          <h1 className="text-3xl font-bold mb-2">{content.name}</h1>
          <p className="text-muted-foreground">{content.shortDescription}</p>
        </div>

        <AdPlaceholder slot="header" />

        <Card>
          <CardHeader><CardTitle>Upload Images</CardTitle><CardDescription>Select one or more images to convert</CardDescription></CardHeader>
          <CardContent>
            <div className="flex items-center justify-center w-full">
              <label className="flex flex-col items-center justify-center w-full h-48 border-2 border-dashed rounded-lg cursor-pointer bg-muted/50 hover:bg-muted transition-colors">
                <div className="flex flex-col items-center justify-center pt-5 pb-6">
                  <Upload className="h-10 w-10 text-muted-foreground mb-3" />
                  <p className="mb-2 text-sm text-muted-foreground"><span className="font-semibold">Click to upload</span> or drag and drop</p>
                  <p className="text-xs text-muted-foreground">JPG, PNG, WEBP (Multiple files allowed)</p>
                </div>
                <input type="file" className="hidden" accept="image/*" multiple onChange={handleFileChange} disabled={loading} />
              </label>
            </div>
          </CardContent>
        </Card>

        {images.length > 0 && (
          <>
            <Card className="animate-fade-in">
              <CardHeader><CardTitle>Images ({images.length})</CardTitle><CardDescription>Images will be added to PDF in this order</CardDescription></CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                  {images.map((image, index) => (
                    <div key={image.id} className="relative group">
                      <img src={image.url} alt={`Preview ${index + 1}`} className="w-full h-32 object-cover rounded-lg border" />
                      <Button variant="destructive" size="icon" className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity" onClick={() => removeImage(image.id)}><X className="h-4 w-4" /></Button>
                      <div className="absolute bottom-2 left-2 bg-background/80 px-2 py-1 rounded text-xs">Page {index + 1}</div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <Button onClick={convertToPDF} className="w-full" size="lg" disabled={loading}><Download className="h-4 w-4 mr-2" />Convert to PDF</Button>
              </CardContent>
            </Card>
          </>
        )}

        <ToolPageSections content={content} />

        <DownloadGate
          open={!!gateAction}
          onClose={() => setGateAction(null)}
          onConfirm={() => { gateAction?.(); setGateAction(null); }}
          fileName="converted-images.pdf"
        />
      </div>
    </>
  );
};

export default JPGtoPDF;
