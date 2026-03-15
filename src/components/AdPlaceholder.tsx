import { useEffect, useRef } from "react";
import { Card } from "@/components/ui/card";

interface AdPlaceholderProps {
  slot: "header" | "sidebar" | "content" | "footer";
  className?: string;
}

export const AdPlaceholder = ({ slot, className = "" }: AdPlaceholderProps) => {
  const adRef = useRef<HTMLDivElement>(null);
  const adLoaded = useRef(false);

  // Ad size configurations matching common AdSense formats
  const adConfig = {
    header: {
      className: "h-24 w-full",
      adSlot: "1234567890", // Replace with your actual ad slot ID
      adFormat: "horizontal",
    },
    sidebar: {
      className: "h-[600px] w-full",
      adSlot: "1234567890", // Replace with your actual ad slot ID
      adFormat: "vertical",
    },
    content: {
      className: "h-64 w-full",
      adSlot: "1234567890", // Replace with your actual ad slot ID
      adFormat: "rectangle",
    },
    footer: {
      className: "h-24 w-full",
      adSlot: "1234567890", // Replace with your actual ad slot ID
      adFormat: "horizontal",
    },
  };

  useEffect(() => {
    // Check if we're in production environment
    const isProduction = window.location.hostname !== 'localhost' && 
                        !window.location.hostname.includes('preview') &&
                        !window.location.hostname.includes('lovable.app');
    
    // Only load real ads in production, otherwise show placeholder
    if (!isProduction) {
      return;
    }

    // Prevent double loading
    if (adLoaded.current || !adRef.current) return;
    
    try {
      const adsbygoogle = (window as any).adsbygoogle;
      if (adsbygoogle) {
        adsbygoogle.push({});
        adLoaded.current = true;
      }
    } catch (error) {
      console.error("AdSense error:", error);
    }
  }, []);

  const config = adConfig[slot];
  
  // Check if we're in production environment for showing real ads vs placeholder
  const isProduction = typeof window !== 'undefined' && 
                       window.location.hostname !== 'localhost' && 
                       !window.location.hostname.includes('preview') &&
                       !window.location.hostname.includes('lovable.app');

  return (
    <Card 
      className={`${config.className} ${className} overflow-hidden`}
      role="complementary"
      aria-label="Advertisement"
    >
      {isProduction ? (
        <div ref={adRef} className="w-full h-full flex items-center justify-center">
          <ins
            className="adsbygoogle"
            style={{ display: "block" }}
            data-ad-client="ca-pub-4272205546072182"
            data-ad-slot={config.adSlot}
            data-ad-format={config.adFormat}
            data-full-width-responsive="true"
          />
        </div>
      ) : (
        <div className="w-full h-full flex items-center justify-center bg-muted/30 border-2 border-dashed border-muted-foreground/20">
          <p className="text-xs text-muted-foreground/50">Ad Space ({slot})</p>
        </div>
      )}
    </Card>
  );
};
