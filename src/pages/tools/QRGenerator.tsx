import { useState, useEffect, useRef } from "react";
import { Helmet } from "react-helmet";
import QRCode from "qrcode";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Download, Upload } from "lucide-react";
import { DownloadGate } from "@/components/DownloadGate";
import { toast } from "sonner";
import { AdPlaceholder } from "@/components/AdPlaceholder";
import { ToolPageSections } from "@/components/ToolPageSections";
import { toolsContent } from "@/data/toolsData";

const content = toolsContent["qr-generator"];

const QRGenerator = () => {
  const [text, setText] = useState("");
  const [qrDataURL, setQrDataURL] = useState("");
  const [fgColor, setFgColor] = useState("#000000");
  const [bgColor, setBgColor] = useState("#ffffff");
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [logoPreview, setLogoPreview] = useState("");
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (text && canvasRef.current) {
      QRCode.toCanvas(canvasRef.current, text, { width: 300, margin: 2, color: { dark: fgColor, light: bgColor } }, (error) => {
        if (error) { toast.error("Failed to generate QR code"); return; }
        // Draw logo on top if present
        if (logoPreview && canvasRef.current) {
          const canvas = canvasRef.current;
          const ctx = canvas.getContext("2d");
          if (ctx) {
            const img = new Image();
            img.onload = () => {
              const logoSize = canvas.width * 0.2;
              const x = (canvas.width - logoSize) / 2;
              const y = (canvas.height - logoSize) / 2;
              ctx.fillStyle = bgColor;
              ctx.fillRect(x - 4, y - 4, logoSize + 8, logoSize + 8);
              ctx.drawImage(img, x, y, logoSize, logoSize);
              setQrDataURL(canvas.toDataURL());
            };
            img.src = logoPreview;
          }
        } else {
          setQrDataURL(canvasRef.current?.toDataURL() || "");
        }
      });
    }
  }, [text, fgColor, bgColor, logoPreview]);

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setLogoFile(file);
    const reader = new FileReader();
    reader.onload = (ev) => setLogoPreview(ev.target?.result as string);
    reader.readAsDataURL(file);
  };

  const removeLogo = () => { setLogoFile(null); setLogoPreview(""); };

  const downloadQR = (format: "png" | "svg") => {
    if (format === "png" && qrDataURL) {
      const link = document.createElement("a");
      link.download = "qrcode.png";
      link.href = qrDataURL;
      link.click();
      toast.success("QR code downloaded as PNG!");
    } else if (format === "svg" && text) {
      QRCode.toString(text, { type: "svg", color: { dark: fgColor, light: bgColor }, margin: 2 }, (err, svg) => {
        if (err || !svg) { toast.error("SVG generation failed"); return; }
        const blob = new Blob([svg], { type: "image/svg+xml" });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.download = "qrcode.svg"; link.href = url; link.click();
        URL.revokeObjectURL(url);
        toast.success("QR code downloaded as SVG!");
      });
    }
  };

  const [gateAction, setGateAction] = useState<(() => void) | null>(null);
  const openGate = (action: () => void) => setGateAction(() => action);


  return (
    <>
      <Helmet>
        <title>{content.title}</title>
        <meta name="description" content={content.metaDescription} />
      </Helmet>
      <div className="max-w-2xl mx-auto space-y-6 animate-in">
        <div>
          <h1 className="text-3xl font-bold mb-2">{content.name}</h1>
          <p className="text-muted-foreground">{content.shortDescription}</p>
        </div>
        <AdPlaceholder slot="header" />

        <Card>
          <CardHeader>
            <CardTitle>Enter Content</CardTitle>
            <CardDescription>The text or URL you want to encode</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="qr-text">Text or URL</Label>
              <Input id="qr-text" placeholder="https://example.com or any text" value={text} onChange={(e) => setText(e.target.value)} />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>Customization</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Foreground Color</Label>
                <div className="flex gap-2 items-center">
                  <input type="color" value={fgColor} onChange={(e) => setFgColor(e.target.value)} className="w-10 h-10 rounded cursor-pointer border border-border" />
                  <Input value={fgColor} onChange={(e) => setFgColor(e.target.value)} className="font-mono text-sm" />
                </div>
              </div>
              <div className="space-y-2">
                <Label>Background Color</Label>
                <div className="flex gap-2 items-center">
                  <input type="color" value={bgColor} onChange={(e) => setBgColor(e.target.value)} className="w-10 h-10 rounded cursor-pointer border border-border" />
                  <Input value={bgColor} onChange={(e) => setBgColor(e.target.value)} className="font-mono text-sm" />
                </div>
              </div>
            </div>
            <div className="space-y-2">
              <Label>Logo (optional)</Label>
              <div className="flex gap-2 items-center">
                <label className="flex items-center gap-2 px-4 py-2 border border-dashed rounded-lg cursor-pointer hover:bg-muted/50 transition-colors text-sm">
                  <Upload className="h-4 w-4" />{logoFile ? logoFile.name : "Upload logo"}
                  <input type="file" className="hidden" accept="image/*" onChange={handleLogoUpload} />
                </label>
                {logoFile && <Button variant="ghost" size="sm" onClick={removeLogo}>Remove</Button>}
              </div>
            </div>
          </CardContent>
        </Card>

        {text && (
          <Card>
            <CardHeader><CardTitle>Your QR Code</CardTitle></CardHeader>
            <CardContent className="flex flex-col items-center space-y-4">
              <div className="p-4 rounded-lg" style={{ backgroundColor: bgColor }}><canvas ref={canvasRef} /></div>
              <div className="flex gap-2 w-full">
                <Button onClick={() => openGate(() => downloadQR("png"))} disabled={!qrDataURL} className="flex-1">
                  <Download className="h-4 w-4 mr-2" />Download PNG
                </Button>
                <Button onClick={() => openGate(() => downloadQR("svg"))} variant="secondary" className="flex-1">
                  <Download className="h-4 w-4 mr-2" />Download SVG
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        <ToolPageSections content={content} />

        <DownloadGate
          open={!!gateAction}
          onClose={() => setGateAction(null)}
          onConfirm={() => { gateAction?.(); setGateAction(null); }}
          fileName="QR code"
        />
      </div>
    </>
  );
};

export default QRGenerator;
