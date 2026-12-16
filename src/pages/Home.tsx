import { Helmet } from "react-helmet";
import { ArrowRight, BookOpen, BarChart3, Check, X, Download } from "lucide-react";
import { useInstallPrompt } from "@/components/InstallApp";
import { ToolCard } from "@/components/ToolCard";
import { Input } from "@/components/ui/input";
import { NavLink } from "@/components/NavLink";
import { useEffect, useRef, useState } from "react";
import { useLocation, useSearchParams } from "react-router-dom";
import { registryTools } from "@/data/toolRegistry";
import { tfCategories, catChipStyle, colorVarForTool } from "@/data/categories";
import { TfFlag } from "@/components/icons/flags";
import {
  TfDropUploadIcon, TfCoffeeIcon, TfCheckShieldIcon, TfSearchCommandIcon, toolIconBySlug,
} from "@/components/icons/icons";
import { passportSpecs } from "@/data/passportSpecs";
import { useLanguage } from "@/i18n/LanguageContext";
import type { TranslationKey } from "@/i18n/translations";
import { useFavorites } from "@/hooks/use-favorites";
import { readRecentTools, recordFile } from "@/lib/localData";

const popularSlugs = [
  "image-compressor", "background-remover", "jpg-to-pdf", "pdf-compressor",
  "image-resizer", "qr-generator", "word-counter", "password-generator",
];
const popularTools = popularSlugs
  .map((slug) => registryTools.find((t) => t.slug === slug))
  .filter(Boolean) as typeof registryTools;

const stripCountries = ["united-states", "united-kingdom", "canada", "australia", "india", "schengen-visa"]
  .map((slug) => passportSpecs.find((s) => s.slug === slug))
  .filter(Boolean) as typeof passportSpecs;

const seoLinks = [
  { title: "Compress Image to 20KB", path: "/compress-image-to-20kb" },
  { title: "Compress Image to 50KB", path: "/compress-image-to-50kb" },
  { title: "Compress Image to 100KB", path: "/compress-image-to-100kb" },
  { title: "Compress PDF to 1MB", path: "/compress-pdf-to-1mb" },
  { title: "Passport Size Photo Maker India", path: "/passport-size-photo-maker-india" },
  { title: "Signature Resize Online", path: "/signature-resize-online" },
  { title: "Convert JPG to PDF Under 100KB", path: "/convert-jpg-to-pdf-under-100kb" },
  { title: "Image Compressor for Online Forms", path: "/image-compressor-for-online-forms" },
  { title: "Resize Image for WhatsApp DP", path: "/resize-image-for-whatsapp-dp" },
  { title: "Convert PNG to JPG Online", path: "/convert-png-to-jpg-online" },
  { title: "Reduce Image Size Without Losing Quality", path: "/reduce-image-size-without-losing-quality" },
  { title: "Free QR Code Generator", path: "/free-qr-code-generator" },
];

const guides = [
  { title: "How to Compress PDF Online for Free", slug: "how-to-compress-pdf-online-for-free", descKey: "guides.desc.compressImages" },
  { title: "How to Convert JPG to PDF for Exam Forms", slug: "how-to-convert-jpg-to-pdf-for-exam-forms", descKey: "guides.desc.jpgToPdf" },
  { title: "How to Remove Background for a Passport Photo", slug: "how-to-remove-background-for-passport-photo", descKey: "guides.desc.removeBackgrounds" },
] as const;
const comparisons = [
  { title: "PNG vs JPG – Which Format is Better?", slug: "png-vs-jpg", descKey: "guides.desc.pngVsJpg" },
  { title: "Image Compressor vs Image Resizer", slug: "image-compressor-vs-image-resizer", descKey: "guides.desc.compressorVsResizer" },
  { title: "Best Free Image Converter Tools", slug: "best-free-image-converter-tools", descKey: "guides.desc.bestConverters" },
] as const;

