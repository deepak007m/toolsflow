import { Helmet } from "react-helmet";
import { ArrowRight, BookOpen, BarChart3, Target, Check } from "lucide-react";
import { ToolCard } from "@/components/ToolCard";
import { Input } from "@/components/ui/input";
import { NavLink } from "@/components/NavLink";
import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { registryTools } from "@/data/toolRegistry";
import { TfFlag } from "@/components/icons/flags";
import {
  TfPassportPhotoIcon, TfSearchCommandIcon, TfDropUploadIcon, TfCoffeeIcon,
  TfCheckShieldIcon, TfDownloadIcon, toolIconBySlug, categoryIconByName,
} from "@/components/icons/icons";
import { CategoryChip, CountryCard, CoffeeCard } from "@/components/widgets";
import { passportSpecs } from "@/data/passportSpecs";

const homepageCategories: Record<string, string> = {
  image: "Image Tools",
  pdf: "PDF Tools",
  text: "Text Tools",
  social: "Utility Tools",
  web: "Utility Tools",
  "json-formatter": "Developer Tools",
  "base64-tool": "Developer Tools",
};

const allTools = registryTools.map((tool) => ({
  title: tool.name,
  description: tool.blurb,
  icon: tool.icon,
  path: tool.path,
  category: homepageCategories[tool.slug] ?? homepageCategories[tool.category],
}));

const categoryGoals: Record<string, string> = {
  "Image Tools": "Compress, resize and clean up photos for forms and the web.",
  "PDF Tools": "Convert and shrink PDFs without uploading your documents.",
  "Text Tools": "Count, convert and transform text in seconds.",
  "Utility Tools": "QR codes, passwords, colours and everyday quick jobs.",
  "Developer Tools": "Format and decode data right in the tab.",
};

const categories = ["Image Tools", "PDF Tools", "Text Tools", "Utility Tools", "Developer Tools"].map((name) => ({
  name,
  icon: categoryIconByName[name],
  goal: categoryGoals[name],
  tools: allTools.filter((t) => t.category === name),
}));

const popularSlugs = [
  "image-compressor", "background-remover", "jpg-to-pdf", "pdf-compressor",
  "image-resizer", "qr-generator", "word-counter", "password-generator", "json-formatter",
];
const popularTools = popularSlugs
  .map((slug) => allTools.find((t) => t.path === `/${slug}`))
  .filter(Boolean) as typeof allTools;

const topCountries = ["united-states", "united-kingdom", "india", "schengen-visa"]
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
  { title: "How to Generate Secure Passwords", slug: "how-to-generate-passwords" },
];

const comparisons = [
  { title: "PNG vs JPG – Which Format is Better?", slug: "png-vs-jpg" },
  { title: "Image Compressor vs Image Resizer", slug: "compressor-vs-resizer" },
  { title: "Best Free Image Converter Tools", slug: "best-image-converters" },
];

const faqs = [
  {
    q: "Are ToolsFlow tools really free?",
    a: "Yes. Every tool is free with no sign-up and no watermark. ToolsFlow is kept free by one student maker — if a tool helped you, you can buy a coffee on the support page.",
  },
  {
    q: "Do my files get uploaded to a server?",
    a: "No. Tools run directly in your browser and your files are processed locally on your device. Photos, PDFs and documents never leave your device.",
  },
  {
    q: "How do I make a passport or visa photo?",
    a: "Open the passport photo maker, pick your country, drop your photo, adjust the crop to the head guide, then download the exact official size or a print-ready 4×6 sheet.",
  },
  {
    q: "Which countries are supported for passport photos?",
    a: "18 countries and visas, including the US, UK, Canada, Australia, Germany, France, India, Schengen and China visa — each checked against the official government spec.",
  },
  {
    q: "Does ToolsFlow work on my phone?",
    a: "Yes. Every tool is built mobile-first and works on phones, tablets and desktops with nothing to install.",
  },
];

const SectionHead = ({ label, title, sub }: { label: string; title: string; sub?: string }) => (
  <div className="mb-6 md:mb-8">
    <p className="text-xs font-semibold uppercase tracking-[0.14em] text-secondary">{label}</p>
    <h2 className="mt-1.5 text-2xl md:text-3xl font-bold tracking-tight">{title}</h2>
    {sub && <p className="mt-2 max-w-2xl text-muted-foreground">{sub}</p>}
  </div>
);

