import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { track } from "@/lib/analytics";
import { PWA_INSTALL_PROMOTION } from "@/lib/featureFlags";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

let deferred: BeforeInstallPromptEvent | null = null;
const listeners = new Set<() => void>();
const notify = () => listeners.forEach((l) => l());

if (typeof window !== "undefined") {
  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    deferred = e as BeforeInstallPromptEvent;
    notify();
  });
  window.addEventListener("appinstalled", () => {
    deferred = null;
    track("app_installed");
    notify();
  });
}

export const isStandalone = () =>
  typeof window !== "undefined" &&
  (window.matchMedia("(display-mode: standalone)").matches ||
    (navigator as unknown as { standalone?: boolean }).standalone === true);

export const isIos = () =>
  typeof navigator !== "undefined" && /iphone|ipad|ipod/i.test(navigator.userAgent);

export function useInstallPrompt() {
  const [, force] = useState(0);
  const [iosHelp, setIosHelp] = useState(false);
  useEffect(() => {
    const l = () => force((n) => n + 1);
    listeners.add(l);
    return () => { listeners.delete(l); };
  }, []);

  // Only standalone (actually running as the installed app) hides install UI.
  // A stale localStorage flag must not hide it after uninstall / in a browser tab.
  const installed = isStandalone();
  const canPrompt = !!deferred;

  const install = async () => {
    if (!PWA_INSTALL_PROMOTION) return; // promotion paused — see featureFlags
    track("install_prompt_clicked");
    if (deferred) {
      await deferred.prompt();
      const choice = await deferred.userChoice.catch(() => null);
      if (choice?.outcome === "accepted") deferred = null;
      notify();
    } else {
      // Chrome may not fire beforeinstallprompt (already installed once,
      // engagement heuristics, in-app browsers). Never dead-end: show steps.
      setIosHelp(true);
      window.dispatchEvent(new Event("tf-install-help"));
    }
  };

  return { installed, canPrompt, showButton: PWA_INSTALL_PROMOTION && !installed, install, iosHelp, setIosHelp };
}

/** Mobile install banner (dismissible, snoozed 7 days) + iOS instructions sheet. */
export function InstallAppBanner() {
  const { installed, install, iosHelp, setIosHelp } = useInstallPrompt();
  const { pathname } = useLocation();
  // Passport country pages stack sticky download bar + feedback pill above
  // the tab bar; step above the whole stack there.
  const bottomCls = pathname.startsWith("/passport-photo/")
    ? "bottom-[calc(var(--tf-tabbar-h)+9.5rem+env(safe-area-inset-bottom))]"
    : "bottom-[calc(var(--tf-tabbar-h)+4.75rem+env(safe-area-inset-bottom))]";
  const [dismissed, setDismissed] = useState(() => {
    try { return Date.now() < Number(localStorage.getItem("tf-install-snooze-v2") || 0); } catch { return false; }
  });
  const [ready, setReady] = useState(false);
  useEffect(() => { const t = setTimeout(() => setReady(true), 1200); return () => clearTimeout(t); }, []);
  const shownRef = useState(() => ({ sent: false }))[0];
  useEffect(() => {
    // Banner is sm:hidden — never count a "shown" event on desktop/tablet
    // where it is CSS-hidden, or the install funnel is corrupted.
    const bannerVisible = typeof window !== "undefined" && window.matchMedia("(max-width: 639px)").matches;
    if (PWA_INSTALL_PROMOTION && ready && bannerVisible && !installed && !dismissed && !shownRef.sent) {
      shownRef.sent = true;
      track("install_prompt_shown");
    }
  }, [ready, installed, dismissed, shownRef]);
  useEffect(() => {
    const open = () => setIosHelp(true);
    window.addEventListener("tf-install-help", open);
    return () => window.removeEventListener("tf-install-help", open);
  }, [setIosHelp]);

  const dismiss = () => {
    setDismissed(true);
    try { localStorage.setItem("tf-install-snooze-v2", String(Date.now() + 7 * 24 * 3600 * 1000)); } catch { /* ignore */ }
  };

  return (
    <>
      {PWA_INSTALL_PROMOTION && ready && !installed && !dismissed && (
        <div role="dialog" aria-label="Install ToolsFlow app" className={`fixed inset-x-3 ${bottomCls} z-[90] flex items-center gap-3 rounded-2xl border border-border/50 bg-card/80 p-3 shadow-xl ring-1 ring-white/10 backdrop-blur-xl backdrop-saturate-150 supports-[backdrop-filter]:bg-card/65 sm:hidden`}>
          <img src="/logo-72.png" alt="ToolsFlow logo" width={44} height={44} className="h-11 w-11 shrink-0 object-contain" />
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold">Install ToolsFlow</p>
            <p className="text-xs text-muted-foreground">Works offline, straight from your home screen.</p>
          </div>
          <button onClick={install} className="shrink-0 rounded-full bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground">Install</button>
          <button onClick={dismiss} aria-label="Dismiss install prompt" className="shrink-0 px-1 text-muted-foreground">✕</button>
        </div>
      )}
      {PWA_INSTALL_PROMOTION && iosHelp && (
        <div role="dialog" aria-label="Install ToolsFlow" className="fixed inset-0 z-[110] grid place-items-end bg-black/50 p-3" onClick={() => setIosHelp(false)}>
          <div className="w-full max-w-md rounded-2xl bg-card p-5" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center gap-3">
              <img src="/logo-72.png" alt="ToolsFlow logo" width={44} height={44} className="h-11 w-11 object-contain" />
              <h2 className="text-lg font-semibold">Add ToolsFlow to Home Screen</h2>
            </div>
            {isIos() ? (
              <ol className="mt-4 list-decimal space-y-2 pl-5 text-sm text-muted-foreground">
                <li>Tap the <strong className="text-foreground">Share</strong> button in Safari (square with arrow up).</li>
                <li>Scroll and tap <strong className="text-foreground">Add to Home Screen</strong>.</li>
                <li>Tap <strong className="text-foreground">Add</strong> — ToolsFlow then opens like an app and works offline.</li>
              </ol>
            ) : (
              <ol className="mt-4 list-decimal space-y-2 pl-5 text-sm text-muted-foreground">
                <li>Tap the <strong className="text-foreground">⋮ menu</strong> in Chrome (top right).</li>
                <li>Tap <strong className="text-foreground">Install app</strong> or <strong className="text-foreground">Add to Home screen</strong>.</li>
                <li>Tap <strong className="text-foreground">Install</strong> — ToolsFlow then opens like an app and works offline.</li>
              </ol>
            )}
            <button onClick={() => setIosHelp(false)} className="mt-5 w-full rounded-full bg-primary py-2.5 text-sm font-semibold text-primary-foreground">Got it</button>
          </div>
        </div>
      )}
    </>
  );
}
