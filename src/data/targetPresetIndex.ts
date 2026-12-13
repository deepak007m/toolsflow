// Lightweight index of target-size preset landing pages.
//
// These are landing pages for the existing Image Compressor / PDF Compressor,
// NOT separate core tools, so they deliberately live outside toolRegistry and
// do not change the 37-tool count. This module stays small (no SEO copy) so
// the command palette and compressor pages can import it cheaply; the full
// per-page copy lives in targetPresets.ts.
//
// Targets are decimal bytes (20KB = 20,000 bytes) so results pass portals
// whether they count 1 KB as 1,000 or 1,024 bytes.

export type TargetPresetKind = "image" | "pdf";

export interface TargetPresetIndexEntry {
  slug: string;
  path: string;
  kind: TargetPresetKind;
  /** Display label, e.g. "20KB" or "1MB". */
  label: string;
  targetBytes: number;
  name: string;
  keywords: string[];
}

export const targetPresetIndex: TargetPresetIndexEntry[] = [
  {
    slug: "compress-image-to-10kb",
    path: "/compress-image-to-10kb",
    kind: "image",
    label: "10KB",
    targetBytes: 10_000,
    name: "Compress Image to 10KB",
    keywords: ["10kb", "signature 10kb", "exam signature"],
  },
  {
    slug: "compress-image-to-20kb",
    path: "/compress-image-to-20kb",
    kind: "image",
    label: "20KB",
    targetBytes: 20_000,
    name: "Compress Image to 20KB",
    keywords: ["20kb", "20 kb", "exam photo", "signature", "form upload"],
  },
  {
    slug: "compress-image-to-50kb",
    path: "/compress-image-to-50kb",
    kind: "image",
    label: "50KB",
    targetBytes: 50_000,
    name: "Compress Image to 50KB",
    keywords: ["50kb", "50 kb", "passport photo", "job application"],
  },
  {
    slug: "compress-image-to-100kb",
    path: "/compress-image-to-100kb",
    kind: "image",
    label: "100KB",
    targetBytes: 100_000,
    name: "Compress Image to 100KB",
    keywords: ["100kb", "100 kb", "document scan", "admission upload"],
  },
  {
    slug: "compress-image-to-200kb",
    path: "/compress-image-to-200kb",
    kind: "image",
    label: "200KB",
    targetBytes: 200_000,
    name: "Compress Image to 200KB",
    keywords: ["200kb", "200 kb", "product photo", "blog image"],
  },
  {
    slug: "compress-image-to-300kb",
    path: "/compress-image-to-300kb",
    kind: "image",
    label: "300KB",
    targetBytes: 300_000,
    name: "Compress Image to 300KB",
    keywords: ["300kb", "300 kb", "upload limit"],
  },
  {
    slug: "compress-image-to-500kb",
    path: "/compress-image-to-500kb",
    kind: "image",
    label: "500KB",
    targetBytes: 500_000,
    name: "Compress Image to 500KB",
    keywords: ["500kb", "500 kb", "website image", "email photo"],
  },
  {
    slug: "compress-image-to-1mb",
    path: "/compress-image-to-1mb",
    kind: "image",
    label: "1MB",
    targetBytes: 1_000_000,
    name: "Compress Image to 1MB",
    keywords: ["1mb", "1 mb", "camera photo", "upload limit"],
  },
  {
    slug: "compress-pdf-to-100kb",
    path: "/compress-pdf-to-100kb",
    kind: "pdf",
    label: "100KB",
    targetBytes: 100_000,
    name: "Compress PDF to 100KB",
    keywords: ["pdf 100kb", "pdf under 100kb", "form pdf"],
  },
  {
    slug: "compress-pdf-to-500kb",
    path: "/compress-pdf-to-500kb",
    kind: "pdf",
    label: "500KB",
    targetBytes: 500_000,
    name: "Compress PDF to 500KB",
    keywords: ["pdf 500kb", "pdf under 500kb", "resume pdf"],
  },
  {
    slug: "compress-pdf-to-1mb",
    path: "/compress-pdf-to-1mb",
    kind: "pdf",
    label: "1MB",
    targetBytes: 1_000_000,
    name: "Compress PDF to 1MB",
    keywords: ["pdf 1mb", "pdf under 1mb", "resume", "portal upload"],
  },
  {
    slug: "compress-pdf-to-2mb",
    path: "/compress-pdf-to-2mb",
    kind: "pdf",
    label: "2MB",
    targetBytes: 2_000_000,
    name: "Compress PDF to 2MB",
    keywords: ["pdf 2mb", "pdf under 2mb", "assignment", "scanned pdf"],
  },
  {
    slug: "compress-pdf-to-5mb",
    path: "/compress-pdf-to-5mb",
    kind: "pdf",
    label: "5MB",
    targetBytes: 5_000_000,
    name: "Compress PDF to 5MB",
    keywords: ["pdf 5mb", "pdf under 5mb", "ebook", "portfolio"],
  },
];

export const imageTargetPresets = targetPresetIndex.filter((p) => p.kind === "image");
export const pdfTargetPresets = targetPresetIndex.filter((p) => p.kind === "pdf");

export const targetPresetBySlug = (slug: string) =>
  targetPresetIndex.find((p) => p.slug === slug);
