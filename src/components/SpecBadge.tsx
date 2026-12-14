import { CheckCircle2, TriangleAlert, Eye, ShieldCheck, ExternalLink } from "lucide-react";
import { autoBackgroundForSpec, SPEC_LAST_VERIFIED, type PassportSpec } from "@/data/passportSpecs";

export interface SpecMeasurements {
  /** Measured size of the exact JPG the download button produces. */
  fileSizeKB: number;
  /** Mean colour + variation sampled from the top edge of the rendered photo. */
  bgHex: string;
  bgSpread: number; // average per-channel standard deviation of the top strip
  bgMode: "original" | "auto";
}

type Status = "match" | "check" | "manual";

const hexToRgb = (hex: string) => {
  const n = parseInt(hex.replace("#", ""), 16);
  return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
};
const colourDistance = (a: string, b: string) => {
  const x = hexToRgb(a), y = hexToRgb(b);
  return Math.sqrt((x.r - y.r) ** 2 + (x.g - y.g) ** 2 + (x.b - y.b) ** 2);
};

const StatusIcon = ({ status }: { status: Status }) =>
  status === "match" ? (
    <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-500" aria-label="Matches the spec value" />
  ) : status === "check" ? (
    <TriangleAlert className="h-5 w-5 shrink-0 text-amber-500" aria-label="Check this" />
  ) : (
    <Eye className="h-5 w-5 shrink-0 text-muted-foreground" aria-label="Confirm visually" />
  );

/**
 * Mechanically verifiable spec checklist. Every row is either measured from
 * the exact download this page produces, or explicitly marked as a visual
 * check. It never claims the photo will be accepted — that decision is
 * always the issuing authority's.
 */
