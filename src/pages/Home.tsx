import { Helmet } from "react-helmet";
import { Zap, Shield, Smartphone, Download, CheckCircle, ArrowRight, BookOpen, BarChart3, Target } from "lucide-react";
import { ToolCard } from "@/components/ToolCard";
import { Input } from "@/components/ui/input";
import { NavLink } from "@/components/NavLink";
import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { registryTools } from "@/data/toolRegistry";
import { TfFlag } from "@/components/icons/flags";
import { TfPassportPhotoIcon, TfSearchCommandIcon, toolIconBySlug, categoryIconByName } from "@/components/icons/icons";
import { CategoryChip } from "@/components/widgets";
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

const categories = ["Image Tools", "PDF Tools", "Text Tools", "Utility Tools", "Developer Tools"].map((name) => ({
  name,
  icon: categoryIconByName[name],
  tools: allTools.filter(t => t.category === name),
}));

const whyUs = [
  { icon: Zap, title: "Free to Use", desc: "All tools are 100% free with no hidden charges." },
  { icon: CheckCircle, title: "Fast Processing", desc: "Get results in seconds with optimized algorithms." },
  { icon: Download, title: "No Installation", desc: "Works directly in your browser — nothing to download." },
  { icon: Smartphone, title: "Mobile Friendly", desc: "Works perfectly on phones, tablets, and desktops." },
  { icon: Shield, title: "Secure & Private", desc: "Your files never leave your device. Everything stays local." },
];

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

