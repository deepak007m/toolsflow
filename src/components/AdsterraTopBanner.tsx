import { useEffect, useRef } from "react";

// Adsterra 728x90 leaderboard. This unit uses the classic `atOptions` format:
// an inline script sets window.atOptions, then the delivery script renders the
// ad iframe. Injected dynamically after the window `load` event so it never
// blocks rendering or hurts Core Web Vitals. One instance per page (Layout.tsx).
const KEY = "db2e142810815e4269adcf847b472edb";
const SRC = `https://bauval.org/22/${KEY}`;

export const AdsterraTopBanner = () => {
  const hostRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const host = hostRef.current;
    // Guard against double-injection (e.g. React StrictMode remounts).
    if (!host || host.childElementCount > 0) return;

    const inject = () => {
      if (host.querySelector("script[data-adsterra-top]")) return;

      const config = document.createElement("script");
      config.dataset.adsterraTop = "true";
      config.textContent = `window.atOptions = { 'key': '${KEY}', 'format': 'iframe', 'height': 90, 'width': 728, 'params': {} };`;

      const script = document.createElement("script");
      script.dataset.adsterraTop = "true";
      script.async = true;
      script.dataset.cfasync = "false";
      script.src = SRC;

      host.appendChild(config);
      host.appendChild(script);
    };

    if (document.readyState === "complete") {
      inject();
      return;
    }
    window.addEventListener("load", inject, { once: true });
    return () => window.removeEventListener("load", inject);
  }, []);

  return (
    <aside
      aria-label="Sponsored"
      className="mx-auto flex w-full max-w-7xl justify-center px-4 pt-4 md:px-8"
    >
      <div ref={hostRef} className="min-h-[90px] w-full max-w-[728px]" />
    </aside>
  );
};