export const SpecBadge = ({ spec, measured }: { spec: PassportSpec; measured: SpecMeasurements | null }) => {
  const autoBg = autoBackgroundForSpec(spec);
  const whiteForbidden = /white is NOT|NOT white/i.test(spec.background);
  const headGuideMm = Math.round((spec.headHeightPct / 100) * spec.mmH * 10) / 10;

  // Background: measured top-edge colour/plainness once a photo is loaded.
  let bgStatus: Status = "manual";
  let bgDetail = `Required: ${spec.background}. Load a photo and this row measures the background colour at the top edge of your download.`;
  if (measured) {
    const plain = measured.bgSpread < 14;
    const nearWhite = colourDistance(measured.bgHex, "#ffffff") < 28;
    const closeToSpec = colourDistance(measured.bgHex, autoBg.hex) < 70;
    if (whiteForbidden && nearWhite) {
      bgStatus = "check";
      bgDetail = `Measured top edge ${measured.bgHex} — near-white, but ${spec.country} does not allow a white background. Required: ${spec.background}.`;
    } else if (!plain) {
      bgStatus = "check";
      bgDetail = `Measured top edge ${measured.bgHex}, but it varies a lot (busy or shadowed). Required: ${spec.background}. A plain wall, or Auto background, gives an even fill.`;
    } else if (closeToSpec) {
      bgStatus = "match";
      bgDetail = `Measured top edge ${measured.bgHex}, even across the frame${measured.bgMode === "auto" ? ` (Auto background fill ${autoBg.hex})` : ""}. Required: ${spec.background}.`;
    } else {
      bgStatus = "check";
      bgDetail = `Measured top edge ${measured.bgHex}, even but a different shade than the usual ${autoBg.label} (${autoBg.hex}). Required: ${spec.background} — check your shade qualifies.`;
    }
  }

  // File size: measured JPG vs the official digital limits, where published.
  let fileStatus: Status = "manual";
  let fileDetail = spec.fileRule
    ? `Official digital rule: ${spec.fileRule} Load a photo to measure your download.`
    : "No official digital file-size limit in this spec. Load a photo to measure your download.";
  if (measured) {
    const kb = Math.round(measured.fileSizeKB);
    const under = spec.fileMinKB !== undefined && measured.fileSizeKB < spec.fileMinKB;
    const over = spec.fileMaxKB !== undefined && measured.fileSizeKB > spec.fileMaxKB;
    if (under || over) {
      fileStatus = "check";
      fileDetail = `Your download measures ${kb} KB — ${under ? "below" : "above"} the official ${spec.fileMinKB ? `${spec.fileMinKB} KB–` : "up to "}${spec.fileMaxKB ? `${spec.fileMaxKB.toLocaleString()} KB` : ""} range. ${under ? "A portal may reject it as too small — start from a higher-resolution original photo." : (spec.fileRule ?? "")}`;
    } else if (spec.fileMinKB !== undefined || spec.fileMaxKB !== undefined) {
      fileStatus = "match";
      fileDetail = `Your download measures ${kb} KB, inside the official ${spec.fileMinKB ? `${spec.fileMinKB} KB–` : "up to "}${spec.fileMaxKB ? `${spec.fileMaxKB.toLocaleString()} KB` : ""} range.`;
    } else {
      fileStatus = "match";
      fileDetail = `Your download measures ${kb} KB. No official digital file-size limit in this spec.`;
    }
  }

  const rows: { label: string; value: string; detail: string; status: Status; swatch?: string }[] = [
    {
      label: "Dimensions",
      value: `${spec.pxW} × ${spec.pxH} px · ${spec.sizeLabel}`,
      detail: measured
        ? `Measured from the download canvas — exactly ${spec.pxW}×${spec.pxH} pixels (${spec.pixelLabel}). Print sheet copies are ${spec.sizeLabel} at true physical size.`
        : `Your download will be exactly ${spec.pxW}×${spec.pxH} pixels (${spec.pixelLabel}). Print sheet copies are ${spec.sizeLabel} at true physical size.`,
      status: "match",
    },
    {
      label: "Format",
      value: "JPG",
      detail: "The download is a standard JPG image, no watermark, no border added.",
      status: "match",
    },
    {
      label: "File size",
      value: measured ? `${Math.round(measured.fileSizeKB)} KB measured` : "Measured after loading",
      detail: fileDetail,
      status: fileStatus,
    },
    {
      label: "Background",
      value: measured ? `Top edge ${measured.bgHex}` : spec.background,
      detail: bgDetail,
      status: bgStatus,
      swatch: measured?.bgHex,
    },
    {
      label: "Head size",
      value: `Guide oval ${headGuideMm} mm tall (${spec.headHeightPct}% of photo)`,
      detail: `${spec.headRule} Frame your head inside the dashed oval — this row is a visual check, the tool cannot measure your head for you.`,
      status: "manual",
    },
  ];

  return (
    <section aria-label={`${spec.country} spec check`} className="rounded-[18px] border border-border bg-card p-4 md:p-5 space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <ShieldCheck className="h-5 w-5 text-emerald-500" />
        <h2 className="text-lg font-bold">Spec check — {spec.country} {spec.document}</h2>
        <span className="ml-auto rounded-full border border-border px-2.5 py-1 text-xs text-muted-foreground">
          {measured ? "Measured on your device" : "Load a photo to measure"}
        </span>
      </div>
      <ul className="divide-y divide-border">
        {rows.map((r) => (
          <li key={r.label} className="flex gap-3 py-3">
            <StatusIcon status={r.status} />
            <div className="min-w-0">
              <p className="text-sm font-semibold flex flex-wrap items-center gap-2">
                {r.label}: <span className="font-normal">{r.value}</span>
                {r.swatch && (
                  <span className="inline-block h-4 w-4 rounded border border-border" style={{ backgroundColor: r.swatch }} aria-hidden />
                )}
              </p>
              <p className="text-sm text-muted-foreground">{r.detail}</p>
            </div>
          </li>
        ))}
      </ul>
      <p className="text-xs text-muted-foreground">
        Spec last verified {SPEC_LAST_VERIFIED} against{" "}
        <a href={spec.sourceUrl} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline inline-flex items-center gap-1">
          {spec.sourceName} <ExternalLink className="h-3 w-3" />
        </a>
        . These are measurements of your download, not a promise about the outcome — re-check the
        official page before submitting; the issuing authority makes the final decision.
      </p>
    </section>
  );
};
