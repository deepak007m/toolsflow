import { useEffect, useState, type ReactNode } from "react";
import { Helmet } from "react-helmet";
import { Link } from "react-router-dom";
import { Monitor, Moon, Star, Sun, Trash2 } from "lucide-react";
import { useTheme, type ThemePref } from "@/hooks/use-theme";
import { useFavorites } from "@/hooks/use-favorites";
import { useLanguage } from "@/i18n/LanguageContext";
import { languages } from "@/i18n/translations";
import { registryTools } from "@/data/toolRegistry";
import { TfCoffeeIcon } from "@/components/icons/icons";
import { openFeedback } from "@/lib/feedbackBus";
import {
  LS, applyReducedMotion, clearRecentFiles, clearRecentTools, eraseAllLocalData,
  readFlag, readRecentFiles, readRecentTools, readReducedMotion, storedKB, writeFlag,
  type RecentFile,
} from "@/lib/localData";

const Section = ({ title, sub, children }: { title: string; sub: string; children?: ReactNode }) => (
  <section className="border-t border-border py-7 first:border-t-0">
    <div className="flex flex-wrap items-start justify-between gap-4">
      <div className="max-w-xl">
        <h2 className="font-display text-lg font-bold uppercase tracking-wide">{title}</h2>
        <p className="tf-small mt-1 text-muted-foreground">{sub}</p>
      </div>
      {children}
    </div>
  </section>
);

const Toggle = ({ on, onChange, label, onText, offText }: {
  on: boolean; onChange: (v: boolean) => void; label: string; onText: string; offText: string;
}) => (
  <span className="inline-flex items-center gap-2.5">
    <span className="text-sm font-medium text-muted-foreground">{on ? onText : offText}</span>
    <button type="button" role="switch" aria-checked={on} aria-label={label}
      onClick={() => onChange(!on)}
      className={`tf-toggle relative h-7 w-12 shrink-0 rounded-full transition-colors ${on ? "bg-secondary" : "bg-muted"}`}>
      <span className={`tf-toggle-thumb absolute top-1 h-5 w-5 rounded-full bg-white shadow ${on ? "left-6" : "left-1"}`} />
    </button>
  </span>
);

const toolFor = (slug: string) =>
  slug === "passport-photo"
    ? { name: "Passport & Visa Photos", path: "/passport-photo" }
    : registryTools.find((t) => t.slug === slug);

const ToolRows = ({ slugs, empty }: { slugs: string[]; empty: string }) => {
  const tools = slugs.map(toolFor).filter(Boolean) as { name: string; path: string }[];
  if (!tools.length) return (
    <p className="tf-small mt-4 text-muted-foreground">{empty}{" "}
      <Link to="/passport-photo" className="font-semibold text-secondary hover:underline">Passport Photos</Link>{" · "}
      <Link to="/image-compressor" className="font-semibold text-secondary hover:underline">Image Compressor</Link>
    </p>);
  return (
    <ul className="mt-4 divide-y divide-border rounded-[14px] border border-border bg-card">
      {tools.map((tool) => (
        <li key={tool.path}>
          <Link to={tool.path} className="flex h-12 items-center justify-between px-4 text-sm font-semibold transition-colors hover:text-secondary">
            {tool.name} <span aria-hidden>→</span>
          </Link>
        </li>
      ))}
    </ul>
  );
};

const fmtSize = (n: number) =>
  n < 1024 ? `${n} B` : n < 1024 * 1024 ? `${(n / 1024).toFixed(1)} KB` : `${(n / 1024 / 1024).toFixed(1)} MB`;

