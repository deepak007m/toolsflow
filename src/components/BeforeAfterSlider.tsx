import { useState, useRef, useCallback } from "react";

interface BeforeAfterSliderProps {
  beforeLabel?: string;
  afterLabel?: string;
  beforeImage?: string;
  afterImage?: string;
  /** Optional CSS filter applied to the "before" side (e.g. "blur(2px)" or "saturate(0.5)") */
  beforeFilter?: string;
  /** Optional CSS filter applied to the "after" side */
  afterFilter?: string;
  /** Show a checkerboard pattern behind the after image (useful for transparent/bg-removed previews) */
  afterCheckerboard?: boolean;
}

export const BeforeAfterSlider = ({
  beforeLabel = "Before",
  afterLabel = "After",
  beforeImage,
  afterImage,
  beforeFilter,
  afterFilter,
  afterCheckerboard = false,
}: BeforeAfterSliderProps) => {
  const [position, setPosition] = useState(50);
  const containerRef = useRef<HTMLDivElement>(null);
  const isDragging = useRef(false);

  const updatePosition = useCallback((clientX: number) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = Math.max(0, Math.min(clientX - rect.left, rect.width));
    setPosition((x / rect.width) * 100);
  }, []);

  const handleMouseDown = () => { isDragging.current = true; };
  const handleMouseUp = () => { isDragging.current = false; };
  const handleMouseMove = (e: React.MouseEvent) => { if (isDragging.current) updatePosition(e.clientX); };
  const handleTouchMove = (e: React.TouchEvent) => { updatePosition(e.touches[0].clientX); };

  // Checkerboard pattern (CSS-only) for the "after" background — simulates transparent BG
  const checkerStyle: React.CSSProperties = afterCheckerboard
    ? {
        backgroundImage:
          "linear-gradient(45deg, hsl(var(--muted)) 25%, transparent 25%), linear-gradient(-45deg, hsl(var(--muted)) 25%, transparent 25%), linear-gradient(45deg, transparent 75%, hsl(var(--muted)) 75%), linear-gradient(-45deg, transparent 75%, hsl(var(--muted)) 75%)",
        backgroundSize: "20px 20px",
        backgroundPosition: "0 0, 0 10px, 10px -10px, -10px 0",
      }
    : {};

  return (
    <div
      ref={containerRef}
      className="relative w-full aspect-video rounded-lg overflow-hidden cursor-col-resize select-none border border-border/50"
      onMouseDown={handleMouseDown}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseUp}
      onMouseMove={handleMouseMove}
      onTouchMove={handleTouchMove}
    >
      {/* Before (full width background) */}
      <div className="absolute inset-0">
        {beforeImage ? (
          <img
            src={beforeImage}
            alt={beforeLabel}
            className="w-full h-full object-cover"
            style={beforeFilter ? { filter: beforeFilter } : undefined}
            loading="lazy"
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-muted to-muted/80 flex items-center justify-center">
            <div className="text-center space-y-2">
              <div className="w-16 h-16 rounded-full bg-destructive/20 mx-auto flex items-center justify-center">
                <span className="text-2xl">📷</span>
              </div>
              <p className="text-sm font-medium text-muted-foreground">Original Image</p>
            </div>
          </div>
        )}
      </div>

      {/* After (clipped) */}
      <div className="absolute inset-0 overflow-hidden" style={{ clipPath: `inset(0 0 0 ${position}%)` }}>
        {afterImage ? (
          <div className="w-full h-full" style={checkerStyle}>
            <img
              src={afterImage}
              alt={afterLabel}
              className="w-full h-full object-cover"
              style={afterFilter ? { filter: afterFilter } : undefined}
              loading="lazy"
            />
          </div>
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-primary/10 to-secondary/10 flex items-center justify-center">
            <div className="text-center space-y-2">
              <div className="w-16 h-16 rounded-full bg-primary/20 mx-auto flex items-center justify-center">
                <span className="text-2xl">✨</span>
              </div>
              <p className="text-sm font-medium text-muted-foreground">Enhanced Result</p>
            </div>
          </div>
        )}
      </div>

      {/* Slider line */}
      <div className="absolute top-0 bottom-0 w-0.5 bg-primary shadow-lg" style={{ left: `${position}%` }}>
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-primary flex items-center justify-center shadow-lg">
          <span className="text-primary-foreground text-xs font-bold">⇔</span>
        </div>
      </div>

      {/* Labels */}
      <span className="absolute top-3 left-3 bg-background/80 backdrop-blur-sm text-xs font-medium px-2 py-1 rounded">{beforeLabel}</span>
      <span className="absolute top-3 right-3 bg-background/80 backdrop-blur-sm text-xs font-medium px-2 py-1 rounded">{afterLabel}</span>
    </div>
  );
};
