import { useRef, useState } from "react";
import { Helmet } from "react-helmet";
import { PDFDict, PDFDocument, PDFName } from "pdf-lib";
import { jsPDF } from "jspdf";
import { z } from "zod";
import { ArrowRight, Download, FileText, RotateCcw, Upload } from "lucide-react";
import { Link } from "react-router-dom";
import { toast } from "sonner";
import { DownloadGate } from "@/components/DownloadGate";
import { ProcessingOverlay } from "@/components/ProcessingOverlay";
import { ToolPageSections } from "@/components/ToolPageSections";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { toolsContent } from "@/data/toolsData";

const content = toolsContent["pdf-compressor"];
const MAX_FILE_SIZE = 10_000_000;

const pdfUploadSchema = z.object({
  file: z.instanceof(File)
    .refine((file) => file.size <= MAX_FILE_SIZE, "File must be less than 10MB")
    .refine((file) => file.type === "application/pdf", "File must be a PDF"),
});

const COMPRESSION_LEVELS = {
  low: { label: "Low", description: "Best quality", dpi: 150, jpegQuality: 0.8 },
  medium: { label: "Medium", description: "Balanced size and quality", dpi: 120, jpegQuality: 0.7 },
  high: { label: "High", description: "Smallest file", dpi: 100, jpegQuality: 0.55 },
} as const;

type CompressionLevel = keyof typeof COMPRESSION_LEVELS;

interface PdfJsViewport {
  width: number;
  height: number;
}

interface PdfJsPage {
  getViewport: (options: { scale: number }) => PdfJsViewport;
  render: (options: { canvasContext: CanvasRenderingContext2D; viewport: PdfJsViewport }) => { promise: Promise<void> };
  cleanup: () => void;
}

interface PdfJsDocument {
  numPages: number;
  getPage: (pageNumber: number) => Promise<PdfJsPage>;
  destroy: () => Promise<void>;
}

interface PdfJsLibrary {
  GlobalWorkerOptions: { workerSrc: string };
  getDocument: (options: { data: ArrayBuffer }) => { promise: Promise<PdfJsDocument> };
}

const formatBytes = (bytes: number) => {
  if (bytes < 1024) return `${bytes} Bytes`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
};

const getPdfJs = () => (window as unknown as { pdfjsLib?: PdfJsLibrary }).pdfjsLib;

const loadPdfJs = async () => {
  if (getPdfJs()) return;
  await new Promise<void>((resolve, reject) => {
    const script = document.createElement("script");
    script.src = "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js";
    script.onload = () => {
      const pdfjsLib = getPdfJs();
      if (!pdfjsLib) {
        reject(new Error("PDF rendering library could not be loaded."));
        return;
      }
      pdfjsLib.GlobalWorkerOptions.workerSrc =
        "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js";
      resolve();
    };
    script.onerror = () => reject(new Error("PDF rendering library could not be loaded."));
    document.head.appendChild(script);
  });
};

const stripMetadata = (document: PDFDocument) => {
  const infoReference = document.context.trailerInfo.Info;
  if (infoReference) {
    const info = document.context.lookup(infoReference, PDFDict);
    for (const key of info.keys()) info.delete(key);
  }
  document.catalog.delete(PDFName.of("Metadata"));
};

const renderCompressedPdf = async (
  file: File,
  level: CompressionLevel,
  onProgress: (progress: number) => void,
) => {
  await loadPdfJs();
  const pdfjsLib = getPdfJs();
  if (!pdfjsLib) throw new Error("PDF rendering library could not be loaded.");
  const source = await pdfjsLib.getDocument({ data: await file.arrayBuffer() }).promise;
  const settings = COMPRESSION_LEVELS[level];
  let output: jsPDF | null = null;

  try {
    for (let pageNumber = 1; pageNumber <= source.numPages; pageNumber += 1) {
      const page = await source.getPage(pageNumber);
      const scale = settings.dpi / 72;
      const viewport = page.getViewport({ scale });
      const canvas = document.createElement("canvas");
      const context = canvas.getContext("2d");
      if (!context) throw new Error("Could not prepare a canvas to render this PDF.");
      canvas.width = viewport.width;
      canvas.height = viewport.height;
      await page.render({ canvasContext: context, viewport }).promise;

      const width = viewport.width / scale;
      const height = viewport.height / scale;
      if (!output) {
        output = new jsPDF({
          unit: "pt",
          format: [width, height],
          orientation: width > height ? "landscape" : "portrait",
          compress: true,
        });
      } else {
        output.addPage([width, height], width > height ? "landscape" : "portrait");
      }
      output.addImage(canvas.toDataURL("image/jpeg", settings.jpegQuality), "JPEG", 0, 0, width, height);
      canvas.width = 0;
      canvas.height = 0;
      page.cleanup();
      onProgress(20 + Math.round((pageNumber / source.numPages) * 70));
    }

    if (!output) throw new Error("This PDF does not contain any pages.");
    return new Blob([output.output("arraybuffer")], { type: "application/pdf" });
  } finally {
    await source.destroy();
  }
};

