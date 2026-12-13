import { useCallback, useEffect, useState } from "react";

const STORAGE_KEY = "theme";
export type Theme = "light" | "dark";
export type ThemePref = Theme | "system";

export const readThemePref = (): ThemePref => {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored === "light" || stored === "dark" || stored === "system") return stored;
  } catch { /* storage unavailable */ }
  return "system";
};

export const resolveTheme = (pref: ThemePref): Theme =>
  pref === "system"
    ? (typeof window !== "undefined" && window.matchMedia?.("(prefers-color-scheme: dark)").matches ? "dark" : "light")
    : pref;

export const readStoredTheme = (): Theme => resolveTheme(readThemePref());

export const THEME_BAR_COLORS: Record<Theme, string> = {
  dark: "#131118",
  light: "#FAF7F2",
};

export const applyTheme = (theme: Theme) => {
  document.documentElement.classList.toggle("dark", theme === "dark");
  document.documentElement.style.colorScheme = theme;
  // PWA/browser bars follow the in-app theme, not just the OS scheme:
  // override both media-query theme-color metas with the resolved color.
  document
    .querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]')
    .forEach((meta) => { meta.content = THEME_BAR_COLORS[theme]; });
};
export const applyThemePref = (pref: ThemePref) => applyTheme(resolveTheme(pref));

export const useTheme = () => {
  const [pref, setPrefState] = useState<ThemePref>(() =>
    typeof window === "undefined" ? "system" : readThemePref());
  const theme = resolveTheme(pref);

  useEffect(() => { applyThemePref(pref); }, [pref]);

  useEffect(() => {
    const mq = window.matchMedia?.("(prefers-color-scheme: dark)");
    const onOs = () => { if (readThemePref() === "system") applyThemePref("system"); };
    const sync = () => setPrefState(readThemePref());
    mq?.addEventListener?.("change", onOs);
    window.addEventListener("storage", sync);
    window.addEventListener("toolsflow:theme-changed", sync);
    return () => {
      mq?.removeEventListener?.("change", onOs);
      window.removeEventListener("storage", sync);
      window.removeEventListener("toolsflow:theme-changed", sync);
    };
  }, []);

  const setPref = useCallback((next: ThemePref) => {
    setPrefState(next);
    try { localStorage.setItem(STORAGE_KEY, next); } catch { /* ignore */ }
    applyThemePref(next);
    window.dispatchEvent(new Event("toolsflow:theme-changed"));
  }, []);

  const setTheme = useCallback((next: Theme) => setPref(next), [setPref]);
  const toggleTheme = useCallback(
    () => setPref(resolveTheme(readThemePref()) === "dark" ? "light" : "dark"),
    [setPref],
  );

  return { theme, pref, setPref, setTheme, toggleTheme };
};
