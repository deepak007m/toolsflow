import { useEffect, useRef, useState } from "react";
import { Download } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import flowtoolLogo from "@/assets/flowtool-logo.png";

// Reuses the publisher's existing 728x90 Adsterra leaderboard unit inside the
// gate. Same classic `atOptions` format as AdsterraTopBanner; injected shortly
// after the dialog opens so it never competes with the page-load banner slot.
const BANNER_WIDTH = 728;
const BANNER_HEIGHT = 90;
const KEY = "db2e142810815e4269adcf847b472edb";
const SRC = `https://bauval.org/22/${KEY}`;
const COUNTDOWN_SECONDS = 5;

const GateBanner = () => {
  const hostRef = useRef<HTMLDivElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);

  // Scale the fixed 728x90 creative down to the dialog width (mobile included)
  // so it never overflows or causes horizontal scrolling.
  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const update = () => setScale(Math.min(1, el.clientWidth / BANNER_WIDTH));
    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    const timer = window.setTimeout(() => {
      if (host.childElementCount > 0) return;
      const config = document.createElement("script");
      config.textContent = `window.atOptions = { 'key': '${KEY}', 'format': 'iframe', 'height': ${BANNER_HEIGHT}, 'width': ${BANNER_WIDTH}, 'params': {} };`;
      const script = document.createElement("script");
      script.async = true;
      script.dataset.cfasync = "false";
      script.src = SRC;
      host.appendChild(config);
      host.appendChild(script);
    }, 400);
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <div ref={wrapRef} className="w-full overflow-hidden rounded-lg border border-border bg-muted/40">
      <div
        className="mx-auto overflow-hidden"
        style={{ width: BANNER_WIDTH * scale, height: BANNER_HEIGHT * scale }}
      >
        <div
          ref={hostRef}
          style={{
            width: BANNER_WIDTH,
            height: BANNER_HEIGHT,
            transform: `scale(${scale})`,
            transformOrigin: "top left",
          }}
        />
      </div>
    </div>
  );
};

interface DownloadGateProps {
  open: boolean;
  onClose: () => void;
  /** The real download action, executed when the user clicks "Download Now". */
  onConfirm: () => void;
  fileName?: string;
}

const RADIUS = 34;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

/**
 * Reusable "Download Gate" shown before every file download: a branded modal
 * with a clear 5-second countdown, the sponsor banner, and the real download
 * button enabled once the countdown finishes. Honest and non-blocking — the
 * user always keeps full control and can close at any time.
 */
export const DownloadGate = ({ open, onClose, onConfirm, fileName }: DownloadGateProps) => {
  const [remaining, setRemaining] = useState(COUNTDOWN_SECONDS);

  useEffect(() => {
    if (!open) return;
    setRemaining(COUNTDOWN_SECONDS);
    const id = window.setInterval(() => {
      setRemaining((s) => (s > 0 ? s - 1 : 0));
    }, 1000);
    return () => window.clearInterval(id);
  }, [open]);

  const ready = remaining === 0;
  const progress = (COUNTDOWN_SECONDS - remaining) / COUNTDOWN_SECONDS;

  return (
    <Dialog open={open} onOpenChange={(next) => (!next ? onClose() : undefined)}>
      <DialogContent className="max-w-xl">
        <DialogHeader>
          <div className="mx-auto mb-1 flex h-12 w-12 items-center justify-center rounded-full border border-border bg-card">
            <img src={flowtoolLogo} alt="" className="h-8 w-8 object-contain" aria-hidden="true" />
          </div>
          <DialogTitle className="text-center text-xl">
            {ready ? "Your file is ready!" : "Preparing your download"}
          </DialogTitle>
          <DialogDescription className="text-center">
            {fileName ? (
              <>
                <span className="font-medium text-foreground">{fileName}</span> will be ready in just a moment.
              </>
            ) : (
              "Your download will be ready in just a moment."
            )}
          </DialogDescription>
        </DialogHeader>

        <div className="flex flex-col items-center gap-4 py-1">
          <div
            className="relative flex h-20 w-20 items-center justify-center"
            role="timer"
            aria-live="polite"
            aria-label={ready ? "Download ready" : `Download ready in ${remaining} seconds`}
          >
            <svg className="absolute inset-0 h-20 w-20 -rotate-90" viewBox="0 0 80 80" aria-hidden="true">
              <circle cx="40" cy="40" r={RADIUS} fill="none" strokeWidth="6" className="stroke-muted" />
              <circle
                cx="40"
                cy="40"
                r={RADIUS}
                fill="none"
                strokeWidth="6"
                strokeLinecap="round"
                className="stroke-primary transition-[stroke-dashoffset] duration-1000 ease-linear"
                strokeDasharray={CIRCUMFERENCE}
                strokeDashoffset={CIRCUMFERENCE * (1 - progress)}
              />
            </svg>
            <span className="relative text-2xl font-bold tabular-nums text-foreground" aria-hidden="true">
              {ready ? <Download className="h-7 w-7 text-primary" /> : remaining}
            </span>
          </div>

          <GateBanner />

          <Button onClick={onConfirm} disabled={!ready} size="lg" className="w-full">
            {ready ? (
              <>
                <Download className="h-4 w-4 mr-2" />Download Now
              </>
            ) : (
              `Please wait ${remaining} second${remaining === 1 ? "" : "s"}…`
            )}
          </Button>
          <p className="text-xs text-center text-muted-foreground">
            Your download starts with one click — this short pause keeps ToolsFlow free for everyone.
          </p>
        </div>
      </DialogContent>
    </Dialog>
  );
};
