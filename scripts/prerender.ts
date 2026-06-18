// Static prerender: generate route-specific dist/<route>/index.html files
// so crawlers see unique title/description/H1/intro per route without JS.
import { readFileSync, writeFileSync, mkdirSync, existsSync } from "fs";
import { resolve, join } from "path";
import { toolsContent } from "../src/data/toolsData";
import { seoPages } from "../src/data/seoPages";
import { childSeoPagesList } from "../src/data/childSeoPages";
import { guidesData, comparisonsData, editorialGuides } from "../src/data/toolsData";

const DOMAIN = "https://toolsflow.lovable.app";

interface RouteMeta {
  path: string;
  title: string;
  description: string;
  h1: string;
  intro: string;
}

function esc(s: string): string {
  return s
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
  title: "ToolsFlow - Free Online Image, PDF & Text Tools",
  description:
    "Free online tools for PDF conversion, image editing, text utilities, and more. No registration required. 100% free and easy to use.",
  h1: "Free Online Tools for Images, PDFs, and Text",
  intro:
    "Fast, free, secure, and easy-to-use tools for everyday tasks. Compress images online, convert JPG to PDF, resize images online, generate QR codes, and more — no sign-up required, everything runs in your browser.",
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
  "background-remover": "/background-remover",
  "ai-image-enhancer": "/ai-image-enhancer",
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

// Child SEO pages
for (const p of childSeoPagesList) {
  routes.push({
    path: `/seo/${p.slug}`,
    title: p.metaTitle,
    description: p.metaDescription,
    h1: p.h1,
    intro: p.quickAnswer,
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
  for (const g of [...guidesData, ...editorialGuides]) {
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
    title: "Support ToolsFlow – Help Keep It Free",
    description:
      "Support ToolsFlow with an optional donation. Your contribution helps cover hosting and API costs and keeps every tool free for everyone.",
    h1: "Support ToolsFlow",
    intro:
      "ToolsFlow stays free thanks to ads and the kindness of supporters. If our tools save you time, consider a small one-time contribution.",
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
    `<meta name="description" content="${desc}" />`,
  );

  // canonical
  out = out.replace(
    /<link\s+rel=["']canonical["'][^>]*>/i,
    `<link rel="canonical" href="${url}" />`,
  );

  // og:url
  out = out.replace(
    /<meta\s+property=["']og:url["'][^>]*>/i,
    `<meta property="og:url" content="${url}" />`,
  );

  // og:title / twitter:title
  out = out.replace(
    /<meta\s+property=["']og:title["'][^>]*>/i,
    `<meta property="og:title" content="${title}" />`,
  );
  out = out.replace(
    /<meta\s+name=["']twitter:title["'][^>]*>/i,
    `<meta name="twitter:title" content="${title}" />`,
  );

  // og:description / twitter:description
  out = out.replace(
    /<meta\s+property=["']og:description["'][^>]*>/i,
    `<meta property="og:description" content="${desc}" />`,
  );
  out = out.replace(
    /<meta\s+name=["']twitter:description["'][^>]*>/i,
    `<meta name="twitter:description" content="${desc}" />`,
  );

  // Replace the no-JS root content with per-route H1 + intro so crawlers
  // that don't execute JS see unique content. Vite moves the module script
  // into <head> in production, so this must not depend on a script tag
  // appearing after #root.
  const rootBlock = `<div id="root"><div style="max-width:1200px;margin:0 auto;padding:64px 16px 32px;text-align:center;font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif"><h1 style="font-size:2.25rem;font-weight:800;line-height:1.15;margin:0 0 16px;background:linear-gradient(135deg,#3b82f6,#8b5cf6);-webkit-background-clip:text;background-clip:text;color:transparent">${h1}</h1><p style="font-size:1.125rem;color:#94a3b8;max-width:48rem;margin:0 auto">${intro}</p></div></div>`;
  const rootWithFallbackPattern = /<div\s+id=["']root["'][^>]*>\s*<div\s+style=["'][^"']*["']>\s*<h1\s+style=["'][^"']*["']>[\s\S]*?<\/h1>\s*<p\s+style=["'][^"']*["']>[\s\S]*?<\/p>\s*<\/div>\s*<\/div>/i;
  const emptyRootPattern = /<div\s+id=["']root["'][^>]*>\s*<\/div>/i;

  if (rootWithFallbackPattern.test(out)) {
    out = out.replace(rootWithFallbackPattern, rootBlock);
  } else if (emptyRootPattern.test(out)) {
    out = out.replace(emptyRootPattern, rootBlock);
  } else {
    throw new Error(`Unable to replace #root prerender fallback for ${m.path}`);
  }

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

