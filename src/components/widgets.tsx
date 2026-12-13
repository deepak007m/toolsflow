// Widget set — Claude structure (14–22px radii, 1px borders, pills, no gradients)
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
const cardSubtitle: Record<string, string> = {
  "united-states": "Passport · Visa · Green card",
  india: "Passport · Visa · OCI",
  france: "Passport · Visa · ID card",
  germany: "Passport · Visa",
  netherlands: "Passport · ID · Driving licence",
  spain: "Passport · DNI",
  "schengen-visa": "Visa · 29 Schengen states",
  "china-visa": "Visa",
};
const cardBackground: Record<string, string> = {
  "united-states": "White",
  "united-kingdom": "Cream / light grey",
  canada: "White / light",
  australia: "White / light grey",
  germany: "Neutral grey",
  france: "Light blue / grey — not white",
  "new-zealand": "Light — not white",
  singapore: "White",
  india: "White",
  "schengen-visa": "Light grey / blue",
  "china-visa": "White",
  japan: "White / pale blue",
  "south-korea": "White",
  brazil: "White",
  "south-africa": "White",
  netherlands: "Light grey / blue / white",
  spain: "White",
  italy: "White",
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
  const size = cardSize(spec);
  const rows: { label: string; value: ReactNode }[] = [
    {
      label: "Photo size",
      value: (
        <>
          {size.main}
          {size.small && <span className="ml-1.5 text-[13px] font-medium text-muted-foreground">{size.small}</span>}
        </>
      ),
    },
    { label: "Background", value: cardBackground[spec.slug] ?? spec.background },
    {
      label: "Print sheet",
      value: (
        <span className="inline-flex items-center gap-1.5">
          <TfPrintSheetIcon className="h-4 w-4" /> {printCopies(spec)} on 4 × 6 in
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
              {cardSubtitle[spec.slug] ?? spec.document}
            </p>
          </div>
          {popularSlugs.has(spec.slug) && (
            <span className="ml-auto inline-flex shrink-0 items-center gap-1 self-start rounded-full bg-secondary/10 px-2.5 py-1 text-xs font-semibold text-secondary">
              <TfSparkleEnhanceIcon className="h-3.5 w-3.5" /> Popular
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
            Make {shortCountry[spec.slug] ?? spec.country} photo →
          </Link>
        </Button>
      </CardContent>
    </Card>
  );
};

export const DropZoneWidget = ({
  onFile, title = "Drop your photo here",
  hint = "Then pick your country below — we crop it to the exact official spec. Nothing is uploaded.",
}: { onFile: (f: File) => void; title?: string; hint?: string }) => {
  const [dragOver, setDragOver] = useState(false);
  return (
  <label
    onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
    onDragLeave={() => setDragOver(false)}
    onDrop={(e) => { e.preventDefault(); setDragOver(false); const f = e.dataTransfer.files?.[0]; if (f) onFile(f); }}
    className={`block rounded-[22px] border-2 border-dashed p-8 text-center cursor-pointer transition-colors ${dragOver ? "border-secondary bg-secondary/5" : "border-border hover:border-secondary/60"}`}
  >
    <TfDropUploadIcon className="mx-auto h-9 w-9 text-secondary mb-2" />
    <span className="block font-semibold">{title}</span>
    <span className="block text-sm text-muted-foreground mt-1">{hint}</span>
    <input type="file" accept="image/*" className="hidden"
      onChange={(e) => e.target.files?.[0] && onFile(e.target.files[0])} />
  </label>
  );
};

export const CoffeeCard = ({ onDismiss }: { onDismiss?: () => void }) => (
  <div className="rounded-[14px] border border-border bg-card p-5 space-y-3">
    <span className="flex h-12 w-12 items-center justify-center rounded-[12px]" style={{ background: "hsl(var(--highlight) / 0.18)", color: "hsl(var(--highlight))" }}>
      <TfCoffeeIcon className="h-6 w-6" />
    </span>
    <p className="font-semibold">Made by one person, kept free.</p>
    <p className="text-sm text-muted-foreground">
      Most sites charge ~$8 for this. ToolsFlow is free, built by one 18-year-old
      student. If it helped, buy me a coffee.
    </p>
    <div className="flex gap-2">
      <Link to="/support-us" className="tf-btn-coffee"><TfCoffeeIcon className="h-4 w-4" /> Buy me a coffee</Link>
      {onDismiss && <Button size="sm" variant="ghost" onClick={onDismiss}>Dismiss</Button>}
    </div>
  </div>
);

export const SpecTableWidget = ({ spec, children }: { spec: PassportSpec; children?: ReactNode }) => (
  <Card className="rounded-[18px] border-border shadow-card overflow-hidden">
    <CardContent className="p-0 overflow-x-auto">
      <table className="w-full text-sm">
        <tbody>
          {[
            ["Photo size", spec.sizeLabel],
            ["Download size", `${spec.pxW} × ${spec.pxH} pixels (${spec.pixelLabel})`],
            ["Background", spec.background],
            ["Head size", spec.headRule],
            ...(spec.fileRule ? [["Digital file", spec.fileRule]] : []),
            ["Print sheet", "4×6 inch sheet with copies at exact physical size — print at 100% scale"],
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

export const VerifiedBadge = ({ text = "Verified December 2026 · official source" }: { text?: string }) => (
  <span className="inline-flex items-center gap-1.5 text-sm text-emerald-600">
    <TfCheckShieldIcon className="h-4 w-4" /> {text}
  </span>
);
