## Honest scope note

This request is roughly 110 new tools plus a full PDF editor, a navigation rebuild, theming, SEO sections, and sitemap work. That is not one build pass — a single pass that tried it would produce broken, half-wired tools. Below is a plan split into 4 passes. Each pass ends with a working, deployable site.

## Pass 1 — Foundation (do this first)

1. **Tool registry**: one `src/data/toolRegistry.ts` describing every tool (slug, name, category, icon, meta title, description, 3-step how-to, security copy, related slugs). All navigation, search, sitemap, prerender and SEO sections read from it — so later tool batches are cheap.
2. **Navigation overhaul**: remove the left sidebar, full-width canvas, sticky top header with category mega-menu dropdowns (Image, PDF, Text, Encryption, Web, Social), built on Radix navigation-menu with `bg-popover`/`hover:bg-accent` tokens.
3. **Power features**: Cmd+K command palette over the registry, Favorites pinning in localStorage, breadcrumbs on every tool page.
4. **Theming**: working dark/light toggle (localStorage + `.dark` on `documentElement`), audit and replace hardcoded colors with semantic tokens, theme-aware ambient hero glows.
5. **Shared `ToolPageLayout`**: renders tool UI + auto "How to Use", "Technical & Security Specifications" (~150 words, unique per tool from registry data), "Related Tools", and per-route Helmet title/description.
6. **Sitemap + prerender** regenerated from the registry so they stay 100% complete automatically.

## Pass 2 — Text, encryption, web utilities (~50 tools)

Pure-JS, no dependencies: case converters, character/word counters, repeat/reverse/randomize list, numbers to words, ASCII/binary/IP converters, bionic reading, Krutidev↔Unicode, base64, MD5/SHA1/SHA256/384/512, AES/DES, RIPEMD160, URL/HTML encode-decode, CSS/HTML/JS beautify, JSON minify/beautify/viewer/to-XML, HEX↔RGB, random IP, terms/privacy generators, webcam tester, file corrupter.

## Pass 3 — Image + social tools (~20 tools)

Canvas-based: WEBP/PNG/JPG conversions, image→SVG trace, cropper, image↔base64, invert, black & white, watermark remover (inpaint-style brush), plus YouTube thumbnail grabber, tags extractor, tweet/Instagram post generators, X image slicer.

## Pass 4 — PDF suite + full PDF editor

pdf-lib + pdf.js: merge, split, protect, unlock, metadata viewer, MHTML→PDF, and the editor (text, shapes, annotations, signature, whiteout/redact, page reorder/delete) built on a canvas overlay.

## Technical notes

- New deps needed across passes: `crypto-js`, `pdf-lib`, `js-beautify`, `imagetracerjs`, `react-hotkeys-hook` (or a small custom Cmd+K).
- Existing tools stay untouched functionally; they get re-registered and gain the SEO sections.
- Footer keeps `© 2026 Pawankumar Loknath Matho`; contact stays `pawanmahto1038@gmail.com`.
- Every new route is registered in the router, mega menu, sitemap and prerender script in the same pass it is built.

Approve and I'll start with Pass 1.
