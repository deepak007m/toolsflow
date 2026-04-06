import { Play } from "lucide-react";
import { Card } from "@/components/ui/card";

interface VideoPlaceholderProps {
  title?: string;
}

export const VideoPlaceholder = ({ title = "How this tool works" }: VideoPlaceholderProps) => (
  <Card className="overflow-hidden">
    <div className="relative bg-gradient-to-br from-muted to-muted/50 aspect-video flex items-center justify-center group cursor-pointer">
      <div className="w-16 h-16 rounded-full bg-primary/90 flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-300">
        <Play className="h-7 w-7 text-primary-foreground ml-1" />
      </div>
      <p className="absolute bottom-4 text-sm text-muted-foreground">{title}</p>
    </div>
  </Card>
);
