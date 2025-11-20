import { useState } from "react";
import { Helmet } from "react-helmet";
import imageCompression from "browser-image-compression";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Upload, Download } from "lucide-react";
import { toast } from "sonner";
import { Progress } from "@/components/ui/progress";
import { AdPlaceholder } from "@/components/AdPlaceholder";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";

const ImageCompressor = () => {
  const [originalFile, setOriginalFile] = useState<File | null>(null);
  const [compressedFile, setCompressedFile] = useState<Blob | null>(null);
  const [originalSize, setOriginalSize] = useState(0);
  const [compressedSize, setCompressedSize] = useState(0);
  const [quality, setQuality] = useState([80]);
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState(0);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast.error("Please upload an image file");
      return;
    }

    setOriginalFile(file);
    setOriginalSize(file.size);
    setCompressedFile(null);
    setProgress(0);

    // Auto-compress on upload
    await compressImage(file);
  };

  const compressImage = async (file: File) => {
    setLoading(true);
    setProgress(0);

    try {
      const options = {
        maxSizeMB: 10,
        maxWidthOrHeight: 4096,
        useWebWorker: true,
        quality: quality[0] / 100,
        onProgress: (p: number) => setProgress(p),
      };

      const compressed = await imageCompression(file, options);
      setCompressedFile(compressed);
      setCompressedSize(compressed.size);
      toast.success("Image compressed successfully!");
    } catch (error) {
      console.error("Compression error:", error);
      toast.error("Failed to compress image");
    } finally {
      setLoading(false);
    }
  };

  const downloadCompressed = () => {
    if (compressedFile && originalFile) {
      const url = URL.createObjectURL(compressedFile);
      const link = document.createElement("a");
      link.href = url;
      link.download = `compressed_${originalFile.name}`;
      link.click();
      URL.revokeObjectURL(url);
      toast.success("Download started!");
    }
  };

  const formatBytes = (bytes: number) => {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + " " + sizes[i];
  };

  const savingsPercent =
    originalSize && compressedSize
      ? Math.round(((originalSize - compressedSize) / originalSize) * 100)
      : 0;

  return (
    <>
      <Helmet>
        <title>Image Compressor - Reduce Image File Size | All-in-One Tools Website</title>
        <meta name="description" content="Free online image compressor. Reduce image file size without losing quality. Supports JPG, PNG, WEBP formats." />
      </Helmet>

      <div className="max-w-3xl mx-auto space-y-6 animate-in">
        <div>
          <h1 className="text-3xl font-bold mb-2">Image Compressor</h1>
          <p className="text-muted-foreground">Reduce image file size while maintaining quality</p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Upload Image</CardTitle>
            <CardDescription>Supports JPG, PNG, WEBP formats</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-center w-full">
              <label className="flex flex-col items-center justify-center w-full h-48 border-2 border-dashed rounded-lg cursor-pointer bg-muted/50 hover:bg-muted transition-colors">
                <div className="flex flex-col items-center justify-center pt-5 pb-6">
                  <Upload className="h-10 w-10 text-muted-foreground mb-3" />
                  <p className="mb-2 text-sm text-muted-foreground">
                    <span className="font-semibold">Click to upload</span> or drag and drop
                  </p>
                  <p className="text-xs text-muted-foreground">JPG, PNG, WEBP (MAX. 20MB)</p>
                </div>
                <input
                  type="file"
                  className="hidden"
                  accept="image/*"
                  onChange={handleFileChange}
                />
              </label>
            </div>

            {originalFile && (
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label>Quality: {quality[0]}%</Label>
                  <Slider
                    value={quality}
                    onValueChange={setQuality}
                    min={10}
                    max={100}
                    step={5}
                    disabled={loading}
                  />
                  <Button
                    onClick={() => compressImage(originalFile)}
                    disabled={loading}
                    className="w-full"
                  >
                    Re-compress with {quality[0]}% quality
                  </Button>
                </div>

                {loading && (
                  <div className="space-y-2">
                    <Label>Compressing... {progress}%</Label>
                    <Progress value={progress} />
                  </div>
                )}
              </div>
            )}
          </CardContent>
        </Card>

        {compressedFile && (
          <Card>
            <CardHeader>
              <CardTitle>Results</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <p className="text-sm text-muted-foreground">Original Size</p>
                  <p className="text-2xl font-bold">{formatBytes(originalSize)}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-sm text-muted-foreground">Compressed Size</p>
                  <p className="text-2xl font-bold text-secondary">{formatBytes(compressedSize)}</p>
                </div>
              </div>

              <div className="p-4 bg-secondary/10 rounded-lg">
                <p className="text-center text-lg">
                  <span className="font-bold text-secondary">{savingsPercent}%</span> size reduction
                </p>
              </div>

              <Button onClick={downloadCompressed} className="w-full" size="lg">
                <Download className="h-4 w-4 mr-2" />
                Download Compressed Image
              </Button>
            </CardContent>
          </Card>
        )}

        {/* Ad Placement */}
        <AdPlaceholder slot="content" />

        {/* SEO Content Section */}
        <Card className="card-hover">
          <CardHeader>
            <CardTitle>About Image Compressor</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 text-muted-foreground">
            <p>
              Reduce your image file sizes without sacrificing quality using our free online image compressor. 
              Perfect for optimizing images for web use, reducing storage space, or speeding up page load times.
            </p>
            <p>
              Our compressor uses advanced algorithms to intelligently reduce file size while maintaining visual 
              quality. All compression happens directly in your browser, ensuring your images remain private.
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
                <AccordionTrigger>How much can I compress my images?</AccordionTrigger>
                <AccordionContent className="text-muted-foreground">
                  Compression results vary depending on the original image format and quality settings. Typically, 
                  you can expect 30-70% file size reduction while maintaining excellent visual quality. Adjust the 
                  quality slider to find the perfect balance between file size and image quality.
                </AccordionContent>
              </AccordionItem>
              <AccordionItem value="item-2">
                <AccordionTrigger>Will compressing reduce image quality?</AccordionTrigger>
                <AccordionContent className="text-muted-foreground">
                  Some quality loss is inevitable with compression, but our tool uses advanced algorithms to minimize 
                  visible differences. At 80% quality, most users won't notice any degradation. You can adjust the 
                  quality slider to control the compression level.
                </AccordionContent>
              </AccordionItem>
              <AccordionItem value="item-3">
                <AccordionTrigger>What image formats are supported?</AccordionTrigger>
                <AccordionContent className="text-muted-foreground">
                  Our image compressor supports JPG, PNG, and WEBP formats. All common image formats from cameras, 
                  phones, and graphics software are compatible with our tool.
                </AccordionContent>
              </AccordionItem>
              <AccordionItem value="item-4">
                <AccordionTrigger>Is there a file size limit?</AccordionTrigger>
                <AccordionContent className="text-muted-foreground">
                  You can compress images up to 10MB in size. For larger files, consider using our Image Resizer 
                  tool first to reduce dimensions, or split the image into smaller sections.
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

export default ImageCompressor;
