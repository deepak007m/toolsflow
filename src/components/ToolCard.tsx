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
    <Link to={path} className="group">
      <Card className="h-full transition-all duration-300 hover:shadow-lg hover:-translate-y-1 border-border/50">
        <CardHeader>
          <div className={`mb-3 inline-flex p-3 rounded-lg ${gradient || "bg-gradient-to-br from-primary to-primary/80"}`}>
            <Icon className="h-6 w-6 text-white" />
          </div>
          <CardTitle className="text-lg group-hover:text-primary transition-colors">
            {title}
          </CardTitle>
          <CardDescription className="text-sm">
            {description}
          </CardDescription>
        </CardHeader>
      </Card>
    </Link>
  );
};
