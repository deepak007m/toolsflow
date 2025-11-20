import { useState, useRef } from "react";
import { Helmet } from "react-helmet";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Upload, Download } from "lucide-react";
import { toast } from "sonner";
import { Checkbox } from "@/components/ui/checkbox";
import { AdPlaceholder } from "@/components/AdPlaceholder";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";

const ImageResizer = () => {
  const [originalImage, setOriginalImage] = useState<HTMLImageElement | null>(null);
  const [width, setWidth] = useState(800);
  const [height, setHeight] = useState(600);
  const [maintainAspect, setMaintainAspect] = useState(true);
  const [originalAspect, setOriginalAspect] = useState(1);
  const [fileName, setFileName] = useState("");
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast.error("Please upload an image file");
      return;
    }

    setFileName(file.name);
    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        setOriginalImage(img);
        setWidth(img.width);
        setHeight(img.height);
        setOriginalAspect(img.width / img.height);
        toast.success("Image loaded!");
      };
      img.src = event.target?.result as string;
    };
    reader.readAsDataURL(file);
  };

  const handleWidthChange = (newWidth: number) => {
    setWidth(newWidth);
    if (maintainAspect && originalAspect) {
      setHeight(Math.round(newWidth / originalAspect));
    }
  };

  const handleHeightChange = (newHeight: number) => {
    setHeight(newHeight);
    if (maintainAspect && originalAspect) {
      setWidth(Math.round(newHeight * originalAspect));
    }
  };

  const resizeImage = () => {
    if (!originalImage || !canvasRef.current) return;

    const canvas = canvasRef.current;
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.drawImage(originalImage, 0, 0, width, height);
    toast.success("Image resized!");
  };

  const downloadResized = () => {
    if (!canvasRef.current) return;

    canvasRef.current.toBlob((blob) => {
      if (blob) {
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = `resized_${fileName}`;
        link.click();
        URL.revokeObjectURL(url);
        toast.success("Download started!");
      }
    }, "image/png");
  };

  return (
    <>
      <Helmet>
        <title>Image Resizer - Resize Images Online Free | All-in-One Tools Website</title>
        <meta name="description" content="Free online image resizer. Resize images to specific dimensions. Maintain aspect ratio or set custom width and height." />
      </Helmet>

      <div className="max-w-3xl mx-auto space-y-6 animate-in">
        <div>
          <h1 className="text-3xl font-bold mb-2">Image Resizer</h1>
          <p className="text-muted-foreground">Resize images to specific dimensions</p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Upload Image</CardTitle>
            <CardDescription>Select an image to resize</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-center w-full">
              <label className="flex flex-col items-center justify-center w-full h-48 border-2 border-dashed rounded-lg cursor-pointer bg-muted/50 hover:bg-muted transition-colors">
                <div className="flex flex-col items-center justify-center pt-5 pb-6">
                  <Upload className="h-10 w-10 text-muted-foreground mb-3" />
                  <p className="mb-2 text-sm text-muted-foreground">
                    <span className="font-semibold">Click to upload</span>
                  </p>
                  <p className="text-xs text-muted-foreground">Any image format</p>
                </div>
                <input
                  type="file"
                  className="hidden"
                  accept="image/*"
                  onChange={handleFileChange}
                />
              </label>
            </div>
          </CardContent>
        </Card>

        {originalImage && (
          <>
            <Card>
              <CardHeader>
                <CardTitle>Dimensions</CardTitle>
                <CardDescription>
                  Original: {originalImage.width} × {originalImage.height}px
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center space-x-2 mb-4">
                  <Checkbox
                    id="aspect"
                    checked={maintainAspect}
                    onCheckedChange={(checked) => setMaintainAspect(checked as boolean)}
                  />
                  <Label htmlFor="aspect" className="cursor-pointer">
                    Maintain aspect ratio
                  </Label>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="width">Width (px)</Label>
                    <Input
                      id="width"
                      type="number"
                      value={width}
                      onChange={(e) => handleWidthChange(parseInt(e.target.value) || 0)}
                      min={1}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="height">Height (px)</Label>
                    <Input
                      id="height"
                      type="number"
                      value={height}
                      onChange={(e) => handleHeightChange(parseInt(e.target.value) || 0)}
                      min={1}
                    />
                  </div>
                </div>

                <Button onClick={resizeImage} className="w-full">
                  Resize Image
                </Button>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Preview</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="bg-muted/50 rounded-lg p-4 flex items-center justify-center min-h-[200px]">
                  <canvas ref={canvasRef} className="max-w-full h-auto border border-border" />
                </div>
                <Button onClick={downloadResized} className="w-full" size="lg">
                  <Download className="h-4 w-4 mr-2" />
                  Download Resized Image
                </Button>
              </CardContent>
            </Card>
          </>
        )}

        {/* Ad Placement */}
        <AdPlaceholder slot="content" />

        {/* SEO Content Section */}
        <Card className="card-hover">
          <CardHeader>
            <CardTitle>About Image Resizer</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 text-muted-foreground">
            <p>
              Resize images to specific dimensions with our free online image resizer. Perfect for creating 
              thumbnails, preparing images for social media, or fitting images to specific size requirements.
            </p>
            <p>
              Our tool allows you to maintain aspect ratio or set custom dimensions. All resizing happens 
              directly in your browser for fast results and complete privacy.
            </p>
          </CardContent>
        </Card>

        {/* FAQ Section */}
        <Card className="card-hover">
          <CardHeader>
            <CardTitle>Frequently Asked Questions</CardTitle>
          </CardHeader>
          <CardContent>
            <Accordion type="single" collapsible className="w-full">
              <AccordionItem value="item-1">
                <AccordionTrigger>How do I maintain aspect ratio?</AccordionTrigger>
                <AccordionContent className="text-muted-foreground">
                  Check the "Maintain aspect ratio" checkbox. When enabled, changing the width will automatically 
                  adjust the height proportionally, and vice versa, preventing image distortion.
                </AccordionContent>
              </AccordionItem>
              <AccordionItem value="item-2">
                <AccordionTrigger>Can I make images larger?</AccordionTrigger>
                <AccordionContent className="text-muted-foreground">
                  Yes, you can increase image dimensions. However, keep in mind that enlarging images may reduce 
                  quality and sharpness. For best results, always start with the highest resolution image possible.
                </AccordionContent>
              </AccordionItem>
              <AccordionItem value="item-3">
                <AccordionTrigger>What formats are supported?</AccordionTrigger>
                <AccordionContent className="text-muted-foreground">
                  Our image resizer supports all common image formats including JPG, PNG, WEBP, GIF, and BMP. 
                  The output format is PNG to preserve quality.
                </AccordionContent>
              </AccordionItem>
              <AccordionItem value="item-4">
                <AccordionTrigger>Is there a size limit?</AccordionTrigger>
                <AccordionContent className="text-muted-foreground">
                  There's no strict file size limit, but very large images may take longer to process. For optimal 
                  performance, we recommend images under 10MB.
                </AccordionContent>
              </AccordionItem>
            </Accordion>
          </CardContent>
        </Card>

        {/* Ad Placement */}
        <AdPlaceholder slot="footer" />
      </div>
    </>
  );
};

export default ImageResizer;
