// Auto sitemap generator - runs at build time
// Collects all routes and generates public/sitemap.xml

const DOMAIN = "https://toolsflow.lovable.app";
const today = new Date().toISOString().split("T")[0];

// All tool pages
const toolPages = [
  "/word-counter", "/password-generator", "/qr-generator", "/color-picker",
  "/image-compressor", "/image-resizer", "/text-to-speech", "/url-shortener",
  "/jpg-to-pdf", "/pdf-to-jpg", "/background-remover", "/ai-image-enhancer",
  "/caption-generator", "/json-formatter", "/base64-tool",
];

// SEO landing pages
const seoPages = [
  "/compress-image-to-20kb", "/compress-image-to-50kb", "/passport-size-photo-maker-india",
  "/signature-resize-online", "/convert-jpg-to-pdf-under-100kb", "/image-compressor-for-online-forms",
  "/resize-image-for-whatsapp-dp", "/convert-png-to-jpg-online",
  "/reduce-image-size-without-losing-quality", "/free-qr-code-generator",
];

// Child SEO pages (5 per tool)
const childVariants = ["for-mobile", "high-quality", "for-students", "batch-process", "professional-use"];
const childSeoPages = toolPages.flatMap((tool) => {
  const slug = tool.slice(1); // remove leading /
  return childVariants.map((v) => `/seo/${slug}-${v}`);
});

// Content pages
const contentPages = [
  "/guides", "/compare", "/about-us", "/contact-us", "/support-us",
];

// Legal pages
const legalPages = [
  "/privacy-policy", "/terms-of-service", "/disclaimer", "/dmca",
];

// Pull dynamic guide & comparison slugs straight from the source-of-truth data.
// Any new guide/article added to toolsData.ts will be picked up automatically.
import { guidesData, comparisonsData, editorialGuides } from "../src/data/toolsData";

const guideArticlePages = [
  ...guidesData.map((g) => `/guides/${g.slug}`),
  ...editorialGuides.map((a) => `/guides/${a.slug}`),
];
const comparePages = comparisonsData.map((c) => `/compare/${c.slug}`);

interface UrlEntry {
  loc: string;
  changefreq: string;
  priority: string;
}

const urls: UrlEntry[] = [
  { loc: "/", changefreq: "daily", priority: "1.0" },
  ...toolPages.map((p) => ({ loc: p, changefreq: "monthly", priority: "0.8" })),
  ...seoPages.map((p) => ({ loc: p, changefreq: "monthly", priority: "0.7" })),
  ...childSeoPages.map((p) => ({ loc: p, changefreq: "monthly", priority: "0.6" })),
  ...contentPages.map((p) => ({ loc: p, changefreq: "weekly", priority: "0.5" })),
  ...guideArticlePages.map((p) => ({ loc: p, changefreq: "monthly", priority: "0.6" })),
  ...comparePages.map((p) => ({ loc: p, changefreq: "monthly", priority: "0.6" })),
  ...legalPages.map((p) => ({ loc: p, changefreq: "yearly", priority: "0.3" })),
];

function canonicalUrl(loc: string): string {
  if (loc === "/") return `${DOMAIN}/`;
  return `${DOMAIN}${loc.replace(/\/$/, "")}`;
}

const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `  <url>
    <loc>${canonicalUrl(u.loc)}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>${u.changefreq}</changefreq>
    <priority>${u.priority}</priority>
  </url>`).join("\n")}
</urlset>`;

import { existsSync, writeFileSync } from "fs";
import { resolve } from "path";

const publicOutPath = resolve(process.cwd(), "public/sitemap.xml");
writeFileSync(publicOutPath, xml, "utf-8");

const distDir = resolve(process.cwd(), "dist");
if (existsSync(distDir)) {
  const distOutPath = resolve(distDir, "sitemap.xml");
  writeFileSync(distOutPath, xml, "utf-8");
  console.log(`✅ Sitemap generated with ${urls.length} URLs → ${publicOutPath} and ${distOutPath}`);
} else {
  console.log(`✅ Sitemap generated with ${urls.length} URLs → ${publicOutPath}`);
}
