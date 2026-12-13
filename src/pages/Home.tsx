import { Helmet } from "react-helmet";
import { ArrowRight, BookOpen, BarChart3, Check, X } from "lucide-react";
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
  { title: "How to Compress Images for Online Forms", slug: "how-to-compress-images" },
  { title: "How to Convert JPG to PDF Online", slug: "how-to-convert-jpg-to-pdf" },
  { title: "How to Remove Image Backgrounds", slug: "how-to-remove-backgrounds" },
];
const comparisons = [
  { title: "PNG vs JPG – Which Format is Better?", slug: "png-vs-jpg" },
  { title: "Image Compressor vs Image Resizer", slug: "compressor-vs-resizer" },
  { title: "Best Free Image Converter Tools", slug: "best-image-converters" },
];

const faqs = [
  { q: "Are ToolsFlow tools really free?",
    a: "Yes. Every tool is free with no sign-up and no watermark. ToolsFlow is kept free by one student maker — if a tool helped you, you can buy a coffee on the support page." },
  { q: "Do my files get uploaded to a server?",
    a: "No. Tools run directly in your browser and your files are processed locally on your device. Photos, PDFs and documents never leave your device — you can verify this in your browser's Network tab." },
  { q: "How do I make a passport or visa photo?",
    a: "Open the passport photo maker, pick your country, drop your photo, adjust the crop to the head guide, then download the exact official size or a print-ready 4×6 sheet." },
  { q: "Which countries are supported for passport photos?",
    a: "18 countries and visas, including the US, UK, Canada, Australia, Germany, France, India, Schengen and China visa — each checked against the official government spec." },
  { q: "Does ToolsFlow work on my phone?",
    a: "Yes. Every tool is built mobile-first and works on phones, tablets and desktops with nothing to install." },
];

