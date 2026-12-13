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

export const CountryCard = ({ spec }: { spec: PassportSpec }) => (
  <Card className="h-full rounded-[18px] border-border shadow-card hover:shadow-hover hover:border-secondary/50 transition-all">
    <CardContent className="p-5 flex items-center gap-4 h-full">
      <TfFlag slug={spec.slug} className="w-[63px] h-[42px]" />
      <div className="min-w-0">
        <h2 className="font-semibold text-lg leading-snug">{spec.country} {spec.document} Photo</h2>
        <p className="text-sm text-muted-foreground">{spec.sizeLabel} · {spec.pxW}×{spec.pxH}px · {spec.background}</p>
      </div>
      <Button asChild size="sm" className="ml-auto shrink-0">
        <Link to={`/passport-photo/${spec.slug}`}>Make my photo</Link>
      </Button>
    </CardContent>
  </Card>
);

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
  <div className="rounded-[18px] border border-border bg-card p-5 space-y-3">
    <span className="inline-flex p-3 rounded-[14px] border border-border bg-secondary/10 text-foreground">
      <TfCoffeeIcon className="h-6 w-6" />
    </span>
    <p className="font-semibold">Made by one person, kept free.</p>
    <p className="text-sm text-muted-foreground">
      Most sites charge ~$8 for this. ToolsFlow is free, built by one 18-year-old
      student. If it helped, buy me a coffee.
    </p>
    <div className="flex gap-2">
      <Button asChild size="sm"><Link to="/support-us">Buy me a coffee</Link></Button>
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
