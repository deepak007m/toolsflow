import { useState } from "react";
import { Helmet } from "react-helmet";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Copy, CheckCircle, Code, Minimize2, Maximize2 } from "lucide-react";
import { toast } from "sonner";
import { AdPlaceholder } from "@/components/AdPlaceholder";
import { ToolPageSections } from "@/components/ToolPageSections";
import { toolsContent } from "@/data/toolsData";

const content = toolsContent["json-formatter"];

const JSONFormatter = () => {
  const [input, setInput] = useState("");
  const [output, setOutput] = useState("");
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  const format = () => {
    if (!input.trim()) { toast.error("Please enter JSON"); return; }
    try {
      const parsed = JSON.parse(input);
      setOutput(JSON.stringify(parsed, null, 2));
      setError("");
      toast.success("JSON formatted!");
    } catch (e: any) {
      setError(e.message);
      setOutput("");
      toast.error("Invalid JSON");
    }
  };

  const minify = () => {
    if (!input.trim()) { toast.error("Please enter JSON"); return; }
    try {
      const parsed = JSON.parse(input);
      setOutput(JSON.stringify(parsed));
      setError("");
      toast.success("JSON minified!");
    } catch (e: any) {
      setError(e.message);
      setOutput("");
      toast.error("Invalid JSON");
    }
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
            <CardTitle className="flex items-center gap-2"><Code className="h-5 w-5 text-primary" />Input JSON</CardTitle>
            <CardDescription>Paste your JSON data</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Textarea placeholder='{"key": "value"}' value={input} onChange={(e) => setInput(e.target.value)} className="min-h-[200px] font-mono text-sm resize-y" />
            {error && <p className="text-sm text-destructive">{error}</p>}
            <div className="flex gap-2">
              <Button onClick={format} className="flex-1" size="lg">
                <Maximize2 className="h-4 w-4 mr-2" />Format / Beautify
              </Button>
              <Button onClick={minify} variant="secondary" className="flex-1" size="lg">
                <Minimize2 className="h-4 w-4 mr-2" />Minify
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
              <Textarea value={output} readOnly className="min-h-[200px] font-mono text-sm resize-y" />
            </CardContent>
          </Card>
        )}

        <ToolPageSections content={content} />
      </div>
    </>
  );
};

export default JSONFormatter;
