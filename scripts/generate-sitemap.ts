// Auto sitemap generator - runs at build time
// Collects all routes and generates public/sitemap.xml

const DOMAIN = "https://toolsflow.deepakmahto.me";

// Tool pages come straight from the single source of truth so any tool added to
// the registry is automatically indexed.
import { registryTools } from "../src/data/toolRegistry";
import { targetPresetIndex } from "../src/data/targetPresetIndex";

const toolPages = registryTools.map((tool) => tool.path);

// SEO landing pages
const seoPages = [
  "/passport-size-photo-maker-india",
  "/signature-resize-online", "/convert-jpg-to-pdf-under-100kb", "/image-compressor-for-online-forms",
  "/resize-image-for-whatsapp-dp", "/convert-png-to-jpg-online",
  "/reduce-image-size-without-losing-quality", "/free-qr-code-generator",
];

// Content pages
const contentPages = [
  "/guides", "/compare", "/about-us", "/contact-us", "/support-us", "/settings",
];

// Legal pages
const legalPages = [
  "/privacy-policy", "/terms-of-service", "/disclaimer", "/dmca",
];

// Pull dynamic guide & comparison slugs straight from the source-of-truth data.
// Any new guide/article added to toolsData.ts will be picked up automatically.
import { comparisonsData, editorialGuides } from "../src/data/toolsData";
import { passportSpecs } from "../src/data/passportSpecs";

const passportPages = ["/passport-photo", ...passportSpecs.map((s) => `/passport-photo/${s.slug}`)];

const guideArticlePages = [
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
  ...passportPages.map((p) => ({ loc: p, changefreq: "monthly", priority: p === "/passport-photo" ? "0.9" : "0.8" })),
  ...seoPages.map((p) => ({ loc: p, changefreq: "monthly", priority: "0.7" })),
  ...targetPresetIndex.map((p) => ({ loc: p.path, changefreq: "monthly", priority: "0.7" })),
  ...contentPages.map((p) => ({ loc: p, changefreq: "weekly", priority: "0.5" })),
  ...guideArticlePages.map((p) => ({ loc: p, changefreq: "monthly", priority: "0.6" })),
  ...comparePages.map((p) => ({ loc: p, changefreq: "monthly", priority: "0.6" })),
  ...legalPages.map((p) => ({ loc: p, changefreq: "yearly", priority: "0.3" })),
];

function canonicalUrl(loc: string): string {
  if (loc === "/") return `${DOMAIN}/`;
  return `${DOMAIN}${loc.replace(/\/$/, "")}`;
}

const LASTMOD = new Date().toISOString().slice(0, 10);
const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `  <url>
    <loc>${canonicalUrl(u.loc)}</loc>
    <lastmod>${LASTMOD}</lastmod>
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
