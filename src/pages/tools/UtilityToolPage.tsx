import { useMemo, useState } from "react";
import { Helmet } from "react-helmet";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Copy, CheckCircle, Download, TriangleAlert } from "lucide-react";
import { toast } from "sonner";

import { ToolPageSections } from "@/components/ToolPageSections";
import type { ToolContent } from "@/data/toolsData";
import { registryTools } from "@/data/toolRegistry";
import { textUtilityTools } from "@/data/utilityTools.text";

const stripHtml = (html: string) => {
  const el = document.createElement("div");
  el.innerHTML = html;
  return el.textContent || "";
};

export const UtilityToolPage = ({ slug }: { slug: string }) => {
  const def = textUtilityTools.find((t) => t.slug === slug)!;
  const [input, setInput] = useState("");
  const [output, setOutput] = useState("");
  const [copied, setCopied] = useState(false);
  const [opts, setOpts] = useState<Record<string, string>>(() =>
    Object.fromEntries((def.fields ?? []).map((f) => [f.name, f.defaultValue])),
  );

  const content: ToolContent = useMemo(
    () => ({
      slug: def.slug,
      name: def.name,
      title: def.seo.title,
      metaDescription: def.seo.metaDescription,
      shortDescription: def.seo.shortDescription,
      features: def.seo.features,
      description: def.seo.description,
      practicalGuide: def.seo.useCases.join(". ") + ".",
      howToUse: def.seo.howToUse,
      useCases: def.seo.useCases,
      faqs: def.seo.faqs,
      tips: def.seo.tips,
      relatedTools: registryTools
        .filter((t) => t.category === def.category && t.slug !== def.slug)
        .slice(0, 4)
        .map((t) => ({ name: t.name, path: t.path })),
    }),
    [def],
  );

  const run = (action: (typeof def.actions)[number]) => {
    if (def.inputMode === "text" && !input.trim()) {
      toast.error("Please enter some text first");
      return;
    }
    try {
      setOutput(action.run(input, opts));
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Something went wrong with that input");
    }
  };

  const copyText = def.htmlOutput ? stripHtml(output) : output;

  const copy = () => {
    if (!output) return;
    navigator.clipboard.writeText(copyText);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
    toast.success("Copied!");
  };

  const download = () => {
    if (!output) return;
    const ext = def.downloadExtension ?? "txt";
    const blob = new Blob([output], { type: ext === "html" ? "text/html" : "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${def.slug}.${ext}`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <>
      <Helmet>
        <title>{def.seo.title}</title>
        <meta name="description" content={def.seo.metaDescription} />
        <link rel="canonical" href={`https://toolsflow.deepakmahto.me${def.path}`} />
      </Helmet>
      <div className="max-w-4xl mx-auto space-y-6 animate-in">
        <div>
          <h1 className="text-3xl font-bold mb-2">{def.name}</h1>
          <p className="text-muted-foreground">{def.seo.shortDescription}</p>
        </div>

        {def.slug === "fake-credit-card-generator" && (
          <div className="flex gap-3 rounded-xl border border-amber-500/40 bg-amber-500/10 p-4 text-sm">
            <TriangleAlert className="h-5 w-5 shrink-0 text-amber-600" />
            <p>
              <strong>Test data only.</strong> These numbers are randomly generated, Luhn-valid test
              numbers for software testing. They are not real cards, hold no funds, and cannot be
              used for purchases.
            </p>
          </div>
        )}

        <Card>
          <CardHeader>
            <CardTitle>{def.inputMode === "none" ? "Options" : def.inputLabel ?? "Input"}</CardTitle>
            <CardDescription>
              Free, no sign-up — everything runs in your browser, nothing is uploaded.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {def.inputMode === "text" && (
              <Textarea
                placeholder={def.placeholder ?? "Enter your text here..."}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                className={`min-h-[180px] text-sm resize-y ${def.monospace ? "font-mono" : ""}`}
              />
            )}
            {def.fields && def.fields.length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {def.fields.map((field) => (
                  <div key={field.name} className="space-y-2">
                    <Label htmlFor={`${def.slug}-${field.name}`}>{field.label}</Label>
                    {field.type === "select" ? (
                      <select
                        id={`${def.slug}-${field.name}`}
                        value={opts[field.name] ?? field.defaultValue}
                        onChange={(e) => setOpts((o) => ({ ...o, [field.name]: e.target.value }))}
                        className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                      >
                        {field.options?.map((o) => (
                          <option key={o.value} value={o.value}>
                            {o.label}
                          </option>
                        ))}
                      </select>
                    ) : (
                      <Input
                        id={`${def.slug}-${field.name}`}
                        type={field.type}
                        placeholder={field.placeholder}
                        value={opts[field.name] ?? field.defaultValue}
                        onChange={(e) => setOpts((o) => ({ ...o, [field.name]: e.target.value }))}
                      />
                    )}
                  </div>
                ))}
              </div>
            )}
            <div className="flex flex-wrap gap-2">
              {def.actions.map((action) => (
                <Button
                  key={action.label}
                  onClick={() => run(action)}
                  variant={action.variant ?? "default"}
                  size="lg"
                  className="flex-1 min-w-[160px]"
                >
                  {action.label}
                </Button>
              ))}
            </div>
          </CardContent>
        </Card>

        {output && (
          <Card className="animate-fade-in">
            <CardHeader>
              <div className="flex items-center justify-between gap-2">
                <CardTitle>{def.outputLabel ?? "Output"}</CardTitle>
                <div className="flex gap-1">
                  <Button variant="ghost" size="sm" onClick={copy} aria-label="Copy output">
                    {copied ? <CheckCircle className="h-4 w-4 text-primary" /> : <Copy className="h-4 w-4" />}
                  </Button>
                  <Button variant="ghost" size="sm" onClick={download} aria-label="Download output">
                    <Download className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              {def.htmlOutput ? (
                <div
                  className="min-h-[180px] rounded-md border border-input bg-background px-3 py-2 text-base leading-relaxed"
                  dangerouslySetInnerHTML={{ __html: output }}
                />
              ) : (
                <Textarea
                  value={output}
                  readOnly
                  className={`min-h-[180px] text-sm resize-y ${def.monospace ? "font-mono" : ""}`}
                />
              )}
            </CardContent>
          </Card>
        )}

        <ToolPageSections content={content} />
      </div>
    </>
  );
};

export default UtilityToolPage;