const Home = () => {
  const [searchParams] = useSearchParams();
  const [search, setSearch] = useState(searchParams.get("q") ?? "");
  useEffect(() => {
    const q = searchParams.get("q");
    if (q !== null) setSearch(q);
  }, [searchParams]);
  const [activeCategory, setActiveCategory] = useState("All tools");
  const [showAll, setShowAll] = useState(false);
  const allToolsRef = useRef<HTMLElement>(null);

  const filtered = allTools.filter(
    (t) =>
      t.title.toLowerCase().includes(search.toLowerCase()) &&
      (activeCategory === "All tools" || t.category === activeCategory),
  );

  const openAllTools = (category = "All tools") => {
    setActiveCategory(category);
    setShowAll(true);
    requestAnimationFrame(() =>
      allToolsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }),
    );
  };

  return (
    <>
      <Helmet>
        <title>Free Passport & Visa Photos + 35 Browser Tools – ToolsFlow</title>
        <meta
          name="description"
          content="Make free passport and visa photos for 18 countries at exact official size, plus 35 free image, PDF and text tools. No sign-up, no watermark — everything runs in your browser, files never leave your device."
        />
        <link rel="canonical" href="https://toolsflow.deepakmahto.me/" />
        <script type="application/ld+json">{JSON.stringify({
          "@context": "https://schema.org",
          "@type": "ItemList",
          itemListElement: allTools.map((tool, index) => ({
            "@type": "ListItem",
            position: index + 1,
            name: tool.title,
            url: `https://toolsflow.deepakmahto.me${tool.path}`,
          })),
        })}</script>
        <script type="application/ld+json">{JSON.stringify({
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: faqs.map((f) => ({
            "@type": "Question",
            name: f.q,
            acceptedAnswer: { "@type": "Answer", text: f.a },
          })),
        })}</script>
      </Helmet>

      <div className="animate-slide-up space-y-14 md:space-y-20">
        {/* 1. Hero */}
        <section className="ambient-glow py-8 md:py-14">
          <div className="inline-flex items-center gap-2 rounded-full border border-border bg-card/70 px-3 py-1 text-xs font-medium text-muted-foreground backdrop-blur">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
            Runs in your browser · No upload
          </div>
          <h1 className="mt-5 max-w-3xl text-4xl font-extrabold leading-[1.08] tracking-tight text-foreground md:text-6xl">
            Free passport &amp; visa photos. Right in your browser.
          </h1>
          <p className="mt-5 max-w-2xl text-lg text-muted-foreground md:text-xl">
            Exact official size for <strong className="text-foreground">18 countries</strong>, plus{" "}
            <strong className="text-foreground">35 free tools</strong> to{" "}
            <strong className="text-foreground">compress images online</strong>,{" "}
            <strong className="text-foreground">convert JPG to PDF</strong> and{" "}
            <strong className="text-foreground">resize images online</strong> — fast, free and secure,
            with no sign-up required.
          </p>
          <div className="mt-7 flex flex-wrap items-center gap-3">
            <NavLink
              to="/passport-photo"
              className="inline-flex h-[46px] items-center gap-2 rounded-[14px] bg-secondary px-6 font-bold text-secondary-foreground transition-colors hover:bg-secondary/90"
            >
              <TfPassportPhotoIcon className="h-5 w-5" /> Make my passport photo
            </NavLink>
            <button
              type="button"
              onClick={() => openAllTools()}
              className="inline-flex h-[46px] items-center gap-2 rounded-[14px] border border-border bg-card px-6 font-semibold transition-colors hover:border-secondary/60"
            >
              Browse all 35 tools <ArrowRight className="h-4 w-4" />
            </button>
            <NavLink
              to="/support-us"
              className="inline-flex items-center gap-1.5 px-2 py-2 text-sm font-semibold text-muted-foreground transition-colors hover:text-foreground"
            >
              <TfCoffeeIcon className="h-4 w-4" /> Buy me a coffee
            </NavLink>
          </div>
          <ul className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-sm font-medium text-muted-foreground">
            {["No sign-up", "No watermark", "Files never leave your device"].map((t) => (
              <li key={t} className="inline-flex items-center gap-1.5">
                <Check className="h-4 w-4 text-emerald-500" /> {t}
              </li>
            ))}
          </ul>
        </section>

        {/* 2. Passport */}
        <section aria-label="Passport and visa photos">
          <SectionHead
            label="Passport photos"
            title={`Free passport & visa photos — ${passportSpecs.length} countries`}
            sub="Most sites charge ~$8 to crop a photo to size. Here it is free: drop your photo, pick your country, download the exact official size plus a print-ready 4×6 sheet."
          />
          <div className="mb-5 flex flex-wrap gap-1.5" aria-label="Supported countries">
            {passportSpecs.map((s) => (
              <NavLink key={s.slug} to={`/passport-photo/${s.slug}`} title={`${s.country} ${s.document} photo`}>
                <TfFlag slug={s.slug} className="h-6 w-9" />
              </NavLink>
            ))}
          </div>
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            {topCountries.map((spec) => (
              <CountryCard key={spec.slug} spec={spec} />
            ))}
          </div>
          <NavLink
            to="/passport-photo"
            className="mt-5 inline-flex items-center gap-1.5 font-semibold text-secondary hover:underline"
          >
            See all {passportSpecs.length} countries <ArrowRight className="h-4 w-4" />
          </NavLink>
        </section>

        {/* 3. Categories */}
        <section aria-label="Tool categories">
          <SectionHead
            label="Categories"
            title="Tools for every everyday job"
            sub="Pick a category by the job you need done — every tool runs locally, nothing is uploaded."
          />
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {categories.map((cat) => (
              <button
                key={cat.name}
                type="button"
                onClick={() => openAllTools(cat.name)}
                className="rounded-[18px] border border-border bg-card p-5 text-left shadow-card transition-all hover:border-secondary/50 hover:shadow-hover"
              >
                <span className="flex h-12 w-12 items-center justify-center rounded-[14px] border border-border bg-secondary/10">
                  <cat.icon className="h-6 w-6" />
                </span>
                <span className="mt-4 flex items-baseline gap-2">
                  <span className="text-lg font-semibold">{cat.name}</span>
                  <span className="rounded-full bg-muted px-2 py-0.5 text-xs font-medium text-muted-foreground">
                    {cat.tools.length} tools
                  </span>
                </span>
                <span className="mt-1 block text-sm leading-relaxed text-muted-foreground">{cat.goal}</span>
              </button>
            ))}
            <NavLink
              to="/passport-photo"
              className="rounded-[18px] border border-border bg-card p-5 shadow-card transition-all hover:border-secondary/50 hover:shadow-hover"
            >
              <span className="flex h-12 w-12 items-center justify-center rounded-[14px] border border-border bg-secondary/10">
                <TfPassportPhotoIcon className="h-6 w-6" />
              </span>
              <span className="mt-4 flex items-baseline gap-2">
                <span className="text-lg font-semibold">Passport Photos</span>
                <span className="rounded-full bg-muted px-2 py-0.5 text-xs font-medium text-muted-foreground">
                  {passportSpecs.length} countries
                </span>
              </span>
              <span className="mt-1 block text-sm leading-relaxed text-muted-foreground">
                Exact official size for passports and visas, print sheet included.
              </span>
            </NavLink>
          </div>
        </section>

        {/* 4. Popular tools */}
        <section aria-label="Popular tools">
          <SectionHead label="Popular" title="Popular free online tools" />
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {popularTools.map((tool) => (
              <ToolCard
                key={tool.path}
                title={tool.title}
                description={tool.description}
                icon={toolIconBySlug[tool.path.slice(1)] ?? tool.icon}
                path={tool.path}
                badge={tool.category.replace(" Tools", "")}
              />
            ))}
          </div>
          <button
            type="button"
            onClick={() => openAllTools()}
            className="mt-6 inline-flex h-[46px] items-center gap-2 rounded-[14px] border border-border bg-card px-6 font-semibold transition-colors hover:border-secondary/60"
          >
            View all 35 tools <ArrowRight className="h-4 w-4" />
          </button>
        </section>

        {/* 5. All tools (collapsed until asked) */}
        <section ref={allToolsRef} id="all-tools" aria-label="All tools" className="scroll-mt-24">
          <SectionHead
            label="Directory"
            title="All 35 tools"
            sub="Search or filter by category. Every tool is free, works on your phone, and processes files locally."
          />
          <div className="relative mb-5 max-w-lg">
            <TfSearchCommandIcon className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
            <kbd className="absolute right-4 top-1/2 -translate-y-1/2 rounded-md border border-border bg-muted px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground">⌘K</kbd>
            <Input
              type="search"
              placeholder="Search tools... (e.g. Image Compressor, QR Code)"
              value={search}
              onChange={(e) => { setSearch(e.target.value); setShowAll(true); }}
              className="h-12 rounded-full border-border bg-card pl-12 pr-14 text-base shadow-card transition-all focus:shadow-hover"
            />
          </div>
          <div className="mb-6 flex flex-wrap gap-2">
            <CategoryChip
              icon={TfSearchCommandIcon} label="All tools" count={allTools.length}
              active={activeCategory === "All tools"} onClick={() => { setActiveCategory("All tools"); setShowAll(true); }}
            />
            {categories.map((cat) => (
              <CategoryChip
                key={cat.name} icon={cat.icon} label={cat.name.replace(" Tools", "")} count={cat.tools.length}
                active={activeCategory === cat.name}
                onClick={() => { setActiveCategory(cat.name); setShowAll(true); }}
              />
            ))}
          </div>
          {showAll ? (
            <>
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {filtered.map((tool) => (
                  <ToolCard
                    key={tool.path}
                    title={tool.title}
                    description={tool.description}
                    icon={toolIconBySlug[tool.path.slice(1)] ?? tool.icon}
                    path={tool.path}
                    badge={tool.category.replace(" Tools", "")}
                  />
                ))}
                {filtered.length === 0 && (
                  <p className="col-span-full py-8 text-muted-foreground">No tools found for "{search}"</p>
                )}
              </div>
              <button
                type="button"
                onClick={() => setShowAll(false)}
                className="mt-6 text-sm font-semibold text-muted-foreground hover:text-foreground"
              >
                Show fewer tools
              </button>
            </>
          ) : (
            <p className="text-sm text-muted-foreground">
              {allTools.length} tools across image, PDF, text, utility and developer categories —{" "}
              <button type="button" onClick={() => setShowAll(true)} className="font-semibold text-secondary hover:underline">
                show the full list
              </button>
              .
            </p>
          )}
        </section>

        {/* 6. How it works */}
        <section aria-label="How it works">
          <SectionHead label="How it works" title="Done in three steps, nothing uploaded" />
          <ol className="grid grid-cols-1 gap-5 md:grid-cols-3">
            {[
              { icon: TfDropUploadIcon, title: "1. Drop your file", desc: "Drop a photo, PDF or text into the tool — it stays on your device." },
              { icon: TfPassportPhotoIcon, title: "2. Pick country or tool", desc: "Choose your country spec or the job you need, adjust in seconds." },
              { icon: TfDownloadIcon, title: "3. Download exact size", desc: "Get the exact official size, print sheet or converted file instantly." },
            ].map((step) => (
              <li key={step.title} className="rounded-[18px] border border-border bg-card p-5 shadow-card">
                <span className="flex h-12 w-12 items-center justify-center rounded-[14px] border border-border bg-secondary/10">
                  <step.icon className="h-6 w-6" />
                </span>
                <h3 className="mt-4 font-semibold">{step.title}</h3>
                <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{step.desc}</p>
              </li>
            ))}
          </ol>
          <p className="mt-5 inline-flex items-center gap-2 text-sm font-medium text-muted-foreground">
            <TfCheckShieldIcon className="h-4 w-4 text-emerald-500" />
            Privacy-first by design: processing happens locally in your browser, so sensitive
            documents and personal photos remain completely under your control.
          </p>
        </section>

        {/* Popular solutions (SEO internal links) */}
        <section aria-label="Popular solutions">
          <SectionHead
            label="Solutions"
            title="Popular solutions"
            sub="Quick tools for specific needs — compress to exact sizes, resize for forms, and more."
          />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {seoLinks.map((link) => (
              <NavLink
                key={link.path} to={link.path}
                className="group flex items-center gap-3 rounded-[14px] border border-border bg-card p-4 shadow-card transition-all hover:border-secondary/50 hover:shadow-hover"
              >
                <Target className="h-5 w-5 shrink-0 text-secondary" />
                <span className="text-sm font-medium transition-colors group-hover:text-secondary">{link.title}</span>
              </NavLink>
            ))}
          </div>
        </section>

        {/* 7. Why free / coffee + about copy */}
        <section aria-label="Why ToolsFlow is free" className="grid grid-cols-1 gap-5 lg:grid-cols-3">
          <div className="rounded-[22px] border border-border bg-card p-6 shadow-card md:p-8 lg:col-span-2">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-secondary">Why free</p>
            <h2 className="mt-1.5 text-2xl font-bold tracking-tight md:text-3xl">About our free online tools</h2>
            <div className="mt-4 max-w-3xl space-y-4 text-muted-foreground">
              <p>
                ToolsFlow is a free online platform offering useful utilities for everyday tasks. Our tools help users{" "}
                <NavLink to="/image-compressor" className="text-secondary hover:underline">compress images online</NavLink>,{" "}
                <NavLink to="/jpg-to-pdf" className="text-secondary hover:underline">convert JPG to PDF</NavLink>,{" "}
                <NavLink to="/qr-generator" className="text-secondary hover:underline">generate QR codes</NavLink>,{" "}
                <NavLink to="/image-resizer" className="text-secondary hover:underline">resize images online</NavLink>, and
                perform other tasks quickly without installing software. Whether you need to{" "}
                <NavLink to="/compress-image-to-20kb" className="text-secondary hover:underline">compress an image to 20KB</NavLink>{" "}
                or <NavLink to="/convert-png-to-jpg-online" className="text-secondary hover:underline">convert PNG to JPG</NavLink>,
                we have the right tool for you.
              </p>
              <p>
                All tools run directly in your browser, ensuring speed, security, and privacy. Your files are
                processed locally on your device and are never uploaded to any server. Whether you are a student
                preparing assignments, a professional handling documents, or a casual user looking for quick
                solutions, our <strong className="text-foreground">free online tools</strong> are designed to simplify
                your daily work — optimized for both desktop and mobile, so you can work from anywhere.
              </p>
              <p>
                Built by Deepak Mahto, an 18-year-old BCA (AI) student, after college and exam forms kept
                rejecting his photos and PDFs. No sign-up, no watermark, no uploads — free for everyone,
                kept alive by people who can buy a coffee.
              </p>
            </div>
          </div>
          <CoffeeCard />
        </section>

        {/* 8. Guides + compare */}
        <section aria-label="Guides">
          <div className="mb-6 flex items-end justify-between gap-4 md:mb-8">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-secondary">Learn</p>
              <h2 className="mt-1.5 text-2xl font-bold tracking-tight md:text-3xl">Guides</h2>
            </div>
            <NavLink to="/guides" className="inline-flex shrink-0 items-center gap-1 text-sm font-semibold text-secondary hover:underline">
              View all <ArrowRight className="h-4 w-4" />
            </NavLink>
          </div>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            {guides.map((g) => (
              <NavLink
                key={g.slug} to={`/guides/${g.slug}`}
                className="group rounded-[18px] border border-border bg-card p-5 shadow-card transition-all hover:border-secondary/50 hover:shadow-hover"
              >
                <span className="flex items-start gap-3">
                  <BookOpen className="mt-0.5 h-5 w-5 shrink-0 text-secondary" />
                  <span>
                    <span className="block font-semibold transition-colors group-hover:text-secondary">{g.title}</span>
                    <span className="mt-1 block text-sm text-muted-foreground">
                      Step-by-step tutorial with tips and best practices.
                    </span>
                  </span>
                </span>
              </NavLink>
            ))}
          </div>
          <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-3">
            {comparisons.map((c) => (
              <NavLink
                key={c.slug} to={`/compare/${c.slug}`}
                className="group rounded-[18px] border border-border bg-card p-5 shadow-card transition-all hover:border-secondary/50 hover:shadow-hover"
              >
                <span className="flex items-start gap-3">
                  <BarChart3 className="mt-0.5 h-5 w-5 shrink-0 text-secondary" />
                  <span className="font-semibold transition-colors group-hover:text-secondary">{c.title}</span>
                </span>
              </NavLink>
            ))}
          </div>
          <NavLink to="/compare" className="mt-5 inline-flex items-center gap-1 text-sm font-semibold text-secondary hover:underline">
            Compare all tools <ArrowRight className="h-4 w-4" />
          </NavLink>
        </section>

        {/* 9. FAQ */}
        <section aria-label="Frequently asked questions">
          <SectionHead label="FAQ" title="Questions, answered" />
          <div className="divide-y divide-border rounded-[18px] border border-border bg-card shadow-card">
            {faqs.map((f) => (
              <details key={f.q} className="group p-5">
                <summary className="cursor-pointer list-none font-semibold marker:hidden [&::-webkit-details-marker]:hidden">
                  {f.q}
                </summary>
                <p className="mt-2 max-w-3xl text-sm leading-relaxed text-muted-foreground">{f.a}</p>
              </details>
            ))}
          </div>
        </section>
      </div>
    </>
  );
};

export default Home;
