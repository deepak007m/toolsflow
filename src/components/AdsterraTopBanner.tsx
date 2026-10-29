import { useEffect, useRef, useState } from "react";

// Adsterra 728x90 leaderboard. This unit uses the classic `atOptions` format:
// an inline script sets window.atOptions, then the delivery script renders the
// ad iframe. Injected dynamically after the window `load` event so it never
// blocks rendering or hurts Core Web Vitals. One instance per page (Layout.tsx).
const BANNER_WIDTH = 728;
const BANNER_HEIGHT = 90;
const KEY = "db2e142810815e4269adcf847b472edb";
const SRC = `https://bauval.org/22/${KEY}`;

export const AdsterraTopBanner = () => {
  const hostRef = useRef<HTMLDivElement>(null);
  const scaleWrapRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);

  // Scale the fixed 728x90 banner down on small screens so it never causes
  // horizontal scrolling. transform scaling keeps the ad fully visible.
  useEffect(() => {
    const el = scaleWrapRef.current;
    if (!el) return;
    const update = () => setScale(Math.min(1, el.clientWidth / BANNER_WIDTH));
    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const host = hostRef.current;
    // Guard against double-injection (e.g. React StrictMode remounts).
    if (!host || host.childElementCount > 0) return;

    const inject = () => {
      if (host.querySelector("script[data-adsterra-top]")) return;

      const config = document.createElement("script");
      config.dataset.adsterraTop = "true";
      config.textContent = `window.atOptions = { 'key': '${KEY}', 'format': 'iframe', 'height': ${BANNER_HEIGHT}, 'width': ${BANNER_WIDTH}, 'params': {} };`;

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
      className="mx-auto w-full max-w-7xl overflow-hidden px-4 pt-4 md:px-8"
    >
      <div ref={scaleWrapRef} className="mx-auto w-full max-w-[728px]">
        <div
          className="mx-auto overflow-hidden"
          style={{ width: BANNER_WIDTH * scale, height: BANNER_HEIGHT * scale }}
        >
          <div
            ref={hostRef}
            style={{
              width: BANNER_WIDTH,
              height: BANNER_HEIGHT,
              transform: `scale(${scale})`,
              transformOrigin: "top left",
            }}
          />
        </div>
      </div>
    </aside>
  );
};
