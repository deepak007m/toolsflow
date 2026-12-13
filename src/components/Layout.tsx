import { useEffect, useRef, useState } from "react";
import { Menu, X, Search, Moon, Sun, ChevronDown } from "lucide-react";
import { TfSearchCommandIcon, TfCoffeeIcon } from "@/components/icons/icons";
import { NavLink } from "@/components/NavLink";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { CommandPalette, useCommandPalette } from "@/components/CommandPalette";
import { useTheme } from "@/hooks/use-theme";
import { tfCategories, catChipStyle } from "@/data/categories";
import flowtoolMark from "@/assets/flowtool-mark.png";

const navLinkCls =
  "inline-flex h-10 items-center gap-1 whitespace-nowrap rounded-full px-3.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground";

export const Layout = ({ children }: { children: React.ReactNode }) => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [openMenu, setOpenMenu] = useState<"tools" | "guides" | null>(null);
  const navRef = useRef<HTMLDivElement>(null);
  const { theme, toggleTheme } = useTheme();
  const { open: paletteOpen, setOpen: setPaletteOpen } = useCommandPalette();

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) setOpenMenu(null);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpenMenu(null);
    document.addEventListener("mousedown", onClick);
    document.addEventListener("keydown", onKey);
    return () => { document.removeEventListener("mousedown", onClick); document.removeEventListener("keydown", onKey); };
  }, []);

  const closeAll = () => { setOpenMenu(null); setMobileOpen(false); };

  return (
    <div className="flex min-h-screen w-full flex-col bg-background text-foreground">
      <header className="sticky top-0 z-50 w-full border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/85">
        <div className="tf-container flex h-16 flex-nowrap items-center gap-2 md:gap-3">
          <NavLink to="/" className="flex shrink-0 items-center gap-2 whitespace-nowrap" aria-label="ToolsFlow home">
            <img src={flowtoolMark} alt="ToolsFlow logo" width={36} height={36} className="h-9 w-9 shrink-0 object-contain" />
            <span className="font-display text-xl font-bold tracking-tight">ToolsFlow</span>
          </NavLink>

          {/* Centre nav — one line, no duplicates */}
          <nav ref={navRef} className="relative hidden flex-1 items-center justify-center gap-1 whitespace-nowrap lg:flex" aria-label="Main">
            <button type="button" className={navLinkCls} aria-expanded={openMenu === "tools"}
              onClick={() => setOpenMenu(openMenu === "tools" ? null : "tools")}>
              Tools <ChevronDown className="h-4 w-4" />
            </button>
            <NavLink to="/passport-photo" className={navLinkCls} activeClassName="text-foreground">Passport photos</NavLink>
            <button type="button" className={navLinkCls} aria-expanded={openMenu === "guides"}
              onClick={() => setOpenMenu(openMenu === "guides" ? null : "guides")}>
              Guides <ChevronDown className="h-4 w-4" />
            </button>

            {openMenu === "tools" && (
              <div className="absolute left-1/2 top-[calc(100%+10px)] w-[520px] -translate-x-1/2 rounded-[14px] border border-border bg-popover p-3 text-popover-foreground">
                <div className="grid grid-cols-2 gap-1">
                  {tfCategories.map((cat) => (
                    <NavLink key={cat.id} to={cat.href} onClick={closeAll}
                      className="flex items-center gap-3 rounded-[12px] p-3 transition-colors hover:bg-accent">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px]" style={catChipStyle(cat.colorVar)}>
                        <cat.icon className="h-5 w-5" />
                      </span>
                      <span className="min-w-0">
                        <span className="tf-card-title block">{cat.name}</span>
                        <span className="tf-small block text-muted-foreground">{cat.countLabel}</span>
                      </span>
                    </NavLink>
                  ))}
                </div>
                <NavLink to="/#all-tools" onClick={closeAll}
                  className="mt-2 block rounded-[12px] border-t border-border px-3 pt-3 text-sm font-semibold text-secondary hover:underline">
                  Browse all 35 tools →
                </NavLink>
              </div>
            )}
            {openMenu === "guides" && (
              <div className="absolute left-1/2 top-[calc(100%+10px)] w-[260px] -translate-x-1/2 rounded-[14px] border border-border bg-popover p-2 text-popover-foreground">
                {[
                  { to: "/guides", label: "Guides", sub: "Step-by-step tutorials" },
                  { to: "/compare", label: "Compare", sub: "Which tool or format wins" },
                ].map((item) => (
                  <NavLink key={item.to} to={item.to} onClick={closeAll}
                    className="block rounded-[12px] p-3 transition-colors hover:bg-accent">
                    <span className="tf-card-title block">{item.label}</span>
                    <span className="tf-small block text-muted-foreground">{item.sub}</span>
                  </NavLink>
                ))}
              </div>
            )}
          </nav>

          <div className="ml-auto flex shrink-0 flex-nowrap items-center gap-1.5 md:gap-2 lg:ml-0">
            <button type="button" onClick={() => setPaletteOpen(true)} aria-label="Search tools"
              className="hidden h-10 items-center gap-2 whitespace-nowrap rounded-full border border-border bg-card px-4 text-sm text-muted-foreground transition-colors hover:border-secondary/60 hover:text-foreground md:inline-flex">
              <TfSearchCommandIcon className="h-4 w-4" /> Search
              <kbd className="rounded-md border border-border bg-muted px-1.5 py-0.5 text-[10px] font-medium">Ctrl K</kbd>
            </button>
            <button type="button" onClick={() => setPaletteOpen(true)} aria-label="Search tools"
              className="inline-flex h-10 w-10 items-center justify-center rounded-full text-muted-foreground hover:bg-accent hover:text-foreground md:hidden">
              <Search className="h-5 w-5" />
            </button>
            <button type="button" onClick={toggleTheme}
              aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
              className="hidden h-10 w-10 items-center justify-center rounded-full text-muted-foreground hover:bg-accent hover:text-foreground sm:inline-flex">
              {theme === "dark" ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
            </button>
            <NavLink to="/support-us" className="tf-btn-coffee hidden sm:inline-flex">
              <TfCoffeeIcon className="h-4 w-4" /> Buy me a coffee
            </NavLink>
            <button type="button" onClick={() => setMobileOpen(!mobileOpen)}
              aria-label={mobileOpen ? "Close menu" : "Open menu"}
              className="inline-flex h-10 w-10 items-center justify-center rounded-full hover:bg-accent lg:hidden">
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile full sheet */}
      {mobileOpen && (
        <div className="fixed inset-0 z-[60] overflow-y-auto bg-background lg:hidden">
          <div className="tf-container flex h-16 items-center justify-between">
            <span className="flex items-center gap-2">
              <img src={flowtoolMark} alt="" width={36} height={36} className="h-9 w-9 object-contain" />
              <span className="font-display text-xl font-bold">ToolsFlow</span>
            </span>
            <button type="button" onClick={() => setMobileOpen(false)} aria-label="Close menu"
              className="inline-flex h-10 w-10 items-center justify-center rounded-full hover:bg-accent">
              <X className="h-5 w-5" />
            </button>
          </div>
          <nav className="tf-container space-y-6 pb-10 pt-2" aria-label="Mobile">
            <div className="grid gap-2">
              <NavLink to="/passport-photo" onClick={closeAll} className="tf-btn-primary w-full">Make a passport photo</NavLink>
              <NavLink to="/support-us" onClick={closeAll} className="tf-btn-coffee h-12 w-full rounded-[12px] text-base">
                <TfCoffeeIcon className="h-5 w-5" /> Buy me a coffee
              </NavLink>
            </div>
            <div>
              <p className="tf-eyebrow mb-3">Tools</p>
              <div className="grid gap-1">
                {tfCategories.map((cat) => (
                  <NavLink key={cat.id} to={cat.href} onClick={closeAll}
                    className="flex h-12 items-center gap-3 rounded-[12px] border border-border bg-card px-3">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px]" style={catChipStyle(cat.colorVar)}>
                      <cat.icon className="h-5 w-5" />
                    </span>
                    <span className="tf-card-title flex-1">{cat.name}</span>
                    <span className="tf-small text-muted-foreground">{cat.countLabel}</span>
                  </NavLink>
                ))}
              </div>
            </div>
            <div>
              <p className="tf-eyebrow mb-3">Learn</p>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { to: "/guides", label: "Guides" }, { to: "/compare", label: "Compare" },
                  { to: "/about-us", label: "About" }, { to: "/contact-us", label: "Contact" },
                ].map((i) => (
                  <NavLink key={i.to} to={i.to} onClick={closeAll}
                    className="flex h-12 items-center rounded-[12px] border border-border bg-card px-4 font-semibold">{i.label}</NavLink>
                ))}
              </div>
            </div>
            <button type="button" onClick={toggleTheme}
              className="flex h-12 w-full items-center gap-3 rounded-[12px] border border-border bg-card px-4 font-semibold">
              {theme === "dark" ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
              {theme === "dark" ? "Light mode" : "Dark mode"}
            </button>
          </nav>
        </div>
      )}

      <CommandPalette open={paletteOpen} onOpenChange={setPaletteOpen} />

      <main className="w-full flex-1 animate-fade-in">
        <div className="tf-container py-6 md:py-8">
          <Breadcrumbs />
          {children}
        </div>
      </main>

      <footer className="mt-auto w-full border-t border-border bg-card">
        <div className="tf-container py-10 md:py-12">
          <div className="grid grid-cols-2 gap-8 md:grid-cols-4">
            <div className="col-span-2 space-y-3 md:col-span-1">
              <p className="font-display text-lg font-bold">ToolsFlow</p>
              <p className="tf-small text-muted-foreground">
                Free passport &amp; visa photos for 18 countries, plus 35 browser tools.
                No sign-up, no watermark — files never leave your device.
              </p>
              <NavLink to="/support-us" className="tf-btn-coffee">
                <TfCoffeeIcon className="h-4 w-4" /> Buy me a coffee
              </NavLink>
            </div>
            <div className="space-y-3">
              <h4 className="tf-card-title">Tools</h4>
              <div className="flex flex-col gap-2 text-sm text-muted-foreground">
                <NavLink to="/passport-photo" className="hover:text-foreground">Passport photos</NavLink>
                <NavLink to="/image-compressor" className="hover:text-foreground">Image Compressor</NavLink>
                <NavLink to="/jpg-to-pdf" className="hover:text-foreground">JPG to PDF</NavLink>
                <NavLink to="/pdf-compressor" className="hover:text-foreground">PDF Compressor</NavLink>
                <NavLink to="/#all-tools" className="hover:text-foreground">All 35 tools</NavLink>
              </div>
            </div>
            <div className="space-y-3">
              <h4 className="tf-card-title">Learn</h4>
              <div className="flex flex-col gap-2 text-sm text-muted-foreground">
                <NavLink to="/guides" className="hover:text-foreground">Guides</NavLink>
                <NavLink to="/compare" className="hover:text-foreground">Compare tools</NavLink>
                <NavLink to="/about-us" className="hover:text-foreground">About</NavLink>
                <NavLink to="/contact-us" className="hover:text-foreground">Contact</NavLink>
              </div>
            </div>
            <div className="space-y-3">
              <h4 className="tf-card-title">Legal</h4>
              <div className="flex flex-col gap-2 text-sm text-muted-foreground">
                <NavLink to="/privacy-policy" className="hover:text-foreground">Privacy Policy</NavLink>
                <NavLink to="/terms-of-service" className="hover:text-foreground">Terms &amp; Conditions</NavLink>
                <NavLink to="/disclaimer" className="hover:text-foreground">Disclaimer</NavLink>
                <NavLink to="/dmca" className="hover:text-foreground">DMCA</NavLink>
              </div>
            </div>
          </div>
          <div className="mt-10 space-y-2 border-t border-border pt-6 text-sm text-muted-foreground">
            <div google-add-preferred-source-btn></div>
            <p>
              Made by Deepak Mahto, a BCA (AI) student in India. Official site:{" "}
              <a href="https://toolsflow.deepakmahto.me" className="font-medium text-foreground hover:underline">toolsflow.deepakmahto.me</a>
              {" "}— sites with similar names aren't affiliated, don't upload your files to them.
            </p>
            <p>
              © 2026 Deepak Mahto ·{" "}
              <a href="mailto:deepakmahto1038@gmail.com" className="text-secondary hover:underline">deepakmahto1038@gmail.com</a>
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
};
