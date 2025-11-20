import { Card } from "@/components/ui/card";

interface AdPlaceholderProps {
  slot: "header" | "sidebar" | "content" | "footer";
  className?: string;
}

export const AdPlaceholder = ({ slot, className = "" }: AdPlaceholderProps) => {
  const dimensions = {
    header: "h-24 w-full", // Leaderboard 728x90 or responsive
    sidebar: "h-[600px] w-full", // Rectangle 300x600
    content: "h-64 w-full", // Large rectangle 336x280 or responsive
    footer: "h-24 w-full", // Leaderboard 728x90 or responsive
  };

  return (
    <Card 
      className={`
        ${dimensions[slot]} 
        flex items-center justify-center 
        bg-muted/30 border-dashed border-2 border-muted-foreground/20
        ${className}
      `}
      role="complementary"
      aria-label="Advertisement"
    >
      <p className="text-xs text-muted-foreground/50">Ad Space</p>
    </Card>
  );
};
