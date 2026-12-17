import { useEffect, useMemo, useState, type ReactNode } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeftRight,
  BookOpen,
  Clock,
  FileText,
  Home,
  Info,
  Mail,
  Scale,
  Settings as SettingsIcon,
  Shield,
  Star,
  Target,
  type LucideIcon,
} from "lucide-react";
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { registryTools, toolCategories, type ToolCategory } from "@/data/toolRegistry";
import { targetPresetIndex } from "@/data/targetPresetIndex";
import {
  passportSearchIndex,
  guideSearchIndex,
  compareSearchIndex,
} from "@/data/searchIndex";
import { scoreSearch } from "@/lib/searchMatch";
import { readRecentTools } from "@/lib/localData";
import { useFavorites } from "@/hooks/use-favorites";
import { useLanguage } from "@/i18n/LanguageContext";
import type { TranslationKey } from "@/i18n/translations";
import { TfPassportPhotoIcon } from "@/components/icons/icons";

// Registry category -> translated nav category label (cat.* keys).
const categoryLabelKey: Record<ToolCategory, TranslationKey> = {
  image: "cat.images",
  pdf: "cat.pdf",
  text: "cat.text",
  web: "cat.developer",
  social: "cat.social",
};

interface PaletteEntry {
  id: string;
  path: string;
  title: string;
  sub?: string;
  meta?: string;
  keywords: string[];
  icon?: LucideIcon;
  flag?: string;
}

const toolEntry = (slug: string): PaletteEntry | undefined => {
  const tool = registryTools.find((t) => t.slug === slug);
  if (!tool) return undefined;
  return {
    id: `tool-${tool.slug}`,
    path: tool.path,
    title: tool.name,
    sub: tool.blurb,
    keywords: [tool.blurb, ...(tool.keywords ?? [])],
    icon: tool.icon,
  };
};

/** Resolve a stored recent/favorite slug (tool, passport hub or country). */
const entryForSlug = (slug: string): PaletteEntry | undefined => {
  if (slug === "passport-photo") {
    return {
      id: "passport-hub",
      path: "/passport-photo",
      title: "Passport & Visa Photos",
      keywords: ["passport", "visa", "photo", "id photo"],
    };
  }
  if (slug.startsWith("passport-photo/")) {
    const country = passportSearchIndex.find((c) => c.slug === slug.slice("passport-photo/".length));
    if (country) return passportEntry(country.slug);
  }
  return toolEntry(slug);
};

const passportEntry = (slug: string): PaletteEntry | undefined => {
  const c = passportSearchIndex.find((x) => x.slug === slug);
  if (!c) return undefined;
  return {
    id: `passport-${c.slug}`,
    path: `/passport-photo/${c.slug}`,
    title: `${c.country} ${c.document} Photo`,
    sub: c.sizeLabel,
    meta: c.document,
    flag: c.flag,
    keywords: [c.country, c.document, "passport photo", "visa photo", "id photo", c.sizeLabel, ...c.aliases],
  };
};

interface CommandPaletteProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export const CommandPalette = ({ open, onOpenChange }: CommandPaletteProps) => {
  const navigate = useNavigate();
  const { t } = useLanguage();
  const { favorites } = useFavorites();
  const [query, setQuery] = useState("");

  // Fresh query every time the palette opens.
  useEffect(() => {
    if (open) setQuery("");
  }, [open ]);

  // Read recents during render (not in an effect) so the Recent group is
  // present on first paint and cmdk's initial selection lands on it.
  const recentSlugs = open ? readRecentTools() : [];

  const go = (path: string) => {
    onOpenChange(false);
    navigate(path);
  };

  const searching = query.trim().length > 0;

  const recentEntries = useMemo(
    () =>
      recentSlugs
        .map(entryForSlug)
        .filter((e): e is PaletteEntry => Boolean(e))
        .slice(0, 6),
    [recentSlugs],
  );
  const favoriteEntries = useMemo(
    () =>
      favorites
        .map(entryForSlug)
        .filter((e): e is PaletteEntry => Boolean(e)),
    [favorites],
  );

