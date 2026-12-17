// Static prerender: generate route-specific dist/<route>/index.html files
// so crawlers see unique title/description/H1/intro per route without JS.
import { readFileSync, writeFileSync, mkdirSync, existsSync } from "fs";
import { resolve, join } from "path";
import { toolsContent } from "../src/data/toolsData";
import { seoPages } from "../src/data/seoPages";
import { targetPresets } from "../src/data/targetPresets";
import { imageTargetPresets, pdfTargetPresets } from "../src/data/targetPresetIndex";
import { comparisonsData, editorialGuides } from "../src/data/toolsData";
import { textUtilityTools } from "../src/data/utilityTools.text";
import { passportSpecs, specTitle, specDescription, specFaqs, specSteps } from "../src/data/passportSpecs";
import { homeFaqs, passportHubFaqs, passportHubSteps } from "../src/data/aeoContent";

const DOMAIN = "https://toolsflow.deepakmahto.me";

interface RouteMeta {
  path: string;
  title: string;
  description: string;
  h1: string;
  intro: string; body?: string;
}

function esc(s: unknown): string {
  return String(s ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

// ----- Route metadata sources -----
const routes: RouteMeta[] = [];

// Homepage
routes.push({
  path: "/",
  title: "ToolsFlow – Free Passport & Visa Photos + 37 Browser Tools",
  description:
    "Free passport & visa photos for 19 countries at exact official size, plus 37 browser tools. No sign-up, no watermark, nothing uploaded.",
  h1: "ToolsFlow: free tools that never see your files.",
  intro:
    "Passport and visa photos for 19 countries, plus tools to compress images, convert JPG to PDF, and edit text, all running privately in your browser. ToolsFlow is a free, private utility platform for everyday file tasks — edit images, convert documents, and format text directly in your browser with no uploads, accounts, or watermarks.",
});

// Tool pages — derive from toolsContent
const toolSlugToPath: Record<string, string> = {
  "word-counter": "/word-counter",
  "password-generator": "/password-generator",
  "qr-generator": "/qr-generator",
  "color-picker": "/color-picker",
  "image-compressor": "/image-compressor",
  "image-resizer": "/image-resizer",
  "text-to-speech": "/text-to-speech",
  "url-shortener": "/url-shortener",
  "jpg-to-pdf": "/jpg-to-pdf",
  "pdf-to-jpg": "/pdf-to-jpg",
  "pdf-compressor": "/pdf-compressor",
  "background-remover": "/background-remover",
  "ai-image-enhancer": "/ai-image-enhancer",
  "heic-to-jpg": "/heic-to-jpg",
  "exif-remover": "/exif-remover",
  "caption-generator": "/caption-generator",
  "json-formatter": "/json-formatter",
  "base64-tool": "/base64-tool",
};

const toolFallbacks: Record<string, { title: string; description: string; h1: string; intro: string }> = {
  "base64-tool": {
    title: "Base64 Encoder / Decoder – Free Online Tool | ToolsFlow",
    description:
      "Free online Base64 encoder and decoder. Convert text to Base64 and decode Base64 strings back to plain text instantly in your browser.",
    h1: "Base64 Encoder & Decoder",
    intro:
      "Encode any text to Base64 or decode Base64 strings back to plain text — instantly, in your browser, with no upload required.",
  },
};

for (const [key, path] of Object.entries(toolSlugToPath)) {
  const data = (toolsContent as Record<string, any>)[key];
  if (data) {
    routes.push({
      path,
      title: data.title || `${data.name} | ToolsFlow`,
      description: data.metaDescription || data.shortDescription || "",
      h1: data.name || key,
      intro: data.shortDescription || data.metaDescription || "",
    });
  } else if (toolFallbacks[key]) {
    routes.push({ path, ...toolFallbacks[key] });
  }
}


// Utility tool pages — derive from utility tool definitions
for (const tool of textUtilityTools) {
  routes.push({
    path: tool.path,
    title: tool.seo.title,
    description: tool.seo.metaDescription,
    h1: tool.name,
    intro: tool.seo.shortDescription,
    body:
      tool.seo.description.split("\n\n").map((para) => "<p>" + esc(para) + "</p>").join("") +
      (tool.slug === "fake-credit-card-generator"
        ? "<p><strong>Test data only:</strong> randomly generated test numbers, not real cards, for software testing only.</p>"
        : "") +
      stepsHtml(tool.seo.howToUse) +
      faqsHtml(tool.seo.faqs),
  });
}

// Passport / visa photo hub + country pages
routes.push({
  path: "/passport-photo",
  title: `Free Passport & Visa Photo Maker for ${passportSpecs.length} Countries | ToolsFlow`,
  description:
    "Make passport and visa photos free: exact official size per country, no sign-up, no watermark, print-ready 4x6 sheet. Cropping and optional Auto background (on-device MODNet) run in your browser — nothing is ever uploaded.",
  h1: `Free Passport & Visa Photos for ${passportSpecs.length} Countries`,
  intro:
    "Drop your photo, pick your country, download the exact official size — free, no sign-up, no watermark. Cropping and the optional Auto background AI cutout (on-device MODNet) run in your browser — nothing is ever uploaded. Most sites charge ~$8 for this.",
  body:
    "<h2>Countries</h2><ul>" +
    passportSpecs
      .map((s) => `<li><a href="/passport-photo/${esc(s.slug)}">${esc(s.country)} ${esc(s.document)} photo</a> — ${esc(s.sizeLabel)}, ${s.pxW}x${s.pxH}px, ${esc(s.background)}</li>`)
      .join("") +
    "</ul><p>Specs verified December 2026 against official government sources. Country missing? Email deepakmahto1038@gmail.com to request it.</p>" +
    "<h2>How to make a passport photo for free</h2><ol>" +
    passportHubSteps.map((step) => `<li>${esc(step)}</li>`).join("") + "</ol>" +
    "<h2>Passport photo questions, answered</h2>" +
    passportHubFaqs.map((f) => `<h3>${esc(f.q)}</h3><p>${esc(f.a)}</p>`).join("") +
    '<p>Related: <a href="/guides/how-to-remove-background-for-passport-photo">how to remove a passport photo background</a> · <a href="/background-remover">background remover</a> · <a href="/compress-image-to-50kb">compress image to 50KB</a> · <a href="/passport-size-photo-maker-india">passport size photo maker India</a> · <a href="/support-us">support ToolsFlow</a></p>', 
});
for (const s of passportSpecs) {
  routes.push({
    path: `/passport-photo/${s.slug}`,
    title: specTitle(s),
    description: specDescription(s),
    h1: `${s.country} ${s.document} Photo Maker`,
    intro: `Free ${s.sizeLabel} ${s.country} ${s.document.toLowerCase()} photo (${s.pxW}x${s.pxH}px), ${s.background.toLowerCase()} background, print-ready 4x6 sheet. No sign-up, no watermark. Cropping and optional Auto background (on-device MODNet) run in your browser — nothing is ever uploaded.`,
    body:
      `<h2>Official requirements</h2><ul>` +
      `<li>Photo size: ${esc(s.sizeLabel)}</li>` +
      `<li>Download: ${s.pxW} x ${s.pxH} pixels (${esc(s.pixelLabel)})</li>` +
      `<li>Background: ${esc(s.background)}</li>` +
      `<li>Head size: ${esc(s.headRule)}</li>` +
      (s.fileRule ? `<li>Digital file: ${esc(s.fileRule)}</li>` : "") +
      `</ul>` +
      `<h2>Spec check</h2><p>Every ${esc(s.country)} download is measured on your device before you save it: ` +
      `dimensions exactly ${s.pxW} x ${s.pxH} pixels (${esc(s.sizeLabel)}), JPG format, measured file size` +
      (s.fileMinKB || s.fileMaxKB ? ` checked against the official ${s.fileMinKB ? `${s.fileMinKB} KB-` : "up to "}${s.fileMaxKB ? `${s.fileMaxKB.toLocaleString()} KB` : ""} range` : "") +
      `, background colour sampled from the top edge of the photo (required: ${esc(s.background)}), ` +
      `and a head guide oval ${Math.round((s.headHeightPct / 100) * s.mmH * 10) / 10} mm tall to frame against (${esc(s.headRule)}). ` +
      `Spec last verified December 2026. These are measurements of your download, not a promise about the outcome - the issuing authority makes the final decision.</p>` +
      `<p>${esc(s.notes)}</p>` +
      `<p>Verified December 2026 against the official source: <a href="${esc(s.sourceUrl)}">${esc(s.sourceName)}</a>.</p>` +
      stepsHtml(specSteps(s)) +
      faqsHtml(specFaqs(s)),
  });
}

// SEO landing pages
for (const p of Object.values(seoPages)) {
  routes.push({
    path: `/${p.slug}`,
    title: p.metaTitle,
    description: p.metaDescription,
    h1: p.title,
    intro: p.introduction.slice(0, 280),
  });
}

// Target-size preset landing pages (real working tools, not core-tool count)
for (const p of targetPresets) {
  routes.push({
    path: p.path,
    title: p.metaTitle,
    description: p.metaDescription,
    h1: p.title,
    intro: p.introduction.slice(0, 280),
  });
}

// Guides + Compare hubs and articles
routes.push({
  path: "/guides",
  title: "Guides & Tutorials – ToolsFlow",
  description:
    "In-depth guides and tutorials for using free online image, PDF, and text tools. Learn best practices and step-by-step workflows.",
  h1: "Guides & Tutorials",
  intro:
    "Step-by-step tutorials and best-practice guides for every ToolsFlow tool — written for beginners and power users alike.",
});
routes.push({
  path: "/compare",
  title: "Compare Online Tools – ToolsFlow",
  description:
    "Honest side-by-side comparisons of popular online tools for images, PDFs, and text. Find the best free option for your task.",
  h1: "Compare Online Tools",
  intro:
    "Side-by-side comparisons of popular online tools so you can pick the right one for your task — speed, quality, privacy, and price.",
});

try {
  for (const g of editorialGuides) {
    const title: string = (g as any).title || (g as any).slug;
    const desc: string = (g as any).metaDescription || `${title} – step-by-step guide on ToolsFlow.`;
    routes.push({
      path: `/guides/${(g as any).slug}`,
      title: `${title} | ToolsFlow`,
      description: String(desc).slice(0, 200),
      h1: title,
      intro: String(desc).slice(0, 280),
    });
  }
  for (const c of comparisonsData) {
    const title: string = (c as any).title || (c as any).slug;
    const desc: string = (c as any).metaDescription || `${title} – comparison on ToolsFlow.`;
    routes.push({
      path: `/compare/${(c as any).slug}`,
      title: `${title} | ToolsFlow`,
      description: String(desc).slice(0, 200),
      h1: title,
      intro: String(desc).slice(0, 280),
    });
  }
} catch (e) {
  console.warn("Guide/compare metadata skipped:", e);
}


// Content + legal pages
const staticPages: RouteMeta[] = [
  {
    path: "/about-us",
    title: "About ToolsFlow – Our Mission & Story",
    description:
      "Learn about ToolsFlow, the free online tools platform built to make image, PDF, and text utilities accessible, private, and fast for everyone.",
    h1: "About ToolsFlow",
    intro:
      "ToolsFlow is an independent, ad-supported platform offering a growing suite of free, browser-based utilities. Privacy-first, no signup, no upload required.",
  },
  {
    path: "/contact-us",
    title: "Contact ToolsFlow – Support & Feedback",
    description:
      "Get in touch with the ToolsFlow team. Send feedback, report a bug, request a new tool, or ask a question about any of our free utilities.",
    h1: "Contact ToolsFlow",
    intro:
      "Have a question, suggestion, or bug report? We'd love to hear from you — drop us a message and we'll get back as soon as possible.",
  },
  {
    path: "/support-us",
    title: "Support ToolsFlow – UPI & Sponsorship",
    description:
      "Support ToolsFlow voluntarily by UPI, or enquire about sponsorship. Passport and visa photos and browser tools stay free, with no watermark and no subscription.",
    h1: "Keep ToolsFlow free",
    intro:
      "Optional one-time UPI support for Deepak Loknath Mahto at deepakmahtoo@fam, plus an open call for sponsorship enquiries by email. Support does not unlock extra features.",
  },
  {
    path: "/settings",
    title: "Settings – ToolsFlow",
    description:
      "ToolsFlow settings: theme, language, recently used tools, favorites and local data. Everything is stored in your browser only, nothing is synced or sent anywhere.",
    h1: "Settings",
    intro:
      "Theme, language, recently used tools, favorites, recent file names and local data controls — stored in this browser only.",
  },
  {
    path: "/privacy-policy",
    title: "Privacy Policy – ToolsFlow",
    description:
      "Read the ToolsFlow privacy policy. Learn how we handle data, cookies, advertising, analytics, and your rights as a visitor.",
    h1: "Privacy Policy",
    intro:
      "This policy explains what data ToolsFlow collects, how cookies and advertising work on the site, and the choices you have as a visitor.",
  },
  {
    path: "/terms-of-service",
    title: "Terms of Service – ToolsFlow",
    description:
      "Read the Terms of Service that govern your use of ToolsFlow tools and content.",
    h1: "Terms of Service",
    intro:
      "By using ToolsFlow you agree to these terms governing acceptable use, intellectual property, disclaimers, and liability.",
  },
  {
    path: "/disclaimer",
    title: "Disclaimer – ToolsFlow",
    description:
      "Important disclaimers about the use of ToolsFlow tools, accuracy of output, and third-party services.",
    h1: "Disclaimer",
    intro:
      "ToolsFlow provides utilities on an as-is basis. Read this disclaimer to understand the limitations of our tools and content.",
  },
  {
    path: "/dmca",
    title: "DMCA Policy – ToolsFlow",
    description:
      "ToolsFlow DMCA policy and takedown procedure for copyright owners.",
    h1: "DMCA Policy",
    intro:
      "Copyright owners can use this page to learn how to submit a DMCA notice and how ToolsFlow handles takedown requests.",
  },
];
routes.push(...staticPages);

// ----- Build per-route HTML -----
const distDir = resolve(process.cwd(), "dist");
const templatePath = join(distDir, "index.html");

if (!existsSync(templatePath)) {
  console.warn(`⚠️  Prerender skipped: ${templatePath} not found.`);
  process.exit(0);
}

const template = readFileSync(templatePath, "utf-8");

// Full page text for crawlers: render every section, step and FAQ into the
// prerendered HTML, not only the title and first paragraph.
function sectionHtml(heading: string, paragraphs: string[]): string {
  let out = "<h2>" + esc(heading) + "</h2>";
  const list = paragraphs || [];
  for (const p of list) { out += "<p>" + esc(p) + "</p>"; }
  return out;
}
function guideBody(g: any): string {
  let out = "";
  const sections = g.sections || [];
  for (const s of sections) { out += sectionHtml(s.heading, s.paragraphs); }
  if (g.relatedToolSlug) { out += '<p><a href="/' + esc(g.relatedToolSlug) + '">Open the free tool</a></p>'; }
  out += "<p>By Deepak Mahto. Last updated: 14 December 2026.</p>";
  return out;
}
function stepsHtml(steps: any[]): string {
  let out = "<h2>How to use</h2><ol>";
  for (const s of steps) { out += "<li><strong>" + esc(s.step || "") + "</strong> " + esc(s.detail || "") + "</li>"; }
  return out + "</ol>";
}
function faqsHtml(faqs: any[]): string {
  let out = "<h2>Frequently asked questions</h2>";
  for (const f of faqs) { out += "<h3>" + esc(f.question || "") + "</h3><p>" + esc(f.answer || "") + "</p>"; }
  return out;
}
function toolBody(t: any): string {
  let out = "";
  if (t.description) { out += "<p>" + esc(t.description) + "</p>"; }
  if (t.practicalGuide) { out += "<p>" + esc(t.practicalGuide) + "</p>"; }
  if (t.howToUse && t.howToUse.length) { out += stepsHtml(t.howToUse); }
  if (t.faqs && t.faqs.length) { out += faqsHtml(t.faqs); }
  const tips = t.tips || [];
  if (tips.length) { out += "<h2>Tips</h2><ul>"; for (const tip of tips) { out += "<li>" + esc(tip) + "</li>"; } out += "</ul>"; }
  const related = t.relatedTools || [];
  if (related.length) { out += "<h2>Related tools</h2><ul>"; for (const r of related) { out += '<li><a href="' + esc(r.path || "") + '">' + esc(r.name || "") + "</a></li>"; } out += "</ul>"; }
  return out;
}
function seoBody(s: any): string {
  let out = "";
  if (s.introduction) { out += "<p>" + esc(s.introduction) + "</p>"; }
  if (s.whenToUse) { out += "<h2>When to use this tool</h2><p>" + esc(s.whenToUse) + "</p>"; }
  if (s.howToUse && s.howToUse.length) { out += stepsHtml(s.howToUse); }
  const features = s.features || [];
  if (features.length) { out += "<h2>Features</h2><ul>"; for (const f of features) { out += "<li>" + esc(f) + "</li>"; } out += "</ul>"; }
  if (s.faqs && s.faqs.length) { out += faqsHtml(s.faqs); }
  const related = [...(s.relatedTools || []), ...(s.relatedSeoPages || [])];
  if (related.length) {
    out += "<h2>Related tools</h2><ul>";
    for (const r of related) { out += '<li><a href="' + esc(r.path || "") + '">' + esc(r.name || "") + "</a></li>"; }
    out += "</ul>";
  }
  return out;
}
function comparisonBody(c: any): string {
  let out = "";
  const intro = c.intro || []; if (Array.isArray(intro)) { for (const p of intro) { out += "<p>" + esc(p) + "</p>"; } } else if (intro) { out += "<p>" + esc(intro) + "</p>"; }
  const sections = c.sections || [];
  for (const s of sections) { out += sectionHtml(s.heading, s.paragraphs); }
  const table = c.comparisonTable || []; if (table.length) { out += "<h2>Comparison</h2><ul>"; for (const r of table) { out += "<li><strong>" + esc(r.feature) + "</strong> " + esc(r.a || "") + " " + esc(r.b || "") + "</li>"; } out += "</ul>"; } if (c.whenToUseA) { out += "<h2>When to use</h2><p>" + esc(c.whenToUseA) + "</p>"; } if (c.whenToUseB) { out += "<p>" + esc(c.whenToUseB) + "</p>"; } if (c.verdict) { out += "<h2>Verdict</h2><p>" + esc(c.verdict) + "</p>"; } if (c.faqs && c.faqs.length) { out += faqsHtml(c.faqs); }
  return out;
}
for (const m of routes) {
  if (m.path === "/") {
    m.body =
      "<h2>Quick answer</h2><p>ToolsFlow is a free, browser-only toolkit: passport and visa photos for 19 countries at exact official size, plus 37 image, PDF and text tools. No sign-up, no watermark, and files are processed on your device — nothing is uploaded.</p>" +
      "<h2>Start here</h2><ul>" +
      '<li><a href="/passport-photo">Passport &amp; visa photo maker (19 countries)</a></li>' +
      '<li><a href="/image-compressor">Image compressor</a> · <a href="/compress-image-to-50kb">compress image to 50KB</a> · <a href="/compress-image-to-100kb">100KB</a></li>' +
      '<li><a href="/background-remover">Background remover</a> · <a href="/heic-to-jpg">HEIC to JPG</a> · <a href="/exif-remover">EXIF remover</a></li>' +
      '<li><a href="/pdf-compressor">PDF compressor</a> · <a href="/jpg-to-pdf">JPG to PDF</a> · <a href="/guides">guides</a> · <a href="/support-us">support ToolsFlow</a></li></ul>' +
      "<h2>Passport and visa countries</h2><ul>" +
      passportSpecs.map((sp) => `<li><a href="/passport-photo/${esc(sp.slug)}">${esc(sp.country)} ${esc(sp.document)} photo</a> — ${esc(sp.sizeLabel)}</li>`).join("") +
      "</ul><h2>All free tools</h2><p>" + Object.values(toolsContent).map(function (t: any) { return esc(t.name || t.title); }).join(", ") + "</p>" +
      "<h2>Frequently asked questions</h2>" +
      homeFaqs.map((f) => `<h3>${esc(f.q)}</h3><p>${esc(f.a)}</p>`).join("");
    continue;
  }
  if (m.path === "/guides") { m.body = "<h2>Guides</h2><p>" + editorialGuides.map(function (g: any) { return esc(g.title); }).join(", ") + "</p>"; continue; }
  if (m.path === "/compare") { m.body = "<h2>Comparisons</h2><p>" + comparisonsData.map(function (c: any) { return esc(c.title); }).join(", ") + "</p>"; continue; }
  if (m.path === "/tools") { m.body = "<h2>All tools</h2><p>" + Object.values(toolsContent).map(function (t: any) { return esc(t.name || t.title); }).join(", ") + "</p>"; continue; }
  if (m.path === "/solutions") { m.body = "<h2>Solutions</h2><p>" + Object.keys(seoPages).map(function (k: string) { return esc(seoPages[k].title); }).join(", ") + "</p>"; continue; }
  if (m.path.startsWith("/guides/")) { const g = editorialGuides.find(function (x: any) { return m.path === "/guides/" + x.slug; }); if (g) { m.body = guideBody(g); } continue; }
  if (Object.values(toolsContent).some(function (x: any) { return x.slug === m.path.slice(1); })) { const t = Object.values(toolsContent).find(function (x: any) { return x.slug === m.path.slice(1) || x.slug === m.path.slice(7); }); if (t) { m.body = toolBody(t); } if (m.path === "/image-compressor" || m.path === "/pdf-compressor") { const presets = m.path === "/image-compressor" ? imageTargetPresets : pdfTargetPresets; m.body = (m.body || "") + "<h2>Compress to an exact size</h2><ul>" + presets.map(function (preset: any) { return '<li><a href="' + esc(preset.path) + '">' + esc(preset.name) + "</a></li>"; }).join("") + "</ul>"; } continue; }
  if (m.path.startsWith("/compare/")) { const c = comparisonsData.find(function (x: any) { return m.path === "/compare/" + x.slug; }); if (c) { m.body = comparisonBody(c); } continue; }
  const seo = seoPages[m.path.slice(1)] || targetPresets.find(function (x: any) { return x.path === m.path; });
  if (seo) { m.body = seoBody(seo); }
}

function schemaHtml(m: RouteMeta, url: string): string {
  const parts = m.path.split("/").filter(Boolean);
  const crumbs = [{ "@type": "ListItem", position: 1, name: "ToolsFlow", item: DOMAIN + "/" }];
  let acc = "";
  parts.forEach((part, i) => {
    acc += "/" + part;
    crumbs.push({ "@type": "ListItem", position: i + 2,
      name: i === parts.length - 1 ? m.h1 : part.replace(/-/g, " "),
      item: DOMAIN + acc });
  });
  const graph: any[] = [
    { "@type": "WebPage", "@id": url, url, name: m.title, description: m.description,
      inLanguage: "en", dateModified: (m.path === "/" || m.path === "/passport-photo") ? "2026-12-17" : "2026-12-14",
      isPartOf: { "@type": "WebSite", name: "ToolsFlow", url: DOMAIN + "/" } },
    { "@type": "BreadcrumbList", itemListElement: crumbs },
  ];
  if (m.path.startsWith("/guides/") || m.path.startsWith("/compare/")) {
    graph.push({ "@type": "Article", headline: m.h1, description: m.description,
      datePublished: "2026-12-09", dateModified: "2026-12-14",
      author: { "@type": "Person", name: "Deepak Mahto" },
      publisher: { "@type": "Organization", name: "ToolsFlow", url: DOMAIN + "/" },
      mainEntityOfPage: url });
  }
  // FAQ schema from prerendered body Q/A headings when present
  const faqPairs = [...(m.body || "").matchAll(/<h3>([^<]+)<\/h3><p>([^<]+)<\/p>/g)];
  if (faqPairs.length) {
    graph.push({ "@type": "FAQPage", mainEntity: faqPairs.slice(0, 10).map((f) => ({
      "@type": "Question", name: f[1],
      acceptedAnswer: { "@type": "Answer", text: f[2] } })) });
  }
  const json = JSON.stringify({ "@context": "https://schema.org", "@graph": graph })
    .replace(/</g, "\\u003c");
  return `<script type="application/ld+json" data-tf-static="1">${json}</script>`;
}

function patch(html: string, m: RouteMeta): string {
  // Use extensionless, no-trailing-slash canonicals because this is the exact
  // URL format crawlers receive from the sitemap and fetch on Lovable hosting.
  const url =
    m.path === "/" ? `${DOMAIN}/` : `${DOMAIN}${m.path.replace(/\/$/, "")}`;
  const title = esc(m.title);
  const desc = esc(m.description);
  const h1 = esc(m.h1);
  const intro = esc(m.intro);

  let out = html;

  // <title>
  out = out.replace(/<title>[\s\S]*?<\/title>/i, `<title>${title}</title>`);

  // meta description
  out = out.replace(
    /<meta\s+name=["']description["'][^>]*>/i,
    `<meta name="description" data-tf-static="1" content="${desc}" />`,
  );

  // canonical
  out = out.replace(
    /<link\s+rel=["']canonical["'][^>]*>/i,
    `<link rel="canonical" data-tf-static="1" href="${url}" />`,
  );

  out = out.replace(/<\/head>/i, `${schemaHtml(m, url)}</head>`);

  // og:url
  out = out.replace(
    /<meta\s+property=["']og:url["'][^>]*>/i,
    `<meta property="og:url" data-tf-static="1" content="${url}" />`,
  );

  // og:title / twitter:title
  out = out.replace(
    /<meta\s+property=["']og:title["'][^>]*>/i,
    `<meta property="og:title" data-tf-static="1" content="${title}" />`,
  );
  out = out.replace(
    /<meta\s+name=["']twitter:title["'][^>]*>/i,
    `<meta name="twitter:title" data-tf-static="1" content="${title}" />`,
  );

  // og:description / twitter:description
  out = out.replace(
    /<meta\s+property=["']og:description["'][^>]*>/i,
    `<meta property="og:description" data-tf-static="1" content="${desc}" />`,
  );
  out = out.replace(
    /<meta\s+name=["']twitter:description["'][^>]*>/i,
    `<meta name="twitter:description" data-tf-static="1" content="${desc}" />`,
  );

  // Replace the no-JS root content with per-route H1 + intro so crawlers
  // that don't execute JS see unique content. Vite moves the module script
  // into <head> in production, so this must not depend on a script tag
  // appearing after #root.
  const rootBlockFull = `<div id="root"><div class="tf-boot" aria-busy="true"><div class="tf-boot-nav"><img class="tf-boot-logo" src="/logo-72.png" alt="" width="32" height="36" fetchpriority="high"><span class="tf-boot-brand">ToolsFlow</span><span class="tf-boot-pill" style="width:180px;margin-left:24px"></span><span class="tf-boot-pill" style="width:120px;margin-left:auto"></span></div><div class="tf-boot-hero"><div><span class="tf-boot-eyebrow">Free \u00b7 No sign-up \u00b7 Nothing uploaded</span><h1>${h1}</h1><p class="tf-boot-intro">${intro}</p><div class="tf-boot-cta"><span class="tf-boot-btn" style="width:210px"></span><span class="tf-boot-btn alt" style="width:170px"></span></div></div><div class="tf-boot-drop"><span class="tf-boot-spin"></span><b>Loading ToolsFlow\u2026</b><span>Your files never leave this device.</span></div></div><div class="tf-boot-body">${m.body || ""}</div></div></div>`;
  const rootPattern = /<div\s+id=["']root["'][\s\S]*<\/div>(?=\s*(?:<script|<\/body>))/i;
  if (!rootPattern.test(out)) {
    throw new Error(`Unable to replace #root prerender fallback for ${m.path}`);
  }
  out = out.replace(rootPattern, rootBlockFull);

  return out;
}

import { dirname } from "path";

let written = 0;
for (const r of routes) {
  const html = patch(template, r);
  if (r.path === "/") {
    writeFileSync(templatePath, html, "utf-8");
  } else {
    const relPath = r.path.replace(/^\//, "");
    // Write as <route>/index.html — served at /<route>/
    const dir = join(distDir, relPath);
    mkdirSync(dir, { recursive: true });
    writeFileSync(join(dir, "index.html"), html, "utf-8");
    // ALSO write as <route>.html — Cloudflare-style hosts serve this
    // for the extensionless /<route> URL, bypassing the SPA fallback.
    const flatPath = join(distDir, `${relPath}.html`);
    mkdirSync(dirname(flatPath), { recursive: true });
    writeFileSync(flatPath, html, "utf-8");
  }
  written++;
}

console.log(`✅ Prerendered ${written} routes into dist/ (both <route>.html and <route>/index.html)`);

