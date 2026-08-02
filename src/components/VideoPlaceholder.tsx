import { useState, useRef } from "react";
import { Play } from "lucide-react";
import { Card } from "@/components/ui/card";

interface VideoPlaceholderProps {
  title?: string;
  videoUrl?: string;
}

// Detect Guidde or other iframe embed URLs
const isEmbedUrl = (url: string) =>
  /guidde\.com|youtube\.com\/embed|youtu\.be|vimeo\.com\/video|player\.vimeo/.test(url);

export const VideoPlaceholder = ({ title = "How this tool works", videoUrl }: VideoPlaceholderProps) => {
  const [playing, setPlaying] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);

  if (!videoUrl) {
    return (
      <Card className="overflow-hidden">
        <div className="relative bg-gradient-to-br from-muted to-muted/50 aspect-video flex items-center justify-center group cursor-pointer">
          <div className="w-16 h-16 rounded-full bg-primary/90 flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-300">
            <Play className="h-7 w-7 text-primary-foreground ml-1" />
          </div>
          <p className="absolute bottom-4 text-sm text-muted-foreground">{title}</p>
        </div>
      </Card>
    );
  }

  // Render iframe for embed providers (Guidde, YouTube, Vimeo)
  if (isEmbedUrl(videoUrl)) {
    return (
      <Card className="overflow-hidden">
        <div className="relative w-full" style={{ paddingBottom: "56.25%" }}>
          <iframe
            src={videoUrl}
            title={title}
            className="absolute inset-0 w-full h-full border-0"
            allowFullScreen
            loading="lazy"
          />
        </div>
        <p className="text-sm text-muted-foreground p-3">{title}</p>
      </Card>
    );
  }

  const togglePlay = () => {
    if (!videoRef.current) return;
    if (playing) videoRef.current.pause();
    else videoRef.current.play();
    setPlaying(!playing);
  };

  return (
    <Card className="overflow-hidden">
      <div className="relative aspect-video cursor-pointer" onClick={togglePlay}>
        <video
          ref={videoRef}
          src={videoUrl}
          className="w-full h-full object-cover"
          loop
          muted
          playsInline
          preload="metadata"
          onEnded={() => setPlaying(false)}
        />
        {!playing && (
          <div className="absolute inset-0 bg-foreground/30 flex items-center justify-center transition-opacity">
            <div className="w-16 h-16 rounded-full bg-primary/90 flex items-center justify-center shadow-lg hover:scale-110 transition-transform duration-300">
              <Play className="h-7 w-7 text-primary-foreground ml-1" />
            </div>
          </div>
        )}
        <p className="absolute bottom-4 left-4 text-sm text-background/90 drop-shadow-md">{title}</p>
      </div>
    </Card>
  );
};
