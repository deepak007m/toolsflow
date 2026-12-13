import { useState } from "react";
import { Menu, X, Search, Moon, Sun, Star } from "lucide-react";
import { TfSearchCommandIcon } from "@/components/icons/icons";
import { Button } from "@/components/ui/button";
import { NavLink } from "@/components/NavLink";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { MegaMenu } from "@/components/MegaMenu";
import { CommandPalette, useCommandPalette } from "@/components/CommandPalette";
import { useTheme } from "@/hooks/use-theme";
import { useFavorites } from "@/hooks/use-favorites";
import { registryTools, toolCategories } from "@/data/toolRegistry";
import flowtoolMark from "@/assets/flowtool-mark.png";

interface LayoutProps {
  children: React.ReactNode;
}

export const Layout = ({ children }: LayoutProps) => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { theme, toggleTheme } = useTheme();
  const { open: paletteOpen, setOpen: setPaletteOpen } = useCommandPalette();
  const { favorites } = useFavorites();

  const favoriteTools = registryTools.filter((tool) => favorites.includes(tool.slug));

  return (
    <div className="min-h-screen flex flex-col w-full bg-background text-foreground">
      <header className="sticky top-0 z-50 w-full border-b border-border bg-background/95 backdrop-blur-xl supports-[backdrop-filter]:bg-background/80">
        <div className="mx-auto flex h-16 w-full max-w-7xl items-center gap-3 px-4">
          <Button
            variant="ghost"
            size="icon"
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            className="lg:hidden"
            onClick={() => setMobileOpen((prev) => !prev)}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </Button>

          <NavLink to="/" className="flex items-center gap-2 font-bold text-xl shrink-0">
            <img
              src={flowtoolMark}
              alt="ToolsFlow logo"
              width={40}
              height={40}
              className="h-9 w-9 md:h-10 md:w-10 object-contain shrink-0"
            />
            <span className="bg-gradient-primary bg-clip-text text-transparent">ToolsFlow</span>
          </NavLink>

          <nav className="hidden flex-1 items-center justify-center gap-1 lg:flex" aria-label="Main">
            {[
              { to: "/passport-photo", label: "Passport Photos" },
              { to: "/#all-tools", label: "Tools" },
              { to: "/guides", label: "Guides" },
              { to: "/support-us", label: "Support" },
            ].map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className="rounded-full px-3.5 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
                activeClassName="text-foreground"
              >
                {item.label}
              </NavLink>
            ))}
            <MegaMenu />
          </nav>

          <button
            type="button"
            onClick={() => setPaletteOpen(true)}
            className="hidden sm:inline-flex items-center gap-2 rounded-full border border-border bg-card px-4 py-2 text-sm text-muted-foreground transition-colors hover:border-secondary/60 hover:text-foreground"
            aria-label="Search tools"
          >
            <TfSearchCommandIcon className="h-4 w-4" />
            <span className="hidden md:inline">Search tools</span>
            <kbd className="hidden md:inline rounded-md border border-border bg-muted px-1.5 py-0.5 text-[10px] font-medium">
              ⌘K
            </kbd>
          </button>

          <Button
            variant="ghost"
            size="icon"
            onClick={() => setPaletteOpen(true)}
            aria-label="Search tools"
            className="sm:hidden"
          >
            <Search className="h-5 w-5" />
          </Button>

          <Button
            variant="ghost"
            size="icon"
            onClick={toggleTheme}
            aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
          >
            {theme === "dark" ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
          </Button>
        </div>

        {/* Mobile navigation */}
        {mobileOpen && (
          <div className="lg:hidden border-t border-border bg-popover text-popover-foreground max-h-[70vh] overflow-y-auto">
            <nav className="mx-auto max-w-7xl px-4 py-4 space-y-5">
              <div className="grid grid-cols-2 gap-1">
                {[
                  { to: "/passport-photo", label: "Passport Photos" },
                  { to: "/#all-tools", label: "All Tools" },
                  { to: "/guides", label: "Guides" },
                  { to: "/support-us", label: "Support / Coffee" },
                ].map((item) => (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    onClick={() => setMobileOpen(false)}
                    className="rounded-lg px-3 py-2.5 text-sm font-semibold transition-colors hover:bg-accent hover:text-accent-foreground"
                  >
                    {item.label}
                  </NavLink>
                ))}
              </div>
              {favoriteTools.length > 0 && (
                <div>
                  <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Favorites
                  </p>
                  <div className="grid grid-cols-2 gap-1">
                    {favoriteTools.map((tool) => (
                      <NavLink
                        key={tool.slug}
                        to={tool.path}
                        onClick={() => setMobileOpen(false)}
                        className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm transition-colors hover:bg-accent hover:text-accent-foreground"
                      >
                        <Star className="h-4 w-4 fill-current text-secondary" />
                        {tool.name}
                      </NavLink>
                    ))}
                  </div>
                </div>
              )}

              {toolCategories.map((category) => {
                const tools = registryTools.filter((tool) => tool.category === category.id);
                if (tools.length === 0) return null;
                return (
                  <div key={category.id}>
                    <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                      {category.label}
                    </p>
                    <div className="grid grid-cols-2 gap-1">
                      {tools.map((tool) => (
                        <NavLink
                          key={tool.slug}
                          to={tool.path}
                          onClick={() => setMobileOpen(false)}
                          className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm transition-colors hover:bg-accent hover:text-accent-foreground"
                          activeClassName="bg-accent text-accent-foreground font-medium"
                        >
                          <tool.icon className="h-4 w-4 text-muted-foreground" />
                          {tool.name}
                        </NavLink>
                      ))}
                    </div>
                  </div>
                );
              })}

              <div className="grid grid-cols-2 gap-1 border-t border-border pt-4">
                {[
                  { to: "/guides", label: "Guides" },
                  { to: "/compare", label: "Compare Tools" },
                  { to: "/about-us", label: "About Us" },
                  { to: "/contact-us", label: "Contact Us" },
                ].map((item) => (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    onClick={() => setMobileOpen(false)}
                    className="rounded-lg px-3 py-2 text-sm transition-colors hover:bg-accent hover:text-accent-foreground"
                  >
                    {item.label}
                  </NavLink>
                ))}
              </div>
            </nav>
          </div>
        )}
      </header>


      <CommandPalette open={paletteOpen} onOpenChange={setPaletteOpen} />

      <main className="flex-1 w-full animate-fade-in">
        <div className="mx-auto w-full max-w-7xl px-4 py-6 md:px-8 md:py-10">
          <Breadcrumbs />
          {children}
        </div>
      </main>


      <footer className="w-full border-t border-border bg-muted/30 mt-auto">
        <div className="mx-auto max-w-7xl px-4 py-8">
          <div className="grid grid-cols-2 md:grid-cols-5 gap-8">
            <div className="col-span-2 md:col-span-1 space-y-3">
              <h3 className="font-semibold text-lg">ToolsFlow</h3>
              <p className="text-sm text-muted-foreground">
                Free passport &amp; visa photos for 18 countries, plus 35 browser tools.
                No sign-up, no watermark — files never leave your device.
              </p>
              <p className="text-sm text-muted-foreground">
                Official site:{" "}
                <a href="https://toolsflow.deepakmahto.me" className="font-medium text-foreground hover:underline">
                  toolsflow.deepakmahto.me
                </a>{" "}
                by Deepak Mahto. Sites with similar names aren't affiliated — don't upload your files to them.
              </p>
            </div>

            <div className="space-y-3">
              <h4 className="font-semibold text-sm">Explore</h4>
              <div className="flex flex-col space-y-2 text-sm text-muted-foreground">
                <NavLink to="/" className="hover:text-primary transition-colors">Home</NavLink>
                <NavLink to="/passport-photo" className="hover:text-primary transition-colors">Passport Photos</NavLink>
                <NavLink to="/#all-tools" className="hover:text-primary transition-colors">All Tools</NavLink>
                <NavLink to="/guides" className="hover:text-primary transition-colors">Guides</NavLink>
                <NavLink to="/compare" className="hover:text-primary transition-colors">Compare Tools</NavLink>
              </div>
            </div>

            <div className="space-y-3">
              <h4 className="font-semibold text-sm">Tools</h4>
              <div className="flex flex-col space-y-2 text-sm text-muted-foreground">
                <NavLink to="/image-compressor" className="hover:text-primary transition-colors">Image Compressor</NavLink>
                <NavLink to="/image-resizer" className="hover:text-primary transition-colors">Image Resizer</NavLink>
                <NavLink to="/jpg-to-pdf" className="hover:text-primary transition-colors">JPG to PDF</NavLink>
                <NavLink to="/qr-generator" className="hover:text-primary transition-colors">QR Generator</NavLink>
                <NavLink to="/background-remover" className="hover:text-primary transition-colors">Background Remover</NavLink>
              </div>
            </div>

            <div className="space-y-3">
              <h4 className="font-semibold text-sm">Categories &amp; Solutions</h4>
              <div className="flex flex-col space-y-2 text-sm text-muted-foreground">
                <NavLink to="/image-compressor-for-online-forms" className="hover:text-primary transition-colors">Compress Images for Forms</NavLink>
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
                <NavLink to="/support-us" className="hover:text-primary transition-colors">Support Us</NavLink>
              </div>
            </div>

            <div className="space-y-3">
              <h4 className="font-semibold text-sm">Legal</h4>
              <div className="flex flex-col space-y-2 text-sm text-muted-foreground">
                <NavLink to="/privacy-policy" className="hover:text-primary transition-colors">Privacy Policy</NavLink>
                <NavLink to="/terms-of-service" className="hover:text-primary transition-colors">Terms &amp; Conditions</NavLink>
                <NavLink to="/disclaimer" className="hover:text-primary transition-colors">Disclaimer</NavLink>
                <NavLink to="/dmca" className="hover:text-primary transition-colors">DMCA</NavLink>
              </div>
            </div>
          </div>

          <div className="border-t border-border mt-8 pt-6 text-center text-sm text-muted-foreground">
            <div google-add-preferred-source-btn></div>
            <p>&copy; 2026 Deepak Mahto. All rights reserved.</p>
            <p className="mt-2">
              Contact: <a href="mailto:deepakmahto1038@gmail.com" className="text-primary hover:underline">deepakmahto1038@gmail.com</a>
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
};
