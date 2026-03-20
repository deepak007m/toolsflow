import { Progress } from "@/components/ui/progress";
import { CheckCircle, AlertCircle, Loader2 } from "lucide-react";

interface ProcessingOverlayProps {
  isProcessing: boolean;
  progress?: number;
  message?: string;
  subMessage?: string;
  isComplete?: boolean;
  isError?: boolean;
  errorMessage?: string;
}

export const ProcessingOverlay = ({
  isProcessing,
  progress,
  message = "Processing your file...",
  subMessage = "Please wait, this may take a few seconds",
  isComplete = false,
  isError = false,
  errorMessage = "Something went wrong. Please try again.",
}: ProcessingOverlayProps) => {
  if (!isProcessing && !isComplete && !isError) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center animate-fade-in">
      {/* Backdrop with blur */}
      <div className="absolute inset-0 bg-background/60 backdrop-blur-sm" />

      {/* Content */}
      <div className="relative z-10 w-full max-w-sm mx-4 p-6 rounded-xl bg-card border border-border shadow-lg animate-scale-in text-center space-y-4">
        {/* Processing State */}
        {isProcessing && !isComplete && !isError && (
          <>
            <div className="flex justify-center">
              <Loader2 className="h-10 w-10 text-primary animate-spin" />
            </div>
            <div>
              <p className="font-semibold text-foreground">{message}</p>
              <p className="text-sm text-muted-foreground mt-1">{subMessage}</p>
            </div>
            {progress !== undefined && progress > 0 && (
              <div className="space-y-1">
                <Progress value={progress} className="h-2" />
                <p className="text-xs text-muted-foreground">{Math.round(progress)}%</p>
              </div>
            )}
          </>
        )}

        {/* Success State */}
        {isComplete && !isError && (
          <>
            <div className="flex justify-center">
              <div className="rounded-full bg-primary/10 p-3 animate-scale-in">
                <CheckCircle className="h-8 w-8 text-primary" />
              </div>
            </div>
            <div>
              <p className="font-semibold text-foreground">Done! Your file is ready.</p>
              <p className="text-sm text-muted-foreground mt-1">Scroll down to see your results</p>
            </div>
          </>
        )}

        {/* Error State */}
        {isError && (
          <>
            <div className="flex justify-center">
              <div className="rounded-full bg-destructive/10 p-3 animate-scale-in">
                <AlertCircle className="h-8 w-8 text-destructive" />
              </div>
            </div>
            <div>
              <p className="font-semibold text-foreground">Processing Failed</p>
              <p className="text-sm text-muted-foreground mt-1">{errorMessage}</p>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

/** Skeleton loader for result cards */
export const ResultSkeleton = ({ rows = 3 }: { rows?: number }) => (
  <div className="space-y-3 animate-pulse">
    {Array.from({ length: rows }).map((_, i) => (
      <div key={i} className="flex items-center gap-3">
        <div className="h-4 rounded bg-muted flex-1" />
        <div className="h-4 w-20 rounded bg-muted" />
      </div>
    ))}
  </div>
);
