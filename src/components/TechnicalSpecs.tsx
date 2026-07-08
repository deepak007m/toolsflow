import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Zap, ShieldCheck, Infinity as InfinityIcon, CheckCircle2 } from "lucide-react";

interface TechnicalSpecsProps {
  toolName: string;
}

export const TechnicalSpecs = ({ toolName }: TechnicalSpecsProps) => {
  return (
    <div className="space-y-6">
      {/* 3-column feature grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="rounded-xl border border-border bg-card p-5 shadow-card">
          <div className="w-10 h-10 rounded-lg bg-muted flex items-center justify-center mb-3">
            <Zap className="h-5 w-5 text-foreground" />
          </div>
          <h3 className="font-semibold mb-1">Zero Latency</h3>
          <p className="text-sm text-muted-foreground leading-relaxed">
            Processing happens instantly on your device — no upload wait, no server queue, no round trips.
          </p>
        </div>
        <div className="rounded-xl border border-border bg-card p-5 shadow-card">
          <div className="w-10 h-10 rounded-lg bg-muted flex items-center justify-center mb-3">
            <ShieldCheck className="h-5 w-5 text-foreground" />
          </div>
          <h3 className="font-semibold mb-1">100% Client Privacy</h3>
          <p className="text-sm text-muted-foreground leading-relaxed">
            Your files and text never leave the browser. Nothing is uploaded, logged, or retained anywhere.
          </p>
        </div>
        <div className="rounded-xl border border-border bg-card p-5 shadow-card">
          <div className="w-10 h-10 rounded-lg bg-muted flex items-center justify-center mb-3">
            <InfinityIcon className="h-5 w-5 text-foreground" />
          </div>
          <h3 className="font-semibold mb-1">Unlimited Free Conversions</h3>
          <p className="text-sm text-muted-foreground leading-relaxed">
            No daily caps, no signup gate, no watermark. Use {toolName} as often as you need — forever free.
          </p>
        </div>
      </div>

      {/* 3-step guide */}
      <Card className="card-hover">
        <CardHeader>
          <CardTitle className="text-xl">
            <h2>How to Use {toolName} Safely & Efficiently</h2>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ol className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {[
              {
                n: "01",
                t: "Prepare your input",
                d: `Have the file or text ready that you want to process with ${toolName}. Because everything runs locally, even large or sensitive inputs are safe to load directly.`,
              },
              {
                n: "02",
                t: "Run the tool",
                d: `Click the primary action button — ${toolName} will process the input in-browser using optimized JavaScript, WebAssembly, and Canvas APIs on your device.`,
              },
              {
                n: "03",
                t: "Download or copy the result",
                d: `Save the output immediately. Once you leave the page, nothing is retained — no cache, no logs, no server-side copy exists anywhere.`,
              },
            ].map((s) => (
              <li key={s.n} className="rounded-xl border border-border bg-background p-5">
                <div className="text-xs font-semibold text-muted-foreground tracking-widest mb-2">{s.n}</div>
                <div className="font-semibold mb-1">{s.t}</div>
                <p className="text-sm text-muted-foreground leading-relaxed">{s.d}</p>
              </li>
            ))}
          </ol>
        </CardContent>
      </Card>

      {/* Browser-based execution & data privacy */}
      <Card className="card-hover">
        <CardHeader>
          <CardTitle className="text-xl">
            <h2>Browser-Based Execution & Data Privacy</h2>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4 text-muted-foreground leading-relaxed">
          <p>
            {toolName} is engineered around a strict client-side execution model. Every operation — parsing, transformation,
            compression, conversion, or rendering — is performed entirely inside your web browser using modern web standards
            such as the HTML5 File API, Canvas 2D and OffscreenCanvas, Web Workers, TypedArrays, and WebAssembly-compiled
            libraries. This means the moment you drop a file or paste text into the interface, the data is loaded straight
            into your device's memory and never transmitted across the network to any ToolsFlow server, third-party endpoint,
            or cloud storage bucket. There is no backend upload step, no temporary "processing queue", and no server-side
            persistence of any kind for the content you interact with here.
          </p>
          <p>
            This architecture delivers three practical guarantees that matter for both everyday users and privacy-sensitive
            professionals. First, zero data retention: because your input never leaves the browser tab, ToolsFlow physically
            cannot store, cache, index, share, or resell it — the privacy promise is enforced by the code path itself, not by
            a policy alone. Second, dramatically lower latency: skipping the network round-trip means results appear in
            milliseconds even for large PDFs, high-resolution images, or long text documents, and everything continues to work
            when you are offline after the first page load. Third, transparent security: since processing is local, the same
            SSL and browser sandbox protections that guard your banking session also guard your files while {toolName} runs.
          </p>
          <p>
            In short, when you use {toolName} on ToolsFlow, your files remain your files. Nothing is uploaded, nothing is
            logged against your identity, and nothing is retained after you close the tab — giving you enterprise-grade data
            handling in a free, no-signup tool that respects your privacy by design.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-2">
            {[
              "0% server data retention",
              "No account or signup required",
              "Runs offline after first load",
              "Open web standards — no black-box SDKs",
            ].map((point) => (
              <div key={point} className="flex items-start gap-2 text-sm text-foreground">
                <CheckCircle2 className="h-4 w-4 text-secondary mt-0.5 flex-shrink-0" />
                <span>{point}</span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
