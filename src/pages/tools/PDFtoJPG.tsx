import { useState } from "react";
import { Helmet } from "react-helmet";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Upload, Download } from "lucide-react";
import { toast } from "sonner";
import { Progress } from "@/components/ui/progress";
import { z } from "zod";

const pdfUploadSchema = z.object({
  file: z.instanceof(File)
    .refine(f => f.size <= 10_000_000, 'File must be less than 10MB')
    .refine(f => f.type === 'application/pdf', 'File must be a PDF')
});

// Declare PDF.js types
declare global {
  interface Window {
    pdfjsLib: any;
  }
}

const PDFtoJPG = () => {
  const [pdfFile, setPdfFile] = useState<File | null>(null);
  const [images, setImages] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState(0);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const validation = pdfUploadSchema.safeParse({ file });
    if (!validation.success) {
      toast.error(validation.error.errors[0].message);
      e.target.value = '';
      return;
    }

    setPdfFile(file);
    setImages([]);
    await convertPDFToImages(file);
  };

  const convertPDFToImages = async (file: File) => {
    setLoading(true);
    setProgress(10);

    try {
      // Read the PDF file as array buffer
      const arrayBuffer = await file.arrayBuffer();
      setProgress(20);

      // Load the PDF document using PDF.js
      const pdf = await window.pdfjsLib.getDocument({ data: arrayBuffer }).promise;
      const numPages = pdf.numPages;
      setProgress(30);

      const convertedImages: string[] = [];
      
      // Convert each page to JPG
      for (let pageNum = 1; pageNum <= numPages; pageNum++) {
        const page = await pdf.getPage(pageNum);
        
        // Set up canvas for rendering
        const viewport = page.getViewport({ scale: 2.0 }); // 2x scale for better quality
        const canvas = document.createElement('canvas');
        const context = canvas.getContext('2d');
        
        canvas.width = viewport.width;
        canvas.height = viewport.height;

        // Render PDF page to canvas
        await page.render({
          canvasContext: context!,
          viewport: viewport
        }).promise;

        // Convert canvas to JPG data URL
        const imageDataUrl = canvas.toDataURL('image/jpeg', 0.95);
        convertedImages.push(imageDataUrl);

        // Update progress
        setProgress(30 + (pageNum / numPages) * 60);
      }

      setImages(convertedImages);
      setProgress(100);
      toast.success(`Successfully converted ${numPages} page(s) to JPG!`);
    } catch (error) {
      console.error("PDF conversion error:", error);
      toast.error("Failed to convert PDF. Please make sure the file is valid.");
    } finally {
      setLoading(false);
      setTimeout(() => setProgress(0), 500);
    }
  };

  const downloadImage = (imageUrl: string, index: number) => {
    const link = document.createElement("a");
    link.href = imageUrl;
    link.download = `page_${index + 1}.jpg`;
    link.click();
    toast.success(`Page ${index + 1} downloaded!`);
  };

  const downloadAll = () => {
    images.forEach((img, index) => {
      setTimeout(() => downloadImage(img, index), index * 100);
    });
    toast.success("Downloading all pages...");
  };

  return (
    <>
      <Helmet>
        <title>PDF to JPG Converter - Convert PDF Pages to Images | All-in-One Tools Website</title>
        <meta name="description" content="Free PDF to JPG converter. Convert PDF pages to high-quality JPG images. Download individual pages or all at once." />
      </Helmet>

      <div className="max-w-4xl mx-auto space-y-6 animate-in">
        <div>
          <h1 className="text-3xl font-bold mb-2">PDF to JPG Converter</h1>
          <p className="text-muted-foreground">Convert PDF pages to high-quality JPG images instantly in your browser</p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Upload PDF</CardTitle>
            <CardDescription>Select a PDF file to convert (max 10MB)</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-center w-full">
              <label className="flex flex-col items-center justify-center w-full h-48 border-2 border-dashed rounded-lg cursor-pointer bg-muted/50 hover:bg-muted transition-colors">
                <div className="flex flex-col items-center justify-center pt-5 pb-6">
                  <Upload className="h-10 w-10 text-muted-foreground mb-3" />
                  <p className="mb-2 text-sm text-muted-foreground">
                    <span className="font-semibold">Click to upload</span> or drag and drop
                  </p>
                  <p className="text-xs text-muted-foreground">PDF files only</p>
                </div>
                <input
                  type="file"
                  className="hidden"
                  accept="application/pdf"
                  onChange={handleFileChange}
                  disabled={loading}
                />
              </label>
            </div>
          </CardContent>
        </Card>

        {loading && (
          <Card>
            <CardHeader>
              <CardTitle>Converting...</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <Progress value={progress} />
                <p className="text-sm text-center text-muted-foreground">{progress}%</p>
              </div>
            </CardContent>
          </Card>
        )}

        {images.length > 0 && (
          <>
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>Converted Images ({images.length})</CardTitle>
                    <CardDescription>Click on an image to download</CardDescription>
                  </div>
                  <Button onClick={downloadAll} variant="secondary">
                    <Download className="h-4 w-4 mr-2" />
                    Download All
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {images.map((img, index) => (
                    <div
                      key={index}
                      className="relative group cursor-pointer"
                      onClick={() => downloadImage(img, index)}
                    >
                      <img
                        src={img}
                        alt={`Page ${index + 1}`}
                        className="w-full h-auto rounded-lg border shadow-sm group-hover:shadow-lg transition-shadow"
                      />
                      <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity rounded-lg flex items-center justify-center">
                        <div className="text-white text-center">
                          <Download className="h-8 w-8 mx-auto mb-2" />
                          <p className="text-sm font-medium">Download Page {index + 1}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

          </>
        )}
      </div>
    </>
  );
};

export default PDFtoJPG;
