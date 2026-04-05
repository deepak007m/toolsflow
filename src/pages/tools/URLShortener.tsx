import { useState, useEffect, useRef } from "react";
import { Helmet } from "react-helmet";
import QRCode from "qrcode";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Copy, Link2, ExternalLink, QrCode, MousePointer } from "lucide-react";
import { toast } from "sonner";
import { z } from "zod";
import { AdPlaceholder } from "@/components/AdPlaceholder";
import { ToolPageSections } from "@/components/ToolPageSections";
import { toolsContent } from "@/data/toolsData";

const content = toolsContent["url-shortener"];

interface ShortURL { id: string; original: string; short: string; created: string; clicks: number; }

const urlSchema = z.string().url('Invalid URL format').refine(url => {
  try { const parsed = new URL(url); return ['http:', 'https:'].includes(parsed.protocol); } catch { return false; }
}, 'Only HTTP and HTTPS URLs are allowed');

const URLShortener = () => {
  const [url, setUrl] = useState("");
  const [shortUrls, setShortUrls] = useState<ShortURL[]>([]);
  const [qrUrl, setQrUrl] = useState<string | null>(null);
  const qrCanvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const saved = localStorage.getItem("shortUrls");
    if (saved) {
      try { const parsed = JSON.parse(saved); if (Array.isArray(parsed)) setShortUrls(parsed); }
      catch { localStorage.removeItem("shortUrls"); }
    }
  }, []);

  const generateShortCode = () => {
    const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
    const randomValues = new Uint32Array(6);
    crypto.getRandomValues(randomValues);
    return Array.from(randomValues).map(v => chars[v % chars.length]).join('');
  };

  const shortenURL = () => {
    const validation = urlSchema.safeParse(url);
    if (!validation.success) { toast.error(validation.error.errors[0].message); return; }
    const shortCode = generateShortCode();
    const shortUrl: ShortURL = { id: Date.now().toString(), original: url, short: `${window.location.origin}/s/${shortCode}`, created: new Date().toISOString(), clicks: 0 };
    const updated = [shortUrl, ...shortUrls];
    setShortUrls(updated);
    localStorage.setItem("shortUrls", JSON.stringify(updated));
    setUrl("");
    toast.success("URL shortened!");
  };

  const copyToClipboard = (text: string) => { navigator.clipboard.writeText(text); toast.success("Copied to clipboard!"); };
  
  const trackClick = (id: string) => {
    const updated = shortUrls.map(u => u.id === id ? { ...u, clicks: u.clicks + 1 } : u);
    setShortUrls(updated);
    localStorage.setItem("shortUrls", JSON.stringify(updated));
  };

  const openOriginal = (item: ShortURL) => {
    trackClick(item.id);
    window.open(item.original, "_blank", "noopener,noreferrer");
  };

  const showQR = (shortUrl: string) => {
    setQrUrl(qrUrl === shortUrl ? null : shortUrl);
  };

  useEffect(() => {
    if (qrUrl && qrCanvasRef.current) {
      QRCode.toCanvas(qrCanvasRef.current, qrUrl, { width: 200, margin: 2 }, (err) => {
        if (err) toast.error("QR generation failed");
      });
    }
  }, [qrUrl]);

  const deleteUrl = (id: string) => { const updated = shortUrls.filter((u) => u.id !== id); setShortUrls(updated); localStorage.setItem("shortUrls", JSON.stringify(updated)); toast.success("URL deleted"); };

  return (
    <>
      <Helmet>
        <title>{content.title}</title>
        <meta name="description" content={content.metaDescription} />
      </Helmet>
      <div className="max-w-3xl mx-auto space-y-6 animate-in">
        <div>
          <h1 className="text-3xl font-bold mb-2">{content.name}</h1>
          <p className="text-muted-foreground">{content.shortDescription}</p>
        </div>
        <AdPlaceholder slot="header" />

        <Card>
          <CardHeader><CardTitle>Shorten a URL</CardTitle><CardDescription>Enter a long URL to create a shortened version</CardDescription></CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="url">Long URL</Label>
              <Input id="url" placeholder="https://example.com/very/long/url/path" value={url} onChange={(e) => setUrl(e.target.value)} onKeyPress={(e) => e.key === "Enter" && shortenURL()} />
            </div>
            <Button onClick={shortenURL} className="w-full" size="lg"><Link2 className="h-4 w-4 mr-2" />Shorten URL</Button>
          </CardContent>
        </Card>

        {shortUrls.length > 0 && (
          <Card>
            <CardHeader><CardTitle>Your Shortened URLs</CardTitle><CardDescription>Stored locally in your browser</CardDescription></CardHeader>
            <CardContent>
              <div className="space-y-4">
                {shortUrls.map((item) => (
                  <div key={item.id} className="p-4 border rounded-lg space-y-2 bg-card hover:bg-muted/50 transition-colors">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-primary break-all">{item.short}</p>
                        <p className="text-xs text-muted-foreground break-all mt-1">→ {item.original}</p>
                        <div className="flex items-center gap-3 mt-1">
                          <p className="text-xs text-muted-foreground">Created: {new Date(item.created).toLocaleDateString()}</p>
                          <p className="text-xs text-muted-foreground flex items-center gap-1"><MousePointer className="h-3 w-3" />{item.clicks} clicks</p>
                        </div>
                      </div>
                      <div className="flex gap-1 flex-shrink-0">
                        <Button variant="ghost" size="icon" onClick={() => copyToClipboard(item.short)} title="Copy"><Copy className="h-4 w-4" /></Button>
                        <Button variant="ghost" size="icon" onClick={() => showQR(item.short)} title="QR Code"><QrCode className="h-4 w-4" /></Button>
                        <Button variant="ghost" size="icon" onClick={() => openOriginal(item)} title="Open"><ExternalLink className="h-4 w-4" /></Button>
                        <Button variant="ghost" size="icon" onClick={() => deleteUrl(item.id)} className="text-destructive hover:text-destructive">×</Button>
                      </div>
                    </div>
                    {qrUrl === item.short && (
                      <div className="flex justify-center pt-2 animate-fade-in">
                        <div className="bg-white p-3 rounded-lg">
                          <canvas ref={qrCanvasRef} />
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        <div className="p-4 bg-muted/50 rounded-lg text-sm text-muted-foreground">
          <p className="font-medium mb-1">Note:</p>
          <p>This is a local URL shortener. Short URLs are stored in your browser and won't work on other devices.</p>
        </div>

        <ToolPageSections content={content} />
      </div>
    </>
  );
};

export default URLShortener;
