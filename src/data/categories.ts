import { registryTools, type RegistryTool } from "./toolRegistry";
import { passportSpecs } from "./passportSpecs";
import {
  TfPassportPhotoIcon, TfCategoryImageIcon, TfCategoryPdfIcon,
  TfCategoryTextIcon, TfCategoryDevIcon, TfCaptionIcon,
  type TfIconComponent,
} from "@/components/icons/icons";

/** Six homepage/nav categories (Claude redesign spec). Colours are CSS tokens. */
export interface TfCategory {
  id: string;
  name: string;
  goal: string;
  /** CSS var name holding the category colour */
  colorVar: string;
  icon: TfIconComponent;
  href: string;
  count: number;
  countLabel: string;
  tools: RegistryTool[];
}

const byRegistry = (cat: string) => registryTools.filter((t) => t.category === cat);

export const tfCategories: TfCategory[] = [
  {
    id: "photos", name: "Photos & ID",
    goal: "Passport and visa photos at exact official size.",
    colorVar: "--cat-photos", icon: TfPassportPhotoIcon,
    href: "/passport-photo", count: passportSpecs.length,
    countLabel: `${passportSpecs.length} countries`, tools: [],
  },
  {
    id: "images", name: "Images",
    goal: "Compress, resize and clean up photos for forms and the web.",
    colorVar: "--cat-images", icon: TfCategoryImageIcon,
    href: "/#category-images", count: byRegistry("image").length,
    countLabel: `${byRegistry("image").length} tools`, tools: byRegistry("image"),
  },
  {
    id: "pdf", name: "PDF",
    goal: "Convert and shrink PDFs without uploading documents.",
    colorVar: "--cat-pdf", icon: TfCategoryPdfIcon,
    href: "/#category-pdf", count: byRegistry("pdf").length,
    countLabel: `${byRegistry("pdf").length} tools`, tools: byRegistry("pdf"),
  },
  {
    id: "text", name: "Text",
    goal: "Count, convert and transform text in seconds.",
    colorVar: "--cat-text", icon: TfCategoryTextIcon,
    href: "/#category-text", count: byRegistry("text").length,
    countLabel: `${byRegistry("text").length} tools`, tools: byRegistry("text"),
  },
  {
    id: "developer", name: "Developer",
    goal: "Format, encode and inspect data right in the tab.",
    colorVar: "--cat-developer", icon: TfCategoryDevIcon,
    href: "/#category-developer", count: byRegistry("web").length,
    countLabel: `${byRegistry("web").length} tools`, tools: byRegistry("web"),
  },
  {
    id: "social", name: "Social",
    goal: "QR codes, captions and links for sharing.",
    colorVar: "--cat-social", icon: TfCaptionIcon,
    href: "/#category-social", count: byRegistry("social").length,
    countLabel: `${byRegistry("social").length} tools`, tools: byRegistry("social"),
  },
];

/** Category colour var for a registry tool (for chips/icon tiles). */
export const colorVarForTool = (tool: RegistryTool): string =>
  tfCategories.find((c) => c.tools.some((t) => t.slug === tool.slug))?.colorVar ?? "--cat-photos";

/** Inline style for a category icon chip: tinted bg + coloured icon. */
export const catChipStyle = (colorVar: string) => ({
  background: `hsl(var(${colorVar}) / var(--cat-chip-opacity))`,
  color: `hsl(var(${colorVar}))`,
});
