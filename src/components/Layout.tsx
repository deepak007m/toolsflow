import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { track } from "@/lib/analytics";
import { Menu, X, Search, Moon, Sun, ChevronDown, Settings as SettingsIcon } from "lucide-react";
import { useLocation } from "react-router-dom";
import { registryTools } from "@/data/toolRegistry";
import { recordToolVisit } from "@/lib/localData";
import { TfSearchCommandIcon, TfCoffeeIcon } from "@/components/icons/icons";
import { NavLink } from "@/components/NavLink";
import { MobileTabBar } from "@/components/MobileTabBar";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { openFeedback, FEEDBACK_EVENT } from "@/lib/feedbackBus";
import { useInstallPrompt } from "@/components/InstallApp";
import { Download } from "lucide-react";

// Palette + feedback (with Supabase client) load after first paint / on demand.
const CommandPalette = lazy(() => import("@/components/CommandPalette"));
const FeedbackWidget = lazy(() => import("@/components/Feedback"));
import { useTheme } from "@/hooks/use-theme";
import { tfCategories, catChipStyle } from "@/data/categories";
import { LogoMark } from "@/components/LogoMark";
import { useLanguage } from "@/i18n/LanguageContext";
import { LanguageSwitcher, LocalPill } from "@/i18n/LanguageSwitcher";
import type { TranslationKey } from "@/i18n/translations";

const navLinkCls =
  "inline-flex h-11 items-center gap-1 whitespace-nowrap rounded-full px-3.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground";

