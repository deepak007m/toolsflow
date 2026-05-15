import { useEffect, useState } from "react";
import { Menu, X, Search, Heart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { NavLink } from "@/components/NavLink";
import { StickySupport } from "@/components/StickySupport";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { useLocation, useNavigate } from "react-router-dom";

interface LayoutProps {
  children: React.ReactNode;
}

const tools = [
{ name: "PDF to JPG", path: "/pdf-to-jpg" },
{ name: "JPG to PDF", path: "/jpg-to-pdf" },
{ name: "Image Compressor", path: "/image-compressor" },
{ name: "Image Resizer", path: "/image-resizer" },
{ name: "Background Remover", path: "/background-remover" },
{ name: "AI Image Enhancer", path: "/ai-image-enhancer" },
{ name: "Text to Speech", path: "/text-to-speech" },
{ name: "Word Counter", path: "/word-counter" },
{ name: "Caption Generator", path: "/caption-generator" },
{ name: "QR Code Generator", path: "/qr-generator" },
{ name: "URL Shortener", path: "/url-shortener" },
{ name: "Password Generator", path: "/password-generator" },
{ name: "Color Picker", path: "/color-picker" },
{ name: "JSON Formatter", path: "/json-formatter" },
{ name: "Base64 Tool", path: "/base64-tool" }];


export const Layout = ({ children }: LayoutProps) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    // Lock to dark theme
    document.documentElement.classList.add("dark");
    try { localStorage.setItem("theme", "dark"); } catch {}
  }, []);


  const filteredTools = tools.filter((tool) =>
  tool.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (filteredTools.length > 0) {
      navigate(filteredTools[0].path);
      setSearchQuery("");
      setSidebarOpen(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col w-full">
      {/* Header */}
      <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur-xl supports-[backdrop-filter]:bg-background/80 shadow-card">
        <div className="container flex h-16 items-center gap-4 px-4">
          <Button
            variant="ghost"
            size="icon"
            aria-label={sidebarOpen ? "Close menu" : "Open menu"}
            className="md:hidden mr-2 transition-transform hover:scale-105"
            onClick={() => setSidebarOpen(!sidebarOpen)}>
            
            {sidebarOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </Button>
          
          <NavLink to="/" className="flex items-center space-x-2 font-bold text-xl">
            <span className="bg-gradient-primary bg-clip-text text-transparent">
              ​FlowTool 
            </span>
          </NavLink>

          {/* Search Bar - Hidden on mobile */}
          <div className="hidden md:flex flex-1 max-w-md">
            <form onSubmit={handleSearchSubmit} className="relative w-full" role="search">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                type="search"
                placeholder="Search tools... (press Enter)"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                aria-label="Search tools"
                className="pl-9 bg-muted/50 border-border/50 transition-all focus:shadow-glow" />
            </form>
          </div>

          <div className="flex items-center gap-2">
            <Button variant="default" size="sm" asChild className="hidden sm:inline-flex">
              <NavLink to="/support-us">
                <Heart className="h-4 w-4 mr-1" fill="currentColor" />
                Support Us
              </NavLink>
            </Button>
          </div>
        </div>

        {/* Mobile Search */}
        <div className="md:hidden px-4 pb-3">
          <form onSubmit={handleSearchSubmit} className="relative w-full" role="search">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              type="search"
              placeholder="Search tools..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              aria-label="Search tools"
              className="pl-9 bg-muted/50 border-border/50" />
          </form>
        </div>
      </header>

          <div className="flex items-center gap-2">
            <Button variant="default" size="sm" asChild className="hidden sm:inline-flex">
              <NavLink to="/support-us">
                <Heart className="h-4 w-4 mr-1" fill="currentColor" />
                Support Us
              </NavLink>
            </Button>
          </div>
        </div>

        {/* Mobile Search */}
        <div className="md:hidden px-4 pb-3">
          <div className="relative w-full">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              type="search"
              placeholder="Search tools..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9 bg-muted/50 border-border/50" />
            
          </div>
        </div>
      </header>

      <div className="flex-1 flex w-full">
        {/* Sidebar */}
        <aside
          className={`
            ${sidebarOpen ? "translate-x-0" : "-translate-x-full"}
            md:translate-x-0 fixed md:sticky top-16 left-0 z-40 w-64 h-[calc(100vh-4rem)]
            bg-sidebar border-r border-border/50 transition-transform duration-300 overflow-y-auto
            shadow-card
          `}>
          
          <nav className="p-4 space-y-2">
            <NavLink to="/" className="flex items-center px-3 py-2 rounded-lg text-sm transition-all hover:bg-sidebar-accent hover:shadow-card" activeClassName="bg-sidebar-accent text-sidebar-accent-foreground font-medium shadow-glow" onClick={() => setSidebarOpen(false)}>
              Home
            </NavLink>
            <NavLink to="/guides" className="flex items-center px-3 py-2 rounded-lg text-sm transition-all hover:bg-sidebar-accent hover:shadow-card" activeClassName="bg-sidebar-accent text-sidebar-accent-foreground font-medium shadow-glow" onClick={() => setSidebarOpen(false)}>
              Guides
            </NavLink>
            <NavLink to="/compare" className="flex items-center px-3 py-2 rounded-lg text-sm transition-all hover:bg-sidebar-accent hover:shadow-card" activeClassName="bg-sidebar-accent text-sidebar-accent-foreground font-medium shadow-glow" onClick={() => setSidebarOpen(false)}>
              Compare Tools
            </NavLink>
            <NavLink to="/about-us" className="flex items-center px-3 py-2 rounded-lg text-sm transition-all hover:bg-sidebar-accent hover:shadow-card" activeClassName="bg-sidebar-accent text-sidebar-accent-foreground font-medium shadow-glow" onClick={() => setSidebarOpen(false)}>
              About
            </NavLink>
            <NavLink to="/contact-us" className="flex items-center px-3 py-2 rounded-lg text-sm transition-all hover:bg-sidebar-accent hover:shadow-card" activeClassName="bg-sidebar-accent text-sidebar-accent-foreground font-medium shadow-glow" onClick={() => setSidebarOpen(false)}>
              Contact
            </NavLink>
            <NavLink to="/support-us" className="flex items-center px-3 py-2 rounded-lg text-sm transition-all hover:bg-sidebar-accent hover:shadow-card text-primary font-medium" activeClassName="bg-sidebar-accent text-sidebar-accent-foreground font-medium shadow-glow" onClick={() => setSidebarOpen(false)}>
              <Heart className="h-4 w-4 mr-2" fill="currentColor" />
              Support Us
            </NavLink>

            <div className="pt-4">
              <p className="px-3 text-xs font-semibold text-muted-foreground mb-2 uppercase tracking-wider">Tools</p>
              {(searchQuery ? filteredTools : tools).map((tool) =>
              <NavLink
                key={tool.path}
                to={tool.path}
                className="flex items-center px-3 py-2 rounded-lg text-sm transition-all hover:bg-sidebar-accent hover:shadow-card"
                activeClassName="bg-sidebar-accent text-sidebar-accent-foreground font-medium shadow-glow"
                onClick={() => setSidebarOpen(false)}>
                
                  {tool.name}
                </NavLink>
              )}
              {searchQuery && filteredTools.length === 0 &&
              <p className="px-3 py-2 text-sm text-muted-foreground">No tools found</p>
              }
            </div>
          </nav>
        </aside>

        {/* Overlay for mobile */}
        {sidebarOpen &&
        <div
          className="fixed inset-0 z-30 bg-background/80 backdrop-blur-sm md:hidden"
          onClick={() => setSidebarOpen(false)} />

        }

        {/* Main Content */}
        <main className="flex-1 w-full animate-fade-in">
          <div className="container max-w-6xl mx-auto p-4 md:p-8">
            {children}
          </div>
        </main>
      </div>

      <StickySupport />

      {/* Footer */}
      <footer className="w-full border-t bg-sidebar/50 backdrop-blur-sm mt-auto">
        <div className="container mx-auto px-4 py-8">
          <div className="grid grid-cols-2 md:grid-cols-5 gap-8">
            <div className="col-span-2 md:col-span-1 space-y-3">
              <h3 className="font-semibold text-lg">ToolsFlow</h3>
              <p className="text-sm text-muted-foreground">
                Your comprehensive collection of free online tools for everyday tasks.
              </p>
            </div>
            
            <div className="space-y-3">
              <h4 className="font-semibold text-sm">Navigation</h4>
              <div className="flex flex-col space-y-2 text-sm text-muted-foreground">
                <NavLink to="/" className="hover:text-primary transition-colors">Home</NavLink>
                <NavLink to="/guides" className="hover:text-primary transition-colors">Guides</NavLink>
                <NavLink to="/compare" className="hover:text-primary transition-colors">Compare Tools</NavLink>
              </div>
            </div>

            <div className="space-y-3">
              <h4 className="font-semibold text-sm">Popular Tools</h4>
              <div className="flex flex-col space-y-2 text-sm text-muted-foreground">
                <NavLink to="/image-compressor" className="hover:text-primary transition-colors">Image Compressor</NavLink>
                <NavLink to="/image-resizer" className="hover:text-primary transition-colors">Image Resizer</NavLink>
                <NavLink to="/jpg-to-pdf" className="hover:text-primary transition-colors">JPG to PDF</NavLink>
                <NavLink to="/qr-generator" className="hover:text-primary transition-colors">QR Generator</NavLink>
                <NavLink to="/background-remover" className="hover:text-primary transition-colors">Background Remover</NavLink>
              </div>
            </div>
            
            <div className="space-y-3">
              <h4 className="font-semibold text-sm">Popular Solutions</h4>
              <div className="flex flex-col space-y-2 text-sm text-muted-foreground">
                <NavLink to="/compress-image-to-20kb" className="hover:text-primary transition-colors">Compress Image to 20KB</NavLink>
                <NavLink to="/compress-image-to-50kb" className="hover:text-primary transition-colors">Compress Image to 50KB</NavLink>
                <NavLink to="/passport-size-photo-maker-india" className="hover:text-primary transition-colors">Passport Size Photo Maker</NavLink>
                <NavLink to="/reduce-image-size-without-losing-quality" className="hover:text-primary transition-colors">Reduce Image Size</NavLink>
                <NavLink to="/free-qr-code-generator" className="hover:text-primary transition-colors">Free QR Code Generator</NavLink>
              </div>
            </div>
            
            <div className="space-y-3">
              <h4 className="font-semibold text-sm">Company</h4>
              <div className="flex flex-col space-y-2 text-sm text-muted-foreground">
                <NavLink to="/about-us" className="hover:text-primary transition-colors">About Us</NavLink>
                <NavLink to="/contact-us" className="hover:text-primary transition-colors">Contact Us</NavLink>
              </div>
            </div>

            <div className="space-y-3">
              <h4 className="font-semibold text-sm">Legal</h4>
              <div className="flex flex-col space-y-2 text-sm text-muted-foreground">
                <NavLink to="/privacy-policy" className="hover:text-primary transition-colors">Privacy Policy</NavLink>
                <NavLink to="/terms-of-service" className="hover:text-primary transition-colors">Terms & Conditions</NavLink>
                <NavLink to="/disclaimer" className="hover:text-primary transition-colors">Disclaimer</NavLink>
                <NavLink to="/dmca" className="hover:text-primary transition-colors">DMCA</NavLink>
              </div>
            </div>
          </div>
          
          <div className="border-t border-border/50 mt-8 pt-6 text-center text-sm text-muted-foreground">
            <p>&copy; 2026 Pawankumar Loknath Matho. All rights reserved.</p>
            <p className="mt-2">Contact: <a href="mailto:pawanmahto1038@gmail.com" className="text-primary hover:underline">pawanmahto1038@gmail.com</a></p>
          </div>
        </div>
      </footer>
    </div>);

};