import { useState, useRef } from "react";
import { Play, Pause } from "lucide-react";
import { Card } from "@/components/ui/card";

interface VideoPlaceholderProps {
  title?: string;
  videoUrl?: string;
}

export const VideoPlaceholder = ({ title = "How this tool works", videoUrl }: VideoPlaceholderProps) => {
  const [playing, setPlaying] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);

  const togglePlay = () => {
    if (!videoRef.current) return;
    if (playing) {
      videoRef.current.pause();
    } else {
      videoRef.current.play();
    }
    setPlaying(!playing);
  };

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
          <div className="absolute inset-0 bg-black/30 flex items-center justify-center transition-opacity">
            <div className="w-16 h-16 rounded-full bg-primary/90 flex items-center justify-center shadow-lg hover:scale-110 transition-transform duration-300">
              <Play className="h-7 w-7 text-primary-foreground ml-1" />
            </div>
          </div>
        )}
        <p className="absolute bottom-4 left-4 text-sm text-white/80 drop-shadow-md">{title}</p>
      </div>
    </Card>
  );
};