  const passportEntries: PaletteEntry[] = [
    {
      id: "passport-hub",
      path: "/passport-photo",
      title: t("palette.passport"),
      sub: `${passportSearchIndex.length} countries`,
      keywords: ["passport", "visa", "photo", "id photo", "all countries"],
    },
    ...passportSearchIndex
      .map((c) => passportEntry(c.slug))
      .filter((e): e is PaletteEntry => Boolean(e)),
  ];

  const presetEntries: PaletteEntry[] = targetPresetIndex.map((preset) => ({
    id: `preset-${preset.slug}`,
    path: preset.path,
    title: preset.name,
    sub: preset.kind === "pdf" ? "PDF" : "Image",
    meta: preset.label,
    icon: Target,
    keywords: [`under ${preset.label}`, preset.label, "compress", preset.kind, ...preset.keywords],
  }));

  const guideEntries: PaletteEntry[] = [
    {
      id: "guides-hub",
      path: "/guides",
      title: t("nav.guides"),
      sub: t("nav.guidesSub"),
      icon: BookOpen,
      keywords: ["guides", "tutorials", "how to", "articles"],
    },
    ...guideSearchIndex.map((g) => ({
      id: `guide-${g.slug}`,
      path: `/guides/${g.slug}`,
      title: g.title,
      icon: BookOpen,
      keywords: ["guide", "how to", ...g.aliases],
    })),
  ];

  const compareEntries: PaletteEntry[] = [
    {
      id: "compare-hub",
      path: "/compare",
      title: t("nav.compare"),
      sub: t("nav.compareSub"),
      icon: ArrowLeftRight,
      keywords: ["compare", "comparison", "vs", "versus"],
    },
    ...compareSearchIndex.map((c) => ({
      id: `compare-${c.slug}`,
      path: `/compare/${c.slug}`,
      title: c.title,
      icon: ArrowLeftRight,
      keywords: ["compare", "vs", "versus", ...c.aliases],
    })),
  ];

  const pageEntries: PaletteEntry[] = [
    { id: "page-home", path: "/", title: t("nav.home"), icon: Home, keywords: ["home", "toolsflow", "all tools"] },
    { id: "page-about", path: "/about-us", title: t("nav.about"), icon: Info, keywords: ["about", "deepak", "who"] },
    { id: "page-contact", path: "/contact-us", title: t("nav.contact"), icon: Mail, keywords: ["contact", "email", "support"] },
    { id: "page-support", path: "/support-us", title: t("nav.coffee"), icon: Star, keywords: ["support", "coffee", "donate"] },
    { id: "page-settings", path: "/settings", title: t("nav.settings"), icon: SettingsIcon, keywords: ["settings", "preferences", "language", "theme", "privacy", "data"] },
    { id: "page-privacy", path: "/privacy-policy", title: t("footer.privacy"), icon: Shield, keywords: ["privacy", "policy", "data"] },
    { id: "page-terms", path: "/terms-of-service", title: t("footer.terms"), icon: Scale, keywords: ["terms", "conditions"] },
    { id: "page-disclaimer", path: "/disclaimer", title: t("footer.disclaimer"), icon: FileText, keywords: ["disclaimer"] },
    { id: "page-dmca", path: "/dmca", title: "DMCA", icon: Scale, keywords: ["dmca", "copyright"] },
  ];

  const renderEntry = (entry: PaletteEntry, groupId: string, leading?: ReactNode) => (
    <CommandItem
      key={`${groupId}-${entry.id}`}
      // cmdk identity + filter input: title first (weighted), then keywords.
      value={`${groupId} ${entry.title}`}
      keywords={entry.keywords}
      onSelect={() => go(entry.path)}
      className="min-h-11 gap-3"
    >
      {leading ??
        (entry.flag ? (
          <span className="w-5 shrink-0 text-center text-base leading-none" aria-hidden>
            {entry.flag}
          </span>
        ) : entry.icon ? (
          <entry.icon className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden />
        ) : (
          <TfPassportPhotoIcon className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden />
        ))}
      <span className="min-w-0 flex-1">
        <span className="block truncate">{entry.title}</span>
        {entry.sub && (
          <span className="block truncate text-xs text-muted-foreground">{entry.sub}</span>
        )}
      </span>
      {entry.meta && (
        <span className="shrink-0 text-xs text-muted-foreground">{entry.meta}</span>
      )}
    </CommandItem>
  );

