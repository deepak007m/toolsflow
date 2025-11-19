import { useState, useEffect, useRef } from "react";
import { Helmet } from "react-helmet";
import QRCode from "qrcode";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Download } from "lucide-react";
import { toast } from "sonner";

const QRGenerator = () => {
  const [text, setText] = useState("");
  const [qrDataURL, setQrDataURL] = useState("");
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (text && canvasRef.current) {
      QRCode.toCanvas(
        canvasRef.current,
        text,
        {
          width: 300,
          margin: 2,
          color: {
            dark: "#000000",
            light: "#ffffff",
          },
        },
        (error) => {
          if (error) {
            toast.error("Failed to generate QR code");
            console.error(error);
          } else {
            setQrDataURL(canvasRef.current?.toDataURL() || "");
          }
        }
      );
    }
  }, [text]);

  const downloadQR = () => {
    if (qrDataURL) {
      const link = document.createElement("a");
      link.download = "qrcode.png";
      link.href = qrDataURL;
      link.click();
      toast.success("QR code downloaded!");
    }
  };

  return (
    <>
      <Helmet>
        <title>QR Code Generator - Create Free QR Codes | All-in-One Tools Website</title>
        <meta name="description" content="Free QR code generator. Create QR codes for URLs, text, contact info, and more. Download in high quality PNG format." />
      </Helmet>

      <div className="max-w-2xl mx-auto space-y-6 animate-in">
        <div>
          <h1 className="text-3xl font-bold mb-2">QR Code Generator</h1>
          <p className="text-muted-foreground">Create QR codes for URLs, text, and more</p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Enter Content</CardTitle>
            <CardDescription>The text or URL you want to encode</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="qr-text">Text or URL</Label>
              <Input
                id="qr-text"
                placeholder="https://example.com or any text"
                value={text}
                onChange={(e) => setText(e.target.value)}
              />
            </div>
          </CardContent>
        </Card>

        {text && (
          <Card>
            <CardHeader>
              <CardTitle>Your QR Code</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col items-center space-y-4">
              <div className="bg-white p-4 rounded-lg">
                <canvas ref={canvasRef} />
              </div>
              <Button onClick={downloadQR} disabled={!qrDataURL}>
                <Download className="h-4 w-4 mr-2" />
                Download QR Code
              </Button>
            </CardContent>
          </Card>
        )}
      </div>
    </>
  );
};

export default QRGenerator;
