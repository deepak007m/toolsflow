import { useEffect, useRef } from "react";

// Adsterra Native Banner (4:1) — injected dynamically after the window `load`
// event so it never blocks rendering or hurts Core Web Vitals.
const SCRIPT_SRC = "https://bauval.org/21/100b5dc164a68c184f13ff406c60dabd";
const CONTAINER_ID = "container-100b5dc164a68c184f13ff406c60dabd";

export const AdsterraBanner = () => {
  const hostRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const host = hostRef.current;
    // Guard against double-injection (e.g. React StrictMode remounts).
    if (!host || host.childElementCount > 0) return;

    const container = document.createElement("div");
    container.id = CONTAINER_ID;
    host.appendChild(container);

    const inject = () => {
      if (host.querySelector("script[data-adsterra-native]")) return;
      const script = document.createElement("script");
      script.async = true;
      script.dataset.cfasync = "false";
      script.dataset.adsterraNative = "true";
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
    <aside aria-label="Sponsored" className="mx-auto w-full max-w-7xl px-4 md:px-8 my-2">
      <div ref={hostRef} />
    </aside>
  );
};
