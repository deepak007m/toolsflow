import { Suspense, lazy } from "react";

const BrandedLoader = lazy(() =>
  import("@/components/BrandedLoader").then((m) => ({ default: m.BrandedLoader })),
);

interface ProcessingOverlayProps {
  isProcessing: boolean;
  progress?: number;
  message?: string;
  subMessage?: string;
  isComplete?: boolean;
  isError?: boolean;
  errorMessage?: string;
  onRetry?: () => void;
}

export const ProcessingOverlay = ({
  isProcessing,
  progress,
  message = "Processing your file",
  subMessage = "Please wait, this may take a few seconds",
  isComplete = false,
  isError = false,
  errorMessage = "Something went wrong. Please try again.",
  onRetry,
}: ProcessingOverlayProps) => {
  if (!isProcessing && !isComplete && !isError) return null;

  const state = isError ? "error" : isComplete ? "success" : "processing";

  return (
    <Suspense fallback={null}>
      <BrandedLoader
        state={state}
        progress={progress}
        message={message.replace(/\.+$/, "")}
        subMessage={subMessage}
        errorMessage={errorMessage}
        onRetry={onRetry}
      />
    </Suspense>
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
