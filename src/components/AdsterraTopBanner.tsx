import { useEffect, useRef } from "react";

// Adsterra fixed-size banner (728x90 leaderboard). This unit self-injects its
// iframe, so it only needs the script — no container div. Injected dynamically
// after the window `load` event so it never blocks rendering or hurts Core
// Web Vitals. One instance per page (Layout.tsx).
const SCRIPT_SRC = "https://abscloud.org/1/aafc8e6bc986dfde1fefa537ba7a1436";

export const AdsterraTopBanner = () => {
  const hostRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const host = hostRef.current;
    // Guard against double-injection (e.g. React StrictMode remounts).
    if (!host || host.childElementCount > 0) return;

    const inject = () => {
      if (host.querySelector("script[data-adsterra-top]")) return;
      const script = document.createElement("script");
      script.async = true;
      script.dataset.cfasync = "false";
      script.dataset.adsterraTop = "true";
      script.src = SCRIPT_SRC;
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