const PDFCompressor = () => {
  const [pdfFile, setPdfFile] = useState<File | null>(null);
  const [compressedFile, setCompressedFile] = useState<Blob | null>(null);
  const [level, setLevel] = useState<CompressionLevel>("medium");
  const [progress, setProgress] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [renderWarning, setRenderWarning] = useState("");
  const [gateAction, setGateAction] = useState<(() => void) | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFile = (file?: File) => {
    if (!file) return;
    const validation = pdfUploadSchema.safeParse({ file });
    if (!validation.success) {
      const message = validation.error.errors[0].message;
      setError(message);
      toast.error(message);
      return;
    }
    setPdfFile(file);
    setCompressedFile(null);
    setError("");
    setRenderWarning("");
    setProgress(0);
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    handleFile(event.target.files?.[0]);
    event.target.value = "";
  };

  const reset = () => {
    setPdfFile(null);
    setCompressedFile(null);
    setError("");
    setRenderWarning("");
    setProgress(0);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const compress = async () => {
    if (!pdfFile) return;
    setLoading(true);
    setError("");
    setRenderWarning("");
    setProgress(5);

    try {
      const pdfDocument = await PDFDocument.load(await pdfFile.arrayBuffer());
      stripMetadata(pdfDocument);
      const optimizedBytes = await pdfDocument.save({ useObjectStreams: true });
      const optimizedCopy = new Blob([optimizedBytes], { type: "application/pdf" });
      setProgress(20);

      let smallest = pdfFile.size <= optimizedCopy.size
        ? new Blob([pdfFile], { type: "application/pdf" })
        : optimizedCopy;

      try {
        const renderedCopy = await renderCompressedPdf(pdfFile, level, setProgress);
        if (renderedCopy.size < smallest.size) smallest = renderedCopy;
      } catch (renderError) {
        console.warn("Page-based PDF compression was unavailable:", renderError);
        setRenderWarning("Page-based compression could not be completed, so only PDF metadata and structure were optimized.");
      }

      setCompressedFile(smallest);
      setProgress(100);
      if (smallest.size < pdfFile.size) {
        const reduction = Math.round(((pdfFile.size - smallest.size) / pdfFile.size) * 100);
        toast.success(`PDF compressed by ${reduction}%.`);
      } else {
        toast.info("This PDF could not be made smaller. The original size was preserved.");
      }
    } catch (compressionError) {
      console.error("PDF compression error:", compressionError);
      const message = "Could not compress this PDF. Check that it is not damaged or password-protected, then try again.";
      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  const download = () => {
    if (!compressedFile || !pdfFile) return;
    const baseName = pdfFile.name.replace(/\.pdf$/i, "");
    const url = URL.createObjectURL(compressedFile);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${baseName}_compressed.pdf`;
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const savingsPercent = pdfFile && compressedFile
    ? Math.max(0, Math.round(((pdfFile.size - compressedFile.size) / pdfFile.size) * 100))
    : 0;

  return (
    <>
      <Helmet>
        <title>{content.title}</title>
        <meta name="description" content={content.metaDescription} />
      </Helmet>

      <ProcessingOverlay
        isProcessing={loading}
        progress={progress}
        message="Compressing your PDF..."
        subMessage="Optimizing the document and comparing output sizes"
        isComplete={false}
        isError={false}
      />

      <div className="max-w-4xl mx-auto space-y-6 animate-in">
        <div>
          <h1 className="text-3xl font-bold mb-2">{content.name}</h1>
          <p className="text-muted-foreground">{content.shortDescription}</p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><Upload className="h-5 w-5 text-primary" />Upload PDF</CardTitle>
            <CardDescription>Select a PDF file up to 10 MB. No account or sign-up is needed.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div
              className="flex flex-col items-center justify-center w-full h-48 border-2 border-dashed rounded-lg cursor-pointer bg-muted/30 hover:bg-muted/50 hover:border-primary/50 transition-colors"
              onClick={() => fileInputRef.current?.click()}
              onDragOver={(event) => event.preventDefault()}
              onDrop={(event) => {
                event.preventDefault();
                handleFile(event.dataTransfer.files[0]);
              }}
              role="button"
              tabIndex={0}
              onKeyDown={(event) => {
                if (event.key === "Enter" || event.key === " ") fileInputRef.current?.click();
              }}
            >
              <Upload className="h-10 w-10 text-muted-foreground mb-3" />
              <p className="mb-1 text-sm text-muted-foreground"><span className="font-semibold text-foreground">Click to upload</span> or drag and drop</p>
              <p className="text-xs text-muted-foreground">PDF only · maximum 10 MB</p>
              <input
                ref={fileInputRef}
                type="file"
                className="hidden"
                accept="application/pdf"
                onChange={handleFileChange}
                disabled={loading}
              />
            </div>

            {error && <p role="alert" className="text-sm text-destructive">{error}</p>}

            {pdfFile && (
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border p-3">
                <div className="flex min-w-0 items-center gap-2">
                  <FileText className="h-5 w-5 shrink-0 text-primary" />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">{pdfFile.name}</p>
                    <p className="text-xs text-muted-foreground">{formatBytes(pdfFile.size)}</p>
                  </div>
                </div>
                <Button variant="outline" size="sm" onClick={reset} disabled={loading}>
                  <RotateCcw className="mr-2 h-4 w-4" />Replace file
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        {pdfFile && (
          <Card>
            <CardHeader>
              <CardTitle>Choose compression level</CardTitle>
              <CardDescription>Stronger compression converts pages to images, so review readability before sharing.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {(Object.entries(COMPRESSION_LEVELS) as [CompressionLevel, typeof COMPRESSION_LEVELS[CompressionLevel]][]).map(([key, option]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => {
                      setLevel(key);
                      setCompressedFile(null);
                      setRenderWarning("");
                    }}
                    disabled={loading}
                    aria-pressed={level === key}
                    className={`p-4 rounded-lg border-2 text-left transition-all disabled:opacity-50 ${level === key ? "border-primary bg-primary/10" : "border-border hover:border-primary/40"}`}
                  >
                    <span className="block font-medium text-sm">{option.label}</span>
                    <span className="mt-1 block text-xs text-muted-foreground">{option.description}</span>
                  </button>
                ))}
              </div>
              {loading && (
                <div className="space-y-2" aria-live="polite">
                  <div className="flex justify-between text-sm"><span>Compressing…</span><span>{progress}%</span></div>
                  <Progress value={progress} />
                </div>
              )}
              <Button className="w-full" size="lg" onClick={compress} disabled={loading}>
                {loading ? "Compressing PDF…" : "Compress PDF"}
              </Button>
            </CardContent>
          </Card>
        )}

        {compressedFile && pdfFile && !loading && (
          <Card className="animate-fade-in">
            <CardHeader>
              <CardTitle>Compression results</CardTitle>
              <CardDescription>{renderWarning || "Compare the file sizes before downloading."}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-center">
                <div className="p-3 rounded-lg bg-muted/50"><p className="text-xs text-muted-foreground">Original size</p><p className="text-lg font-bold">{formatBytes(pdfFile.size)}</p></div>
                <div className="p-3 rounded-lg bg-muted/50"><p className="text-xs text-muted-foreground">Compressed size</p><p className="text-lg font-bold text-secondary">{formatBytes(compressedFile.size)}</p></div>
                <div className="p-3 rounded-lg bg-primary/10"><p className="text-xs text-muted-foreground">Saved</p><p className="text-lg font-bold text-primary">{savingsPercent}%</p></div>
              </div>
              {compressedFile.size === pdfFile.size && (
                <p className="text-sm text-muted-foreground">No smaller version was found, so the original-size PDF is preserved.</p>
              )}
              <Button className="w-full" size="lg" onClick={() => setGateAction(() => download)}>
                <Download className="mr-2 h-4 w-4" />Download compressed PDF
              </Button>
            </CardContent>
          </Card>
        )}

        <p className="text-sm text-muted-foreground text-center">
          Your PDF is processed locally and never leaves your browser.{" "}
          <Link className="text-primary hover:underline" to="/guides/how-to-compress-pdf-online-for-free">
            Read our PDF compression guide <ArrowRight className="inline h-4 w-4" />
          </Link>
        </p>

        <ToolPageSections content={content} />

        <DownloadGate
          open={!!gateAction}
          onClose={() => setGateAction(null)}
          onConfirm={() => { gateAction?.(); setGateAction(null); }}
          fileName={pdfFile ? `${pdfFile.name.replace(/\.pdf$/i, "")}_compressed.pdf` : "Compressed PDF"}
        />
      </div>
    </>
  );
};

export default PDFCompressor;
