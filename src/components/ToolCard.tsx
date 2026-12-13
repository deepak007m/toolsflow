import { Link } from "react-router-dom";
import type { LucideIcon } from "lucide-react";
import type { TfIconComponent } from "@/components/icons/icons";

interface ToolCardProps {
  title: string;
  description: string;
  icon: LucideIcon | TfIconComponent;
  path: string;
  badge?: string;
  /** Legacy prop, ignored: Claude card uses a flat bordered icon tile, no gradient. */
  gradient?: string;
}

export const ToolCard = ({ title, description, icon: Icon, path, badge }: ToolCardProps) => {
  return (
    <Link
      to={path}
      className="group block h-full rounded-[18px] border border-border bg-card p-5 shadow-card transition-all hover:border-secondary/50 hover:shadow-hover"
    >
      <span className="flex items-start justify-between gap-3">
        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-[14px] border border-border bg-secondary/10 text-foreground transition-transform group-hover:scale-105">
          <Icon className="h-6 w-6" />
        </span>
        {badge && (
          <span className="rounded-full bg-muted px-2.5 py-1 text-xs font-medium text-muted-foreground">
            {badge}
          </span>
        )}
      </span>
      <span className="mt-4 block text-[17px] font-bold leading-snug transition-colors group-hover:text-secondary">
        {title}
      </span>
      <span className="mt-1 block text-sm leading-relaxed text-muted-foreground">{description}</span>
      <span className="mt-3 block text-sm font-semibold text-secondary">Open tool →</span>
    </Link>
  );
};
