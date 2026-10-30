import { useState } from "react";
import { Helmet } from "react-helmet";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Upload, Download } from "lucide-react";
import { toast } from "sonner";
import { z } from "zod";
import { AdPlaceholder } from "@/components/AdPlaceholder";
import { ToolPageSections } from "@/components/ToolPageSections";
import { DownloadGate } from "@/components/DownloadGate";
import { toolsContent } from "@/data/toolsData";
import { ProcessingOverlay } from "@/components/ProcessingOverlay";

const content = toolsContent["pdf-to-jpg"];

const pdfUploadSchema = z.object({
  file: z.instanceof(File).refine(f => f.size <= 10_000_000, 'File must be less than 10MB').refine(f => f.type === 'application/pdf', 'File must be a PDF')
});

declare global { interface Window { pdfjsLib: any; } }

const PDFtoJPG = () => {
  const [pdfFile, setPdfFile] = useState<File | null>(null);
  const [images, setImages] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [showComplete, setShowComplete] = useState(false);
  const [showError, setShowError] = useState(false);
  const [gateAction, setGateAction] = useState<(() => void) | null>(null);
  const openGate = (action: () => void) => setGateAction(() => action);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const validation = pdfUploadSchema.safeParse({ file });
    if (!validation.success) { toast.error(validation.error.errors[0].message); e.target.value = ''; return; }
    setPdfFile(file); setImages([]);
    await convertPDFToImages(file);
  };

  const loadPdfJs = async () => {
    if (window.pdfjsLib) return;
    await new Promise<void>((resolve, reject) => {
      const script = document.createElement('script');
      script.src = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js';
      script.onload = () => {
        window.pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
        resolve();
      };
      script.onerror = reject;
      document.head.appendChild(script);
    });
  };

  const convertPDFToImages = async (file: File) => {
    setLoading(true); setProgress(10); setShowComplete(false); setShowError(false);
    try {
      await loadPdfJs(); setProgress(15);
      const arrayBuffer = await file.arrayBuffer(); setProgress(20);
      const pdf = await window.pdfjsLib.getDocument({ data: arrayBuffer }).promise;
      const numPages = pdf.numPages; setProgress(30);
      const convertedImages: string[] = [];
      for (let pageNum = 1; pageNum <= numPages; pageNum++) {
        const page = await pdf.getPage(pageNum);
        const viewport = page.getViewport({ scale: 2.0 });
        const canvas = document.createElement('canvas');
        const context = canvas.getContext('2d');
        canvas.width = viewport.width; canvas.height = viewport.height;
        await page.render({ canvasContext: context!, viewport }).promise;
        convertedImages.push(canvas.toDataURL('image/jpeg', 0.95));
        setProgress(30 + (pageNum / numPages) * 60);
      }
      setImages(convertedImages); setProgress(100);
      setLoading(false); setShowComplete(true);
      setTimeout(() => setShowComplete(false), 1500);
      toast.success(`Successfully converted ${numPages} page(s) to JPG!`);
    } catch (error) {
      console.error("PDF conversion error:", error);
      setLoading(false); setShowError(true);
      setTimeout(() => setShowError(false), 2000);
      toast.error("Failed to convert PDF.");
    }
  };

  const downloadImage = (imageUrl: string, index: number) => {
    const link = document.createElement("a"); link.href = imageUrl; link.download = `page_${index + 1}.jpg`; link.click();
    toast.success(`Page ${index + 1} downloaded!`);
  };

  const downloadAll = () => { images.forEach((img, index) => { setTimeout(() => downloadImage(img, index), index * 100); }); toast.success("Downloading all pages..."); };

  return (
    <>
      <Helmet>
        <title>{content.title}</title>
        <meta name="description" content={content.metaDescription} />
      </Helmet>

      <ProcessingOverlay isProcessing={loading} progress={progress} message="Converting your file..." subMessage="Extracting pages from your PDF" isComplete={showComplete} isError={showError} />

      <div className="max-w-4xl mx-auto space-y-6 animate-in">
        <div>
          <h1 className="text-3xl font-bold mb-2">{content.name}</h1>
          <p className="text-muted-foreground">{content.shortDescription}</p>
        </div>

        <AdPlaceholder slot="header" />

        <Card>
          <CardHeader><CardTitle>Upload PDF</CardTitle><CardDescription>Select a PDF file to convert (max 10MB)</CardDescription></CardHeader>
          <CardContent>
            <div className="flex items-center justify-center w-full">
              <label className="flex flex-col items-center justify-center w-full h-48 border-2 border-dashed rounded-lg cursor-pointer bg-muted/50 hover:bg-muted transition-colors">
                <div className="flex flex-col items-center justify-center pt-5 pb-6">
                  <Upload className="h-10 w-10 text-muted-foreground mb-3" />
                  <p className="mb-2 text-sm text-muted-foreground"><span className="font-semibold">Click to upload</span> or drag and drop</p>
                  <p className="text-xs text-muted-foreground">PDF files only</p>
                </div>
                <input type="file" className="hidden" accept="application/pdf" onChange={handleFileChange} disabled={loading} />
              </label>
            </div>
          </CardContent>
        </Card>

        {images.length > 0 && (
          <Card className="animate-fade-in">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div><CardTitle>Converted Images ({images.length})</CardTitle><CardDescription>Click on an image to download</CardDescription></div>
                <Button onClick={() => openGate(downloadAll)} variant="secondary" className="animate-scale-in"><Download className="h-4 w-4 mr-2" />Download All</Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {images.map((img, index) => (
                  <div key={index} className="relative group cursor-pointer animate-fade-in" style={{ animationDelay: `${index * 50}ms` }} onClick={() => openGate(() => downloadImage(img, index))}>
                    <img src={img} alt={`Page ${index + 1}`} className="w-full h-auto rounded-lg border shadow-sm group-hover:shadow-lg transition-shadow" />
                    <div className="absolute inset-0 bg-foreground/50 opacity-0 group-hover:opacity-100 transition-opacity rounded-lg flex items-center justify-center">
                      <div className="text-background text-center"><Download className="h-8 w-8 mx-auto mb-2" /><p className="text-sm font-medium">Download Page {index + 1}</p></div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        <ToolPageSections content={content} />

        <DownloadGate
          open={!!gateAction}
          onClose={() => setGateAction(null)}
          onConfirm={() => { gateAction?.(); setGateAction(null); }}
          fileName={`PDF pages (${images.length} JPG)`}
        />
      </div>
    </>
  );
};

export default PDFtoJPG;