// English FAQ copy for schema/prerender; visible FAQ uses faq.q1..a5 keys.
const faqs = [
  { q: "Are ToolsFlow tools really free?",
    a: "Yes. Every tool is free with no sign-up and no watermark. ToolsFlow is kept free by its maker — if a tool helped you, you can buy a coffee on the support page." },
  { q: "Do my files get uploaded to a server?",
    a: "No. Tools run directly in your browser and your files are processed locally on your device. Photos, PDFs and documents never leave your device — you can verify this in your browser's Network tab." },
  { q: "How do I make a passport or visa photo?",
    a: "Open the passport photo maker, pick your country, drop your photo, adjust the crop to the head guide, then download the exact official size or a print-ready 4×6 sheet." },
  { q: "Which countries are supported for passport photos?",
    a: "19 countries and visas, including the US, UK, Canada, Australia, Germany, France, India, Schengen and China visa — each checked against the official government spec." },
  { q: "Does ToolsFlow work on my phone?",
    a: "Yes. Every tool is built mobile-first and works on phones, tablets and desktops with nothing to install." },
];
const faqKeys = [1, 2, 3, 4, 5] as const;

type Suggestion = { labelKey: TranslationKey; path: string };
const suggestionsFor = (file: File): Suggestion[] => {
  if (/\.(heic|heif)$/i.test(file.name) || file.type === "image/heic" || file.type === "image/heif") return [
    { labelKey: "suggest.heic", path: "/heic-to-jpg" },
    { labelKey: "suggest.passport", path: "/passport-photo" },
    { labelKey: "suggest.browse", path: "/#all-tools" },
  ];
  if (file.type.startsWith("image/")) return [
    { labelKey: "suggest.passport", path: "/passport-photo" },
    { labelKey: "suggest.compressImage", path: "/image-compressor" },
    { labelKey: "suggest.jpgPdf", path: "/jpg-to-pdf" },
    { labelKey: "suggest.bg", path: "/background-remover" },
    { labelKey: "suggest.resize", path: "/image-resizer" },
    { labelKey: "suggest.exif", path: "/exif-remover" },
  ];
  if (file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf")) return [
    { labelKey: "suggest.compressPdf", path: "/pdf-compressor" },
    { labelKey: "suggest.pdfJpg", path: "/pdf-to-jpg" },
  ];
  return [
    { labelKey: "suggest.words", path: "/word-counter" },
    { labelKey: "suggest.browse", path: "/#all-tools" },
  ];
};

const SectionHead = ({ label, title, sub }: { label: string; title: string; sub?: string }) => (
  <div className="mb-6">
    <p className="tf-eyebrow">{label}</p>
    <h2 className="mt-1.5">{title}</h2>
    {sub && <p className="mt-2 max-w-2xl text-muted-foreground">{sub}</p>}
  </div>
);

