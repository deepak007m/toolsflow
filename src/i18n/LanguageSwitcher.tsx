import { useEffect, useRef, useState } from "react";
import { Check, ChevronDown, Languages } from "lucide-react";
import { Link } from "react-router-dom";
import { useLanguage } from "./LanguageContext";
import { languages } from "./translations";
import { TfCheckShieldIcon } from "@/components/icons/icons";

/** Jellykit-style language dropdown: native names + codes, check on selected. */
export const LanguageSwitcher = ({ className = "" }: { className?: string }) => {
  const { lang, setLang, t } = useLanguage();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const current = languages.find((l) => l.code === lang) ?? languages[0];

  useEffect(() => {
    if (!open) return;
    const onClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onClick);
    document.addEventListener("keydown", onKey);
    return () => { document.removeEventListener("mousedown", onClick); document.removeEventListener("keydown", onKey); };
  }, [open]);

  return (
    <div ref={ref} className={`relative ${className}`}>
      <button type="button" onClick={() => setOpen(!open)} aria-expanded={open}
        aria-label={t("nav.language")} aria-haspopup="listbox"
        className="inline-flex h-10 items-center gap-1.5 whitespace-nowrap rounded-full border border-border bg-card px-3 text-sm font-semibold text-foreground transition-colors hover:border-secondary/60">
        <Languages className="h-4 w-4 text-muted-foreground" />
        {current.label}
        <ChevronDown className="h-3.5 w-3.5 text-muted-foreground" />
      </button>
      {open && (
        <div role="listbox" aria-label={t("nav.language")}
          className="absolute right-0 top-[calc(100%+8px)] z-50 w-56 rounded-[14px] border border-border bg-popover p-1.5 text-popover-foreground shadow-lg">
          <p className="px-3 pb-1.5 pt-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            {t("nav.language")}
          </p>
          {languages.map((l) => (
            <button key={l.code} type="button" role="option" aria-selected={l.code === lang}
              onClick={() => { setLang(l.code); setOpen(false); }}
              className={`flex w-full items-center gap-2 rounded-[10px] px-3 py-2.5 text-left text-[15px] font-medium transition-colors ${
                l.code === lang ? "bg-foreground text-background" : "hover:bg-accent"}`}>
              <span className="flex-1">{l.native}</span>
              {l.code === lang
                ? <Check className="h-4 w-4" />
                : <span className="text-xs font-semibold text-muted-foreground">{l.label}</span>}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

/** Green-dot Local pill with processing-locally popover (click + hover intent via click). */
export const LocalPill = ({ className = "" }: { className?: string }) => {
  const { t } = useLanguage();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onClick);
    document.addEventListener("keydown", onKey);
    return () => { document.removeEventListener("mousedown", onClick); document.removeEventListener("keydown", onKey); };
  }, [open]);

  return (
    <div ref={ref} className={`relative ${className}`}
      onMouseEnter={() => setOpen(true)} onMouseLeave={() => setOpen(false)}>
      <button type="button" onClick={() => setOpen(!open)} aria-expanded={open}
        className="inline-flex h-10 items-center gap-1.5 whitespace-nowrap rounded-full border border-emerald-700/40 bg-emerald-500/15 px-3 text-sm font-semibold text-[#065F46] transition-colors hover:bg-emerald-500/25 dark:border-emerald-400/40 dark:text-emerald-300">
        <span className="h-2 w-2 rounded-full bg-emerald-500" aria-hidden />
        {t("local.pill")}
      </button>
      {open && (
        <div className="absolute right-0 top-[calc(100%+8px)] z-50 w-72 rounded-[14px] border border-border bg-popover p-4 text-popover-foreground shadow-lg">
          <p className="flex items-center gap-2 font-display text-base font-bold">
            <TfCheckShieldIcon className="h-5 w-5 text-emerald-500" /> {t("local.title")}
          </p>
          <p className="mt-2 text-sm text-muted-foreground">{t("local.body1")}</p>
          <p className="mt-2 text-sm text-muted-foreground">{t("local.body2")}</p>
          <Link to="/#privacy" onClick={() => setOpen(false)}
            className="mt-3 inline-block text-sm font-bold text-secondary hover:underline">
            {t("local.how")}
          </Link>
        </div>
      )}
    </div>
  );
};
