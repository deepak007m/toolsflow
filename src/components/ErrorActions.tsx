import { openFeedback } from "@/components/Feedback";

/** Inline error recovery: retry the failed action or report it in-site. */
export const ErrorActions = ({ onRetry, retryLabel = "Try again" }: {
  onRetry?: () => void; retryLabel?: string;
}) => (
  <span className="mt-2 flex flex-wrap gap-2">
    {onRetry && (
      <button type="button" onClick={onRetry}
        className="inline-flex h-11 items-center rounded-full border border-current px-4 text-sm font-semibold">
        {retryLabel}
      </button>
    )}
    <button type="button" onClick={() => openFeedback({ type: "bug" })}
      className="inline-flex h-11 items-center rounded-full border border-border px-4 text-sm font-semibold text-foreground">
      Report this
    </button>
  </span>
);