type Suggestion = { label: string; path: string };
const suggestionsFor = (file: File): Suggestion[] => {
  if (file.type.startsWith("image/")) return [
    { label: "Make a passport photo", path: "/passport-photo" },
    { label: "Compress this image", path: "/image-compressor" },
    { label: "Convert JPG to PDF", path: "/jpg-to-pdf" },
    { label: "Remove background", path: "/background-remover" },
    { label: "Resize image", path: "/image-resizer" },
  ];
  if (file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf")) return [
    { label: "Compress this PDF", path: "/pdf-compressor" },
    { label: "Convert PDF to JPG", path: "/pdf-to-jpg" },
  ];
  return [
    { label: "Count words & characters", path: "/word-counter" },
    { label: "Browse all 35 tools", path: "/#all-tools" },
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
  const [searchParams] = useSearchParams();
  const location = useLocation();
  const [search, setSearch] = useState(searchParams.get("q") ?? "");
  const [activeCategory, setActiveCategory] = useState("All tools");
  const [showAll, setShowAll] = useState(false);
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

  const onFile = (f: File | undefined) => { if (f) setDropped(f); };

  return (
    <>
      <Helmet>
        <title>Free Passport & Visa Photos + 35 Browser Tools – ToolsFlow</title>
        <meta name="description"
          content="Make free passport and visa photos for 18 countries at exact official size, plus 35 free image, PDF and text tools. No sign-up, no watermark — everything runs in your browser, files never leave your device." />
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
            <p className="tf-eyebrow">Free · No sign-up · Nothing uploaded</p>
            <h1 className="mt-3 max-w-xl">Free tools that never see your files.</h1>
            <p className="mt-4 max-w-xl text-lg text-muted-foreground">
              Passport and visa photos for <strong className="text-foreground">18 countries</strong>, plus
              image, PDF and text tools to <strong className="text-foreground">compress images online</strong>,{" "}
              <strong className="text-foreground">convert JPG to PDF</strong> and{" "}
              <strong className="text-foreground">resize images online</strong>. Everything runs in your browser.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <NavLink to="/passport-photo" className="tf-btn-primary">Make a passport photo</NavLink>
              <button type="button" onClick={() => openAllTools()} className="tf-btn-outline">
                Browse all 35 tools <ArrowRight className="h-4 w-4" />
              </button>
            </div>
            <ul className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-sm font-medium text-muted-foreground">
              {["No sign-up", "No watermark", "Files never leave your device"].map((t) => (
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
                <span className="tf-small text-muted-foreground">Nothing leaves this device</span>
              </div>
              <p className="mt-4 font-display text-xl font-bold">Drop a photo or PDF</p>
              <p className="tf-small mt-1 text-muted-foreground">We'll suggest the right tool. Your file is not uploaded.</p>
              {dropped ? (
                <div className="mt-4">
                  <p className="flex items-center gap-2 text-sm font-semibold">
                    <span className="min-w-0 flex-1 truncate">{dropped.name}</span>
                    <button type="button" aria-label="Clear file" onClick={() => setDropped(null)}
                      className="rounded-full p-1 text-muted-foreground hover:bg-accent hover:text-foreground">
                      <X className="h-4 w-4" />
                    </button>
                  </p>
                  <div className="mt-3 grid gap-2">
                    {suggestionsFor(dropped).map((s) => (
                      <NavLink key={s.path} to={s.path}
                        className="flex h-12 items-center justify-between rounded-[12px] border border-border bg-surface2 px-4 text-sm font-semibold transition-colors hover:border-secondary/60">
                        {s.label} <ArrowRight className="h-4 w-4 text-secondary" />
                      </NavLink>
                    ))}
                  </div>
                </div>
              ) : (
                <>
                  <button type="button" onClick={() => fileRef.current?.click()} className="tf-btn-outline mt-4 w-full">
                    Choose a file
                  </button>
                  <input ref={fileRef} type="file" className="hidden" aria-label="Choose a photo or PDF"
                    accept="image/*,application/pdf" onChange={(e) => onFile(e.target.files?.[0])} />
                  <p className="tf-small mt-4 text-muted-foreground">
                    Try:{" "}
                    <NavLink to="/passport-photo" className="font-semibold text-secondary hover:underline">passport photo</NavLink>{" · "}
                    <NavLink to="/image-compressor" className="font-semibold text-secondary hover:underline">compress image</NavLink>{" · "}
                    <NavLink to="/pdf-compressor" className="font-semibold text-secondary hover:underline">compress PDF</NavLink>
                  </p>
                </>
              )}
            </div>
          </div>
        </section>

        {/* 2. Passport strip */}
        <section aria-label="Passport and visa photos" className="border-y border-border bg-card py-6">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
            <p className="tf-card-title">Passport &amp; visa photos</p>
            <div className="flex flex-wrap items-center gap-2">
              {stripCountries.map((s) => (
                <NavLink key={s.slug} to={`/passport-photo/${s.slug}`}
                  className="inline-flex h-10 items-center gap-2 rounded-full border border-border bg-background px-3 text-sm font-semibold transition-colors hover:border-secondary/60">
                  <TfFlag slug={s.slug} className="h-4 w-6" />
                  {s.slug === "united-states" ? "US" : s.slug === "united-kingdom" ? "UK" : s.country}
                </NavLink>
              ))}
              <NavLink to="/passport-photo"
                className="inline-flex h-10 items-center gap-1 rounded-full px-3 text-sm font-bold text-secondary hover:underline">
                All 18 countries <ArrowRight className="h-4 w-4" />
              </NavLink>
            </div>
          </div>
          <p className="tf-small mt-3 text-muted-foreground">
            Official specs, last checked December 2026. Exact size download plus a print-ready 4×6 sheet — free, no watermark.
          </p>
        </section>

        {/* 3. Popular tools 8 tiles 4x2 */}
        <section aria-label="Popular tools" className="py-12 md:py-16">
          <SectionHead label="Popular" title="Popular free online tools" />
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
          <SectionHead label="Categories" title="Browse by category"
            sub="Pick by the job you need done — every tool runs locally, nothing is uploaded." />
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {tfCategories.map((cat) => (
              <div key={cat.id} id={`category-${cat.id}`} className="tf-card scroll-mt-24">
                <div className="flex items-center gap-3">
                  <span className="flex h-9 w-9 items-center justify-center rounded-[10px]" style={catChipStyle(cat.colorVar)}>
                    <cat.icon className="h-5 w-5" />
                  </span>
                  <h3 className="tf-card-title flex-1">{cat.name}</h3>
                  <span className="tf-small font-semibold" style={{ color: `hsl(var(${cat.colorVar}))` }}>{cat.countLabel}</span>
                </div>
                <p className="tf-small mt-2 text-muted-foreground">{cat.goal}</p>
                <div className="mt-3 divide-y divide-border border-t border-border">
                  {cat.id === "photos"
                    ? stripCountries.slice(0, 4).map((s) => (
                        <NavLink key={s.slug} to={`/passport-photo/${s.slug}`}
                          className="flex h-12 items-center gap-3 text-sm font-medium transition-colors hover:text-secondary">
                          <TfFlag slug={s.slug} className="h-4 w-6 shrink-0" />
                          <span className="flex-1 truncate">{s.country} {s.document.toLowerCase()} photo</span>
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
                    View all 18 countries <ArrowRight className="h-4 w-4" />
                  </NavLink>
                ) : (
                  <button type="button" onClick={() => openAllTools(cat.name)}
                    className="mt-3 inline-flex items-center gap-1 text-sm font-bold text-secondary hover:underline">
                    View all {cat.count} <ArrowRight className="h-4 w-4" />
                  </button>
                )}
              </div>
            ))}
          </div>

          {/* All-tools directory (collapsed until asked) */}
          <div ref={allToolsRef} id="all-tools" className="mt-10 scroll-mt-24">
            <h3 className="font-display text-xl font-bold">All 35 tools</h3>
            <div className="relative mt-4 max-w-lg">
              <TfSearchCommandIcon className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
              <Input type="search" placeholder="Search tools... (e.g. Image Compressor, QR Code)"
                value={search} onChange={(e) => { setSearch(e.target.value); setShowAll(true); }}
                className="h-12 rounded-full border-border bg-card pl-12 pr-4 text-base" />
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              {["All tools", ...tfCategories.filter((c) => c.tools.length).map((c) => c.name)].map((name) => (
                <button key={name} type="button" aria-pressed={activeCategory === name}
                  onClick={() => { setActiveCategory(name); setShowAll(true); }}
                  className={`inline-flex h-9 items-center rounded-full border px-3.5 text-sm font-medium transition-colors ${
                    activeCategory === name
                      ? "border-secondary bg-secondary text-secondary-foreground"
                      : "border-border bg-card hover:border-secondary/60"}`}>
                  {name}
                </button>
              ))}
            </div>
            {showAll ? (
              <>
                <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {filtered.map((tool) => (
                    <ToolCard key={tool.path} title={tool.name} description={tool.blurb}
                      icon={toolIconBySlug[tool.slug] ?? tool.icon} path={tool.path}
                      colorVar={colorVarForTool(tool)} />
                  ))}
                  {filtered.length === 0 && (
                    <p className="col-span-full py-6 text-muted-foreground">No tools found for "{search}"</p>
                  )}
                </div>
                <button type="button" onClick={() => setShowAll(false)}
                  className="mt-5 text-sm font-semibold text-muted-foreground hover:text-foreground">
                  Show fewer tools
                </button>
              </>
            ) : (
              <p className="tf-small mt-4 text-muted-foreground">
                35 tools across Photos &amp; ID, Images, PDF, Text, Developer and Social —{" "}
                <button type="button" onClick={() => setShowAll(true)} className="font-semibold text-secondary hover:underline">
                  show the full list
                </button>.
              </p>
            )}
          </div>
        </section>

        {/* 5. Privacy light panel */}
        <section aria-label="Privacy" className="py-12 md:py-16">
          <div className="rounded-[14px] border border-border bg-surface2 p-6 text-foreground md:p-8">
            <p className="tf-eyebrow">Privacy</p>
            <h2 className="mt-1.5">Your files stay on your device</h2>
            <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {[
                { t: "No uploads", d: "Files are read by this tab and processed with browser APIs." },
                { t: "No account", d: "Nothing to sign in to, no watermark, no daily limits." },
                { t: "No cloud processing", d: "Your photos and documents are never sent to a server." },
                { t: "Verify it yourself", d: "Open your browser's Network tab while a tool runs — no file leaves." },
              ].map((p) => (
                <div key={p.t}>
                  <TfCheckShieldIcon className="h-6 w-6 text-secondary" />
                  <h3 className="tf-card-title mt-2">{p.t}</h3>
                  <p className="tf-small mt-1 text-muted-foreground">{p.d}</p>
                </div>
              ))}
            </div>
            <p className="mt-6 max-w-3xl text-muted-foreground">
              ToolsFlow is a free online platform for everyday tasks:{" "}
              <NavLink to="/image-compressor" className="text-secondary hover:underline">compress images online</NavLink>,{" "}
              <NavLink to="/jpg-to-pdf" className="text-secondary hover:underline">convert JPG to PDF</NavLink>,{" "}
              <NavLink to="/qr-generator" className="text-secondary hover:underline">generate QR codes</NavLink>,{" "}
              <NavLink to="/image-resizer" className="text-secondary hover:underline">resize images online</NavLink>,{" "}
              <NavLink to="/compress-image-to-20kb" className="text-secondary hover:underline">compress an image to 20KB</NavLink> or{" "}
              <NavLink to="/convert-png-to-jpg-online" className="text-secondary hover:underline">convert PNG to JPG</NavLink> —
              fast, free and private, on phone or desktop, with nothing to install.
            </p>
          </div>
        </section>

        {/* 6. Support / coffee */}
        <section aria-label="Support ToolsFlow" className="py-12 md:py-16">
          <div className="tf-card flex flex-col gap-5 p-6 md:flex-row md:items-center md:p-8">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-[12px]"
              style={{ background: "hsl(var(--highlight) / 0.18)", color: "hsl(var(--highlight))" }}>
              <TfCoffeeIcon className="h-6 w-6" />
            </span>
            <div className="flex-1">
              <h2>Kept free by one student</h2>
              <p className="mt-2 max-w-2xl text-muted-foreground">
                ToolsFlow is built by Deepak, an 18-year-old BCA (AI) student in India, after college and
                exam forms kept rejecting his photos and PDFs. No ads, no paywall — coffee support funds
                new countries and new tools.
              </p>
            </div>
            <NavLink to="/support-us" className="tf-btn-coffee h-12 shrink-0 rounded-[12px] px-6 text-base">
              <TfCoffeeIcon className="h-5 w-5" /> Buy me a coffee
            </NavLink>
          </div>
        </section>

        {/* 7. Guides & comparisons */}
        <section aria-label="Guides and comparisons" className="py-12 md:py-16">
          <SectionHead label="Learn" title="Guides & comparisons" />
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {guides.map((g) => (
              <NavLink key={g.slug} to={`/guides/${g.slug}`} className="tf-card group transition-colors hover:border-secondary/50">
                <BookOpen className="h-5 w-5 text-secondary" />
                <span className="tf-card-title mt-3 block group-hover:text-secondary">{g.title}</span>
                <span className="tf-small mt-1 block text-muted-foreground">Step-by-step tutorial with tips and best practices.</span>
              </NavLink>
            ))}
            {comparisons.map((c) => (
              <NavLink key={c.slug} to={`/compare/${c.slug}`} className="tf-card group transition-colors hover:border-secondary/50">
                <BarChart3 className="h-5 w-5 text-secondary" />
                <span className="tf-card-title mt-3 block group-hover:text-secondary">{c.title}</span>
                <span className="tf-small mt-1 block text-muted-foreground">Honest comparison, verdict included.</span>
              </NavLink>
            ))}
          </div>
          <div className="mt-6 flex flex-wrap gap-2" aria-label="Popular solutions">
            {seoLinks.map((link) => (
              <NavLink key={link.path} to={link.path}
                className="inline-flex h-9 items-center rounded-full border border-border bg-card px-3.5 text-sm font-medium transition-colors hover:border-secondary/60 hover:text-secondary">
                {link.title}
              </NavLink>
            ))}
          </div>
          <p className="mt-5 flex gap-5 text-sm font-bold">
            <NavLink to="/guides" className="text-secondary hover:underline">All guides →</NavLink>
            <NavLink to="/compare" className="text-secondary hover:underline">All comparisons →</NavLink>
          </p>
        </section>

        {/* 8. FAQ */}
        <section aria-label="Frequently asked questions" className="py-12 md:py-16">
          <SectionHead label="FAQ" title="Questions, answered" />
          <div className="divide-y divide-border rounded-[14px] border border-border bg-card">
            {faqs.map((f) => (
              <details key={f.q} className="group p-5">
                <summary className="tf-card-title cursor-pointer list-none marker:hidden [&::-webkit-details-marker]:hidden">
                  {f.q}
                </summary>
                <p className="tf-small mt-2 max-w-3xl text-muted-foreground">{f.a}</p>
              </details>
            ))}
          </div>
        </section>
      </div>
    </>
  );
};

export default Home;
