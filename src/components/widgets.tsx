// Widget set — Claude structure (14–22px radii, 1px borders, pills, no gradients)
import { track } from "@/lib/analytics";
// in ToolsFlow colours (charcoal primary, violet --secondary accent).
import { useState, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { TfFlag } from "./icons/flags";
import {
  TfCoffeeIcon,
  TfDropUploadIcon,
  TfCheckShieldIcon,
  TfPrintSheetIcon,
  TfSparkleEnhanceIcon,
  type TfIconComponent,
} from "./icons/icons";
import type { PassportSpec } from "@/data/passportSpecs";
import { useLanguage } from "@/i18n/LanguageContext";
import type { TranslationKey } from "@/i18n/translations";
import { recordFile } from "@/lib/localData";

export const CategoryChip = ({
  icon: Icon, label, count, active, onClick,
}: { icon: TfIconComponent; label: string; count?: number; active?: boolean; onClick?: () => void }) => (
  <button type="button" onClick={onClick} aria-pressed={active}
    className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors ${
    active ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card hover:border-secondary/60"}`}>
    <Icon className="h-4 w-4" /> {label}
    {count !== undefined && (
      <span className={`rounded-full px-1.5 text-xs ${active ? "bg-primary-foreground/20" : "bg-muted text-muted-foreground"}`}>{count}</span>
    )}
  </button>
);

// Country card — Claude layout: flag + title top row, spec rows, full-width CTA.
// Short display values derived from the official spec data (full text lives on
// the country page's spec table).
const cardSubtitle: Record<string, TranslationKey> = {
  "united-states": "card.sub.us", india: "card.sub.india", france: "card.sub.france",
  germany: "card.sub.germany", netherlands: "card.sub.netherlands", spain: "card.sub.spain",
  "schengen-visa": "card.sub.schengen", "china-visa": "card.sub.china",
};
const cardBackground: Record<string, TranslationKey> = {
  "united-states": "bg.white", "united-kingdom": "bg.creamGrey", canada: "bg.whiteLight",
  australia: "bg.whiteGrey", germany: "bg.neutralGrey", france: "bg.blueGreyNotWhite",
  "new-zealand": "bg.lightNotWhite", singapore: "bg.white", india: "bg.white",
  "schengen-visa": "bg.greyBlue", "china-visa": "bg.white", japan: "bg.whitePaleBlue",
  "south-korea": "bg.white", brazil: "bg.white", "south-africa": "bg.white",
  netherlands: "bg.greyBlueWhite", spain: "bg.white", italy: "bg.white",
};
const popularSlugs = new Set(["united-states", "united-kingdom", "india", "schengen-visa"]);
const shortCountry: Record<string, string> = {
  "united-states": "US",
  "united-kingdom": "UK",
  "new-zealand": "NZ",
  "south-korea": "South Korea",
  "south-africa": "South Africa",
  "schengen-visa": "Schengen",
  "china-visa": "China",
};

/** "2 × 2 inches (51 × 51 mm)" -> main "2 × 2 in", small "51 × 51 mm". */
const cardSize = (spec: PassportSpec): { main: string; small?: string } => {
  const label = spec.sizeLabel.replace(/, no border$/, "");
  const paren = label.match(/^(.*?)\s*\(([^)]*)\)$/);
  if (!paren) return { main: label };
  const [, main, inside] = paren;
  if (main.includes("inches")) return { main: main.replace("inches", "in"), small: inside };
  if (inside.includes("inches")) return { main, small: inside.replace("inches", "in") };
  return { main }; // e.g. Australia official-range note, Spain height-first note
};

/** Copies per 4×6 sheet — same tiling as renderPrintSheet (1800×1200 @300dpi). */
const printCopies = (spec: PassportSpec) =>
  Math.max(1, Math.floor(1800 / ((spec.mmW / 25.4) * 300))) *
  Math.max(1, Math.floor(1200 / ((spec.mmH / 25.4) * 300)));

export const CountryCard = ({ spec }: { spec: PassportSpec }) => {
  const { t } = useLanguage();
  const size = cardSize(spec);
  const rows: { label: string; value: ReactNode }[] = [
    {
      label: t("card.photoSize"),
      value: (
        <>
          {size.main}
          {size.small && <span className="ml-1.5 text-[13px] font-medium text-muted-foreground">{size.small}</span>}
        </>
      ),
    },
    { label: t("card.background"), value: cardBackground[spec.slug] ? t(cardBackground[spec.slug]) : spec.background },
    {
      label: t("card.printSheet"),
      value: (
        <span className="inline-flex items-center gap-1.5">
          <TfPrintSheetIcon className="h-4 w-4" /> {t("card.onSheet", { count: printCopies(spec) })}
        </span>
      ),
    },
  ];
  return (
    <Card className="h-full rounded-[22px] border-border shadow-none transition-colors hover:border-secondary/50">
      <CardContent className="flex h-full flex-col p-[18px]">
        <div className="flex items-center gap-3.5">
          <TfFlag slug={spec.slug} className="h-10 w-[60px]" />
          <div className="min-w-0">
            <h2 className="whitespace-nowrap text-[17px] font-bold leading-tight">{spec.country}</h2>
            <p className="mt-0.5 truncate text-[13px] text-muted-foreground">
              {cardSubtitle[spec.slug] ? t(cardSubtitle[spec.slug]) : spec.document}
            </p>
          </div>
          {popularSlugs.has(spec.slug) && (
            <span className="ml-auto inline-flex shrink-0 items-center gap-1 self-start rounded-full bg-secondary/10 px-2.5 py-1 text-xs font-semibold text-secondary">
              <TfSparkleEnhanceIcon className="h-3.5 w-3.5" /> {t("card.popular")}
            </span>
          )}
        </div>
        <dl className="mb-4 mt-4">
          {rows.map((r) => (
            <div key={r.label} className="flex items-center justify-between gap-3 border-t border-border py-2.5 text-sm">
              <dt className="shrink-0 text-muted-foreground">{r.label}</dt>
              <dd className="whitespace-nowrap text-right font-semibold">{r.value}</dd>
            </div>
          ))}
        </dl>
        <Button asChild className="mt-auto h-[46px] w-full rounded-[14px] bg-secondary text-[15px] font-bold text-secondary-foreground hover:bg-secondary/90">
          <Link to={`/passport-photo/${spec.slug}`}>
            {t("card.makePhoto", { country: shortCountry[spec.slug] ?? spec.country })}
          </Link>
        </Button>
      </CardContent>
    </Card>
  );
};

export const DropZoneWidget = ({
  onFile, title, hint,
}: { onFile: (f: File) => void; title?: string; hint?: string }) => {
  const { t } = useLanguage();
  const [dragOver, setDragOver] = useState(false);
  return (
  <label
    onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
    onDragLeave={() => setDragOver(false)}
    onDrop={(e) => { e.preventDefault(); setDragOver(false); const f = e.dataTransfer.files?.[0]; if (f) { recordFile(f); onFile(f); } }}
    className={`block rounded-[22px] border-2 border-dashed p-8 text-center cursor-pointer transition-colors ${dragOver ? "border-secondary bg-secondary/5" : "border-border hover:border-secondary/60"}`}
  >
    <TfDropUploadIcon className="mx-auto h-9 w-9 text-secondary mb-2" />
    <span className="block font-semibold">{title ?? t("hub.dropTitle")}</span>
    <span className="block text-sm text-muted-foreground mt-1">{hint ?? t("hub.dropHint")}</span>
    <input type="file" accept="image/*" className="hidden"
      onChange={(e) => { const f = e.target.files?.[0]; if (f) { recordFile(f); onFile(f); } }} />
  </label>
  );
};

export const CoffeeCard = ({ onDismiss }: { onDismiss?: () => void }) => {
  const { t } = useLanguage();
  return (
  <div className="rounded-[14px] border border-border bg-card p-5 space-y-3">
    <span className="flex h-12 w-12 items-center justify-center rounded-[12px]" style={{ background: "hsl(var(--highlight) / 0.18)", color: "hsl(var(--highlight))" }}>
      <TfCoffeeIcon className="h-6 w-6" />
    </span>
    <p className="font-semibold">{t("coffee.title")}</p>
    <p className="text-sm text-muted-foreground">{t("coffee.body")}</p>
    <div className="flex gap-2">
      <Link to="/support-us" className="tf-btn-coffee" onClick={() => track("coffee_click")}><TfCoffeeIcon className="h-4 w-4" /> {t("coffee.button")}</Link>
      {onDismiss && <Button size="sm" variant="ghost" onClick={onDismiss}>{t("coffee.dismiss")}</Button>}
    </div>
  </div>
  );
};

export const SpecTableWidget = ({ spec, children }: { spec: PassportSpec; children?: ReactNode }) => {
  const { t } = useLanguage();
  return (
  <Card className="rounded-[18px] border-border shadow-card overflow-hidden">
    <CardContent className="p-0 overflow-x-auto">
      <table className="w-full text-sm">
        <tbody>
          {[
            [t("spec.photoSize"), spec.sizeLabel],
            [t("spec.download"), `${spec.pxW} × ${spec.pxH} ${t("spec.pixels")} (${spec.pixelLabel})`],
            [t("spec.background"), spec.background],
            [t("spec.head"), spec.headRule],
            ...(spec.fileRule ? [[t("spec.digital"), spec.fileRule]] : []),
            [t("spec.print"), t("spec.printValue")],
          ].map(([k, v]) => (
            <tr key={k} className="border-b border-border last:border-0">
              <th className="text-left font-semibold p-4 w-40 align-top">{k}</th>
              <td className="p-4 text-muted-foreground">{v}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {children}
    </CardContent>
  </Card>
  );
};

export const VerifiedBadge = ({ text }: { text?: string }) => {
  const { t } = useLanguage();
  return (
  <span className="inline-flex items-center gap-1.5 text-sm text-emerald-600">
    <TfCheckShieldIcon className="h-4 w-4" /> {text ?? t("badge.verified")}
  </span>
  );
};
