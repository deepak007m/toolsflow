import { useEffect, useState } from "react";
import { Helmet } from "react-helmet";
import { Link, Navigate, useParams } from "react-router-dom";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { ExternalLink, Mail, ShieldCheck } from "lucide-react";
import { PassportPhotoTool } from "@/components/PassportPhotoTool";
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
          <h1 className="text-3xl md:text-5xl font-extrabold leading-tight">
            {spec.country} {spec.document} Photo Maker
          </h1>
          <p className="text-lg text-muted-foreground max-w-3xl mx-auto">
            Free {spec.sizeLabel} photo ({spec.pxW}×{spec.pxH}px), {spec.background.toLowerCase()} background,
            print-ready 4×6 sheet. No sign-up, no watermark — your photo never leaves your device.
          </p>
        </section>

        <PassportPhotoTool spec={spec} initialFile={dropped} />

        {/* Official spec table */}
        <section>
          <h2 className="text-2xl font-bold mb-4">Official {spec.country} {spec.document.toLowerCase()} photo requirements</h2>
          <Card className="border-border/50 shadow-card">
            <CardContent className="p-0 overflow-x-auto">
              <table className="w-full text-sm">
                <tbody>
                  {[
                    ["Photo size", spec.sizeLabel],
                    ["Download size", `${spec.pxW} × ${spec.pxH} pixels (${spec.pixelLabel})`],
                    ["Background", spec.background],
                    ["Head size", spec.headRule],
                    ...(spec.fileRule ? [["Digital file", spec.fileRule]] : []),
                    ["Print sheet", "4×6 inch sheet with copies at exact physical size — print at 100% scale"],
                  ].map(([k, v]) => (
                    <tr key={k} className="border-b border-border/50 last:border-0">
                      <th className="text-left font-semibold p-4 w-40 align-top">{k}</th>
                      <td className="p-4 text-muted-foreground">{v}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </CardContent>
          </Card>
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
            Background not plain enough? Run it through the{" "}
            <Link to="/background-remover" className="text-primary hover:underline">Background Remover</Link> first.
            Portal rejecting the file size? The{" "}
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

        <section className="rounded-2xl border border-border/50 bg-card p-6 text-center space-y-3">
          <h2 className="text-xl font-bold">Applying somewhere else too?</h2>
          <div className="flex flex-wrap justify-center gap-2">
            {others.map((s) => (
              <Button key={s.slug} asChild variant="outline" size="sm">
                <Link to={`/passport-photo/${s.slug}`}>{s.country} {s.document}</Link>
              </Button>
            ))}
            <Button asChild variant="ghost" size="sm">
              <Link to="/passport-photo">All countries</Link>
            </Button>
          </div>
          <p className="text-sm text-muted-foreground">
            Country missing?{" "}
            <a
              href="mailto:deepakmahto1038@gmail.com?subject=Passport%20photo%20request%3A%20my%20country&body=Country%3A%0ADocument%20(passport%20%2F%20visa%20%2F%20ID)%3A%0A"
              className="text-primary hover:underline inline-flex items-center gap-1"
            >
              <Mail className="h-3 w-3" /> Request your country
            </a>
          </p>
        </section>
      </div>
    </>
  );
};

export default PassportCountry;
