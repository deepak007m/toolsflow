import { useEffect, useState } from "react";
import { openFeedback } from "@/lib/feedbackBus";
import { Helmet } from "react-helmet";
import { Link, Navigate, useParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { ExternalLink, Mail, ShieldCheck } from "lucide-react";
import { PassportPhotoTool } from "@/components/PassportPhotoTool";
import { TfFlag } from "@/components/icons/flags";
import { SpecTableWidget } from "@/components/widgets";
import {
  passportSpecs,
  specBySlug,
  specTitle,
  specDescription,
  specFaqs,
  specSteps,
} from "@/data/passportSpecs";

const DOMAIN = "https://toolsflow.deepakmahto.me";

const PassportCountry = () => {
  const { slug } = useParams();
  const spec = slug ? specBySlug(slug) : undefined;
  const [dropped, setDropped] = useState<File | null>(null);
  const [indiaDomestic, setIndiaDomestic] = useState(false);

  useEffect(() => {
    const w = window as unknown as { __toolsflowDroppedPhoto?: File };
    if (w.__toolsflowDroppedPhoto) {
      setDropped(w.__toolsflowDroppedPhoto);
      delete w.__toolsflowDroppedPhoto;
    }
  }, []);

  if (!spec) return <Navigate to="/passport-photo" replace />;

  const faqs = specFaqs(spec);
  const steps = specSteps(spec);
  const others = passportSpecs.filter((s) => s.slug !== spec.slug).slice(0, 6);
  const url = `${DOMAIN}/passport-photo/${spec.slug}`;

  return (
    <>
      <Helmet>
        <title>{specTitle(spec)}</title>
        <meta name="description" content={specDescription(spec)} />
        <link rel="canonical" href={url} />
        <script type="application/ld+json">{JSON.stringify({
          "@context": "https://schema.org",
          "@type": "WebApplication",
          name: `${spec.country} ${spec.document} Photo Maker`,
          url,
          applicationCategory: "UtilitiesApplication",
          operatingSystem: "Any (web browser)",
          offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
        })}</script>
        <script type="application/ld+json">{JSON.stringify({
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: faqs.map((f) => ({
            "@type": "Question",
            name: f.question,
            acceptedAnswer: { "@type": "Answer", text: f.answer },
          })),
        })}</script>
        <script type="application/ld+json">{JSON.stringify({
          "@context": "https://schema.org",
          "@type": "HowTo",
          name: `How to make a ${spec.country} ${spec.document.toLowerCase()} photo free`,
          step: steps.map((s, i) => ({
            "@type": "HowToStep",
            position: i + 1,
            name: s.step,
            text: s.detail,
          })),
        })}</script>
      </Helmet>

      <div className="space-y-10 animate-slide-up max-w-5xl mx-auto">
        <section className="text-center space-y-4 pt-6">
          <p className="text-sm text-muted-foreground">
            <Link to="/passport-photo" className="text-primary hover:underline">Passport &amp; Visa Photos</Link>
            {" / "}{spec.country}
          </p>
          <div className="flex justify-center"><TfFlag slug={spec.slug} className="w-[72px] h-12" /></div>
          <h1 className="text-3xl md:text-5xl font-extrabold leading-tight">
            {spec.country} {spec.document} Photo Maker
          </h1>
          <p className="text-lg text-muted-foreground max-w-3xl mx-auto">
            Free {spec.sizeLabel} photo ({spec.pxW}×{spec.pxH}px), {spec.background.toLowerCase()} background,
            print-ready 4×6 sheet. No sign-up, no watermark — everything stays on your device, including optional Auto background — nothing is ever uploaded.
          </p>
        </section>

        {spec.slug === "india" && (
          <div className="flex flex-wrap items-center justify-center gap-2 text-sm">
            <span className="text-muted-foreground">Which India photo?</span>
            <button type="button" aria-pressed={!indiaDomestic} onClick={() => setIndiaDomestic(false)}
              className={`h-10 px-4 rounded-full border font-medium ${!indiaDomestic ? "border-primary ring-2 ring-primary/30" : "border-border"}`}>
              Passport / visa / OCI abroad — 2×2 in
            </button>
            <button type="button" aria-pressed={indiaDomestic} onClick={() => setIndiaDomestic(true)}
              className={`h-10 px-4 rounded-full border font-medium ${indiaDomestic ? "border-primary ring-2 ring-primary/30" : "border-border"}`}>
              Paper forms in India — 35×45 mm
            </button>
            <p className="w-full text-center text-xs text-muted-foreground">
              Missions abroad, e-Visa and OCI use the square 2×2 inch photo. Printed photos asked for
              inside India (paper forms, PAN/exam where a print is required) are 35×45 mm. Passport Seva
              Kendra usually captures your photo live.
            </p>
          </div>
        )}
        <PassportPhotoTool
          key={spec.slug === "india" && indiaDomestic ? "india-domestic" : spec.slug}
          spec={spec.slug === "india" && indiaDomestic ? {
            ...spec, mmW: 35, mmH: 45, sizeLabel: "35 × 45 mm", pxW: 826, pxH: 1063,
            pixelLabel: "print-quality export of the 35×45 mm size",
            headRule: "Face height chin to crown about 32–36 mm (70–80% of photo height), full face, ears visible.",
            headTopPct: 7, headHeightPct: 75, headWidthPct: 64,
            fileRule: "For printed paper-form photos inside India. Online portals state their own KB limits — use the Under-KB presets in the tool.",
            fileMinKB: undefined, fileMaxKB: undefined,
          } : spec}
          initialFile={dropped}
        />

        {/* Official spec table */}
        <section>
          <h2 className="text-2xl font-bold mb-4">Official {spec.country} {spec.document.toLowerCase()} photo requirements</h2>
          <SpecTableWidget spec={spec} />
          <p className="text-sm text-muted-foreground mt-3 flex items-start gap-2">
            <ShieldCheck className="h-4 w-4 text-emerald-500 mt-0.5 shrink-0" />
            <span>
              Verified December 2026 against the official source:{" "}
              <a href={spec.sourceUrl} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline inline-flex items-center gap-1">
                {spec.sourceName} <ExternalLink className="h-3 w-3" />
              </a>
              . Always re-check the official page before submitting — rules can change, and final
              acceptance is the issuing authority's decision.
            </span>
          </p>
          <p className="text-muted-foreground mt-4 max-w-3xl">{spec.notes}</p>
        </section>

        {/* Sample print sheet + what changes (trust, no fake sample person) */}
        <section className="grid md:grid-cols-2 gap-6">
          <div className="rounded-[22px] border border-border bg-card p-6 space-y-4">
            <h2 className="text-xl font-bold">Your 4×6 print sheet, previewed</h2>
            <div className="rounded-xl bg-white border border-border p-3" aria-label={`Sample 4 by 6 inch print sheet layout for ${spec.country}`}>
              <div className="grid gap-2" style={{ gridTemplateColumns: `repeat(${Math.max(1, Math.floor(1800 / Math.round((spec.mmW / 25.4) * 300)))}, minmax(0,1fr))` }}>
                {Array.from({ length: Math.max(1, Math.floor(1800 / Math.round((spec.mmW / 25.4) * 300))) * Math.max(1, Math.floor(1200 / Math.round((spec.mmH / 25.4) * 300))) }).map((_, i) => (
                  <div key={i} className="border border-dashed border-neutral-300 flex flex-col items-center justify-center text-neutral-400" style={{ aspectRatio: `${spec.mmW} / ${spec.mmH}`, background: spec.bgHex }}>
                    <span className="text-lg leading-none">◯</span>
                    <span className="text-[10px]">{spec.sizeLabel}</span>
                  </div>
                ))}
              </div>
            </div>
            <p className="text-sm text-muted-foreground">
              Sample layout only — your sheet uses your photo. {Math.max(1, Math.floor(1800 / Math.round((spec.mmW / 25.4) * 300))) * Math.max(1, Math.floor(1200 / Math.round((spec.mmH / 25.4) * 300)))} copies at true {spec.sizeLabel} size on one 4×6 inch sheet.
              Print at 100% scale (not "fit to page"), then cut along the guides.
            </p>
          </div>
          <div className="rounded-[22px] border border-border bg-card p-6 space-y-4">
            <h2 className="text-xl font-bold">Before → after</h2>
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div className="rounded-xl border border-border p-4 space-y-2">
                <p className="font-semibold">Your phone photo</p>
                <ul className="text-muted-foreground space-y-1 list-disc pl-4">
                  <li>Any size, any background</li>
                  <li>Head too big or too small</li>
                  <li>Portal rejects it</li>
                </ul>
              </div>
              <div className="rounded-xl border border-border p-4 space-y-2">
                <p className="font-semibold">ToolsFlow download</p>
                <ul className="text-muted-foreground space-y-1 list-disc pl-4">
                  <li>Exact {spec.pxW}×{spec.pxH}px ({spec.sizeLabel})</li>
                  <li>{spec.background} background, head guide checked</li>
                  <li>Free, no watermark, no upload by default</li>
                </ul>
              </div>
            </div>
            <p className="text-sm text-muted-foreground">
              Spec verified December 2026 against {spec.sourceName}. Final acceptance is always the issuing authority's decision.
            </p>
          </div>
        </section>

        <section>
          <h2 className="text-2xl font-bold mb-4">How to make your {spec.country} {spec.document.toLowerCase()} photo</h2>
          <ol className="space-y-3 max-w-3xl">
            {steps.map((s, i) => (
              <li key={s.step} className="flex gap-3">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground text-sm font-bold">{i + 1}</span>
                <span><strong>{s.step}.</strong> <span className="text-muted-foreground">{s.detail}</span></span>
              </li>
            ))}
          </ol>
          <p className="text-muted-foreground mt-4 max-w-3xl">
            Background not plain enough? Use the Auto background toggle in the tool above
            (it runs on your device — nothing is uploaded), or re-shoot against a plain wall.
            Read the{" "}
            <Link to="/guides/how-to-remove-background-for-passport-photo" className="text-primary hover:underline">background-removal guide</Link>{" "}
            before you shoot. Portal rejecting the file size? The{" "}
            <Link to="/image-compressor" className="text-primary hover:underline">Image Compressor</Link> shrinks
            JPGs to an exact KB target. Need a different size entirely? Try the{" "}
            <Link to="/image-resizer" className="text-primary hover:underline">Image Resizer</Link>.
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-bold mb-4">Frequently asked questions</h2>
          <Accordion type="single" collapsible className="max-w-3xl">
            {faqs.map((f) => (
              <AccordionItem key={f.question} value={f.question}>
                <AccordionTrigger className="text-left">{f.question}</AccordionTrigger>
                <AccordionContent className="text-muted-foreground">{f.answer}</AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </section>

        <section className="rounded-[22px] border border-border bg-card p-6 text-center space-y-3">
          <h2 className="text-xl font-bold">Applying somewhere else too?</h2>
          <div className="flex flex-wrap justify-center gap-2">
            {others.map((s) => (
              <Button key={s.slug} asChild variant="outline" size="sm" className="rounded-full">
                <Link to={`/passport-photo/${s.slug}`}><TfFlag slug={s.slug} className="w-6 h-4 mr-1.5" />{s.country} {s.document}</Link>
              </Button>
            ))}
            <Button asChild variant="ghost" size="sm">
              <Link to="/passport-photo">All countries</Link>
            </Button>
          </div>
          <p className="text-sm text-muted-foreground">
            Country missing?{" "}
            <button type="button" onClick={() => openFeedback({ type: "country" })}
              className="text-primary hover:underline inline-flex items-center gap-1">
              <Mail className="h-3 w-3" /> Request your country
            </button>
          </p>
        </section>
      </div>
    </>
  );
};

export default PassportCountry;
