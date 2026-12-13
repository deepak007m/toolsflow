import { useEffect, useRef, useState, type ReactNode } from "react";
import { Check, Loader2 } from "lucide-react";
import { Button, type ButtonProps } from "@/components/ui/button";

type Phase = "idle" | "working" | "done";

/**
 * Button micro-feedback: spinner while the action runs, checkmark on
 * success, then reverts. Animations are CSS, so the global
 * prefers-reduced-motion / Settings reduced-motion rules disable them.
 */
export function ActionButton({
  onAction,
  doneLabel,
  workingLabel,
  children,
  disabled,
  disabledReason,
  ...props
}: Omit<ButtonProps, "onClick"> & {
  onAction: () => void | Promise<void>;
  doneLabel: string;
  workingLabel?: string;
  children: ReactNode;
  /** Why the button is disabled — shown as tooltip + aria description. */
  disabledReason?: string;
}) {
  const [phase, setPhase] = useState<Phase>("idle");
  const timers = useRef<number[]>([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const run = async () => {
    if (phase !== "idle") return;
    setPhase("working");
    const started = Date.now();
    try {
      await onAction();
    } catch {
      setPhase("idle");
      return;
    }
    // Keep the spinner visible briefly so the state change registers.
    const wait = Math.max(0, 550 - (Date.now() - started));
    timers.current.push(window.setTimeout(() => {
      setPhase("done");
      timers.current.push(window.setTimeout(() => setPhase("idle"), 2000));
    }, wait));
  };

  return (
    <Button
      {...props}
      disabled={disabled || phase === "working"}
      title={disabled && disabledReason ? disabledReason : props.title}
      aria-describedby={disabled && disabledReason ? undefined : props["aria-describedby"]}
      aria-live="polite"
      onClick={() => void run()}
    >
      {phase === "working" ? (
        <>
          <Loader2 className="mr-2 h-5 w-5 animate-spin" />
          {workingLabel ?? children}
        </>
      ) : phase === "done" ? (
        <>
          <Check className="tf-pop mr-2 h-5 w-5" />
          {doneLabel}
        </>
      ) : (
        children
      )}
    </Button>
  );
}

/** Copy-to-clipboard button: "Copied ✓" for 2s, then reverts. */
export function CopyButton({
  text,
  label = "Copy link",
  copiedLabel = "Copied",
  className,
  onCopied,
}: {
  text: string;
  label?: string;
  copiedLabel?: string;
  className?: string;
  onCopied?: () => void;
}) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<number>();
  useEffect(() => () => clearTimeout(timer.current), []);
  return (
    <button
      type="button"
      className={className}
      aria-live="polite"
      onClick={() => {
        void navigator.clipboard?.writeText(text);
        onCopied?.();
        setCopied(true);
        clearTimeout(timer.current);
        timer.current = window.setTimeout(() => setCopied(false), 2000);
      }}
    >
      {copied ? (
        <span className="inline-flex items-center gap-1.5">
          <Check className="tf-pop h-4 w-4" /> {copiedLabel}
        </span>
      ) : (
        label
      )}
    </button>
  );
}
