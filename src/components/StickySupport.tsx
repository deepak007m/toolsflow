import { Heart } from "lucide-react";
import { Link } from "react-router-dom";

export const StickySupport = () => (
  <div className="fixed bottom-[calc(var(--tf-tabbar-h)+1.25rem+env(safe-area-inset-bottom))] right-4 lg:bottom-20 z-40">
    <Link
      to="/support-us"
      className="flex items-center gap-2 px-4 py-2.5 rounded-full bg-primary text-primary-foreground shadow-lg hover:scale-105 transition-transform text-sm font-medium"
    >
      <Heart className="h-4 w-4" fill="currentColor" />
      Support Us
    </Link>
  </div>
);
