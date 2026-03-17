import { Helmet } from "react-helmet";
import { FileImage, FileText, Image, Scissors, Volume2, Type, QrCode, Link2, Lock, Palette, Trash2, Search, Zap, Shield, Smartphone, Download, CheckCircle, ArrowRight, BookOpen, BarChart3 } from "lucide-react";
import { ToolCard } from "@/components/ToolCard";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { NavLink } from "@/components/NavLink";
import { useState } from "react";

const allTools = [
  { title: "PDF to JPG", description: "Convert PDF pages to high-quality JPG images", icon: FileImage, path: "/pdf-to-jpg", category: "PDF Tools" },
  { title: "JPG to PDF", description: "Convert multiple JPG images into a single PDF", icon: FileText, path: "/jpg-to-pdf", category: "PDF Tools" },
  { title: "Image Compressor", description: "Reduce image file size without losing quality", icon: Image, path: "/image-compressor", category: "Image Tools" },
  { title: "Image Resizer", description: "Resize images to specific dimensions", icon: Scissors, path: "/image-resizer", category: "Image Tools" },
  { title: "Background Remover", description: "Remove background from images automatically", icon: Trash2, path: "/background-remover", category: "Image Tools" },
  { title: "Text to Speech", description: "Convert text to natural-sounding speech", icon: Volume2, path: "/text-to-speech", category: "Text Tools" },
  { title: "Word Counter", description: "Count words, characters, and sentences", icon: Type, path: "/word-counter", category: "Text Tools" },
  { title: "QR Code Generator", description: "Create QR codes for URLs, text, and more", icon: QrCode, path: "/qr-generator", category: "Utility Tools" },
  { title: "URL Shortener", description: "Create short, shareable links", icon: Link2, path: "/url-shortener", category: "Utility Tools" },
  { title: "Password Generator", description: "Generate secure random passwords", icon: Lock, path: "/password-generator", category: "Utility Tools" },
  { title: "Color Picker", description: "Pick and convert colors between formats", icon: Palette, path: "/color-picker", category: "Utility Tools" },
];

const categories = [
  { name: "Image Tools", icon: Image, tools: allTools.filter(t => t.category === "Image Tools"), color: "from-emerald-500/20 to-emerald-600/10 border-emerald-500/30" },
  { name: "PDF Tools", icon: FileText, tools: allTools.filter(t => t.category === "PDF Tools"), color: "from-blue-500/20 to-blue-600/10 border-blue-500/30" },
  { name: "Text Tools", icon: Type, tools: allTools.filter(t => t.category === "Text Tools"), color: "from-amber-500/20 to-amber-600/10 border-amber-500/30" },
  { name: "Utility Tools", icon: Zap, tools: allTools.filter(t => t.category === "Utility Tools"), color: "from-violet-500/20 to-violet-600/10 border-violet-500/30" },
];

const whyUs = [
  { icon: Zap, title: "Free to Use", desc: "All tools are 100% free with no hidden charges." },
  { icon: CheckCircle, title: "Fast Processing", desc: "Get results in seconds with optimized algorithms." },
  { icon: Download, title: "No Installation", desc: "Works directly in your browser — nothing to download." },
  { icon: Smartphone, title: "Mobile Friendly", desc: "Works perfectly on phones, tablets, and desktops." },
  { icon: Shield, title: "Secure & Private", desc: "Your files never leave your device. Everything stays local." },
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
  const [search, setSearch] = useState("");
  const filtered = allTools.filter(t => t.title.toLowerCase().includes(search.toLowerCase()));

  return (
    <>
      <Helmet>
        <title>Free Online Tools for Images, PDFs & Text | All-in-One Tools</title>
        <meta name="description" content="Free online tools to convert, compress, resize images, generate QR codes, shorten URLs, and more. Fast, secure, and no sign-up required." />
      </Helmet>

      <div className="space-y-16 animate-slide-up">
        {/* Hero Section */}
        <section className="text-center space-y-6 py-8 md:py-12">
          <h1 className="text-4xl md:text-6xl font-extrabold bg-gradient-primary bg-clip-text text-transparent leading-tight">
            Free Online Tools for Images, PDFs, and Text
          </h1>
          <p className="text-lg md:text-xl text-muted-foreground max-w-3xl mx-auto">
            Fast, free, secure, and easy-to-use tools for everyday tasks. No sign-up required, no watermarks, unlimited usage — everything runs in your browser.
          </p>
          <div className="max-w-lg mx-auto relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
            <Input
              type="search"
              placeholder="Search tools... (e.g. Image Compressor, QR Code)"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-12 h-12 text-base bg-muted/50 border-border/50 rounded-xl transition-all focus:shadow-glow"
            />
          </div>
        </section>

        {/* Popular Tools */}
        <section>
          <h2 className="text-2xl md:text-3xl font-bold text-center mb-8">Popular Tools</h2>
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

        {/* Why Use Our Tools */}
        <section>
          <h2 className="text-2xl md:text-3xl font-bold text-center mb-8">Why Use Our Tools</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-5">
            {whyUs.map((item) => (
              <div key={item.title} className="text-center p-5 rounded-2xl bg-card border border-border/50 shadow-card hover:shadow-hover transition-all">
                <div className="mx-auto w-12 h-12 rounded-xl bg-gradient-primary flex items-center justify-center mb-3 shadow-glow">
                  <item.icon className="h-6 w-6 text-white" />
                </div>
                <h3 className="font-semibold mb-1">{item.title}</h3>
                <p className="text-sm text-muted-foreground">{item.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* About Our Tools */}
        <section className="p-8 md:p-10 bg-gradient-to-br from-card to-muted/30 rounded-2xl border border-border/50 shadow-hover">
          <h2 className="text-2xl md:text-3xl font-bold mb-4">About Our Tools</h2>
          <div className="text-muted-foreground space-y-4 max-w-4xl">
            <p>
              All-in-One Tools is a free online platform offering useful utilities for everyday tasks. Our tools help users convert files, compress images, generate QR codes, and perform other tasks quickly without installing software. Whether you need to convert a PDF to JPG, compress large images for email, or create a strong password, we have the right tool for you.
            </p>
            <p>
              All tools run directly in your browser, ensuring speed, security, and privacy. Your files are processed locally on your device and are never uploaded to any server. This means your sensitive documents, personal photos, and private data remain completely under your control at all times.
            </p>
            <p>
              Whether you are a student preparing assignments, a professional handling documents, or a casual user looking for quick solutions, our tools are designed to simplify your daily work. We continuously improve our tools and add new ones to meet the growing needs of our users. Every tool is optimized for both desktop and mobile use, so you can work from anywhere.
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
