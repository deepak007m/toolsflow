import { useEffect, useLayoutEffect, useRef } from "react";
import { useLocation, useNavigationType } from "react-router-dom";

/**
 * Scroll management for the SPA.
 *
 * - PUSH/REPLACE to a new pathname: jump instantly to the top. Without this
 *   React Router keeps the previous page's scroll offset, so on a phone
 *   (where you tap a tool far down a long page) the new page opens at the
 *   bottom.
 * - Hash links (/#all-tools, /#category-*, /#privacy): scroll to the target
 *   element instead. Category hashes have no element of their own — Home
 *   opens the filtered directory — so they land on #all-tools.
 * - Back/forward (POP): restore the scroll position saved for that history
 *   entry, retrying briefly while lazy page chunks load.
 */
export function ScrollToTop() {
  const location = useLocation();
  const navigationType = useNavigationType();
  const positions = useRef(new Map<string, number>());
  const currentKey = useRef(location.key);
  const firstRender = useRef(true);

  // Take over restoration so the browser doesn't fight the logic below.
  useEffect(() => {
    if ("scrollRestoration" in window.history) {
      window.history.scrollRestoration = "manual";
    }
  }, []);

  // Continuously remember where the user is on the current history entry.
  useEffect(() => {
    let ticking = false;
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        positions.current.set(currentKey.current, window.scrollY);
        ticking = false;
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useLayoutEffect(() => {
    const { pathname, hash, key } = location;
    const isFirst = firstRender.current;
    firstRender.current = false;
    currentKey.current = key;

    let cancelled = false;
    const timers: number[] = [];
    const cancelOnUserScroll = () => { cancelled = true; };
    window.addEventListener("wheel", cancelOnUserScroll, { passive: true, once: true });
    window.addEventListener("touchstart", cancelOnUserScroll, { passive: true, once: true });

    const cleanup = () => {
      timers.forEach((t) => window.clearTimeout(t));
      window.removeEventListener("wheel", cancelOnUserScroll);
      window.removeEventListener("touchstart", cancelOnUserScroll);
    };

    // Anchor navigation: scroll to the element once it exists (the home
    // directory expands in an effect, lazy chunks may still be loading).
    if (hash) {
      const rawId = decodeURIComponent(hash.slice(1));
      const targetId = rawId.startsWith("category-") ? "all-tools" : rawId;
      const tryScroll = (attempt: number) => {
        if (cancelled) return;
        const el = document.getElementById(targetId);
        if (el) {
          el.scrollIntoView({ behavior: attempt === 0 ? "auto" : "smooth", block: "start" });
          // Layout may still shift as the directory expands; re-align once.
          if (attempt < 2) timers.push(window.setTimeout(() => tryScroll(attempt + 1), 150));
        } else if (attempt < 10) {
          timers.push(window.setTimeout(() => tryScroll(attempt + 1), 100));
        }
      };
      requestAnimationFrame(() => tryScroll(0));
      return cleanup;
    }

    // Back/forward: restore the saved position for this history entry.
    // On first load there is nothing saved, so leave the browser's own
    // position (top, or restored on reload) alone.
    if (navigationType === "POP") {
      const saved = positions.current.get(key);
      if (!isFirst && saved !== undefined) {
        const tryRestore = (attempt: number) => {
          if (cancelled) return;
          window.scrollTo({ top: saved, left: 0, behavior: "auto" });
          // Lazy content may not be tall enough yet; retry briefly.
          if (attempt < 6 && Math.abs(window.scrollY - saved) > 2) {
            timers.push(window.setTimeout(() => tryRestore(attempt + 1), 120));
          }
        };
        requestAnimationFrame(() => tryRestore(0));
      }
      return cleanup;
    }

    // Normal navigation to a new page: start at the top, instantly.
    window.scrollTo({ top: 0, left: 0, behavior: "auto" });
    // Re-assert after paint in case a lazy chunk swap clamped the offset.
    requestAnimationFrame(() => {
      if (!cancelled && window.scrollY !== 0) {
        window.scrollTo({ top: 0, left: 0, behavior: "auto" });
      }
    });
    void pathname;
    return cleanup;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.pathname, location.hash, location.key, navigationType]);

  return null;
}