const Settings = () => {
  const { t, lang, setLang } = useLanguage();
  const { pref, setPref } = useTheme();
  const { favorites } = useFavorites();
  const [, setTick] = useState(0);
  const refresh = () => setTick((x) => x + 1);

  useEffect(() => {
    const sync = () => refresh();
    window.addEventListener("toolsflow:local-changed", sync);
    window.addEventListener("flowtool:favorites-changed", sync);
    return () => {
      window.removeEventListener("toolsflow:local-changed", sync);
      window.removeEventListener("flowtool:favorites-changed", sync);
    };
  }, []);

  const recentTools = readRecentTools();
  const recentFiles: RecentFile[] = readRecentFiles();
  const trackRecent = readFlag(LS.trackRecent, true);
  const trackFiles = readFlag(LS.trackFiles, true);
  const reducedMotion = readReducedMotion();

  const themeCards: { id: ThemePref; label: string; icon: typeof Sun }[] = [
    { id: "light", label: t("settings.light"), icon: Sun },
    { id: "dark", label: t("settings.dark"), icon: Moon },
    { id: "system", label: t("settings.system"), icon: Monitor },
  ];

  return (
    <>
      <Helmet>
        <title>Settings – ToolsFlow</title>
        <meta name="description" content="ToolsFlow settings: theme, language, recently used tools, favorites and local data. Everything is stored in your browser only." />
        <link rel="canonical" href="https://toolsflow.deepakmahto.me/settings" />
      </Helmet>
      <div className="animate-slide-up mx-auto max-w-3xl pb-8">
        <h1 className="pt-4">{t("settings.title")}</h1>
        <p className="mt-2 text-muted-foreground">{t("settings.sub")}</p>

        <div className="mt-6">
          <Section title={t("settings.theme")} sub={t("settings.themeSub")}>
            <div className="flex gap-2.5" role="radiogroup" aria-label={t("settings.theme")}>
              {themeCards.map(({ id, label, icon: Icon }) => (
                <button key={id} type="button" role="radio" aria-checked={pref === id}
                  onClick={() => setPref(id)}
                  className={`w-[92px] rounded-[14px] border p-2.5 text-left transition-colors ${
                    pref === id ? "border-secondary ring-2 ring-secondary/40" : "border-border hover:border-secondary/50"}`}>
                  <span className="flex h-11 overflow-hidden rounded-[8px] border border-border" aria-hidden>
                    <span className={`flex-1 ${id === "dark" ? "bg-[#131118]" : "bg-[#FAF7F2]"}`} />
                    <span className={`flex-1 ${id === "light" ? "bg-[#FAF7F2]" : "bg-[#131118]"}`} />
                  </span>
                  <span className="mt-2 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide">
                    <Icon className="h-3.5 w-3.5" /> {label}
                  </span>
                </button>
              ))}
            </div>
          </Section>

          <Section title={t("settings.language")} sub={t("settings.languageSub")}>
            <div className="flex flex-wrap gap-2" role="radiogroup" aria-label={t("settings.language")}>
              {languages.map((l) => (
                <button key={l.code} type="button" role="radio" aria-checked={lang === l.code}
                  onClick={() => setLang(l.code)}
                  className={`h-10 rounded-full border px-4 text-sm font-semibold transition-colors ${
                    lang === l.code ? "border-secondary bg-secondary text-secondary-foreground" : "border-border bg-card hover:border-secondary/60"}`}>
                  {l.native}
                </button>
              ))}
            </div>
          </Section>

          <Section title={t("settings.recentFiles")} sub={t("settings.recentFilesSub")}>
            <span className="inline-flex items-center gap-3">
              <Toggle on={trackFiles} label={t("settings.trackFiles")}
                onText={t("settings.on")} offText={t("settings.off")}
                onChange={(v) => { writeFlag(LS.trackFiles, v); refresh(); }} />
              <button type="button" onClick={() => { clearRecentFiles(); refresh(); }}
                className="inline-flex h-11 items-center gap-1.5 rounded-full border border-border bg-card px-4 text-sm font-semibold hover:border-secondary/60">
                <Trash2 className="h-4 w-4" /> {t("settings.clearFiles")}
              </button>
            </span>
          </Section>
          {recentFiles.length ? (
            <ul className="-mt-2 divide-y divide-border rounded-[14px] border border-border bg-card">
              {recentFiles.map((f) => (
                <li key={`${f.name}-${f.at}`} className="flex h-12 items-center gap-3 px-4 text-sm">
                  <span className="min-w-0 flex-1 truncate font-medium">{f.name}</span>
                  <span className="shrink-0 text-muted-foreground">{fmtSize(f.size)}</span>
                  <span className="hidden shrink-0 text-muted-foreground sm:inline">
                    {new Date(f.at).toLocaleDateString(lang)}
                  </span>
                </li>
              ))}
            </ul>
          ) : <p className="tf-small -mt-2 text-muted-foreground">{t("settings.empty")}</p>}

          <Section title={t("settings.recentTools")} sub={t("settings.recentToolsSub")}>
            <span className="inline-flex items-center gap-3">
              <Toggle on={trackRecent} label={t("settings.trackRecent")}
                onText={t("settings.on")} offText={t("settings.off")}
                onChange={(v) => { writeFlag(LS.trackRecent, v); refresh(); }} />
              <button type="button" onClick={() => { clearRecentTools(); refresh(); }}
                className="inline-flex h-11 items-center gap-1.5 rounded-full border border-border bg-card px-4 text-sm font-semibold hover:border-secondary/60">
                <Trash2 className="h-4 w-4" /> {t("settings.clearHistory")}
              </button>
            </span>
          </Section>
          <div className="-mt-2"><ToolRows slugs={recentTools} empty={t("settings.empty")} /></div>

          <Section title={t("settings.favorites")} sub={t("settings.favoritesSub")}>
            <Star className="h-5 w-5 text-secondary" aria-hidden />
          </Section>
          <div className="-mt-2"><ToolRows slugs={favorites} empty={t("settings.empty")} /></div>

          <Section title={t("settings.motion")} sub={t("settings.motionSub")}>
            <Toggle on={reducedMotion} label={t("settings.motion")}
              onText={t("settings.on")} offText={t("settings.off")}
              onChange={(v) => { writeFlag(LS.reducedMotion, v); applyReducedMotion(v); refresh(); }} />
          </Section>

          <Section title={t("settings.localData")} sub={t("settings.localDataSub", { kb: storedKB() })}>
            <button type="button"
              onClick={() => {
                if (window.confirm(t("settings.eraseConfirm"))) {
                  eraseAllLocalData();
                  window.location.reload();
                }
              }}
              className="inline-flex h-11 items-center gap-1.5 rounded-full border border-red-500/50 px-4 text-sm font-semibold text-red-500 transition-colors hover:bg-red-500/10">
              <Trash2 className="h-4 w-4" /> {t("settings.erase")}
            </button>
          </Section>
          <Link to="/privacy-policy" className="-mt-2 inline-block text-sm font-semibold underline hover:text-secondary">
            {t("settings.howData")}
          </Link>

          <Section title={t("feedback.button")} sub={t("feedback.sub")}>
            <button type="button" onClick={() => openFeedback()}
              className="inline-flex h-11 items-center rounded-[12px] border border-border bg-card px-5 font-semibold transition-colors hover:border-secondary/60">
              {t("feedback.footer")}
            </button>
          </Section>

          <Section title={t("settings.support")} sub={t("settings.supportSub")}>
            <Link to="/support-us" className="tf-btn-coffee h-11 rounded-[12px] px-5">
              <TfCoffeeIcon className="h-4 w-4" /> {t("coffee.button")}
            </Link>
          </Section>
        </div>
      </div>
    </>
  );
};

export default Settings;
