import { Link } from "react-router-dom";
import { LucideIcon } from "lucide-react";
import { Card, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";

interface ToolCardProps {
  title: string;
  description: string;
  icon: LucideIcon;
  path: string;
  gradient?: string;
}

export const ToolCard = ({ title, description, icon: Icon, path, gradient }: ToolCardProps) => {
  return (
    <Link to={path} className="group block h-full">
      <Card className="h-full card-hover border-border/50 bg-card/50 backdrop-blur-sm shadow-card hover:shadow-hover hover:border-primary/30">
        <CardHeader>
          <div className={`mb-4 inline-flex p-4 rounded-xl ${gradient || "bg-gradient-primary"} shadow-glow transition-transform group-hover:scale-110`}>
            <Icon className="h-6 w-6 text-primary-foreground" />
          </div>
          <CardTitle className="text-lg group-hover:text-primary transition-colors mb-2">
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
