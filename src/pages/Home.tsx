import { Helmet } from "react-helmet";
import { FileImage, FileText, Image, Scissors, Volume2, Type, QrCode, Link2, Lock, Palette, Trash2, Search, Zap, Shield, Smartphone, Download, CheckCircle, ArrowRight, BookOpen, BarChart3, Target, Sparkles, Code, Hash } from "lucide-react";
import { ToolCard } from "@/components/ToolCard";
import { Input } from "@/components/ui/input";
import { NavLink } from "@/components/NavLink";
import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";

const allTools = [
  { title: "PDF to JPG", description: "Convert PDF pages to high-quality JPG images", icon: FileImage, path: "/pdf-to-jpg", category: "PDF Tools" },
  { title: "JPG to PDF", description: "Convert multiple JPG images into a single PDF", icon: FileText, path: "/jpg-to-pdf", category: "PDF Tools" },
  { title: "Image Compressor", description: "Reduce image file size without losing quality", icon: Image, path: "/image-compressor", category: "Image Tools" },
  { title: "Image Resizer", description: "Resize images to specific dimensions", icon: Scissors, path: "/image-resizer", category: "Image Tools" },
  { title: "Background Remover", description: "Remove background from images automatically", icon: Trash2, path: "/background-remover", category: "Image Tools" },
  { title: "AI Image Enhancer", description: "Upscale and sharpen images with AI", icon: Sparkles, path: "/ai-image-enhancer", category: "Image Tools" },
  { title: "Text to Speech", description: "Convert text to natural-sounding speech", icon: Volume2, path: "/text-to-speech", category: "Text Tools" },
  { title: "Word Counter", description: "Count words, characters, and sentences", icon: Type, path: "/word-counter", category: "Text Tools" },
  { title: "Caption Generator", description: "Generate captions & hashtags for social media", icon: Hash, path: "/caption-generator", category: "Text Tools" },
  { title: "QR Code Generator", description: "Create QR codes for URLs, text, and more", icon: QrCode, path: "/qr-generator", category: "Utility Tools" },
  { title: "URL Shortener", description: "Create short, shareable links", icon: Link2, path: "/url-shortener", category: "Utility Tools" },
  { title: "Password Generator", description: "Generate secure random passwords", icon: Lock, path: "/password-generator", category: "Utility Tools" },
  { title: "Color Picker", description: "Pick and convert colors between formats", icon: Palette, path: "/color-picker", category: "Utility Tools" },
  { title: "JSON Formatter", description: "Format, validate, and minify JSON", icon: Code, path: "/json-formatter", category: "Developer Tools" },
  { title: "Base64 Tool", description: "Encode & decode Base64 strings", icon: Lock, path: "/base64-tool", category: "Developer Tools" },
];

const categories = [
  { name: "Image Tools", icon: Image, tools: allTools.filter(t => t.category === "Image Tools"), color: "from-emerald-500/20 to-emerald-600/10 border-emerald-500/30" },
  { name: "PDF Tools", icon: FileText, tools: allTools.filter(t => t.category === "PDF Tools"), color: "from-blue-500/20 to-blue-600/10 border-blue-500/30" },
  { name: "Text Tools", icon: Type, tools: allTools.filter(t => t.category === "Text Tools"), color: "from-amber-500/20 to-amber-600/10 border-amber-500/30" },
  { name: "Utility Tools", icon: Zap, tools: allTools.filter(t => t.category === "Utility Tools"), color: "from-violet-500/20 to-violet-600/10 border-violet-500/30" },
  { name: "Developer Tools", icon: Code, tools: allTools.filter(t => t.category === "Developer Tools"), color: "from-rose-500/20 to-rose-600/10 border-rose-500/30" },
];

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
  const filtered = allTools.filter(t => t.title.toLowerCase().includes(search.toLowerCase()));

  return (
    <>
      <Helmet>
        <title>Free Online Tools for Image, PDF & Text – Fast & Secure</title>
        <meta name="description" content="Use free online tools to compress images, convert PDF, generate QR codes, and more. Fast, secure, and easy-to-use tools for everyday needs." />
        <link rel="canonical" href="https://toolsflow.deepakmahto.me/" />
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
            Fast, free, secure, and easy-to-use tools for everyday tasks. <strong className="text-foreground">Compress images online</strong>, <strong className="text-foreground">convert JPG to PDF</strong>, <strong className="text-foreground">resize images online</strong>, generate QR codes, and more — no sign-up required, everything runs in your browser.
          </p>
          <div className="max-w-lg mx-auto relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
            <Input
              type="search"
              placeholder="Search tools... (e.g. Image Compressor, QR Code)"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-12 h-12 text-base bg-card border-border rounded-xl shadow-card transition-all focus:shadow-hover"
            />
          </div>
          {/* Trust bar */}
          <div className="pt-4">
            <p className="inline-block text-xs md:text-sm text-muted-foreground bg-muted/60 border border-border rounded-full px-4 py-1.5">
              Built for speed, accuracy, and absolute data privacy
            </p>
          </div>
        </section>


        {/* Popular Tools */}
        <section>
          <h2 className="text-2xl md:text-3xl font-bold text-center mb-8">Popular Free Online Tools</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {(search ? filtered : allTools).map((tool, i) => (
              <div key={tool.path} className="animate-fade-in" style={{ animationDelay: `${i * 0.05}s` }}>
                <ToolCard
                  title={tool.title}
                  description={tool.description}
                  icon={tool.icon}
                  path={tool.path}
                  gradient={i % 2 === 0 ? "bg-gradient-to-br from-primary to-primary/80" : "bg-gradient-to-br from-secondary to-secondary/80"}
                />
              </div>
            ))}
            {search && filtered.length === 0 && (
              <p className="col-span-full text-center text-muted-foreground py-8">No tools found for "{search}"</p>
            )}
          </div>
        </section>

        {/* Tool Categories */}
        <section>
          <h2 className="text-2xl md:text-3xl font-bold text-center mb-8">Popular Categories</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {categories.map((cat) => (
              <div key={cat.name} className={`p-6 rounded-2xl border bg-gradient-to-br ${cat.color} transition-all hover:scale-[1.02]`}>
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
