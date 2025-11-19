import { useState, useEffect } from "react";
import { Helmet } from "react-helmet";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Copy, Link2, ExternalLink } from "lucide-react";
import { toast } from "sonner";
import { z } from "zod";

interface ShortURL {
  id: string;
  original: string;
  short: string;
  created: string;
}

const urlSchema = z.string()
  .url('Invalid URL format')
  .refine(url => {
    try {
      const parsed = new URL(url);
      return ['http:', 'https:'].includes(parsed.protocol);
    } catch {
      return false;
    }
  }, 'Only HTTP and HTTPS URLs are allowed');

const URLShortener = () => {
  const [url, setUrl] = useState("");
  const [shortUrls, setShortUrls] = useState<ShortURL[]>([]);

  useEffect(() => {
    const saved = localStorage.getItem("shortUrls");
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          setShortUrls(parsed);
        }
      } catch (e) {
        console.error('Failed to parse shortUrls from localStorage');
        localStorage.removeItem("shortUrls");
      }
    }
  }, []);

  const generateShortCode = () => {
    const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
    let code = "";
    for (let i = 0; i < 6; i++) {
      code += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return code;
  };

  const shortenURL = () => {
    const validation = urlSchema.safeParse(url);
    if (!validation.success) {
      toast.error(validation.error.errors[0].message);
      return;
    }

    const shortCode = generateShortCode();
    const shortUrl: ShortURL = {
      id: Date.now().toString(),
      original: url,
      short: `${window.location.origin}/s/${shortCode}`,
      created: new Date().toISOString(),
    };

    const updated = [shortUrl, ...shortUrls];
    setShortUrls(updated);
    localStorage.setItem("shortUrls", JSON.stringify(updated));
    setUrl("");
    toast.success("URL shortened!");
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast.success("Copied to clipboard!");
  };

  const deleteUrl = (id: string) => {
    const updated = shortUrls.filter((u) => u.id !== id);
    setShortUrls(updated);
    localStorage.setItem("shortUrls", JSON.stringify(updated));
    toast.success("URL deleted");
  };

  return (
    <>
      <Helmet>
        <title>URL Shortener - Create Short Links Free | All-in-One Tools Website</title>
        <meta name="description" content="Free URL shortener. Create short, shareable links. Track and manage your shortened URLs." />
      </Helmet>

      <div className="max-w-3xl mx-auto space-y-6 animate-in">
        <div>
          <h1 className="text-3xl font-bold mb-2">URL Shortener</h1>
          <p className="text-muted-foreground">Create short, shareable links</p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Shorten a URL</CardTitle>
            <CardDescription>Enter a long URL to create a shortened version</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="url">Long URL</Label>
              <Input
                id="url"
                placeholder="https://example.com/very/long/url/path"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                onKeyPress={(e) => e.key === "Enter" && shortenURL()}
              />
            </div>
            <Button onClick={shortenURL} className="w-full" size="lg">
              <Link2 className="h-4 w-4 mr-2" />
              Shorten URL
            </Button>
          </CardContent>
        </Card>

        {shortUrls.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle>Your Shortened URLs</CardTitle>
              <CardDescription>Stored locally in your browser</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {shortUrls.map((item) => (
                  <div
                    key={item.id}
                    className="p-4 border rounded-lg space-y-2 bg-card hover:bg-muted/50 transition-colors"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-primary break-all">{item.short}</p>
                        <p className="text-xs text-muted-foreground break-all mt-1">
                          → {item.original}
                        </p>
                        <p className="text-xs text-muted-foreground mt-1">
                          Created: {new Date(item.created).toLocaleDateString()}
                        </p>
                      </div>
                      <div className="flex gap-1 flex-shrink-0">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => copyToClipboard(item.short)}
                        >
                          <Copy className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => window.open(item.original, "_blank")}
                        >
                          <ExternalLink className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => deleteUrl(item.id)}
                          className="text-destructive hover:text-destructive"
                        >
                          ×
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        <div className="p-4 bg-muted/50 rounded-lg text-sm text-muted-foreground">
          <p className="font-medium mb-1">Note:</p>
          <p>
            This is a local URL shortener. Short URLs are stored in your browser and won't work on
            other devices. For production use, consider a server-based solution.
          </p>
        </div>
      </div>
    </>
  );
};

export default URLShortener;