  return (
    <CommandDialog
      open={open}
      onOpenChange={onOpenChange}
      title={t("palette.title")}
      description={t("palette.desc")}
      // cmdk passes (value, search, keywords); value is "<group> <title>".
      filter={(value, search, keywords) =>
        scoreSearch(search, [value.replace(/^\S+\s/, ""), ...(keywords ?? [])])
      }
    >
      <CommandInput
        value={query}
        onValueChange={setQuery}
        aria-label="Search tools"
        placeholder={t("palette.placeholder")}
        aria-label={t("palette.title")}
        autoComplete="off"
        autoCorrect="off"
        spellCheck={false}
        enterKeyHint="search"
        className="pr-10 text-base sm:text-sm"
      />
      <CommandList
        className="max-h-[min(62dvh,520px)]"
        aria-label={t("palette.title")}
      >
        <CommandEmpty>{t("palette.empty")}</CommandEmpty>

        {/* Recents + favorites lead the empty-query view; while searching
            they would only duplicate their main-group entries. */}
        {!searching && recentEntries.length > 0 && (
          <CommandGroup heading={t("palette.recent")}>
            {recentEntries.map((entry) =>
              renderEntry(
                entry,
                "recent",
                <Clock className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden />,
              ),
            )}
          </CommandGroup>
        )}
        {!searching && favoriteEntries.length > 0 && (
          <CommandGroup heading={t("palette.favorites")}>
            {favoriteEntries.map((entry) =>
              renderEntry(
                entry,
                "favorite",
                <Star className="h-4 w-4 shrink-0 fill-current text-secondary" aria-hidden />,
              ),
            )}
          </CommandGroup>
        )}

        <CommandGroup heading={t("palette.passport")}>
          {passportEntries.map((entry) => renderEntry(entry, "passport"))}
        </CommandGroup>

        {toolCategories.map((category) => {
          const entries = registryTools
            .filter((tool) => tool.category === category.id)
            .map((tool) => toolEntry(tool.slug))
            .filter((e): e is PaletteEntry => Boolean(e))
            .map((e) => ({ ...e, meta: t(categoryLabelKey[category.id]) }));
          if (entries.length === 0) return null;
          return (
            <CommandGroup key={category.id} heading={t(categoryLabelKey[category.id])}>
              {entries.map((entry) => renderEntry(entry, `tool-${category.id}`))}
            </CommandGroup>
          );
        })}

        <CommandGroup heading={t("palette.compressSize")}>
          {presetEntries.map((entry) => renderEntry(entry, "preset"))}
        </CommandGroup>

        <CommandGroup heading={t("nav.guides")}>
          {guideEntries.map((entry) => renderEntry(entry, "guide"))}
        </CommandGroup>

        <CommandGroup heading={t("nav.compare")}>
          {compareEntries.map((entry) => renderEntry(entry, "compare"))}
        </CommandGroup>

        <CommandGroup heading={t("palette.pages")}>
          {pageEntries.map((entry) => renderEntry(entry, "page"))}
        </CommandGroup>
      </CommandList>
      <div className="hidden border-t border-border px-3 py-2 text-[11px] text-muted-foreground sm:block" aria-hidden>
        {t("palette.hints")}
      </div>
    </CommandDialog>
  );
};

/** Registers the Cmd+K / Ctrl+K shortcut and returns palette open state. */
export const useCommandPalette = () => {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key.toLowerCase() === "k" && (event.metaKey || event.ctrlKey) && !event.altKey) {
        event.preventDefault();
        setOpen((prev) => !prev);
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, []);

  return { open, setOpen };
};
export default CommandPalette;
