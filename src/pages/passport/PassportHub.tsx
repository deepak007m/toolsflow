import { useMemo, useState } from "react";
import { Helmet } from "react-helmet";
import { Link, useNavigate } from "react-router-dom";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Search, Upload, ShieldCheck, Mail, ArrowRight } from "lucide-react";
import { passportSpecs } from "@/data/passportSpecs";

const DOMAIN = "https://toolsflow.deepakmahto.me";

const PassportHub = () => {
  const [query, setQuery] = useState("");
  const [dragOver, setDragOver] = useState(false);
  const navigate = useNavigate();

  const filtered = useMemo(
    () =>
      passportSpecs.filter((s) =>
        `${s.country} ${s.document}`.toLowerCase().includes(query.toLowerCase()),
      ),
    [query],
  );

  // Drop-a-photo router: hold the file in memory, hand it to the country page.
  const routeFile = (file: File) => {
    (window as unknown as { __toolsflowDroppedPhoto?: File }).__toolsflowDroppedPhoto = file;
    document.getElementById("country-picker")?.scrollIntoView({ behavior: "smooth" });
  };

  const title = `Free Passport & Visa Photo Maker for ${passportSpecs.length} Countries – No Upload | ToolsFlow`;
  const description =
     `Make passport and visa photos free in your browser for ${passportSpecs.length} countries: exact official size, no sign-up, no watermark, print-ready 4×6 sheet. Your photo never leaves your device.`;

  return (
    <>
      <Helmet>
        <title>{title}</title>
        <meta name="description" content={description} />
        <link rel="canonical" href={`${DOMAIN}/passport-photo`} />
        <script type="application/ld+json">{JSON.stringify({
          "@context": "https://schema.org",
          "@type": "ItemList",
          name: "Passport and visa photo makers by country",
          itemListElement: passportSpecs.map((s, i) => ({
            "@type": "ListItem",
            position: i + 1,
            name: `${s.country} ${s.document} Photo Maker`,
            url: `${DOMAIN}/passport-photo/${s.slug}`,
          })),
        })}</script>
        <script type="application/ld+json">{JSON.stringify({
          "@context": "https://schema.org",
          "@type": "WebApplication",
          name: "ToolsFlow Passport & Visa Photo Maker",
          url: `${DOMAIN}/passport-photo`,
          applicationCategory: "UtilitiesApplication",
          operatingSystem: "Any (web browser)",
          offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
        })}</script>
      </Helmet>

      <div className="space-y-10 animate-slide-up max-w-5xl mx-auto">
        <section className="text-center space-y-4 pt-6">
          <h1 className="text-3xl md:text-5xl font-extrabold leading-tight">
            Free Passport &amp; Visa Photos for {passportSpecs.length} Countries
          </h1>
          <p className="text-lg text-muted-foreground max-w-3xl mx-auto">
            Exact official size, print-ready 4×6 sheet, no sign-up, no watermark.
            Most sites charge ~$8 for this download — here it is free, and your
            photo is processed in your browser, never uploaded.
          </p>
          <p className="inline-flex items-center gap-2 text-sm text-muted-foreground bg-muted/60 border border-border rounded-full px-4 py-1.5">
            <ShieldCheck className="h-4 w-4 text-emerald-500" />
            Specs verified December 2026 against official government sources
          </p>
        </section>

        {/* Drop-a-photo router */}
        <section>
          <label
            onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
            onDragLeave={() => setDragOver(false)}
            onDrop={(e) => { e.preventDefault(); setDragOver(false); const f = e.dataTransfer.files?.[0]; if (f) routeFile(f); }}
            className={`block rounded-2xl border-2 border-dashed p-8 text-center cursor-pointer transition-colors ${dragOver ? "border-primary bg-primary/5" : "border-border hover:border-primary/60"}`}
          >
            <Upload className="mx-auto h-9 w-9 text-primary mb-2" />
            <span className="block font-semibold">Drop your photo here</span>
            <span className="block text-sm text-muted-foreground mt-1">
              Then pick your country below — we crop it to the exact official spec. Nothing is uploaded.
            </span>
            <input
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => e.target.files?.[0] && routeFile(e.target.files[0])}
            />
          </label>
        </section>

        <section id="country-picker" className="space-y-5">
          <div className="relative max-w-md mx-auto">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
            <Input
              type="search"
              placeholder="Search your country…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="pl-12 h-12 rounded-xl"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {filtered.map((s) => (
              <Card key={s.slug} className="border-border/50 shadow-card hover:shadow-hover transition-all">
                <CardContent className="p-5 space-y-2">
                  <h2 className="font-semibold text-lg">{s.country} {s.document} Photo</h2>
                  <p className="text-sm text-muted-foreground">
                    {s.sizeLabel} · {s.pxW}×{s.pxH}px · {s.background}
                  </p>
                  <Button asChild size="sm" className="mt-1">
                    <Link to={`/passport-photo/${s.slug}`}>
                      Make my photo <ArrowRight className="ml-1 h-4 w-4" />
                    </Link>
                  </Button>
                </CardContent>
              </Card>
            ))}
            {filtered.length === 0 && (
              <p className="col-span-full text-center text-muted-foreground py-6">
                No match for “{query}” yet — request it below.
              </p>
            )}
          </div>
        </section>

        <section className="rounded-2xl border border-border/50 bg-card p-6 md:p-8 text-center space-y-3">
          <h2 className="text-xl md:text-2xl font-bold">Your country is missing?</h2>
          <p className="text-muted-foreground max-w-xl mx-auto">
            Tell us which country and document you need. Every request becomes our
            next spec page — researched from the official source, free like the rest.
          </p>
          <Button asChild size="lg">
            <a href="mailto:deepakmahto1038@gmail.com?subject=Passport%20photo%20request%3A%20my%20country&body=Country%3A%0ADocument%20(passport%20%2F%20visa%20%2F%20ID)%3A%0A">
              <Mail className="mr-2 h-4 w-4" /> Request your country
            </a>
          </Button>
        </section>

        <section className="text-muted-foreground space-y-4 max-w-3xl mx-auto pb-4">
          <h2 className="text-2xl font-bold text-foreground">Why is this free when other sites charge $8?</h2>
          <p>
            Passport photo sites charge $5–15 to crop a photo to a published size.
            The size rules are public, the crop runs fine in your browser, and your
            face photo should never be uploaded to a stranger's server. So ToolsFlow
            does it free, with no sign-up and no watermark, funded by voluntary
            coffee donations from people it helped.
          </p>
          <p>
            Need other fixes first? Use the <Link to="/background-remover" className="text-primary hover:underline">Background Remover</Link> for
            a clean plain background, the <Link to="/image-compressor" className="text-primary hover:underline">Image Compressor</Link> if
            your portal caps file size, or the <Link to="/image-resizer" className="text-primary hover:underline">Image Resizer</Link> for
            custom dimensions.
          </p>
          <button type="button" className="hidden" onClick={() => navigate("/")} aria-hidden tabIndex={-1} />
        </section>
      </div>
    </>
  );
};

export default PassportHub;
