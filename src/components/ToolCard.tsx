import { Link } from "react-router-dom";
import { Star } from "lucide-react";
import { useFavorites } from "@/hooks/use-favorites";
import { useLanguage } from "@/i18n/LanguageContext";
import type { LucideIcon } from "lucide-react";
import type { TfIconComponent } from "@/components/icons/icons";
import { catChipStyle } from "@/data/categories";

interface ToolCardProps {
  title: string;
  description: string;
  icon: LucideIcon | TfIconComponent;
  path: string;
  badge?: string;
  colorVar?: string;
  gradient?: string;
}

/** Compact 72px tool tile: 36px category icon chip + title/blurb. */
export const ToolCard = ({ title, description, icon: Icon, path, colorVar = "--cat-photos" }: ToolCardProps) => {
  const { toggleFavorite, isFavorite } = useFavorites();
  const { t } = useLanguage();
  const slug = path.replace(/^\//, "");
  const fav = isFavorite(slug);
  return (
  <Link
    to={path}
    className="group relative flex h-[72px] items-center gap-3 rounded-[12px] border border-border bg-card px-4 pr-11 transition-colors hover:border-secondary/50"
  >
    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px]" style={catChipStyle(colorVar)}>
      <Icon className="h-5 w-5" />
    </span>
    <span className="min-w-0">
      <span className="tf-card-title block truncate transition-colors group-hover:text-secondary">{title}</span>
      <span className="tf-small block truncate text-muted-foreground">{description}</span>
    </span>
    <button type="button" aria-pressed={fav}
      aria-label={fav ? t("card.unfavorite") : t("card.favorite")}
      onClick={(e) => { e.preventDefault(); e.stopPropagation(); toggleFavorite(slug); }}
      className={`absolute right-2.5 top-2.5 flex h-11 w-11 items-center justify-center rounded-full transition-colors hover:bg-accent ${fav ? "text-secondary" : "text-muted-foreground hover:text-secondary"}`}>
      <Star key={String(fav)} className="tf-pop h-4 w-4" fill={fav ? "currentColor" : "none"} />
    </button>
  </Link>
  );
};
