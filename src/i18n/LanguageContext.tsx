import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { languages, enDict, type Dict, type Lang, type TranslationKey } from "./translations";

const STORAGE_KEY = "toolsflow:language";
const isLang = (v: string | null): v is Lang => languages.some((l) => l.code === v);

// Non-English dictionaries load on demand so first paint only ships English.
const loaders: Record<Exclude<Lang, "en">, () => Promise<{ default: Dict }>> = {
  es: () => import("./es"),
  fr: () => import("./fr"),
  de: () => import("./de"),
  pt: () => import("./pt"),
  hi: () => import("./hi"),
};

const readStored = (): Lang => {
  try {
    const v = window.localStorage.getItem(STORAGE_KEY);
    return isLang(v) ? v : "en";
  } catch { return "en"; }
};

interface LanguageCtx {
  lang: Lang;
  setLang: (l: Lang) => void;
  t: (key: TranslationKey, vars?: Record<string, string | number>) => string;
}

const Ctx = createContext<LanguageCtx>({
  lang: "en", setLang: () => {},
  t: (key) => enDict[key] ?? key,
});

export const LanguageProvider = ({ children }: { children: ReactNode }) => {
  const [lang, setLangState] = useState<Lang>(() =>
    typeof window === "undefined" ? "en" : readStored());
  const [dicts, setDicts] = useState<Partial<Record<Lang, Dict>>>({ en: enDict });

  useEffect(() => { document.documentElement.lang = lang; }, [lang]);

  useEffect(() => {
    if (lang === "en" || dicts[lang]) return;
    let live = true;
    loaders[lang]().then((m) => { if (live) setDicts((d) => ({ ...d, [lang]: m.default })); }).catch(() => {});
    return () => { live = false; };
  }, [lang, dicts]);

  const setLang = useCallback((l: Lang) => {
    setLangState(l);
    try { window.localStorage.setItem(STORAGE_KEY, l); } catch { /* private mode */ }
  }, []);

  const t = useCallback<LanguageCtx["t"]>((key, vars) => {
    let str: string = dicts[lang]?.[key] ?? enDict[key] ?? key;
    if (vars) for (const [k, v] of Object.entries(vars)) str = str.replaceAll(`{${k}}`, String(v));
    return str;
  }, [lang, dicts]);

  const value = useMemo(() => ({ lang, setLang, t }), [lang, setLang, t]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
};

export const useLanguage = () => useContext(Ctx);