export const Layout = ({ children }: { children: React.ReactNode }) => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [openMenu, setOpenMenu] = useState<"tools" | "guides" | null>(null);
  const navRef = useRef<HTMLDivElement>(null);
  const { theme, toggleTheme } = useTheme();
  const { t } = useLanguage();
  const { showButton: showInstall, install: installApp } = useInstallPrompt();
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [paletteLoaded, setPaletteLoaded] = useState(false);
  const [feedbackLoaded, setFeedbackLoaded] = useState(false);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() === "k" && (e.metaKey || e.ctrlKey) && !e.altKey) {
        e.preventDefault(); setPaletteLoaded(true); setPaletteOpen((v) => !v);
      }
    };
    const onFeedback = () => setFeedbackLoaded(true);
    document.addEventListener("keydown", onKey);
    window.addEventListener(FEEDBACK_EVENT, onFeedback);
    const idle = window.setTimeout(() => { setPaletteLoaded(true); setFeedbackLoaded(true); }, 2500);
    return () => { document.removeEventListener("keydown", onKey); window.removeEventListener(FEEDBACK_EVENT, onFeedback); window.clearTimeout(idle); };
  }, []);
  const location = useLocation();

  // Recently used tools: record slug only (toggleable in Settings).
  useEffect(() => {
    const tool = registryTools.find((x) => x.path === location.pathname);
    if (tool) recordToolVisit(tool.slug);
    else if (location.pathname === "/passport-photo") recordToolVisit("passport-photo");
    else if (location.pathname.startsWith("/passport-photo/"))
      recordToolVisit(`passport-photo/${location.pathname.slice("/passport-photo/".length)}`);
  }, [location.pathname]);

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
      <a href="#main-content" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[100] focus:rounded-full focus:bg-primary focus:px-4 focus:py-2 focus:text-primary-foreground">Skip to content</a>
      <header className="sticky top-0 z-50 w-full border-b border-border/50 bg-background/70 shadow-[0_8px_32px_-16px_rgba(0,0,0,0.25)] backdrop-blur-xl backdrop-saturate-150 supports-[backdrop-filter]:bg-background/55">
        <div className="tf-container flex h-16 flex-nowrap items-center gap-2 md:gap-3">
          <NavLink to="/" className="flex shrink-0 items-center gap-2 whitespace-nowrap" aria-label={t("nav.home")}>
            <LogoMark className="h-9 w-9" />
            <span className="font-display text-xl font-bold tracking-tight">ToolsFlow</span>
          </NavLink>

          {/* Centre nav — one line, no duplicates */}
          <nav ref={navRef} className="relative hidden flex-1 items-center justify-center gap-1 whitespace-nowrap lg:flex" aria-label="Main">
            <button type="button" className={navLinkCls} aria-expanded={openMenu === "tools"}
              onClick={() => setOpenMenu(openMenu === "tools" ? null : "tools")}>
              {t("nav.tools")} <ChevronDown className="h-4 w-4" />
            </button>
            <NavLink to="/passport-photo" className={navLinkCls} activeClassName="text-foreground">{t("nav.passport")}</NavLink>
            <button type="button" className={navLinkCls} aria-expanded={openMenu === "guides"}
              onClick={() => setOpenMenu(openMenu === "guides" ? null : "guides")}>
              {t("nav.guides")} <ChevronDown className="h-4 w-4" />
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
                        <span className="tf-card-title block">{t(`cat.${cat.id}` as TranslationKey)}</span>
                        <span className="tf-small block text-muted-foreground">{t(cat.id === "photos" ? "cat.countCountries" : "cat.countTools", { count: cat.count })}</span>
                      </span>
                    </NavLink>
                  ))}
                </div>
                <NavLink to="/#all-tools" onClick={closeAll}
                  className="mt-2 block rounded-[12px] border-t border-border px-3 pt-3 text-sm font-semibold text-secondary hover:underline">
                  {t("nav.browseAll")}
                </NavLink>
              </div>
            )}
            {openMenu === "guides" && (
              <div className="absolute left-1/2 top-[calc(100%+10px)] w-[260px] -translate-x-1/2 rounded-[14px] border border-border bg-popover p-2 text-popover-foreground">
                {[
                  { to: "/guides", label: t("nav.guides"), sub: t("nav.guidesSub") },
                  { to: "/compare", label: t("nav.compare"), sub: t("nav.compareSub") },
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
            <LocalPill className="hidden md:block" />
            <LanguageSwitcher />
            <button type="button" onClick={() => { setPaletteLoaded(true); setPaletteOpen(true); }} aria-label={t("nav.searchTools")}
              aria-keyshortcuts="Control+K Meta+K" aria-haspopup="dialog"
              className="hidden h-10 items-center gap-2 whitespace-nowrap rounded-full border border-border bg-card px-4 text-sm text-muted-foreground transition-colors hover:border-secondary/60 hover:text-foreground md:inline-flex">
              <TfSearchCommandIcon className="h-4 w-4" /> {t("nav.search")}
              <kbd className="rounded-md border border-border bg-muted px-1.5 py-0.5 text-[10px] font-medium">Ctrl K</kbd>
            </button>
            <button type="button" onClick={() => { setPaletteLoaded(true); setPaletteOpen(true); }} aria-label={t("nav.searchTools")}
              aria-haspopup="dialog"
              className="inline-flex h-11 w-11 items-center justify-center rounded-full text-muted-foreground hover:bg-accent hover:text-foreground md:hidden">
              <Search className="h-5 w-5" />
            </button>
            <button type="button" onClick={toggleTheme}
              aria-label={theme === "dark" ? t("nav.switchLight") : t("nav.switchDark")}
              className="hidden h-11 w-11 items-center justify-center rounded-full text-muted-foreground hover:bg-accent hover:text-foreground sm:inline-flex">
              {theme === "dark" ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
            </button>
            <NavLink to="/support-us" className="tf-btn-coffee-outline hidden sm:inline-flex" onClick={() => track("coffee_click")}>
              <TfCoffeeIcon className="h-4 w-4" /> {t("nav.coffee")}
            </NavLink>
            <NavLink to="/settings" aria-label={t("nav.settings")} title={t("nav.settings")}
              className="hidden h-11 w-11 items-center justify-center rounded-full text-muted-foreground hover:bg-accent hover:text-foreground sm:inline-flex">
              <SettingsIcon className="h-5 w-5" />
            </NavLink>
            {showInstall && (
              <button type="button" onClick={installApp} aria-label="Download app — works offline" title="Download app — works offline"
                className="inline-flex h-11 w-11 items-center justify-center rounded-full text-secondary hover:bg-accent lg:hidden">
                <Download className="h-5 w-5" />
              </button>
            )}
            <button type="button" onClick={() => setMobileOpen(!mobileOpen)}
              aria-label={mobileOpen ? t("nav.closeMenu") : t("nav.openMenu")}
              className="inline-flex h-11 w-11 items-center justify-center rounded-full hover:bg-accent lg:hidden">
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
              <LogoMark className="h-9 w-9" />
              <span className="font-display text-xl font-bold">ToolsFlow</span>
            </span>
            <button type="button" onClick={() => setMobileOpen(false)} aria-label={t("nav.closeMenu")}
              className="inline-flex h-11 w-11 items-center justify-center rounded-full hover:bg-accent">
              <X className="h-5 w-5" />
            </button>
          </div>
          <nav className="tf-container space-y-6 pb-10 pt-2" aria-label="Mobile">
            <div className="grid gap-2">
              <NavLink to="/passport-photo" onClick={closeAll} className="tf-btn-primary w-full">{t("nav.makePassport")}</NavLink>
              {showInstall && (
                <button type="button" onClick={() => { closeAll(); installApp(); }} className="tf-btn-primary h-12 w-full rounded-[12px] text-base">
                  <Download className="h-5 w-5" /> Download app — works offline
                </button>
              )}
              <NavLink to="/support-us" onClick={closeAll} className="tf-btn-coffee-outline h-12 w-full rounded-[12px] text-base">
                <TfCoffeeIcon className="h-5 w-5" /> {t("nav.coffee")}
              </NavLink>
            </div>
            <div>
              <p className="tf-eyebrow mb-3">{t("nav.tools")}</p>
              <div className="grid gap-1">
                {tfCategories.map((cat) => (
                  <NavLink key={cat.id} to={cat.href} onClick={closeAll}
                    className="flex h-12 items-center gap-3 rounded-[12px] border border-border bg-card px-3">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px]" style={catChipStyle(cat.colorVar)}>
                      <cat.icon className="h-5 w-5" />
                    </span>
                    <span className="tf-card-title flex-1">{t(`cat.${cat.id}` as TranslationKey)}</span>
                    <span className="tf-small text-muted-foreground">{t(cat.id === "photos" ? "cat.countCountries" : "cat.countTools", { count: cat.count })}</span>
                  </NavLink>
                ))}
              </div>
            </div>
            <div>
              <p className="tf-eyebrow mb-3">{t("nav.learn")}</p>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { to: "/guides", label: t("nav.guides") }, { to: "/compare", label: t("nav.compare") },
                  { to: "/about-us", label: t("nav.about") }, { to: "/contact-us", label: t("nav.contact") },
                  { to: "/settings", label: t("nav.settings") },
                ].map((i) => (
                  <NavLink key={i.to} to={i.to} onClick={closeAll}
                    className="flex h-12 items-center rounded-[12px] border border-border bg-card px-4 font-semibold">{i.label}</NavLink>
                ))}
              </div>
            </div>
            <button type="button" onClick={toggleTheme}
              className="flex h-12 w-full items-center gap-3 rounded-[12px] border border-border bg-card px-4 font-semibold">
              {theme === "dark" ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
              {theme === "dark" ? t("nav.light") : t("nav.dark")}
            </button>
            <div className="flex items-center gap-3">
              <LocalPill />
              <LanguageSwitcher />
            </div>
          </nav>
        </div>
      )}

      <Suspense fallback={null}>
        {paletteLoaded && <CommandPalette open={paletteOpen} onOpenChange={setPaletteOpen} />}
        {feedbackLoaded && <FeedbackWidget />}
      </Suspense>

      <main id="main-content" className="w-full flex-1 animate-fade-in">
        <div className="tf-container py-6 md:py-8">
          <Breadcrumbs />
          {children}
        </div>
      </main>

      <footer className="mt-auto w-full border-t border-border bg-card">
        <div className="tf-container pb-36 pt-10 md:pt-12 lg:pb-12">
          <div className="grid grid-cols-2 gap-8 md:grid-cols-4">
            <div className="col-span-2 space-y-3 md:col-span-1">
              <p className="font-display text-lg font-bold">ToolsFlow</p>
              <p className="tf-small text-muted-foreground">{t("footer.blurb")}</p>
              <NavLink to="/support-us" className="tf-btn-coffee" onClick={() => track("coffee_click")}>
                <TfCoffeeIcon className="h-4 w-4" /> {t("nav.coffee")}
              </NavLink>
            </div>
            <div className="space-y-3">
              <h4 className="tf-card-title">{t("footer.tools")}</h4>
              <div className="flex flex-col gap-2 text-sm text-muted-foreground">
                <NavLink to="/passport-photo" className="hover:text-foreground">{t("footer.passport")}</NavLink>
                <NavLink to="/image-compressor" className="hover:text-foreground">Image Compressor</NavLink>
                <NavLink to="/jpg-to-pdf" className="hover:text-foreground">JPG to PDF</NavLink>
                <NavLink to="/pdf-compressor" className="hover:text-foreground">PDF Compressor</NavLink>
                <NavLink to="/#all-tools" className="hover:text-foreground">{t("footer.allTools")}</NavLink>
              </div>
            </div>
            <div className="space-y-3">
              <h4 className="tf-card-title">{t("footer.learn")}</h4>
              <div className="flex flex-col gap-2 text-sm text-muted-foreground">
                <NavLink to="/guides" className="hover:text-foreground">{t("footer.guides")}</NavLink>
                <NavLink to="/compare" className="hover:text-foreground">{t("footer.compareTools")}</NavLink>
                <NavLink to="/about-us" className="hover:text-foreground">{t("footer.about")}</NavLink>
                <NavLink to="/contact-us" className="hover:text-foreground">{t("footer.contact")}</NavLink>
                <NavLink to="/settings" className="hover:text-foreground">{t("nav.settings")}</NavLink>
                <button type="button" onClick={() => openFeedback()} className="text-left hover:text-foreground">{t("feedback.footer")}</button>
              </div>
            </div>
            <div className="space-y-3">
              <h4 className="tf-card-title">{t("footer.legal")}</h4>
              <div className="flex flex-col gap-2 text-sm text-muted-foreground">
                <NavLink to="/privacy-policy" className="hover:text-foreground">{t("footer.privacy")}</NavLink>
                <NavLink to="/terms-of-service" className="hover:text-foreground">{t("footer.terms")}</NavLink>
                <NavLink to="/disclaimer" className="hover:text-foreground">{t("footer.disclaimer")}</NavLink>
                <NavLink to="/dmca" className="hover:text-foreground">DMCA</NavLink>
              </div>
            </div>
          </div>
          <div className="mt-10 space-y-2 border-t border-border pt-6 text-sm text-muted-foreground">
            <div google-add-preferred-source-btn></div>
            <p>
              {t("footer.madeBy")}{" "}
              <a href="https://toolsflow.deepakmahto.me" className="font-medium text-foreground hover:underline">toolsflow.deepakmahto.me</a>
              {" "}{t("footer.notAffiliated")}
            </p>
            <p>
              © 2026 Deepak Mahto ·{" "}
              <a href="mailto:deepakmahto1038@gmail.com" className="text-secondary hover:underline">deepakmahto1038@gmail.com</a>
            </p>
          </div>
        </div>
      </footer>

      <MobileTabBar searchOpen={paletteOpen} onSearch={() => { setPaletteLoaded(true); setPaletteOpen(true); }} />
    </div>
  );
};