const Home = () => {
  const { showButton: showInstall, install: installApp } = useInstallPrompt();
  const { t } = useLanguage();
  const { favorites } = useFavorites();
  const [, setLocalTick] = useState(0);
  useEffect(() => {
    const sync = () => setLocalTick((x) => x + 1);
    window.addEventListener("toolsflow:local-changed", sync);
    return () => window.removeEventListener("toolsflow:local-changed", sync);
  }, []);
  const yourSlugs = [...new Set([...favorites, ...readRecentTools()])].slice(0, 8);
  const yourTools = yourSlugs
    .map((slug) => registryTools.find((x) => x.slug === slug))
    .filter(Boolean) as typeof registryTools;
  const [searchParams] = useSearchParams();
  const location = useLocation();
  const [search, setSearch] = useState(searchParams.get("q") ?? "");
  const [activeCategory, setActiveCategory] = useState("All tools");
  const [showAll, setShowAll] = useState(true);
  const [visibleCount, setVisibleCount] = useState(6);
  const [openCat, setOpenCat] = useState<string | null>(null);
  const [dropped, setDropped] = useState<File | null>(null);
  const [dragOver, setDragOver] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const allToolsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const q = searchParams.get("q");
    if (q !== null) { setSearch(q); setShowAll(true); }
  }, [searchParams]);

  // Nav category links land on /#category-<id>: open directory filtered.
  useEffect(() => {
    const hash = location.hash.replace("#", "");
    if (hash === "all-tools") { setShowAll(true); return; }
    if (hash.startsWith("category-")) {
      const cat = tfCategories.find((c) => c.id === hash.slice(9));
      if (cat && cat.tools.length) { setActiveCategory(cat.name); setShowAll(true); }
    }
  }, [location.hash]);

  const filtered = registryTools.filter((t) => {
    const cat = tfCategories.find((c) => c.tools.some((x) => x.slug === t.slug));
    return t.name.toLowerCase().includes(search.toLowerCase()) &&
      (activeCategory === "All tools" || cat?.name === activeCategory);
  });

  const openAllTools = (category = "All tools") => {
    setActiveCategory(category); setShowAll(true);
    requestAnimationFrame(() => allToolsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }));
  };

  const onFile = (f: File | undefined) => { if (f) { setDropped(f); recordFile(f); } };

  return (
    <>
      <Helmet>
        <title>{`ToolsFlow – Free Passport & Visa Photos + ${registryTools.length} Browser Tools`}</title>
        <meta name="description"
          content={`Make free passport and visa photos for 19 countries at exact official size, plus ${registryTools.length} free image, PDF and text tools. No sign-up, no watermark — everything runs in your browser, files never leave your device.`} />
        <link rel="canonical" href="https://toolsflow.deepakmahto.me/" />
        <script type="application/ld+json">{JSON.stringify({
          "@context": "https://schema.org", "@type": "ItemList",
          itemListElement: registryTools.map((tool, i) => ({
            "@type": "ListItem", position: i + 1, name: tool.name,
            url: `https://toolsflow.deepakmahto.me${tool.path}`,
          })),
        })}</script>
        <script type="application/ld+json">{JSON.stringify({
          "@context": "https://schema.org", "@type": "FAQPage",
          mainEntity: faqs.map((f) => ({
            "@type": "Question", name: f.q,
            acceptedAnswer: { "@type": "Answer", text: f.a },
          })),
        })}</script>
      </Helmet>

      <div className="animate-slide-up">
        {/* 1. Hero split 7/5 */}
        <section className="grid items-center gap-8 py-12 md:py-14 lg:grid-cols-12 lg:gap-6" style={{ minHeight: undefined }}>
          <div className="lg:col-span-7">
            <p className="tf-eyebrow">{t("home.heroEyebrow")}</p>
            <h1 className="mt-3 max-w-xl">{t("home.heroH1")}</h1>
            <p className="mt-4 max-w-xl text-lg text-muted-foreground">{t("home.heroSub", { count: passportSpecs.length })}</p>
            <div className="mt-7 flex flex-wrap gap-3">
              <NavLink to="/passport-photo" className="tf-btn-primary">{t("home.ctaPassport")}</NavLink>
              <button type="button" onClick={() => openAllTools()} className="tf-btn-outline">
                {t("home.ctaBrowse")} <ArrowRight className="h-4 w-4" />
              </button>
              {showInstall && (
                <button type="button" onClick={installApp} className="tf-btn-outline lg:hidden">
                  <Download className="h-4 w-4" /> Download app — works offline
                </button>
              )}
            </div>
            <ul className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-sm font-medium text-muted-foreground">
              {[t("home.trust1"), t("home.trust2"), t("home.trust3")].map((t) => (
                <li key={t} className="inline-flex items-center gap-1.5">
                  <Check className="h-4 w-4 text-secondary" /> {t}
                </li>
              ))}
            </ul>
          </div>

          {/* Drop router */}
          <div className="lg:col-span-5">
            <div
              onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
              onDragLeave={() => setDragOver(false)}
              onDrop={(e) => { e.preventDefault(); setDragOver(false); onFile(e.dataTransfer.files?.[0]); }}
              className={`rounded-[14px] border bg-card p-5 transition-colors ${dragOver ? "border-secondary" : "border-border"}`}
            >
              <div className="flex items-start justify-between gap-3">
                <span className="flex h-9 w-9 items-center justify-center rounded-[10px]" style={catChipStyle("--cat-photos")}>
                  <TfDropUploadIcon className="h-5 w-5" />
                </span>
                <span className="tf-small text-muted-foreground">{t("drop.nothing")}</span>
              </div>
              <p className="mt-4 font-display text-xl font-bold">{t("drop.title")}</p>
              <p className="tf-small mt-1 text-muted-foreground">{t("drop.sub")}</p>
              {dropped ? (
                <div className="mt-4">
                  <p className="flex items-center gap-2 text-sm font-semibold">
                    <span className="min-w-0 flex-1 truncate">{dropped.name}</span>
                    <button type="button" aria-label={t("drop.clear")} onClick={() => setDropped(null)}
                      className="rounded-full p-1 text-muted-foreground hover:bg-accent hover:text-foreground">
                      <X className="h-4 w-4" />
                    </button>
                  </p>
                  <div className="mt-3 grid gap-2">
                    {suggestionsFor(dropped).map((s) => (
                      <NavLink key={s.path} to={s.path}
                        className="flex h-12 items-center justify-between rounded-[12px] border border-border bg-surface2 px-4 text-sm font-semibold transition-colors hover:border-secondary/60">
                        {t(s.labelKey)} <ArrowRight className="h-4 w-4 text-secondary" />
                      </NavLink>
                    ))}
                  </div>
                </div>
              ) : (
                <>
                  <button type="button" onClick={() => fileRef.current?.click()} className="tf-btn-outline mt-4 w-full">
                    {t("drop.choose")}
                  </button>
                  <input ref={fileRef} type="file" className="hidden" aria-label={t("drop.chooseAria")}
                    accept="image/*,application/pdf" onChange={(e) => onFile(e.target.files?.[0])} />
                  <p className="tf-small mt-4 text-muted-foreground">
                    {t("drop.try")}{" "}
                    <NavLink to="/passport-photo" className="font-semibold text-secondary hover:underline">{t("drop.tryPassport")}</NavLink>{" · "}
                    <NavLink to="/image-compressor" className="font-semibold text-secondary hover:underline">{t("drop.tryCompressImage")}</NavLink>{" · "}
                    <NavLink to="/pdf-compressor" className="font-semibold text-secondary hover:underline">{t("drop.tryCompressPdf")}</NavLink>
                  </p>
                </>
              )}
            </div>
          </div>
        </section>

        {/* 2. Passport strip */}
        <section aria-label="Passport and visa photos" className="border-y border-border bg-card py-6">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
            <p className="tf-card-title">{t("strip.title")}</p>
            <div className="flex flex-wrap items-center gap-2">
              {stripCountries.map((s) => (
                <NavLink key={s.slug} to={`/passport-photo/${s.slug}`}
                  className="inline-flex h-11 items-center gap-2 rounded-full border border-border bg-background px-3 text-sm font-semibold transition-colors hover:border-secondary/60">
                  <TfFlag slug={s.slug} className="h-4 w-6" />
                  {s.slug === "united-states" ? "US" : s.slug === "united-kingdom" ? "UK" : s.country}
                </NavLink>
              ))}
              <NavLink to="/passport-photo"
                className="inline-flex h-11 items-center gap-1 rounded-full px-3 text-sm font-bold text-secondary hover:underline">
                {t("strip.all")} <ArrowRight className="h-4 w-4" />
              </NavLink>
            </div>
          </div>
          <p className="tf-small mt-3 text-muted-foreground">{t("strip.note")}</p>
        </section>

        {/* Demo: 30-second walkthrough */}
        <section aria-label="How ToolsFlow passport photos work" className="py-12 md:py-16">
          <SectionHead label="Demo" title="Passport photo in under a minute" sub="No sign-up, no upload, no watermark — everything runs in your browser." />
          <div className="grid items-center gap-6 lg:grid-cols-2">
            <ol className="space-y-4 text-base">
              <li><strong>1. Pick your country.</strong> <NavLink to="/passport-photo" className="font-semibold text-secondary hover:underline">19 passport &amp; visa specs</NavLink>, each with its official source.</li>
              <li><strong>2. Add your photo.</strong> Crop to the head guide; Auto background replaces a busy wall on-device — your photo is never uploaded.</li>
              <li><strong>3. Download exact size.</strong> Official-size JPG plus a 4×6 print sheet. Check the live spec badge before you submit.</li>
            </ol>
            <img src="/gallery-before-after.png" alt="Before and after: busy background replaced with a plain passport background at exact official size" width={1270} height={760} loading="lazy" className="w-full rounded-[22px] border border-border" />
          </div>
          <div className="mt-6 flex flex-wrap gap-3">
            <NavLink to="/passport-photo" className="tf-btn-coffee h-12 rounded-[12px] px-6 text-base">Make my passport photo</NavLink>
            <NavLink to="/support-us" className="inline-flex h-12 items-center rounded-[12px] border border-border px-6 font-semibold hover:border-secondary/60">Support ToolsFlow</NavLink>
          </div>
          <p className="tf-small mt-4 text-muted-foreground">
            Also free in your browser: <NavLink to="/image-compressor" className="font-semibold text-secondary hover:underline">image compressor</NavLink>{" · "}
            <NavLink to="/pdf-compressor" className="font-semibold text-secondary hover:underline">PDF compressor</NavLink>{" · "}
            <NavLink to="/background-remover" className="font-semibold text-secondary hover:underline">background remover</NavLink>{" · "}
            <NavLink to="/guides" className="font-semibold text-secondary hover:underline">guides</NavLink>
          </p>
        </section>

        {/* Your tools: favorites + recent, with an example when empty */}
        {yourTools.length === 0 && (
          <section aria-label={t("settings.yourTools")} className="pt-12 md:pt-16">
            <SectionHead label={t("settings.recent")} title={t("settings.yourTools")} />
            <p className="tf-small text-muted-foreground">{t("settings.empty")}{" "}
              <NavLink to="/passport-photo" className="font-semibold text-secondary hover:underline">Passport Photos</NavLink>{" · "}
              <NavLink to="/image-compressor" className="font-semibold text-secondary hover:underline">Image Compressor</NavLink>
            </p>
          </section>
        )}
        {yourTools.length > 0 && (
          <section aria-label={t("settings.yourTools")} className="pt-12 md:pt-16">
            <SectionHead label={t("settings.recent")} title={t("settings.yourTools")} />
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {yourTools.map((tool) => (
                <ToolCard key={tool.path} title={tool.name} description={tool.blurb}
                  icon={toolIconBySlug[tool.slug] ?? tool.icon} path={tool.path}
                  colorVar={colorVarForTool(tool)} />
              ))}
            </div>
          </section>
        )}

        {/* 3. Popular tools 8 tiles 4x2 */}
        <section aria-label="Popular tools" className="py-12 md:py-16">
          <SectionHead label={t("popular.label")} title={t("popular.title")} />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {popularTools.map((tool) => (
              <ToolCard key={tool.path} title={tool.name} description={tool.blurb}
                icon={toolIconBySlug[tool.slug] ?? tool.icon} path={tool.path}
                colorVar={colorVarForTool(tool)} />
            ))}
          </div>
        </section>

        {/* 4. Browse by category */}
        <section aria-label="Browse by category" className="py-12 md:py-16">
          <SectionHead label={t("categories.label")} title={t("categories.title")}
            sub={t("categories.sub")} />
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {tfCategories.map((cat) => (
              <div key={cat.id} id={`category-${cat.id}`} className="tf-card scroll-mt-24">
                <div className="flex items-center gap-3">
                  <span className="flex h-9 w-9 items-center justify-center rounded-[10px]" style={catChipStyle(cat.colorVar)}>
                    <cat.icon className="h-5 w-5" />
                  </span>
                  <h3 className="tf-card-title flex-1">{t(`cat.${cat.id}` as TranslationKey)}</h3>
                  <span className="tf-small font-semibold" style={{ color: `hsl(var(${cat.colorVar}-text))` }}>{t(cat.id === "photos" ? "cat.countCountries" : "cat.countTools", { count: cat.count })}</span>
                </div>
                <p className="tf-small mt-2 text-muted-foreground">{t(`cat.goal.${cat.id}` as TranslationKey)}</p>
                <button type="button" aria-expanded={openCat === cat.id}
                  onClick={() => setOpenCat(openCat === cat.id ? null : cat.id)}
                  className="mt-2 inline-flex h-11 items-center text-sm font-bold text-secondary md:hidden">
                  {openCat === cat.id ? "Hide" : "Show"} {cat.id === "photos" ? "countries" : "tools"}
                </button>
                <div className={`mt-3 divide-y divide-border border-t border-border ${openCat === cat.id ? "" : "hidden"} md:block`}>
                  {cat.id === "photos"
                    ? stripCountries.slice(0, 4).map((s) => (
                        <NavLink key={s.slug} to={`/passport-photo/${s.slug}`}
                          className="flex h-12 items-center gap-3 text-sm font-medium transition-colors hover:text-secondary">
                          <TfFlag slug={s.slug} className="h-4 w-6 shrink-0" />
                          <span className="flex-1 truncate">{s.country} {s.document.toLowerCase()} {t("categories.photo")}</span>
                          <ArrowRight className="h-4 w-4 text-muted-foreground" />
                        </NavLink>
                      ))
                    : cat.tools.slice(0, 4).map((tool) => {
                        const Icon = toolIconBySlug[tool.slug] ?? tool.icon;
                        return (
                          <NavLink key={tool.path} to={tool.path}
                            className="flex h-12 items-center gap-3 text-sm font-medium transition-colors hover:text-secondary">
                            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px]" style={catChipStyle(cat.colorVar)}>
                              <Icon className="h-5 w-5" />
                            </span>
                            <span className="flex-1 truncate">{tool.name}</span>
                            <ArrowRight className="h-4 w-4 text-muted-foreground" />
                          </NavLink>
                        );
                      })}
                </div>
                {cat.id === "photos" ? (
                  <NavLink to="/passport-photo" className="mt-3 inline-flex items-center gap-1 text-sm font-bold text-secondary hover:underline">
                    {t("categories.viewCountries")} <ArrowRight className="h-4 w-4" />
                  </NavLink>
                ) : (
                  <button type="button" onClick={() => openAllTools(cat.name)}
                    className="mt-3 inline-flex items-center gap-1 text-sm font-bold text-secondary hover:underline">
                    {t("categories.viewAll", { count: cat.count })} <ArrowRight className="h-4 w-4" />
                  </button>
                )}
              </div>
            ))}
          </div>

          {/* All-tools directory (collapsed until asked) */}
          <div ref={allToolsRef} id="all-tools" className="mt-10 scroll-mt-24">
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
              <div>
                <h3 className="font-display text-2xl font-bold">{t("directory.allTools")}</h3>
                <p className="tf-small mt-1 text-muted-foreground">{t("directory.note")}</p>
              </div>
            <div className="relative w-full max-w-lg shrink-0">
              <TfSearchCommandIcon className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
              <Input type="search" placeholder={t("directory.searchPlaceholder")}
                value={search} onChange={(e) => { setSearch(e.target.value); setShowAll(true); setVisibleCount(12); }}
                className="h-12 rounded-full border-border bg-card pl-12 pr-4 text-base" />
            </div>
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              {["All tools", ...tfCategories.filter((c) => c.tools.length).map((c) => c.name)].map((name) => (
                <button key={name} type="button" aria-pressed={activeCategory === name}
                  onClick={() => { setActiveCategory(name); setShowAll(true); setVisibleCount(12); }}
                  className={`inline-flex h-11 items-center rounded-full border px-3.5 text-sm font-medium transition-colors ${
                    activeCategory === name
                      ? "border-secondary bg-secondary text-secondary-foreground"
                      : "border-border bg-card hover:border-secondary/60"}`}>
                  {name === "All tools" ? t("directory.allChip")
                    : t(`cat.${tfCategories.find((c) => c.name === name)?.id}` as TranslationKey)}
                </button>
              ))}
            </div>
            {showAll ? (
              <>
                <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {filtered.slice(0, visibleCount).map((tool) => (
                    <ToolCard key={tool.path} title={tool.name} description={tool.blurb}
                      icon={toolIconBySlug[tool.slug] ?? tool.icon} path={tool.path}
                      colorVar={colorVarForTool(tool)} />
                  ))}
                  {filtered.length === 0 && (
                    <p className="col-span-full py-6 text-muted-foreground">{t("directory.noTools", { search })}</p>
                  )}
                </div>
                {filtered.length > visibleCount && (
                  <button type="button" onClick={() => setVisibleCount((n) => n + 12)}
                    className="mt-5 mr-4 inline-flex h-11 items-center rounded-full border border-border bg-card px-5 text-sm font-semibold hover:border-secondary/60">
                    Show more tools ({filtered.length - visibleCount} left)
                  </button>
                )}
                <button type="button" onClick={() => setShowAll(false)}
                  className="mt-5 text-sm font-semibold text-muted-foreground hover:text-foreground">
                  {t("directory.showFewer")}
                </button>
              </>
            ) : (
              <button type="button" onClick={() => setShowAll(true)} className="mt-4 text-sm font-semibold text-secondary hover:underline">
                {t("directory.showFull")}
              </button>
            )}
          </div>
        </section>

        {/* 5. Privacy light panel */}
        <section id="privacy" aria-label="Privacy" className="scroll-mt-24 py-12 md:py-16">
          <div className="rounded-[14px] border border-border bg-surface2 p-6 text-foreground md:p-8">
            <p className="tf-eyebrow">{t("privacy.label")}</p>
            <h2 className="mt-1.5">{t("privacy.title")}</h2>
            <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {([1, 2, 3, 4] as const).map((n) => {
                const p = { t: t(`privacy.p${n}t` as TranslationKey), d: t(`privacy.p${n}d` as TranslationKey) };
                return (
                <div key={p.t}>
                  <TfCheckShieldIcon className="h-6 w-6 text-secondary" />
                  <h3 className="tf-card-title mt-2">{p.t}</h3>
                  <p className="tf-small mt-1 text-muted-foreground">{p.d}</p>
                </div>
                );
              })}
            </div>
            <p className="mt-6 max-w-3xl text-muted-foreground">{t("privacy.seo")}</p>
          </div>
        </section>

        {/* 6. Support / coffee */}
        <section aria-label="Support ToolsFlow" className="py-12 md:py-16">
          <div className="tf-card relative overflow-hidden flex flex-col gap-5 p-6 md:flex-row md:items-center md:p-10" style={{background:"linear-gradient(120deg, hsl(var(--highlight) / 0.14), hsl(var(--card)) 55%)"}}>
            <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-[16px]"
              style={{ background: "hsl(var(--highlight) / 0.22)", color: "hsl(var(--highlight))" }}>
              <TfCoffeeIcon className="h-7 w-7" />
            </span>
            <div className="flex-1">
              <h2 className="font-display text-2xl md:text-3xl">{t("support.title")}</h2>
              <p className="mt-2 max-w-xl text-muted-foreground">{t("support.body")}</p>
            </div>
            <NavLink to="/support-us" className="tf-btn-coffee h-12 shrink-0 rounded-[12px] px-6 text-base">
              <TfCoffeeIcon className="h-5 w-5" /> {t("coffee.button")}
            </NavLink>
          </div>
        </section>

        {/* 7. Guides & comparisons */}
        <section aria-label="Guides and comparisons" className="py-12 md:py-16">
          <SectionHead label={t("guides.label")} title={t("guides.title")} />
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {guides.map((g) => (
              <NavLink key={g.slug} to={`/guides/${g.slug}`} className="tf-card group transition-colors hover:border-secondary/50">
                <BookOpen className="h-5 w-5 text-secondary" />
                <span className="tf-card-title mt-3 block group-hover:text-secondary">{g.title}</span>
                <span className="tf-small mt-1 block text-muted-foreground">{t(g.descKey)}</span>
              </NavLink>
            ))}
            {comparisons.map((c) => (
              <NavLink key={c.slug} to={`/compare/${c.slug}`} className="tf-card group transition-colors hover:border-secondary/50">
                <BarChart3 className="h-5 w-5 text-secondary" />
                <span className="tf-card-title mt-3 block group-hover:text-secondary">{c.title}</span>
                <span className="tf-small mt-1 block text-muted-foreground">{t(c.descKey)}</span>
              </NavLink>
            ))}
          </div>
          <div className="mt-8 rounded-[14px] border border-border bg-surface2/60 p-4">
            <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">{t("guides.quickTasks")}</h3>
            <div className="mt-3 flex flex-wrap gap-1.5" aria-label={t("guides.quickTasks")}>
              {seoLinks.map((link) => (
                <NavLink key={link.path} to={link.path}
                  className="inline-flex h-8 items-center rounded-full border border-border bg-card px-3 text-[13px] font-medium text-muted-foreground transition-colors hover:border-secondary/60 hover:text-secondary">
                  {link.title}
                </NavLink>
              ))}
            </div>
          </div>
          <p className="mt-5 flex gap-5 text-sm font-bold">
            <NavLink to="/guides" className="text-secondary hover:underline">{t("guides.allGuides")}</NavLink>
            <NavLink to="/compare" className="text-secondary hover:underline">{t("guides.allComparisons")}</NavLink>
          </p>
        </section>

        {/* 8. FAQ */}
        <section aria-label="Frequently asked questions" className="py-12 md:py-16">
          <SectionHead label={t("faq.label")} title={t("faq.title")} />
          <div className="divide-y divide-border rounded-[14px] border border-border bg-card">
            {faqKeys.map((n) => (
              <details key={n} className="group p-5">
                <summary className="tf-card-title cursor-pointer list-none marker:hidden [&::-webkit-details-marker]:hidden">
                  {t(`faq.q${n}` as TranslationKey)}
                </summary>
                <p className="tf-small mt-2 max-w-3xl text-muted-foreground">{t(`faq.a${n}` as TranslationKey)}</p>
              </details>
            ))}
          </div>
        </section>
      </div>
    </>
  );
};

export default Home;
