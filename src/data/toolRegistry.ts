import {
  Image as ImageIcon,
  Crop,
  FileText,
  FileImage,
  Type,
  Mic,
  Link2,
  KeyRound,
  Palette,
  Braces,
  Binary,
  QrCode,
  Sparkles,
  Eraser,
  MessageSquareQuote,
  ImageDown,
  MapPinOff,
  type LucideIcon,
} from "lucide-react";

import { textUtilityTools } from "./utilityTools.text";

export type ToolCategory = "image" | "pdf" | "text" | "web" | "social";

export interface RegistryTool {
  slug: string;
  name: string;
  path: string;
  category: ToolCategory;
  icon: LucideIcon;
  /** Short blurb used in the mega menu and command palette */
  blurb: string;
  /** Extra search terms so the palette matches how people actually type */
  keywords?: string[];
  /** True when everything happens in the browser with no upload */
  clientSide: boolean;
}

export const toolCategories: { id: ToolCategory; label: string; description: string }[] = [
  { id: "image", label: "Image", description: "Compress, resize, convert and clean up images" },
  { id: "pdf", label: "PDF", description: "Convert between PDF and image formats" },
  { id: "text", label: "Text & Writing", description: "Count, speak and generate written content" },
  { id: "web", label: "Web & Developer", description: "Encode, format and inspect data" },
  { id: "social", label: "Social & Sharing", description: "Links, codes and captions for sharing" },
];

const coreTools: RegistryTool[] = [
  {
    slug: "image-compressor",
    name: "Image Compressor",
    path: "/image-compressor",
    category: "image",
    icon: ImageIcon,
    blurb: "Shrink JPG and PNG files to a target size",
    keywords: ["reduce", "kb", "optimize", "compress"],
    clientSide: true,
  },
  {
    slug: "image-resizer",
    name: "Image Resizer",
    path: "/image-resizer",
    category: "image",
    icon: Crop,
    blurb: "Resize photos to exact pixel dimensions",
    keywords: ["dimensions", "scale", "crop", "passport"],
    clientSide: true,
  },
  {
    slug: "background-remover",
    name: "Background Remover",
    path: "/background-remover",
    category: "image",
    icon: Eraser,
    blurb: "Cut out the background and export a transparent PNG",
    keywords: ["transparent", "cutout", "png"],
    clientSide: false,
  },
  {
    slug: "ai-image-enhancer",
    name: "AI Image Enhancer",
    path: "/ai-image-enhancer",
    category: "image",
    icon: Sparkles,
    blurb: "Sharpen and brighten low quality photos",
    keywords: ["upscale", "sharpen", "quality"],
    clientSide: true,
  },
  {
    slug: "heic-to-jpg",
    name: "HEIC to JPG Converter",
    path: "/heic-to-jpg",
    category: "image",
    icon: ImageDown,
    blurb: "Convert iPhone HEIC photos to JPG, no upload",
    keywords: ["heic", "heif", "iphone", "convert", "jpeg", "apple photo"],
    clientSide: true,
  },
  {
    slug: "exif-remover",
    name: "EXIF Remover",
    path: "/exif-remover",
    category: "image",
    icon: MapPinOff,
    blurb: "Strip GPS and camera metadata from photos",
    keywords: ["exif", "metadata", "gps", "location", "privacy", "strip"],
    clientSide: true,
  },
  {
    slug: "jpg-to-pdf",
    name: "JPG to PDF",
    path: "/jpg-to-pdf",
    category: "pdf",
    icon: FileText,
    blurb: "Combine images into a single PDF document",
    keywords: ["convert", "merge", "document"],
    clientSide: true,
  },
  {
    slug: "pdf-to-jpg",
    name: "PDF to JPG",
    path: "/pdf-to-jpg",
    category: "pdf",
    icon: FileImage,
    blurb: "Export every PDF page as an image",
    keywords: ["convert", "extract", "pages"],
    clientSide: true,
  },
  {
    slug: "pdf-compressor",
    name: "PDF Compressor",
    path: "/pdf-compressor",
    category: "pdf",
    icon: FileText,
    blurb: "Reduce PDF file size privately in your browser",
    keywords: ["shrink", "optimize", "compress", "document"],
    clientSide: true,
  },
  {
    slug: "word-counter",
    name: "Word Counter",
    path: "/word-counter",
    category: "text",
    icon: Type,
    blurb: "Count words, characters, sentences and reading time",
    keywords: ["characters", "essay", "reading time"],
    clientSide: true,
  },
  {
    slug: "text-to-speech",
    name: "Text to Speech",
    path: "/text-to-speech",
    category: "text",
    icon: Mic,
    blurb: "Turn written text into natural spoken audio",
    keywords: ["voice", "audio", "tts", "read aloud"],
    clientSide: true,
  },
  {
    slug: "caption-generator",
    name: "Caption Generator",
    path: "/caption-generator",
    category: "social",
    icon: MessageSquareQuote,
    blurb: "Draft captions and hashtags for social posts",
    keywords: ["instagram", "hashtags", "social"],
    clientSide: true,
  },
  {
    slug: "qr-generator",
    name: "QR Code Generator",
    path: "/qr-generator",
    category: "social",
    icon: QrCode,
    blurb: "Create downloadable QR codes for any link or text",
    keywords: ["qr", "barcode", "scan"],
    clientSide: true,
  },
  {
    slug: "url-shortener",
    name: "URL Shortener",
    path: "/url-shortener",
    category: "social",
    icon: Link2,
    blurb: "Turn long links into short shareable ones",
    keywords: ["link", "short", "share"],
    clientSide: false,
  },
  {
    slug: "password-generator",
    name: "Password Generator",
    path: "/password-generator",
    category: "web",
    icon: KeyRound,
    blurb: "Generate strong random passwords locally",
    keywords: ["security", "random", "strong"],
    clientSide: true,
  },
  {
    slug: "color-picker",
    name: "Color Picker",
    path: "/color-picker",
    category: "web",
    icon: Palette,
    blurb: "Pick colors and convert between HEX, RGB and HSL",
    keywords: ["hex", "rgb", "hsl", "palette"],
    clientSide: true,
  },
  {
    slug: "json-formatter",
    name: "JSON Formatter",
    path: "/json-formatter",
    category: "web",
    icon: Braces,
    blurb: "Beautify, minify and validate JSON",
    keywords: ["beautify", "minify", "validate", "pretty"],
    clientSide: true,
  },
  {
    slug: "base64-tool",
    name: "Base64 Encoder / Decoder",
    path: "/base64-tool",
    category: "web",
    icon: Binary,
    blurb: "Encode and decode Base64 strings instantly",
    keywords: ["encode", "decode", "base64"],
    clientSide: true,
  },
];

export const registryTools: RegistryTool[] = [
  ...coreTools,
  ...textUtilityTools.map((tool) => ({
    slug: tool.slug,
    name: tool.name,
    path: tool.path,
    category: tool.category,
    icon: tool.icon,
    blurb: tool.blurb,
    keywords: tool.keywords,
    clientSide: true,
  })),
];

export const toolsByCategory = (category: ToolCategory) =>
  registryTools.filter((tool) => tool.category === category);

export const findTool = (slug: string) =>
  registryTools.find((tool) => tool.slug === slug);

/** Every indexable non-tool route, used for the sitemap and navigation. */
export const contentRoutes = [
  "/guides",
  "/compare",
  "/about-us",
  "/contact-us",
  "/support-us",
];

export const legalRoutes = [
  "/privacy-policy",
  "/terms-of-service",
  "/disclaimer",
  "/dmca",
];