const Home = () => {
  const [searchParams] = useSearchParams();
  const [search, setSearch] = useState(searchParams.get("q") ?? "");
  useEffect(() => {
    const q = searchParams.get("q");
    if (q !== null) setSearch(q);
  }, [searchParams]);
  const [activeCategory, setActiveCategory] = useState("All tools");
  const filtered = allTools.filter(t =>
    t.title.toLowerCase().includes(search.toLowerCase()) &&
    (activeCategory === "All tools" || t.category === activeCategory));

  return (
    <>
      <Helmet>
        <title>Free Online Tools for Image, PDF & Text – Fast & Secure</title>
        <meta name="description" content="Use free online tools to compress images, convert PDF, generate QR codes, and more. Fast, secure, and easy-to-use tools for everyday needs." />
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
      </Helmet>

      <div className="space-y-16 animate-slide-up">
        {/* Hero Section */}
        <section className="ambient-glow text-center space-y-6 py-10 md:py-16">
          <div className="inline-flex items-center gap-2 rounded-full border border-border bg-card/70 backdrop-blur px-3 py-1 text-xs font-medium text-muted-foreground">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
            Trusted by developers &amp; students worldwide
          </div>
          <h1 className="text-4xl md:text-6xl font-extrabold text-foreground leading-[1.1] max-w-4xl mx-auto">
            Free Online Tools for Images, PDFs, and Text
          </h1>
          <p className="text-lg md:text-xl text-muted-foreground max-w-3xl mx-auto">
            Fast, free, secure, and easy-to-use tools for everyday tasks. <strong className="text-foreground">35 free tools</strong> — <strong className="text-foreground">compress images online</strong>, <strong className="text-foreground">convert JPG to PDF</strong>, <strong className="text-foreground">resize images online</strong>, generate QR codes, and more — no sign-up required, everything runs in your browser.
          </p>
          <div className="max-w-lg mx-auto relative">
            <TfSearchCommandIcon className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
            <kbd className="absolute right-4 top-1/2 -translate-y-1/2 rounded-md border border-border bg-muted px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground">⌘K</kbd>
            <Input
              type="search"
              placeholder="Search tools... (e.g. Image Compressor, QR Code)"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-12 pr-14 h-12 text-base bg-card border-border rounded-full shadow-card transition-all focus:shadow-hover"
            />
          </div>
          {/* Trust bar */}
          <div className="pt-4">
            <p className="inline-block text-xs md:text-sm text-muted-foreground bg-muted/60 border border-border rounded-full px-4 py-1.5">
              Built for speed, accuracy, and absolute data privacy
            </p>
          </div>
        </section>


        {/* Passport wedge */}
        <section className="p-8 md:p-10 rounded-[22px] border border-border bg-card shadow-hover text-center space-y-4">
          <span className="inline-flex p-3 rounded-[14px] border border-border bg-secondary/10"><TfPassportPhotoIcon className="h-7 w-7" /></span>
          <h2 className="text-2xl md:text-3xl font-bold">Free Passport &amp; Visa Photos — {passportSpecs.length} Countries</h2>
          <div className="flex flex-wrap justify-center gap-1.5" aria-label="Supported countries">
            {passportSpecs.map((s) => (
              <NavLink key={s.slug} to={`/passport-photo/${s.slug}`} title={`${s.country} ${s.document} photo`}>
                <TfFlag slug={s.slug} className="w-9 h-6" />
              </NavLink>
            ))}
          </div>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Drop your photo, pick your country, download the exact official size plus a
            print-ready 4×6 sheet. Most sites charge ~$8 for this — here it is free, no
            sign-up, no watermark, and your photo never leaves your device.
          </p>
          <NavLink
            to="/passport-photo"
            className="inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3 font-semibold text-primary-foreground hover:bg-primary/90 transition-colors"
          >
            Make my passport photo <ArrowRight className="h-4 w-4" />
          </NavLink>
        </section>

        {/* Popular Tools */}
        <section>
          <h2 className="text-2xl md:text-3xl font-bold text-center mb-6">Popular Free Online Tools</h2>
          <div className="flex flex-wrap justify-center gap-2 mb-8">
            <CategoryChip icon={TfSearchCommandIcon} label="All tools" count={allTools.length}
              active={activeCategory === "All tools"} onClick={() => setActiveCategory("All tools")} />
            {categories.map((cat) => (
              <CategoryChip key={cat.name} icon={cat.icon} label={cat.name.replace(" Tools", "")} count={cat.tools.length}
                active={activeCategory === cat.name} onClick={() => setActiveCategory(cat.name)} />
            ))}
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {filtered.map((tool, i) => (
              <div key={tool.path} className="animate-fade-in" style={{ animationDelay: `${i * 0.05}s` }}>
                <ToolCard
                  title={tool.title}
                  description={tool.description}
                  icon={toolIconBySlug[tool.path.slice(1)] ?? tool.icon}
                  path={tool.path}
                />
              </div>
            ))}
            {filtered.length === 0 && (
              <p className="col-span-full text-center text-muted-foreground py-8">No tools found for "{search}"</p>
            )}
          </div>
        </section>

        {/* Tool Categories */}
        <section>
          <h2 className="text-2xl md:text-3xl font-bold text-center mb-8">Popular Categories</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {categories.map((cat) => (
              <div key={cat.name} className="p-6 rounded-[18px] border border-border bg-card shadow-card transition-all hover:shadow-hover hover:border-secondary/50">
                <div className="flex items-center gap-3 mb-4">
                  <cat.icon className="h-6 w-6 text-foreground" />
                  <h3 className="font-semibold text-lg">{cat.name}</h3>
                </div>
                <ul className="space-y-2">
                  {cat.tools.map((tool) => (
                    <li key={tool.path}>
                      <NavLink to={tool.path} className="text-sm text-muted-foreground hover:text-primary transition-colors flex items-center gap-1.5">
                        <ArrowRight className="h-3 w-3" />
                        {tool.title}
                      </NavLink>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>

        {/* SEO Pages Section */}
        <section>
          <h2 className="text-2xl md:text-3xl font-bold text-center mb-3">Popular Solutions</h2>
          <p className="text-center text-muted-foreground mb-8">Quick tools for specific needs — compress to exact sizes, resize for forms, and more.</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {seoLinks.map((link) => (
              <NavLink key={link.path} to={link.path} className="p-4 rounded-xl bg-card border border-border/50 shadow-card hover:shadow-hover transition-all group flex items-center gap-3">
                <Target className="h-5 w-5 text-primary shrink-0" />
                <span className="font-medium text-sm group-hover:text-primary transition-colors">{link.title}</span>
              </NavLink>
            ))}
          </div>
        </section>

        {/* Why Use Our Tools */}
        <section>
          <h2 className="text-2xl md:text-3xl font-bold text-center mb-8">Why Use Our Free Online Tools</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-5">
            {whyUs.map((item) => (
              <div key={item.title} className="text-center p-5 rounded-2xl bg-card border border-border/50 shadow-card hover:shadow-hover transition-all">
                <div className="mx-auto w-12 h-12 rounded-xl bg-gradient-primary flex items-center justify-center mb-3 shadow-glow">
                  <item.icon className="h-6 w-6 text-primary-foreground" />
                </div>
                <h3 className="font-semibold mb-1">{item.title}</h3>
                <p className="text-sm text-muted-foreground">{item.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* About Our Tools */}
        <section className="p-8 md:p-10 bg-gradient-to-br from-card to-muted/30 rounded-2xl border border-border/50 shadow-hover">
          <h2 className="text-2xl md:text-3xl font-bold mb-4">About Our Free Online Tools</h2>
          <div className="text-muted-foreground space-y-4 max-w-4xl">
            <p>
              ToolsFlow is a free online platform offering useful utilities for everyday tasks. Our tools help users <NavLink to="/image-compressor" className="text-primary hover:underline">compress images online</NavLink>, <NavLink to="/jpg-to-pdf" className="text-primary hover:underline">convert JPG to PDF</NavLink>, <NavLink to="/qr-generator" className="text-primary hover:underline">generate QR codes</NavLink>, <NavLink to="/image-resizer" className="text-primary hover:underline">resize images online</NavLink>, and perform other tasks quickly without installing software. Whether you need to <NavLink to="/compress-image-to-20kb" className="text-primary hover:underline">compress an image to 20KB</NavLink> or <NavLink to="/convert-png-to-jpg-online" className="text-primary hover:underline">convert PNG to JPG</NavLink>, we have the right tool for you.
            </p>
            <p>
              All tools run directly in your browser, ensuring speed, security, and privacy. Your files are processed locally on your device and are never uploaded to any server. This means your sensitive documents, personal photos, and private data remain completely under your control at all times.
            </p>
            <p>
              Whether you are a student preparing assignments, a professional handling documents, or a casual user looking for quick solutions, our <strong>free online tools</strong> are designed to simplify your daily work. We continuously improve our tools and add new ones to meet the growing needs of our users. Every tool is optimized for both desktop and mobile use, so you can work from anywhere.
            </p>
          </div>
        </section>

        {/* Guides Section */}
        <section>
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-2xl md:text-3xl font-bold">Guides</h2>
            <NavLink to="/guides" className="text-primary hover:underline text-sm flex items-center gap-1">
              View all <ArrowRight className="h-4 w-4" />
            </NavLink>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            {guides.map((g) => (
              <NavLink key={g.slug} to={`/guides/${g.slug}`} className="p-5 rounded-2xl bg-card border border-border/50 shadow-card hover:shadow-hover transition-all group">
                <div className="flex items-start gap-3">
                  <BookOpen className="h-5 w-5 text-primary mt-0.5 shrink-0" />
                  <div>
                    <h3 className="font-semibold group-hover:text-primary transition-colors">{g.title}</h3>
                    <p className="text-sm text-muted-foreground mt-1">Step-by-step tutorial with tips and best practices.</p>
                  </div>
                </div>
              </NavLink>
            ))}
          </div>
        </section>

        {/* Compare Tools Section */}
        <section>
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-2xl md:text-3xl font-bold">Compare Tools</h2>
            <NavLink to="/compare" className="text-primary hover:underline text-sm flex items-center gap-1">
              View all <ArrowRight className="h-4 w-4" />
            </NavLink>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
            {comparisons.map((c) => (
              <NavLink key={c.slug} to={`/compare/${c.slug}`} className="p-5 rounded-2xl bg-card border border-border/50 shadow-card hover:shadow-hover transition-all group">
                <div className="flex items-start gap-3">
                  <BarChart3 className="h-5 w-5 text-primary mt-0.5 shrink-0" />
                  <h3 className="font-semibold group-hover:text-primary transition-colors">{c.title}</h3>
                </div>
              </NavLink>
            ))}
          </div>
        </section>

        {/* Privacy Banner */}
        <section className="p-8 bg-gradient-to-br from-card to-muted/30 rounded-2xl border border-border/50 text-center shadow-hover">
          <p className="text-muted-foreground mb-2">🔒 Privacy-First Design</p>
          <p className="text-sm text-muted-foreground max-w-2xl mx-auto">
            All tools work directly in your browser. Your files are processed locally and never leave your device.
          </p>
        </section>
      </div>
    </>
  );
};

export default Home;
