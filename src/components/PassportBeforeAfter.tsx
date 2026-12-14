import { useCallback, useRef, useState } from "react";
import { ChevronsLeftRight } from "lucide-react";
import { useLanguage } from "@/i18n/LanguageContext";

/**
 * Illustrated passport before/after demo (no fake sample person): a flat
 * silhouette against a busy room vs. the same silhouette on a plain
 * background inside the crop guide. Drag, touch, or use the range input.
 */

const Person = ({ x, y, scale, shirt }: { x: number; y: number; scale: number; shirt: string }) => (
  <g transform={`translate(${x} ${y}) scale(${scale})`}>
    {/* shoulders / shirt */}
    <path d="M-150 300 C-140 190 -80 150 0 150 C80 150 140 190 150 300 Z" fill={shirt} />
    <path d="M-42 152 L0 205 L42 152 L26 146 L0 178 L-26 146 Z" fill="#ffffff" opacity="0.85" />
    {/* neck + head */}
    <rect x="-26" y="98" width="52" height="62" rx="18" fill="#b97a56" />
    <ellipse cx="0" cy="38" rx="74" ry="88" fill="#c68863" />
    {/* hair */}
    <path d="M-76 30 C-80 -48 -38 -88 0 -88 C42 -88 80 -46 76 34 C62 -18 38 -34 0 -34 C-40 -34 -62 -16 -76 30 Z" fill="#241a2e" />
    {/* simple friendly face */}
    <circle cx="-27" cy="42" r="6" fill="#241a2e" />
    <circle cx="27" cy="42" r="6" fill="#241a2e" />
    <path d="M-20 78 Q0 94 20 78" stroke="#7c4a2d" strokeWidth="6" fill="none" strokeLinecap="round" />
  </g>
);

const BeforeScene = () => (
  <svg viewBox="0 0 800 600" preserveAspectRatio="xMidYMid slice" className="h-full w-full" aria-hidden="true">
    <rect width="800" height="600" fill="#e8b48c" />
    <rect y="430" width="800" height="170" fill="#b9704f" />
    {/* window */}
    <rect x="52" y="52" width="210" height="270" rx="10" fill="#f7d9a8" />
    <rect x="52" y="52" width="210" height="270" rx="10" fill="none" stroke="#8a5638" strokeWidth="12" />
    <line x1="157" y1="52" x2="157" y2="322" stroke="#8a5638" strokeWidth="10" />
    <line x1="52" y1="187" x2="262" y2="187" stroke="#8a5638" strokeWidth="10" />
    <circle cx="105" cy="105" r="26" fill="#ffb36b" />
    {/* picture frame */}
    <rect x="560" y="70" width="180" height="140" rx="8" fill="#7a4a8f" />
    <rect x="578" y="88" width="144" height="104" fill="#d9c7ec" />
    <circle cx="650" cy="128" r="24" fill="#ffb36b" />
    <path d="M578 192 L632 138 L676 172 L700 150 L722 192 Z" fill="#5b8f7a" />
    {/* plant */}
    <path d="M688 600 L700 470 L756 470 L768 600 Z" fill="#8a5638" />
    <path d="M728 478 C690 420 660 410 632 424 C664 452 700 472 728 478 Z" fill="#3f7d5c" />
    <path d="M728 478 C736 404 764 378 800 376 C792 430 762 466 728 478 Z" fill="#4c9468" />
    <path d="M728 478 C716 398 692 366 656 352 C668 420 700 462 728 478 Z" fill="#356b4e" />
    {/* lamp */}
    <line x1="96" y1="600" x2="96" y2="400" stroke="#5c3a26" strokeWidth="12" />
    <path d="M52 402 L140 402 L118 330 L74 330 Z" fill="#f2c14e" />
    <Person x={392} y={238} scale={1.06} shirt="#2b7a78" />
  </svg>
);

const AfterScene = () => (
  <svg viewBox="0 0 800 600" preserveAspectRatio="xMidYMid slice" className="h-full w-full" aria-hidden="true">
    <rect width="800" height="600" fill="#ffffff" />
    <Person x={400} y={196} scale={1.22} shirt="#2b7a78" />
    {/* head guide + crop corners */}
    <ellipse cx="400" cy="242" rx="118" ry="142" fill="none" stroke="#6d4aff" strokeWidth="5" strokeDasharray="14 12" />
    <g stroke="#6d4aff" strokeWidth="10" strokeLinecap="round">
      <path d="M196 76 L196 40 L232 40" fill="none" />
      <path d="M568 40 L604 40 L604 76" fill="none" />
      <path d="M196 524 L196 560 L232 560" fill="none" />
      <path d="M568 560 L604 560 L604 524" fill="none" />
    </g>
  </svg>
);

export const PassportBeforeAfter = () => {
  const { t } = useLanguage();
  const [position, setPosition] = useState(50);
  const ref = useRef<HTMLDivElement>(null);
  const dragging = useRef(false);

  const update = useCallback((clientX: number) => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    setPosition(Math.max(2, Math.min(98, ((clientX - rect.left) / rect.width) * 100)));
  }, []);

  return (
    <section aria-label={t("hub.demoTitle")} className="mx-auto w-full max-w-3xl">
      <h2 className="text-center text-xl font-bold md:text-2xl">{t("hub.demoTitle")}</h2>
      <div
        ref={ref}
        className="relative mt-4 aspect-[4/3] touch-none select-none overflow-hidden rounded-[18px] border border-border bg-card shadow-sm sm:aspect-[16/10]"
        onPointerDown={(e) => { dragging.current = true; e.currentTarget.setPointerCapture(e.pointerId); update(e.clientX); }}
        onPointerMove={(e) => { if (dragging.current) update(e.clientX); }}
        onPointerUp={() => { dragging.current = false; }}
        onPointerCancel={() => { dragging.current = false; }}
      >
        <div className="absolute inset-0"><BeforeScene /></div>
        <div className="absolute inset-0" style={{ clipPath: `inset(0 0 0 ${position}%)` }}>
          <AfterScene />
        </div>
        <span className="absolute left-3 top-3 max-w-[46%] truncate rounded-full bg-black/55 px-2.5 py-1 text-[11px] sm:text-xs font-semibold text-white backdrop-blur-sm">
          {t("hub.demoBefore")}
        </span>
        <span className="absolute right-3 top-3 max-w-[46%] truncate rounded-full bg-black/55 px-2.5 py-1 text-[11px] sm:text-xs font-semibold text-white backdrop-blur-sm">
          {t("hub.demoAfter")}
        </span>
        <div className="absolute inset-y-0 w-[3px] -translate-x-1/2 bg-[#6d4aff] shadow" style={{ left: `${position}%` }} aria-hidden="true">
          <span className="absolute left-1/2 top-[68%] flex h-11 w-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-[#6d4aff] text-white shadow-lg">
            <ChevronsLeftRight className="h-6 w-6" />
          </span>
        </div>
      </div>
      <label className="mt-3 flex items-center gap-3 text-sm font-medium text-muted-foreground">
        <span className="shrink-0">{t("hub.demoDrag")}</span>
        <input
          type="range" min={2} max={98} value={Math.round(position)}
          aria-label={t("hub.demoDrag")}
          onChange={(e) => setPosition(Number(e.target.value))}
          className="h-11 w-full accent-[#6d4aff]"
        />
      </label>
      <p className="tf-small text-center text-muted-foreground">{t("hub.demoNote")}</p>
    </section>
  );
};
