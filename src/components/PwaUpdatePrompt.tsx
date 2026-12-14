import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";

/** Registers the offline service worker and shows an update prompt when a new version is ready. */
export function PwaUpdatePrompt() {
  const [waiting, setWaiting] = useState<ServiceWorker | null>(null);
  const { pathname } = useLocation();
  const bottomCls = pathname.startsWith("/passport-photo/")
    ? "bottom-[calc(var(--tf-tabbar-h)+9.5rem+env(safe-area-inset-bottom))]"
    : "bottom-[calc(var(--tf-tabbar-h)+4.75rem+env(safe-area-inset-bottom))]";

  useEffect(() => {
    if (!("serviceWorker" in navigator) || import.meta.env.DEV) return;
    let reloading = false;
    // Only reload for an UPDATE (a previous SW was controlling). On
    // first install, clients.claim() also fires controllerchange —
    // reloading then wipes a just-loaded photo and kills an in-flight
    // MODNet model download on slow phones (precache can take minutes,
    // so the reload landed mid-download and looked like a hang/failure).
    const hadController = !!navigator.serviceWorker.controller;
    const onControllerChange = () => {
      if (reloading || !hadController) return;
      reloading = true;
      window.location.reload();
    };
    navigator.serviceWorker.addEventListener("controllerchange", onControllerChange);

    navigator.serviceWorker
      .register("/sw.js", { updateViaCache: "none" })
      .then((reg) => {
        reg.update().catch(() => {});
        if (reg.waiting && navigator.serviceWorker.controller) setWaiting(reg.waiting);
        reg.addEventListener("updatefound", () => {
          const sw = reg.installing;
          if (!sw) return;
          sw.addEventListener("statechange", () => {
            if (sw.state === "installed" && navigator.serviceWorker.controller) setWaiting(sw);
          });
        });
        // Check for a new version hourly while the app stays open.
        const t = setInterval(() => reg.update().catch(() => {}), 60 * 60 * 1000);
        return () => clearInterval(t);
      })
      .catch(() => {});

    return () => navigator.serviceWorker.removeEventListener("controllerchange", onControllerChange);
  }, []);

  if (!waiting) return null;
  return (
    <div
      role="alert"
      className={`fixed ${bottomCls} left-1/2 z-[100] lg:bottom-4 flex w-[calc(100%-2rem)] max-w-md -translate-x-1/2 items-center gap-3 rounded-2xl border border-border/50 bg-card/80 px-4 py-3 shadow-xl ring-1 ring-white/10 backdrop-blur-xl backdrop-saturate-150 supports-[backdrop-filter]:bg-card/65`}
    >
      <img src="/logo-72.png" alt="ToolsFlow logo" width={36} height={36} className="h-9 w-9 shrink-0 object-contain" />
      <p className="flex-1 text-sm font-medium">New ToolsFlow version ready</p>
      <button
        onClick={() => waiting.postMessage({ type: "SKIP_WAITING" })}
        className="shrink-0 rounded-full bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground"
      >
        Refresh
      </button>
      <button onClick={() => setWaiting(null)} aria-label="Dismiss" className="shrink-0 px-1 text-muted-foreground">
        ✕
      </button>
    </div>
  );
}
