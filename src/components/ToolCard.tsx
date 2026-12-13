import { Link } from "react-router-dom";
import type { LucideIcon } from "lucide-react";
import { Card, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import type { TfIconComponent } from "@/components/icons/icons";

interface ToolCardProps {
  title: string;
  description: string;
  icon: LucideIcon | TfIconComponent;
  path: string;
  /** Legacy prop, ignored: Claude card uses a flat bordered icon tile, no gradient. */
  gradient?: string;
}

export const ToolCard = ({ title, description, icon: Icon, path }: ToolCardProps) => {
  return (
    <Link to={path} className="group block h-full">
      <Card className="h-full rounded-[18px] border-border bg-card shadow-card transition-all hover:shadow-hover hover:border-secondary/50">
        <CardHeader>
          <div className="mb-4 inline-flex p-3 rounded-[14px] border border-border bg-secondary/10 text-foreground transition-transform group-hover:scale-105">
            <Icon className="h-6 w-6" />
          </div>
          <CardTitle className="text-lg group-hover:text-secondary transition-colors mb-2">
            {title}
          </CardTitle>
          <CardDescription className="text-sm leading-relaxed">
            {description}
          </CardDescription>
        </CardHeader>
      </Card>
    </Link>
  );
};
