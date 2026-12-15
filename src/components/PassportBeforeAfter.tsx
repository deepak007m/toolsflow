import { useCallback, useRef, useState } from "react";
import { ChevronsLeftRight } from "lucide-react";
import { useLanguage } from "@/i18n/LanguageContext";
import beforeReal from "@/assets/passport-before-real.webp";
import afterReal from "@/assets/passport-after-real.webp";

/**
 * Real-photo passport before/after demo: the same licensed stock
 * portrait (Pexels / Jeffrey Reed Jr) against a busy brick wall vs.
 * cut out onto a plain background inside the head guide — the exact
 * frames used in the launch gallery card. Drag, touch, or use the
 * range input.
 */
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
        className="relative mx-auto mt-4 aspect-[4/5] w-full max-w-[440px] touch-none select-none overflow-hidden rounded-[18px] border border-border bg-card shadow-sm"
        onPointerDown={(e) => { dragging.current = true; e.currentTarget.setPointerCapture(e.pointerId); update(e.clientX); }}
        onPointerMove={(e) => { if (dragging.current) update(e.clientX); }}
        onPointerUp={() => { dragging.current = false; }}
        onPointerCancel={() => { dragging.current = false; }}
      >
        <img
          src={beforeReal}
          alt="Real portrait against a busy brick wall, before background removal"
          className="absolute inset-0 h-full w-full object-cover object-[50%_30%]"
          draggable={false}
          loading="lazy"
        />
        <div className="absolute inset-0" style={{ clipPath: `inset(0 0 0 ${position}%)` }}>
          <img
            src={afterReal}
            alt="Same portrait cut out onto a plain white background inside the head guide"
            className="absolute inset-0 h-full w-full object-cover object-[50%_30%]"
            draggable={false}
            loading="lazy"
          />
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
      <label className="mx-auto mt-3 flex max-w-[440px] items-center gap-3 text-sm font-medium text-muted-foreground">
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
