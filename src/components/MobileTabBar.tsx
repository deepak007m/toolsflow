import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Home, Camera, LayoutGrid, Search } from "lucide-react";
import { useLanguage } from "@/i18n/LanguageContext";
import { registryTools } from "@/data/toolRegistry";

/**
 * Floating pill tab bar (mobile/tablet only, hidden on desktop lg+).
 * Shrinks to icons-only while scrolling down, expands on scroll up / at top.
 * Sits above the safe-area; install banner, feedback pill, PWA update prompt
 * and the passport sticky download bar are offset above it so nothing overlaps.
 */
export function MobileTabBar({ onSearch, searchOpen }: { onSearch: () => void; searchOpen: boolean }) {
  const { t } = useLanguage();
  const { pathname, hash } = useLocation();
  const [compact, setCompact] = useState(false);
  const lastY = useRef(0);
  const navRef = useRef<HTMLElement>(null);

  // Publish the bar's live height: it shrinks while scrolling, and every
  // floating element above it (sticky download bar, feedback pill, install
  // banner) anchors to --tf-tabbar-h instead of a fixed offset — a fixed
  // offset left a visible gap whenever the bar compacted.
  useEffect(() => {
    const nav = navRef.current;
    if (!nav) return;
    const root = document.documentElement;
    const publish = () => root.style.setProperty("--tf-tabbar-h", `${nav.offsetHeight}px`);
    publish();
    const ro = new ResizeObserver(publish);
    ro.observe(nav);
    return () => {
      ro.disconnect();
      root.style.removeProperty("--tf-tabbar-h");
    };
  }, []);

  useEffect(() => {
    let ticking = false;
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        const y = window.scrollY;
        if (y < 60) setCompact(false);
        else if (y > lastY.current + 6) setCompact(true);
        else if (y < lastY.current - 6) setCompact(false);
        lastY.current = y;
        ticking = false;
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const isHome = pathname === "/" && hash !== "#all-tools";
  const isPassport = pathname.startsWith("/passport-photo");
  const isTools =
    hash === "#all-tools" ||
    registryTools.some((tool) => tool.path === pathname) ||
    pathname.startsWith("/compress-");

  const itemCls = (active: boolean) =>
    `flex min-w-0 flex-1 flex-col items-center justify-center gap-0.5 rounded-full px-1 transition-all duration-300 ${
      compact ? "py-2" : "py-2.5"
    } ${active ? "bg-secondary/15 text-secondary" : "text-muted-foreground hover:text-foreground"}`;
  const labelCls = `max-w-full truncate text-[11px] font-semibold leading-none transition-all duration-300 ${
    compact ? "h-0 opacity-0" : "h-3 opacity-100"
  }`;

  return (
    <nav
      ref={navRef}
      aria-label="Mobile"
      className={`fixed inset-x-4 bottom-[calc(0.75rem+env(safe-area-inset-bottom))] z-40 mx-auto flex items-stretch gap-1 rounded-full border border-border/50 bg-card/70 p-1.5 shadow-[0_16px_40px_-12px_rgba(0,0,0,0.35)] ring-1 ring-white/10 backdrop-blur-xl backdrop-saturate-150 supports-[backdrop-filter]:bg-card/55 transition-all duration-300 lg:hidden ${
        compact ? "max-w-[280px]" : "max-w-sm"
      }`}
    >
      <Link to="/" aria-label={t("nav.tabHome")} aria-current={isHome ? "page" : undefined} className={itemCls(isHome)}>
        <Home className="h-5 w-5 shrink-0" />
        <span className={labelCls}>{t("nav.tabHome")}</span>
      </Link>
      <Link to="/passport-photo" aria-label={t("nav.passport")} aria-current={isPassport ? "page" : undefined} className={itemCls(isPassport)}>
        <Camera className="h-5 w-5 shrink-0" />
        <span className={labelCls}>{t("nav.tabPassport")}</span>
      </Link>
      <Link to="/#all-tools" aria-label={t("nav.tools")} aria-current={isTools ? "page" : undefined} className={itemCls(isTools)}>
        <LayoutGrid className="h-5 w-5 shrink-0" />
        <span className={labelCls}>{t("nav.tabTools")}</span>
      </Link>
      <button type="button" onClick={onSearch} aria-label={t("nav.searchTools")} aria-haspopup="dialog" className={itemCls(searchOpen)}>
        <Search className="h-5 w-5 shrink-0" />
        <span className={labelCls}>{t("nav.search")}</span>
      </button>
    </nav>
  );
}
