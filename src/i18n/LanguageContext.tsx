import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { languages, translations, type Lang, type TranslationKey } from "./translations";

const STORAGE_KEY = "toolsflow:language";
const isLang = (v: string | null): v is Lang => languages.some((l) => l.code === v);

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
  t: (key) => translations.en[key] ?? key,
});

export const LanguageProvider = ({ children }: { children: ReactNode }) => {
  const [lang, setLangState] = useState<Lang>(() =>
    typeof window === "undefined" ? "en" : readStored());

  useEffect(() => { document.documentElement.lang = lang; }, [lang]);

  const setLang = useCallback((l: Lang) => {
    setLangState(l);
    try { window.localStorage.setItem(STORAGE_KEY, l); } catch { /* private mode */ }
  }, []);

  const t = useCallback<LanguageCtx["t"]>((key, vars) => {
    let str: string = translations[lang][key] ?? translations.en[key] ?? key;
    if (vars) for (const [k, v] of Object.entries(vars)) str = str.replaceAll(`{${k}}`, String(v));
    return str;
  }, [lang]);

  const value = useMemo(() => ({ lang, setLang, t }), [lang, setLang, t]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
};

export const useLanguage = () => useContext(Ctx);
