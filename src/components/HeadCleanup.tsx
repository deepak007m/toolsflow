import { useEffect } from "react";
import { useLocation } from "react-router-dom";

const DOMAIN = "https://toolsflow.deepakmahto.me";

/**
 * Prerendered HTML ships route-specific static head tags (canonical,
 * description, og/twitter, @graph, home ItemList) marked data-tf-static so
 * crawlers without JS see the right values. Once React mounts, react-helmet
 * owns those tags per route — the static copies must go, otherwise SPA
 * navigation leaves the landing page's canonical/description in the head
 * alongside the new route's, and JSON-LD blocks pile up.
 */
export const HeadCleanup = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    const clean = () => {
      document.querySelectorAll("[data-tf-static]").forEach((el) => el.remove());
      // Exactly one canonical, matching this route. Helmet provides it on
      // most pages; add/fix it here for pages that don't.
      const url = pathname === "/" ? `${DOMAIN}/` : `${DOMAIN}${pathname.replace(/\/$/, "")}`;
      const canonicals = Array.from(document.querySelectorAll('link[rel="canonical"]'));
      if (canonicals.length === 0) {
        const link = document.createElement("link");
        link.rel = "canonical";
        link.href = url;
        document.head.appendChild(link);
      } else {
        canonicals[0].setAttribute("href", url);
        canonicals.slice(1).forEach((el) => el.remove());
      }
      // One description (Helmet's, if present).
      const descriptions = Array.from(document.querySelectorAll('meta[name="description"]'));
      descriptions.slice(1).forEach((el) => el.remove());
      // og:url follows the canonical.
      document.querySelectorAll('meta[property="og:url"]').forEach((el, i) => {
        if (i === 0) el.setAttribute("content", url);
        else el.remove();
      });
    };
    // Helmet flushes on rAF; run after it, twice for lazy routes.
    const t1 = setTimeout(clean, 60);
    const t2 = setTimeout(clean, 400);
    return () => { clearTimeout(t1); clearTimeout(t2); };
  }, [pathname]);
  return null;
};
