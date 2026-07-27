import { motion, useReducedMotion } from "framer-motion";
import { useEffect, useState } from "react";
import { Check, AlertCircle, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import logoAsset from "@/assets/flowtool-logo.png.asset.json";

export type LoaderState = "processing" | "success" | "error";

interface BrandedLoaderProps {
  state: LoaderState;
  progress?: number;
  message: string;
  subMessage?: string;
  errorMessage?: string;
  onRetry?: () => void;
}

/** Cycles "." -> ".." -> "..." after the message */
const AnimatedDots = () => {
  const [count, setCount] = useState(1);
  useEffect(() => {
    const id = window.setInterval(() => setCount((c) => (c % 3) + 1), 450);
    return () => window.clearInterval(id);
  }, []);
  return <span aria-hidden="true">{".".repeat(count)}</span>;
};

const PARTICLES = [0, 1, 2, 3, 4, 5];

export const BrandedLoader = ({
  state,
  progress,
  message,
  subMessage,
  errorMessage = "Something went wrong. Please try again.",
  onRetry,
}: BrandedLoaderProps) => {
  const reduce = useReducedMotion();
  const hasProgress = typeof progress === "number" && progress > 0 && state === "processing";

  return (
    <div className="dark fixed inset-0 z-50 flex items-center justify-center px-4">
      {/* Backdrop */}
      <motion.div
        className="absolute inset-0 bg-background/85 backdrop-blur-md"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.25 }}
      />

      <motion.div
        role="status"
        aria-live="polite"
        className="relative z-10 w-full max-w-sm rounded-2xl border border-border bg-card/95 p-8 text-center shadow-2xl"
        initial={{ opacity: 0, scale: 0.94, y: 8 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96 }}
        transition={{ type: "spring", stiffness: 260, damping: 24 }}
      >
        {/* Logo stage */}
        <div className="relative mx-auto mb-6 h-28 w-28">
          {/* Gradient glow */}
          <motion.div
            className="absolute inset-0 rounded-full blur-2xl"
            style={{ background: "var(--gradient-loader-glow)" }}
            animate={
              reduce
                ? { opacity: 0.5 }
                : {
                    opacity: state === "error" ? 0.35 : [0.35, 0.75, 0.35],
                    scale: state === "success" ? [1, 1.35, 1] : [1, 1.12, 1],
                  }
            }
            transition={{ duration: state === "success" ? 0.8 : 2.4, repeat: state === "success" ? 0 : Infinity, ease: "easeInOut" }}
          />

          {/* Blue wave ring */}
          {!reduce && state === "processing" && (
            <>
              <motion.span
                className="absolute inset-0 rounded-full border-2 border-loader-wave/60"
                animate={{ scale: [1, 1.45], opacity: [0.6, 0] }}
                transition={{ duration: 2, repeat: Infinity, ease: "easeOut" }}
              />
              <motion.span
                className="absolute inset-0 rounded-full border-2 border-loader-wave/40"
                animate={{ scale: [1, 1.45], opacity: [0.5, 0] }}
                transition={{ duration: 2, repeat: Infinity, ease: "easeOut", delay: 1 }}
              />
            </>
          )}

          {/* Light-ray particles */}
          {!reduce &&
            state === "processing" &&
            PARTICLES.map((i) => (
              <motion.span
                key={i}
                className="absolute left-1/2 top-1/2 h-1 w-1 rounded-full bg-loader-wave"
                style={{ transform: `rotate(${i * 60}deg) translateY(-52px)` }}
                animate={{ opacity: [0, 1, 0], scale: [0.6, 1.2, 0.6] }}
                transition={{ duration: 1.8, repeat: Infinity, delay: i * 0.22, ease: "easeInOut" }}
              />
            ))}

          {/* Logo */}
          <motion.img
            src={logoAsset.url}
            alt="FlowTool"
            width={112}
            height={112}
            className="relative h-28 w-28 select-none object-contain drop-shadow-lg"
            animate={
              reduce
                ? {}
                : state === "processing"
                  ? { y: [0, -6, 0], rotate: [-3, 3, -3], scale: [1, 1.03, 1] }
                  : state === "success"
                    ? { scale: [1, 1.12, 1] }
                    : { rotate: [0, -4, 4, 0] }
            }
            transition={{
              duration: state === "processing" ? 3 : 0.6,
              repeat: state === "processing" ? Infinity : 0,
              ease: "easeInOut",
            }}
          />

          {/* Success check badge */}
          {state === "success" && (
            <motion.div
              className="absolute -bottom-1 -right-1 rounded-full bg-primary p-2 text-primary-foreground shadow-lg"
              initial={{ scale: 0, rotate: -30 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ type: "spring", stiffness: 400, damping: 16 }}
            >
              <Check className="h-4 w-4" strokeWidth={3} />
            </motion.div>
          )}

          {state === "error" && (
            <motion.div
              className="absolute -bottom-1 -right-1 rounded-full bg-destructive p-2 text-destructive-foreground shadow-lg"
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", stiffness: 400, damping: 16 }}
            >
              <AlertCircle className="h-4 w-4" strokeWidth={3} />
            </motion.div>
          )}
        </div>

        {/* Text */}
        {state === "processing" && (
          <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}>
            <p className="font-semibold text-foreground">
              {message}
              <AnimatedDots />
            </p>
            {subMessage && <p className="mt-1 text-sm text-muted-foreground">{subMessage}</p>}
          </motion.div>
        )}

        {state === "success" && (
          <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}>
            <p className="font-semibold text-foreground">✅ Your file is ready!</p>
            <p className="mt-1 text-sm text-muted-foreground">Scroll down to see your results</p>
          </motion.div>
        )}

        {state === "error" && (
          <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}>
            <p className="font-semibold text-foreground">That didn't work</p>
            <p className="mt-1 text-sm text-muted-foreground">{errorMessage}</p>
            {onRetry && (
              <Button variant="outline" size="sm" className="mt-4" onClick={onRetry}>
                <RotateCcw className="mr-2 h-4 w-4" />
                Try again
              </Button>
            )}
          </motion.div>
        )}

        {/* Progress */}
        {state === "processing" && (
          <div className="mt-6">
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
              {hasProgress ? (
                <motion.div
                  className="h-full rounded-full"
                  style={{ background: "var(--gradient-loader-bar)" }}
                  animate={{ width: `${Math.min(100, Math.round(progress!))}%` }}
                  transition={{ ease: "easeOut", duration: 0.3 }}
                />
              ) : (
                <motion.div
                  className="h-full w-1/3 rounded-full"
                  style={{ background: "var(--gradient-loader-bar)" }}
                  animate={reduce ? { x: 0 } : { x: ["-100%", "300%"] }}
                  transition={{ duration: 1.4, repeat: Infinity, ease: "easeInOut" }}
                />
              )}
            </div>
            {hasProgress && (
              <p className="mt-2 text-xs text-muted-foreground">{Math.round(progress!)}%</p>
            )}
          </div>
        )}
      </motion.div>
    </div>
  );
};

export default BrandedLoader;
