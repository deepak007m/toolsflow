import { useMemo, useState } from "react";
import { Helmet } from "react-helmet";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Mail } from "lucide-react";
import { TfSearchCommandIcon } from "@/components/icons/icons";
import { CountryCard, DropZoneWidget, VerifiedBadge } from "@/components/widgets";
import { passportSpecs } from "@/data/passportSpecs";
import { openFeedback } from "@/lib/feedbackBus";
import { useLanguage } from "@/i18n/LanguageContext";
import { PassportBeforeAfter } from "@/components/PassportBeforeAfter";
import { passportHubFaqs, passportHubSteps } from "@/data/aeoContent";

const DOMAIN = "https://toolsflow.deepakmahto.me";

const PassportHub = () => {
  const { t } = useLanguage();
  const [query, setQuery] = useState("");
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

  const title = `Free Passport & Visa Photo Maker for ${passportSpecs.length} Countries | ToolsFlow`;
  const description =
     `Make passport and visa photos free for ${passportSpecs.length} countries: exact official size, no sign-up, no watermark, print-ready 4×6 sheet. Everything stays in your browser, including optional Auto background — nothing is ever uploaded.`;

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
        <script type="application/ld+json">{JSON.stringify({
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: passportHubFaqs.map((f) => ({
            "@type": "Question", name: f.q,
            acceptedAnswer: { "@type": "Answer", text: f.a },
          })),
        })}</script>
        <script type="application/ld+json">{JSON.stringify({
          "@context": "https://schema.org",
          "@type": "HowTo",
          name: "How to make a passport or visa photo for free",
          step: passportHubSteps.map((text, i) => ({
            "@type": "HowToStep", position: i + 1, text,
          })),
        })}</script>
      </Helmet>

      <div className="space-y-10 animate-slide-up max-w-5xl mx-auto">
        <section className="text-center space-y-4 pt-6">
          <h1 className="text-3xl md:text-5xl font-extrabold leading-tight">
            {t("hub.h1", { count: passportSpecs.length })}
          </h1>
          <p className="text-lg text-muted-foreground max-w-3xl mx-auto">{t("hub.sub")}</p>
          <p className="inline-flex items-center bg-muted/60 border border-border rounded-full px-4 py-1.5">
            <VerifiedBadge text={t("hub.verified")} />
          </p>
        </section>

        {/* Drop-a-photo router */}
        <section>
          <DropZoneWidget onFile={routeFile} />
        </section>

        <PassportBeforeAfter />

        <section id="country-picker" className="space-y-5">
          <div className="relative max-w-md mx-auto">
            <TfSearchCommandIcon className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
            <Input
              type="search"
              aria-label="Search countries"
              placeholder={t("hub.search")}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="pl-12 h-12 rounded-full bg-card"
            />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filtered.map((s) => (
              <CountryCard key={s.slug} spec={s} />
            ))}
            {filtered.length === 0 && (
              <p className="col-span-full text-center text-muted-foreground py-6">
                {t("hub.noMatch", { query })}
              </p>
            )}
          </div>
        </section>

        <section className="max-w-3xl mx-auto space-y-6">
          <div className="space-y-3">
            <h2 className="text-2xl font-bold">How to make a passport photo for free</h2>
            <ol className="list-decimal space-y-2 pl-5 text-muted-foreground">
              {passportHubSteps.map((step) => <li key={step}>{step}</li>)}
            </ol>
          </div>
          <div className="space-y-4">
            <h2 className="text-2xl font-bold">Passport photo questions, answered</h2>
            {passportHubFaqs.map((f) => (
              <div key={f.q} className="space-y-1">
                <h3 className="font-semibold">{f.q}</h3>
                <p className="text-muted-foreground">{f.a}</p>
              </div>
            ))}
            <p className="text-muted-foreground">
              Related: <Link to="/guides/how-to-remove-background-for-passport-photo" className="font-semibold text-secondary hover:underline">how to remove a passport photo background</Link>{" · "}
              <Link to="/background-remover" className="font-semibold text-secondary hover:underline">background remover</Link>{" · "}
              <Link to="/compress-image-to-50kb" className="font-semibold text-secondary hover:underline">compress image to 50KB</Link>{" · "}
              <Link to="/passport-size-photo-maker-india" className="font-semibold text-secondary hover:underline">passport size photo maker India</Link>
            </p>
          </div>
        </section>

        <section className="rounded-[22px] border border-border bg-card p-6 md:p-8 text-center space-y-3">
          <h2 className="text-xl md:text-2xl font-bold">{t("hub.missingTitle")}</h2>
          <p className="text-muted-foreground max-w-xl mx-auto">{t("hub.missingBody")}</p>
          <Button size="lg" onClick={() => openFeedback({ type: "country" })}>
              <Mail className="mr-2 h-4 w-4" /> {t("hub.request")}
            </Button>
        </section>

        <section className="text-muted-foreground space-y-4 max-w-3xl mx-auto pb-4">
          <h2 className="text-2xl font-bold text-foreground">{t("hub.whyTitle")}</h2>
          <p>{t("hub.whyBody")}</p>
          <p>{t("hub.needFixes")}</p>
          <p>
            Related free tools: <Link to="/background-remover" className="font-semibold text-secondary hover:underline">background remover</Link>{" · "}
            <Link to="/image-compressor" className="font-semibold text-secondary hover:underline">image compressor</Link>{" · "}
            <Link to="/guides" className="font-semibold text-secondary hover:underline">passport photo guides</Link>{" · "}
            <Link to="/support-us" className="font-semibold text-secondary hover:underline">support ToolsFlow</Link>
          </p>
          <button type="button" className="hidden" onClick={() => navigate("/")} aria-hidden tabIndex={-1} />
        </section>
      </div>
    </>
  );
};

export default PassportHub;
