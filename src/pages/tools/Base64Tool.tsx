import { useState } from "react";
import { Helmet } from "react-helmet";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Copy, CheckCircle, Lock, Unlock } from "lucide-react";
import { toast } from "sonner";
import { AdPlaceholder } from "@/components/AdPlaceholder";
import { ToolPageSections } from "@/components/ToolPageSections";
import { toolsContent } from "@/data/toolsData";

const content = toolsContent["base64-tool"];

const Base64Tool = () => {
  const [input, setInput] = useState("");
  const [output, setOutput] = useState("");
  const [copied, setCopied] = useState(false);

  const encode = () => {
    if (!input.trim()) { toast.error("Please enter text"); return; }
    try {
      setOutput(btoa(unescape(encodeURIComponent(input))));
      toast.success("Encoded to Base64!");
    } catch { toast.error("Encoding failed"); }
  };

  const decode = () => {
    if (!input.trim()) { toast.error("Please enter Base64 string"); return; }
    try {
      setOutput(decodeURIComponent(escape(atob(input.trim()))));
      toast.success("Decoded from Base64!");
    } catch { toast.error("Invalid Base64 string"); }
  };

  const copy = () => {
    if (!output) return;
    navigator.clipboard.writeText(output);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
    toast.success("Copied!");
  };

  return (
    <>
      <Helmet>
        <title>{content.title}</title>
        <meta name="description" content={content.metaDescription} />
      </Helmet>
      <div className="max-w-4xl mx-auto space-y-6 animate-in">
        <div>
          <h1 className="text-3xl font-bold mb-2">{content.name}</h1>
          <p className="text-muted-foreground">{content.shortDescription}</p>
        </div>
        <AdPlaceholder slot="header" />

        <Card>
          <CardHeader>
            <CardTitle>Input</CardTitle>
            <CardDescription>Enter text to encode or Base64 string to decode</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Textarea placeholder="Enter text or Base64 string..." value={input} onChange={(e) => setInput(e.target.value)} className="min-h-[180px] font-mono text-sm resize-y" />
            <div className="flex gap-2">
              <Button onClick={encode} className="flex-1" size="lg">
                <Lock className="h-4 w-4 mr-2" />Encode
              </Button>
              <Button onClick={decode} variant="secondary" className="flex-1" size="lg">
                <Unlock className="h-4 w-4 mr-2" />Decode
              </Button>
            </div>
          </CardContent>
        </Card>

        {output && (
          <Card className="animate-fade-in">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Output</CardTitle>
                <Button variant="ghost" size="sm" onClick={copy}>
                  {copied ? <CheckCircle className="h-4 w-4 text-primary" /> : <Copy className="h-4 w-4" />}
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <Textarea value={output} readOnly className="min-h-[180px] font-mono text-sm resize-y" />
            </CardContent>
          </Card>
        )}

        <ToolPageSections content={content} />
      </div>
    </>
  );
};

export default Base64Tool;
