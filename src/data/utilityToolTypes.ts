import type { LucideIcon } from "lucide-react";
import type { ToolCategory } from "@/data/toolRegistry";

export interface UtilityField {
  name: string;
  label: string;
  type: "text" | "number" | "password" | "select";
  defaultValue: string;
  options?: { value: string; label: string }[];
  placeholder?: string;
}

export interface UtilityAction {
  label: string;
  /** Runs fully client-side. Throw an Error with a friendly message on bad input. */
  run: (input: string, opts: Record<string, string>) => string;
  variant?: "default" | "secondary";
}

export interface UtilityToolDef {
  slug: string;
  name: string;
  path: string;
  category: ToolCategory;
  icon: LucideIcon;
  blurb: string;
  keywords: string[];
  /** "none" hides the input box (generators). */
  inputMode: "text" | "none";
  inputLabel?: string;
  placeholder?: string;
  outputLabel?: string;
  /** Output is HTML and should be previewed as rich text. */
  htmlOutput?: boolean;
  monospace?: boolean;
  fields?: UtilityField[];
  actions: UtilityAction[];
  /** File extension offered on the download button. */
  downloadExtension?: string;
  seo: {
    title: string;
    metaDescription: string;
    shortDescription: string;
    /** Two or three paragraphs of original copy, separated by blank lines. */
    description: string;
    features: string[];
    howToUse: { step: string; detail: string }[];
    useCases: string[];
    faqs: { question: string; answer: string }[];
    tips: string[];
  };
}
