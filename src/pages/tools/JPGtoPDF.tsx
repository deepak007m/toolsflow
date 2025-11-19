import { useState } from "react";
import { Helmet } from "react-helmet";
import { jsPDF } from "jspdf";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Upload, Download, X } from "lucide-react";
import { toast } from "sonner";

interface ImageFile {
  file: File;
  url: string;
  id: string;
}

const JPGtoPDF = () => {
  const [images, setImages] = useState<ImageFile[]>([]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    
    const validFiles = files.filter((file) => file.type.startsWith("image/"));
    
    if (validFiles.length !== files.length) {
      toast.error("Some files were not images and were skipped");
    }

    const newImages = validFiles.map((file) => ({
      file,
      url: URL.createObjectURL(file),
      id: Date.now().toString() + Math.random(),
    }));

    setImages([...images, ...newImages]);
    toast.success(`${validFiles.length} image(s) added`);
  };

  const removeImage = (id: string) => {
    setImages(images.filter((img) => img.id !== id));
    toast.success("Image removed");
  };

  const convertToPDF = async () => {
    if (images.length === 0) {
      toast.error("Please add at least one image");
      return;
    }

    try {
      const pdf = new jsPDF();
      let isFirstPage = true;

      for (const image of images) {
        const img = new Image();
        img.src = image.url;
        
        await new Promise((resolve) => {
          img.onload = resolve;
        });

        const imgWidth = img.width;
        const imgHeight = img.height;
        
        // A4 dimensions in mm
        const pdfWidth = 210;
        const pdfHeight = 297;
        
        // Calculate scaling to fit image on page
        const ratio = Math.min(pdfWidth / imgWidth, pdfHeight / imgHeight);
        const scaledWidth = imgWidth * ratio;
        const scaledHeight = imgHeight * ratio;
        
        // Center the image
        const x = (pdfWidth - scaledWidth) / 2;
        const y = (pdfHeight - scaledHeight) / 2;

        if (!isFirstPage) {
          pdf.addPage();
        }
        isFirstPage = false;

        pdf.addImage(image.url, "JPEG", x, y, scaledWidth, scaledHeight);
      }

      pdf.save("converted-images.pdf");
      toast.success("PDF created and downloaded!");
    } catch (error) {
      console.error("PDF conversion error:", error);
      toast.error("Failed to create PDF");
    }
  };

  return (
    <>
      <Helmet>
        <title>JPG to PDF Converter - Convert Images to PDF | All-in-One Tools Website</title>
        <meta name="description" content="Free JPG to PDF converter. Convert multiple images to a single PDF file. Supports JPG, PNG, and other image formats." />
      </Helmet>

      <div className="max-w-3xl mx-auto space-y-6 animate-in">
        <div>
          <h1 className="text-3xl font-bold mb-2">JPG to PDF Converter</h1>
          <p className="text-muted-foreground">Convert multiple images into a single PDF file</p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Upload Images</CardTitle>
            <CardDescription>Select one or more images to convert</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-center w-full">
              <label className="flex flex-col items-center justify-center w-full h-48 border-2 border-dashed rounded-lg cursor-pointer bg-muted/50 hover:bg-muted transition-colors">
                <div className="flex flex-col items-center justify-center pt-5 pb-6">
                  <Upload className="h-10 w-10 text-muted-foreground mb-3" />
                  <p className="mb-2 text-sm text-muted-foreground">
                    <span className="font-semibold">Click to upload</span> or drag and drop
                  </p>
                  <p className="text-xs text-muted-foreground">
                    JPG, PNG, WEBP (Multiple files allowed)
                  </p>
                </div>
                <input
                  type="file"
                  className="hidden"
                  accept="image/*"
                  multiple
                  onChange={handleFileChange}
                />
              </label>
            </div>
          </CardContent>
        </Card>

        {images.length > 0 && (
          <>
            <Card>
              <CardHeader>
                <CardTitle>Images ({images.length})</CardTitle>
                <CardDescription>Images will be added to PDF in this order</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                  {images.map((image, index) => (
                    <div key={image.id} className="relative group">
                      <img
                        src={image.url}
                        alt={`Preview ${index + 1}`}
                        className="w-full h-32 object-cover rounded-lg border"
                      />
                      <Button
                        variant="destructive"
                        size="icon"
                        className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity"
                        onClick={() => removeImage(image.id)}
                      >
                        <X className="h-4 w-4" />
                      </Button>
                      <div className="absolute bottom-2 left-2 bg-background/80 px-2 py-1 rounded text-xs">
                        Page {index + 1}
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6">
                <Button onClick={convertToPDF} className="w-full" size="lg">
                  <Download className="h-4 w-4 mr-2" />
                  Convert to PDF
                </Button>
              </CardContent>
            </Card>
          </>
        )}
      </div>
    </>
  );
};

export default JPGtoPDF;
