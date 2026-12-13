// Full SEO copy for the target-size preset landing pages.
// Identity (slug/label/target) comes from targetPresetIndex.ts; this module
// adds the unique per-size copy, steps, FAQs and internal links.

import type { SeoPage } from "./seoPages";
import {
  targetPresetIndex,
  type TargetPresetIndexEntry,
} from "./targetPresetIndex";

export interface TargetPreset extends SeoPage, TargetPresetIndexEntry {}

type PresetCopy = Pick<
  SeoPage,
  | "title"
  | "metaTitle"
  | "metaDescription"
  | "keyword"
  | "introduction"
  | "whenToUse"
  | "howToUse"
  | "features"
  | "faqs"
>;

const imageSiblings = (exceptSlug: string) =>
  targetPresetIndex
    .filter((p) => p.kind === "image" && p.slug !== exceptSlug)
    .map((p) => ({ name: p.name, path: p.path }));

const pdfSiblings = (exceptSlug: string) =>
  targetPresetIndex
    .filter((p) => p.kind === "pdf" && p.slug !== exceptSlug)
    .map((p) => ({ name: p.name, path: p.path }));

const copy: Record<string, PresetCopy> = {
  "compress-image-to-20kb": {
    title: "Compress Image to 20KB Online Free",
    metaTitle: "Compress Image to 20KB – Free, No Upload | ToolsFlow",
    metaDescription:
      "Compress a photo or signature image to under 20KB for exam and recruitment forms. Free in your browser, no sign-up, no watermark, file never uploaded.",
    keyword: "compress image to 20kb",
    introduction:
      "A 20KB cap is the strictest limit most people ever hit: it shows up on exam registration portals, recruitment applications and signature uploads, where the form simply refuses anything larger. Getting a phone photo — often 3–8 MB — under 20KB by hand means guessing quality settings over and over. This page does it in one step: drop the image, and the compressor balances JPEG quality against dimensions — shrinking the image rather than crushing quality into mush — and binary-searches for the sharpest result that fits under 20KB. We target 20,000 bytes, safely under the limit however the portal counts a KB. Everything runs in your browser; your photo is never uploaded.",
    whenToUse:
      "Use this when a form states a maximum of 20KB (or a range ending at 20KB) for a photograph or signature. Read the form's other rules first — many also fix pixel dimensions, JPG-only format, or a minimum size such as 10KB. Compression fixes file size only; if dimensions are specified, resize first, then compress here and check the downloaded file opens clearly before submitting.",
    howToUse: [
      { step: "Drop your photo or signature", detail: "Click the upload area or drag in a JPG, PNG or WebP up to 20 MB. A tightly cropped image reaches 20KB with far better quality than a full scene." },
      { step: "Compression runs automatically", detail: "Quality is binary-searched first; dimensions shrink only if even minimum quality is over 20KB. Watch the progress bar — small files finish in seconds." },
      { step: "Check the result size", detail: "The result card shows original size, the 20KB target and the exact output size. If 20KB cannot be reached, it says so plainly and shows the smallest size achieved." },
      { step: "Download and verify", detail: "Download the JPG, open it, and confirm your face or signature strokes are still clear at the size the form will display." },
    ],
    features: [
      "One-step target: lands at or under 20KB when feasible, no slider guessing",
      "Quality binary search before any dimension reduction",
      "Targets 20,000 bytes, so it passes 1,000- and 1,024-byte KB checks",
      "Output is a standard JPG, the format strict portals expect",
      "Free, no sign-up, no watermark",
      "Processed locally — the image never leaves your device",
    ],
    faqs: [
      { question: "Why does my exam form reject a photo that is only slightly over 20KB?", answer: "Portals check the exact byte count, not how the image looks. A 21KB file fails a 20KB cap just as surely as a 2 MB one. This tool targets 20,000 bytes so the result sits safely below the cap." },
      { question: "Will a 20KB photo still look clear?", answer: "For a head-and-shoulders photo or a signature, yes — those images have little detail, so they compress well. A busy group photo at 20KB will look soft; crop tightly to the subject before compressing for the best result." },
      { question: "My form also asks for exact pixels, like 200×230. What order should I work in?", answer: "Resize to the required pixels first with the Image Resizer, then compress here. Resizing after compression would change the file size again and could push it back over 20KB." },
      { question: "The form says the photo must be between 10KB and 20KB. What if my result is smaller?", answer: "Most images land close to the cap because the tool keeps the highest quality that fits. If your source is tiny and the result falls below a stated minimum, start from a larger original photo instead." },
      { question: "Can a PNG signature reach 20KB?", answer: "Yes. The output is converted to JPG on a white background, which suits signature scans. Keep the original PNG if you need transparency elsewhere." },
    ],
  },
  "compress-image-to-50kb": {
    title: "Compress Image to 50KB Online Free",
    metaTitle: "Compress Image to 50KB – Free, No Upload | ToolsFlow",
    metaDescription:
      "Compress a photo to under 50KB for ID, passport-style and job-application uploads. Free in your browser, no sign-up, no watermark, nothing uploaded.",
    keyword: "compress image to 50kb",
    introduction:
      "50KB is the classic ceiling for identity-style uploads: passport-style photos, job-application portraits, employee onboarding forms and profile pictures on older portals. It is roomy enough for a sharp portrait, but a modern phone photo is still fifty times too big. This page compresses straight to the target: JPEG quality and dimensions are balanced automatically, with a quality floor so the portrait stays clean, and the result is binary-searched to sit at or under 50KB. We aim for 50,000 bytes so the file passes strict byte checks, and your photo is processed entirely in your browser, never uploaded.",
    whenToUse:
      "Use this when an application, HR portal or ID service caps your photo at 50KB. Check whether it also specifies dimensions or a plain background; compression cannot fix framing or background. If the limit is actually lower — some exam forms use 20KB — use the matching preset instead of over-compressing here and hoping.",
    howToUse: [
      { step: "Upload your portrait or photo", detail: "Drop a JPG, PNG or WebP up to 20 MB. A head-and-shoulders crop gives the cleanest 50KB result." },
      { step: "Let it hit the target", detail: "Compression starts immediately and balances quality against dimensions with a quality floor, then binary-searches the best result that fits under 50KB." },
      { step: "Compare before and after", detail: "Preview both versions with exact sizes. At 50KB a portrait should still look crisp on screen." },
      { step: "Download the JPG", detail: "Save the result and upload it to your form. Keep the original photo for any future print use." },
    ],
    features: [
      "Built for 50KB ID-photo and application uploads",
      "Highest-quality result that fits, found by binary search",
      "Quality floor protected — dimensions shrink before quality turns to mush",
      "Targets 50,000 bytes to pass strict portal checks",
      "Free, no sign-up, no watermark",
      "Runs in your browser — photo never uploaded",
    ],
    faqs: [
      { question: "Is 50KB enough for a passport-style photo?", answer: "Yes. A 413×531 pixel portrait compresses to well under 50KB at good quality. If your portal also fixes dimensions, resize first, then compress here so the size check is the last step." },
      { question: "My photo is 60KB. Will this damage it much?", answer: "Barely. The tool only reduces quality as far as needed to cross under 50KB, so a file that starts close to the target loses almost nothing visible." },
      { question: "Why is the download a JPG when I uploaded a PNG?", answer: "JPG reaches small targets far more reliably than PNG for photographs, and application portals almost always accept JPG. Transparent areas are flattened onto white." },
      { question: "Can I compress a scanned signature to 50KB here?", answer: "Yes, though signatures usually fit the stricter 20KB preset. Use whichever preset matches the limit printed on your form." },
      { question: "What if the result is still over 50KB?", answer: "The page tells you honestly and shows the smallest size it achieved. Cropping tighter to the subject or resizing to smaller dimensions first almost always fixes it." },
    ],
  },
  "compress-image-to-100kb": {
    title: "Compress Image to 100KB Online Free",
    metaTitle: "Compress Image to 100KB – Free, No Upload | ToolsFlow",
    metaDescription:
      "Compress document scans and photos to under 100KB for admission and application uploads. Free in your browser, no sign-up, no watermark, nothing uploaded.",
    keyword: "compress image to 100kb",
    introduction:
      "100KB is where document uploads live: college admission portals, certificate and marksheet scans, ID copies and application attachments commonly cap each image at 100KB. Scans need to stay legible — names, dates and seals must survive — so blindly crushing quality is risky. This compressor searches for the highest JPEG quality that fits under 100KB and only reduces dimensions if it must, which keeps text as sharp as the budget allows. We target 100,000 bytes for a safety margin under strict checks. Your documents are processed in your browser and never uploaded, which matters when the scan is your own ID.",
    whenToUse:
      "Use this when a portal limits each uploaded image to 100KB, especially for scanned certificates, marksheets or ID documents. Scan or photograph the document flat, well lit and tightly cropped first — compression cannot recover text that was blurry in the source. If the portal wants a PDF instead, compress here first, then convert with JPG to PDF.",
    howToUse: [
      { step: "Upload the scan or photo", detail: "Drop a JPG, PNG or WebP up to 20 MB. Crop out desk edges and shadows before uploading for a sharper result." },
      { step: "Automatic target compression", detail: "Quality and dimensions are balanced with a quality floor, then binary-searched to fit under 100KB." },
      { step: "Zoom in and check legibility", detail: "Use the preview to confirm names, numbers and stamps are readable. If not, re-scan closer and try again." },
      { step: "Download the JPG", detail: "Save the under-100KB file and upload it. Keep the original scan as your master copy." },
    ],
    features: [
      "Tuned for 100KB document and admission uploads",
      "Keeps text legible: quality floor protected while fitting 100KB",
      "Targets 100,000 bytes to pass strict byte limits",
      "Exact output size shown before download",
      "Free, no sign-up, no watermark",
      "Private by design — scans never leave your device",
    ],
    faqs: [
      { question: "Will my certificate text still be readable at 100KB?", answer: "Usually yes, if the source scan is sharp and tightly cropped. The tool spends the whole 100KB budget on quality. Preview the result and zoom in before submitting; if small print blurs, crop closer to the document and retry." },
      { question: "The portal wants a PDF under 100KB, not a JPG. What then?", answer: "Compress the image here first, then convert it with our JPG to PDF tool and check the PDF size. Starting from an under-100KB image gives the PDF the best chance of fitting." },
      { question: "Should I scan at high resolution or low?", answer: "Scan at a moderate-to-high resolution and let this tool fit the size. A tiny, blurry source cannot be improved by compression, while a sharp source compresses cleanly." },
      { question: "Can I compress several documents at once?", answer: "This page handles one image at a time so you can check each document's legibility. Repeat for each upload; there is no limit on how many you process." },
      { question: "Is it safe to compress my ID card here?", answer: "The file is processed locally in your browser and is not uploaded to a server. As with any tool, only download the result to a device you control." },
    ],
  },
  "compress-image-to-200kb": {
    title: "Compress Image to 200KB Online Free",
    metaTitle: "Compress Image to 200KB – Free, No Upload | ToolsFlow",
    metaDescription:
      "Compress product photos, blog images and assignment pictures to under 200KB. Free in your browser, no sign-up, no watermark, files never uploaded.",
    keyword: "compress image to 200kb",
    introduction:
      "200KB is a working size, not a formality: marketplace listings, blog and article images, school assignments and CMS uploads often cap images around 200KB so pages stay fast. At this budget a photo can still look genuinely good — the trick is not overshooting the quality cut. This page binary-searches JPEG quality for the best result at or under 200KB and leaves dimensions alone unless the image is enormous. We target 200,000 bytes so strict upload checks pass. Processing happens in your browser, so product shots and unpublished work are never uploaded anywhere.",
    whenToUse:
      "Use this when a marketplace, blog editor, assignment portal or website builder limits images to 200KB, or when you want a sensible ceiling for images you publish. If the image will be displayed large on a website, consider whether 500KB would serve readers better; if it is a thumbnail or listing photo, 200KB is plenty.",
    howToUse: [
      { step: "Upload the image", detail: "Drop a JPG, PNG or WebP up to 20 MB — product photo, screenshot or assignment picture." },
      { step: "Compression finds the fit", detail: "Quality is searched automatically for the sharpest result under 200KB; dimensions change only for very large images." },
      { step: "Check the preview", detail: "Compare original and compressed side by side with exact sizes before you publish." },
      { step: "Download and use", detail: "Save the JPG and upload it to your listing, post or assignment." },
    ],
    features: [
      "Right-sized for listings, blogs and assignment uploads",
      "Best quality under 200KB via binary search, not a fixed slider",
      "Original dimensions kept for typical photo sizes",
      "Targets 200,000 bytes for strict upload limits",
      "Free, no sign-up, no watermark",
      "Browser-based — images never uploaded",
    ],
    faqs: [
      { question: "Is 200KB enough for a product photo?", answer: "For listing grids and product pages, yes — a well-lit product shot at 200KB looks sharp on phones and laptops. For a zoom-to-inspect feature, keep a larger original as well." },
      { question: "Will compressing to 200KB slow down or speed up my blog?", answer: "Smaller images load faster, which helps readers and search rankings. A 200KB ceiling per image is a reasonable budget for article photos; hero images may deserve the 500KB preset." },
      { question: "My screenshot has small text. Will 200KB keep it readable?", answer: "Screenshots compress differently from photos: flat colours and text can show JPEG artefacts. Preview the result at full size. If text fringes, crop to the relevant area so the budget is spent where it matters." },
      { question: "Can I use this for assignment images with a 200KB limit?", answer: "Yes. Compress each figure or scanned page here, check the exact size shown, then insert the downloads into your document or portal upload." },
      { question: "What dimensions should I start from?", answer: "Start from the largest clean original you have. The tool balances dimensions against a quality floor, so very large images are scaled down rather than crushed to unreadable quality." },
    ],
  },
  "compress-image-to-500kb": {
    title: "Compress Image to 500KB Online Free",
    metaTitle: "Compress Image to 500KB – Free, No Upload | ToolsFlow",
    metaDescription:
      "Compress photos to under 500KB for websites, presentations and email. High quality retained. Free in your browser, no sign-up, files never uploaded.",
    keyword: "compress image to 500kb",
    introduction:
      "Half a megabyte is the sweet spot for images people will actually look at: website heroes, presentation slides, portfolio pieces and photos attached to email. A camera file of 5 MB is wasteful in all of those, but squeezing to 50KB would visibly hurt. This page compresses to just under 500KB — the highest JPEG quality that fits — so you keep detail and colour while cutting most of the weight. Dimensions stay intact for normal photo sizes. We target 500,000 bytes, and everything runs locally in your browser with no upload, sign-up or watermark.",
    whenToUse:
      "Use this for website and portfolio images, slide decks, and email attachments where quality matters but multi-megabyte files are a problem. If the image is headed to a form with a printed limit, use the preset that matches that limit instead; if it is a print master, keep the original and compress only a copy.",
    howToUse: [
      { step: "Upload your photo", detail: "Drop a JPG, PNG or WebP up to 20 MB. Camera and phone photos are ideal inputs." },
      { step: "Automatic quality search", detail: "The compressor finds the highest quality that fits under 500KB, preserving dimensions for typical sizes." },
      { step: "Review size and preview", detail: "See the exact output size and compare quality side by side before downloading." },
      { step: "Download the JPG", detail: "Use it on your site, in your deck or as an attachment — and keep the original as your master." },
    ],
    features: [
      "Quality-first 500KB target for web, slides and email",
      "Binary-searched quality: no unnecessary quality loss",
      "Dimensions balanced against quality — no mushy over-compression",
      "Targets 500,000 bytes to satisfy strict limits",
      "Free, no sign-up, no watermark",
      "Processed in your browser — never uploaded",
    ],
    faqs: [
      { question: "How much quality do I lose at 500KB?", answer: "For most photos, very little that you can see. 500KB is a generous budget for a screen-sized image, and the tool uses all of it rather than applying a fixed heavy setting." },
      { question: "Is 500KB good for a website hero image?", answer: "It is a sensible ceiling for a large hero on a fast site. If the hero is a simple graphic or will be shown small, the 200KB preset will load faster with no visible difference." },
      { question: "Can I email several 500KB photos at once?", answer: "Yes — that is the point of this size. Ten photos at 500KB make a 5 MB attachment, which most mail services accept, instead of a 50 MB one they reject." },
      { question: "Will my PNG logo survive compression to 500KB?", answer: "Photographs suit JPG; logos with transparency do not, because JPG flattens transparency onto white. For logos, keep the PNG and resize dimensions instead." },
      { question: "My image is already under 500KB. What happens?", answer: "The tool tells you it already fits and returns the original unchanged — it never re-compresses a file that meets the target." },
    ],
  },
  "compress-image-to-1mb": {
    title: "Compress Image to 1MB Online Free",
    metaTitle: "Compress Image to 1MB – Free, No Upload | ToolsFlow",
    metaDescription:
      "Compress camera and phone photos to under 1MB for upload limits and sharing, keeping high quality. Free in your browser, no sign-up, nothing uploaded.",
    keyword: "compress image to 1mb",
    introduction:
      "Plenty of upload boxes still say 'maximum 1MB' — job portals accepting portfolio images, community platforms, older CMS media libraries and some government services. A single phone photo can be eight times that. Compressing to just under 1MB keeps a photo looking like a photo: this page searches for the highest JPEG quality that fits in 1,000,000 bytes and preserves dimensions for all but the largest images, so detail, colour and print-ish uses survive. It runs entirely in your browser — no upload, no sign-up, no watermark — and shows the exact result size before you download.",
    whenToUse:
      "Use this when an upload limit says 1MB, or when you need a high-quality copy that is still easy to share and store. It is more than forms usually allow, so if a form prints a KB limit, use that preset. For archival or large-print work, keep the camera original and treat the 1MB file as the sharing copy.",
    howToUse: [
      { step: "Upload the photo", detail: "Drop a JPG, PNG or WebP up to 20 MB straight from your camera or phone." },
      { step: "Quality is fitted to 1MB", detail: "Binary search finds the best quality under 1,000,000 bytes, scaling dimensions only for very large images." },
      { step: "Confirm the result", detail: "Check the exact size and preview. Most photos will look indistinguishable from the original on screen." },
      { step: "Download the JPG", detail: "Upload or share the under-1MB copy; keep the original as your master file." },
    ],
    features: [
      "High-quality 1MB ceiling for strict upload boxes",
      "Uses the full budget: best quality that fits, by binary search",
      "Dimensions kept for typical photos; huge images scaled sensibly",
      "Targets 1,000,000 bytes, safely under any 1MB check",
      "Free, no sign-up, no watermark",
      "Local processing — photos never leave your device",
    ],
    faqs: [
      { question: "Will a photo under 1MB still print well?", answer: "For small prints and screen use, yes. For large prints, use the camera original. Think of the 1MB file as the upload and sharing copy, not the archive." },
      { question: "My image is 1.2MB. Is it worth compressing?", answer: "If the limit is 1MB, yes — the tool only trims quality slightly to cross under the line, so the visible change is minimal." },
      { question: "Why does the result say 0.98 MB instead of exactly 1MB?", answer: "The tool targets 1,000,000 bytes and keeps the highest quality that fits under it. Landing just below the cap is deliberate, so strict byte checks pass." },
      { question: "Can I compress a PNG screenshot to 1MB?", answer: "Yes, with JPG output. For screenshots with fine text, preview the result; cropping to the relevant region keeps text sharper within the same budget." },
      { question: "What if my file is already under 1MB?", answer: "You will be told it already fits and given the original back unchanged. The tool never degrades a file that meets the target." },
    ],
  },
  "compress-pdf-to-1mb": {
    title: "Compress PDF to 1MB Online Free",
    metaTitle: "Compress PDF to 1MB – Free, No Upload | ToolsFlow",
    metaDescription:
      "Compress a PDF to under 1MB for job portals and application uploads. Free in your browser, no sign-up. Honest result size, file never uploaded.",
    keyword: "compress pdf to 1mb",
    introduction:
      "A 1MB PDF cap is common where documents are uploaded at scale: job portals, application forms and HR systems that accept a resume plus certificates in a single file. Scanned pages blow past it easily. This page first tries a lossless pass — stripping metadata and optimising the PDF structure, which keeps text selectable — and only if that misses 1MB does it render pages at progressively stronger settings until the file fits or the smallest achievable size is reached. You see the exact result and a clear warning if pages were converted to images. Your PDF is processed in your browser and never uploaded.",
    whenToUse:
      "Use this when a portal caps a PDF upload at 1MB, such as a combined resume-and-certificates file. Before compressing, remove pages the portal does not need — fewer pages is the most reliable way under any cap. If the document must keep selectable text or clickable links, check the result message: it tells you whether the lossless pass was enough or pages became images.",
    howToUse: [
      { step: "Upload your PDF", detail: "Drop a PDF up to 10 MB. Trim unneeded pages first if you can; every page costs size." },
      { step: "Lossless pass, then stronger steps", detail: "Metadata and structure are optimised first. If still over 1MB, pages are rendered at progressively lower DPI and quality until the file fits." },
      { step: "Read the honest result", detail: "The result shows exact sizes and whether 1MB was reached. If pages became images, a warning explains that text is no longer selectable." },
      { step: "Download and open the PDF", detail: "Check every page is legible before submitting, and keep the original for records." },
    ],
    features: [
      "Targets under 1MB for portal and application uploads",
      "Lossless structure pass first — text stays selectable when it fits",
      "Progressively stronger rendering only as needed",
      "Honest message if 1MB cannot be reached, with smallest size shown",
      "Free, no sign-up, no watermark",
      "Runs in your browser — PDF never uploaded",
    ],
    faqs: [
      { question: "Will my resume text stay selectable under 1MB?", answer: "If the lossless pass reaches 1MB, yes. If pages have to be rendered as images, text is no longer selectable or searchable — the result warns you clearly so you can decide before submitting." },
      { question: "My PDF is 1.3MB of scanned certificates. Can it fit 1MB?", answer: "Usually yes. Scans respond well to the render steps. Legibility is the thing to check: open the result and confirm names, dates and seals are readable." },
      { question: "What if the PDF still cannot reach 1MB?", answer: "You get the smallest version found and a plain message that the target was not reached — never a fake success. Removing pages or splitting the document is then the reliable fix." },
      { question: "Does compression remove password protection or signatures?", answer: "Password-protected PDFs cannot be processed here. Digital signatures may not survive re-writing or rendering, so keep the signed original and only compress a copy for upload." },
      { question: "Is my document uploaded to a server?", answer: "No. Compression runs locally in your browser; the PDF file itself is not sent anywhere." },
    ],
  },
  "compress-pdf-to-2mb": {
    title: "Compress PDF to 2MB Online Free",
    metaTitle: "Compress PDF to 2MB – Free, No Upload | ToolsFlow",
    metaDescription:
      "Compress scanned assignments, reports and document bundles to under 2MB. Free in your browser, no sign-up, honest sizes, file never uploaded.",
    keyword: "compress pdf to 2mb",
    introduction:
      "2MB is the ceiling on many assignment portals, college submission systems and supporting-document uploads — generous for typed documents, tight for anything scanned. A phone-scanned assignment can be 8MB before you have written a word of the cover page. This compressor starts lossless, optimising PDF structure and metadata while keeping text selectable, then renders pages at progressively stronger settings only until the file fits under 2MB. The result card shows exact sizes and warns you if pages became images. Everything happens in your browser; your document is never uploaded.",
    whenToUse:
      "Use this when a submission portal, LMS or application limits a PDF to 2MB — scanned assignments, project reports and bundles of supporting documents are the usual cases. If your PDF is mostly typed text and already near the limit, the lossless pass may be all it needs. For image-heavy scans, expect the render steps and check handwriting legibility afterwards.",
    howToUse: [
      { step: "Upload the PDF", detail: "Drop a PDF up to 10 MB. Removing blank or duplicate scanned pages first helps more than any setting." },
      { step: "Automatic staged compression", detail: "Structure optimisation runs first; page rendering steps in at increasing strength only while the file is over 2MB." },
      { step: "Check size and readability", detail: "See whether 2MB was reached and whether pages were converted to images, then open the download to verify." },
      { step: "Submit the compressed copy", detail: "Upload the under-2MB file and keep the original scan as your backup." },
    ],
    features: [
      "Built for 2MB assignment and document-upload limits",
      "Lossless pass first; rendering only if needed",
      "Progressive DPI/quality steps stop as soon as it fits",
      "Clear warning when text becomes non-selectable images",
      "Free, no sign-up, no watermark",
      "Browser-based — document never uploaded",
    ],
    faqs: [
      { question: "My scanned assignment is 9MB. Can it really fit 2MB?", answer: "Often yes: scanned pages are images, and re-rendering them at a sensible DPI cuts size dramatically. The honest check is legibility — open the result and read the smallest handwriting before submitting." },
      { question: "Will my typed report keep selectable text?", answer: "If the lossless structure pass reaches 2MB, text, links and layout are preserved. If rendering is needed, pages become images and the result says so explicitly." },
      { question: "Why not just use the strongest setting immediately?", answer: "Because stronger means blurrier. The staged approach stops at the gentlest step that fits under 2MB, keeping your pages as sharp as the budget allows." },
      { question: "What if it still will not fit under 2MB?", answer: "You receive the smallest version found with a clear not-reached message. Splitting the PDF or removing pages is the dependable next step." },
      { question: "Are there page limits?", answer: "The input limit is 10 MB. Very long documents take longer to render page by page, and the progress bar shows where it is up to." },
    ],
  },
  "compress-pdf-to-5mb": {
    title: "Compress PDF to 5MB Online Free",
    metaTitle: "Compress PDF to 5MB – Free, No Upload | ToolsFlow",
    metaDescription:
      "Compress ebooks, portfolios and large scanned PDFs to under 5MB. Free in your browser, no sign-up, honest result size, file never uploaded.",
    keyword: "compress pdf to 5mb",
    introduction:
      "5MB is where bigger documents meet everyday limits: portfolio uploads, ebook and chapter sharing, scanned books, design decks and email systems that bounce anything larger. At this size the goal is restraint — shave the file under the cap without visibly harming pages people will read closely. This page optimises PDF structure losslessly first, then renders pages at progressively stronger settings only while the file remains over 5MB, stopping at the gentlest step that fits. Exact sizes and any loss of selectable text are reported plainly. Your PDF stays in your browser and is never uploaded.",
    whenToUse:
      "Use this when an upload or email limit sits at 5MB and your document is a portfolio, ebook, scanned chapter or image-rich report. Because 5MB is a roomy budget, many files fit after the lossless pass alone. If your PDF is only slightly over, expect minimal change; if it is a huge scan, expect rendered pages and verify fine detail afterwards.",
    howToUse: [
      { step: "Upload your PDF", detail: "Drop a PDF up to 10 MB — portfolio, ebook, deck or scanned document." },
      { step: "Gentlest fitting step wins", detail: "Structure optimisation first, then rendering steps of increasing strength until the file is under 5MB." },
      { step: "Review the result", detail: "Exact sizes, whether 5MB was reached, and a warning if pages became images with non-selectable text." },
      { step: "Download and spot-check", detail: "Open a few detailed pages to confirm quality, then share or upload the compressed copy." },
    ],
    features: [
      "Right-sized for 5MB portfolio, ebook and email limits",
      "Lossless optimisation before any page rendering",
      "Stops at the gentlest step that fits — quality preserved",
      "Honest not-reached message with smallest size if it cannot fit",
      "Free, no sign-up, no watermark",
      "Processed locally — PDF never uploaded",
    ],
    faqs: [
      { question: "My PDF is 5.4MB. Will compression hurt it?", answer: "Almost certainly not visibly. The lossless pass alone may bring it under 5MB, and if rendering is needed it will use a gentle setting because so little reduction is required." },
      { question: "Can a scanned book chapter fit under 5MB?", answer: "Usually, yes — scanned pages compress well when re-rendered at reading resolution. Check small footnotes and diagrams in the result before sharing." },
      { question: "Will links and bookmarks survive?", answer: "They survive the lossless structure pass. If pages are rendered as images, links, bookmarks and selectable text are lost, and the result warns you before you rely on it." },
      { question: "Why is the input limit 10 MB?", answer: "Rendering happens on your device, so the cap keeps phones and low-memory laptops responsive. For larger files, split the PDF first and compress each part." },
      { question: "What if 5MB cannot be reached?", answer: "You get the smallest version found and a clear message, not a pretend success. Removing pages or splitting the document will get you the rest of the way." },
    ],
  },
  "compress-image-to-10kb": {
    title: "Compress Image to 10KB Online Free",
    metaTitle: "Compress Image to 10KB – Free, No Upload | ToolsFlow",
    metaDescription: "Compress a image to under 10KB for strict form and portal uploads. Free in your browser, no sign-up, no watermark, file never uploaded.",
    keyword: "compress image to 10kb",
    introduction: "10KB is the signature-upload limit: exam and recruitment portals that ask for a scanned signature often cap it at 10KB, and a phone photo of a signature is hundreds of times larger. This page compresses straight to under 10KB, balancing quality against dimensions so the strokes stay readable, entirely in your browser.",
    whenToUse: "Use this when a form caps your signature or photo at 10KB. Crop tightly to the signature first, on white paper with dark ink — a clean source reaches 10KB far more legibly than a shadowed one.",
    howToUse: [
      { step: "Drop your file", detail: "Upload from your device. Processing runs locally in your browser." },
      { step: "Target compression runs", detail: "The tool searches for the highest quality that fits under 10KB and reports the exact result size." },
      { step: "Check the result", detail: "Preview the output and confirm it is readable before submitting. If 10KB cannot be reached, the page says so honestly." },
      { step: "Download", detail: "Save the compressed file and upload it to your form or portal." },
    ],
    features: [
      "One-step 10KB target, no slider guessing",
      "Highest quality that fits, found automatically",
      "Honest message if 10KB cannot be reached",
      "Free, no sign-up, no watermark",
      "Processed locally — file never uploaded",
    ],
    faqs: [
      { question: "Why does my form reject a file slightly over 10KB?", answer: "Portals check exact bytes. This tool targets safely under 10KB so the result passes strict checks." },
      { question: "Will quality survive at 10KB?", answer: "As much as the budget allows: quality is reduced only as far as needed, and the preview lets you verify readability before submitting." },
      { question: "Is my file uploaded?", answer: "No. Compression runs entirely in your browser; the file never leaves your device." },
    ],
  },
  "compress-image-to-300kb": {
    title: "Compress Image to 300KB Online Free",
    metaTitle: "Compress Image to 300KB – Free, No Upload | ToolsFlow",
    metaDescription: "Compress a image to under 300KB for strict form and portal uploads. Free in your browser, no sign-up, no watermark, file never uploaded.",
    keyword: "compress image to 300kb",
    introduction: "300KB sits between document scans and web images: application attachments, profile photos and marketplace listings often cap uploads here. This compressor finds the highest quality that fits under 300KB automatically, so you keep detail without trial-and-error, and your image never leaves your browser.",
    whenToUse: "Use this when a portal, marketplace or application limits an image to 300KB. If the limit is lower, pick the matching preset instead of over-compressing.",
    howToUse: [
      { step: "Drop your file", detail: "Upload from your device. Processing runs locally in your browser." },
      { step: "Target compression runs", detail: "The tool searches for the highest quality that fits under 300KB and reports the exact result size." },
      { step: "Check the result", detail: "Preview the output and confirm it is readable before submitting. If 300KB cannot be reached, the page says so honestly." },
      { step: "Download", detail: "Save the compressed file and upload it to your form or portal." },
    ],
    features: [
      "One-step 300KB target, no slider guessing",
      "Highest quality that fits, found automatically",
      "Honest message if 300KB cannot be reached",
      "Free, no sign-up, no watermark",
      "Processed locally — file never uploaded",
    ],
    faqs: [
      { question: "Why does my form reject a file slightly over 300KB?", answer: "Portals check exact bytes. This tool targets safely under 300KB so the result passes strict checks." },
      { question: "Will quality survive at 300KB?", answer: "As much as the budget allows: quality is reduced only as far as needed, and the preview lets you verify readability before submitting." },
      { question: "Is my file uploaded?", answer: "No. Compression runs entirely in your browser; the file never leaves your device." },
    ],
  },
  "compress-pdf-to-100kb": {
    title: "Compress PDF to 100KB Online Free",
    metaTitle: "Compress PDF to 100KB – Free, No Upload | ToolsFlow",
    metaDescription: "Compress a PDF to under 100KB for strict form and portal uploads. Free in your browser, no sign-up, no watermark, file never uploaded.",
    keyword: "compress PDF to 100kb",
    introduction: "100KB PDF limits appear on strict government and exam portals where each uploaded document must be tiny. This page optimises the PDF losslessly first, then renders pages at stronger settings only while it remains over 100KB, reporting exact sizes and any loss of selectable text. Your PDF stays in your browser.",
    whenToUse: "Use this when a portal caps a PDF upload at 100KB. Short documents fit best; for long scans, split the PDF and compress each part.",
    howToUse: [
      { step: "Drop your file", detail: "Upload from your device. Processing runs locally in your browser." },
      { step: "Target compression runs", detail: "The tool searches for the highest quality that fits under 100KB and reports the exact result size." },
      { step: "Check the result", detail: "Preview the output and confirm it is readable before submitting. If 100KB cannot be reached, the page says so honestly." },
      { step: "Download", detail: "Save the compressed file and upload it to your form or portal." },
    ],
    features: [
      "One-step 100KB target, no slider guessing",
      "Highest quality that fits, found automatically",
      "Honest message if 100KB cannot be reached",
      "Free, no sign-up, no watermark",
      "Processed locally — file never uploaded",
    ],
    faqs: [
      { question: "Why does my form reject a file slightly over 100KB?", answer: "Portals check exact bytes. This tool targets safely under 100KB so the result passes strict checks." },
      { question: "Will quality survive at 100KB?", answer: "As much as the budget allows: quality is reduced only as far as needed, and the preview lets you verify readability before submitting." },
      { question: "Is my file uploaded?", answer: "No. Compression runs entirely in your browser; the file never leaves your device." },
    ],
  },
  "compress-pdf-to-500kb": {
    title: "Compress PDF to 500KB Online Free",
    metaTitle: "Compress PDF to 500KB – Free, No Upload | ToolsFlow",
    metaDescription: "Compress a PDF to under 500KB for strict form and portal uploads. Free in your browser, no sign-up, no watermark, file never uploaded.",
    keyword: "compress PDF to 500kb",
    introduction: "500KB is the resume and application-document limit: job portals and admission systems commonly reject PDFs above it. This compressor tries lossless optimisation first, then gentlest rendering steps until the file fits under 500KB, warning plainly if text stops being selectable. Nothing is uploaded.",
    whenToUse: "Use this when a job, admission or HR portal caps your PDF at 500KB. Check the result opens cleanly and text is readable before submitting.",
    howToUse: [
      { step: "Drop your file", detail: "Upload from your device. Processing runs locally in your browser." },
      { step: "Target compression runs", detail: "The tool searches for the highest quality that fits under 500KB and reports the exact result size." },
      { step: "Check the result", detail: "Preview the output and confirm it is readable before submitting. If 500KB cannot be reached, the page says so honestly." },
      { step: "Download", detail: "Save the compressed file and upload it to your form or portal." },
    ],
    features: [
      "One-step 500KB target, no slider guessing",
      "Highest quality that fits, found automatically",
      "Honest message if 500KB cannot be reached",
      "Free, no sign-up, no watermark",
      "Processed locally — file never uploaded",
    ],
    faqs: [
      { question: "Why does my form reject a file slightly over 500KB?", answer: "Portals check exact bytes. This tool targets safely under 500KB so the result passes strict checks." },
      { question: "Will quality survive at 500KB?", answer: "As much as the budget allows: quality is reduced only as far as needed, and the preview lets you verify readability before submitting." },
      { question: "Is my file uploaded?", answer: "No. Compression runs entirely in your browser; the file never leaves your device." },
    ],
  },
};

export const targetPresets: TargetPreset[] = targetPresetIndex.map((entry) => {
  const presetCopy = copy[entry.slug];
  if (!presetCopy) throw new Error(`Missing copy for target preset ${entry.slug}`);
  const isImage = entry.kind === "image";
  return {
    ...entry,
    ...presetCopy,
    toolPath: isImage ? "/image-compressor" : "/pdf-compressor",
    toolComponent: isImage ? "image-compressor" : "pdf-compressor",
    relatedTools: isImage
      ? [
          { name: "Image Compressor", path: "/image-compressor" },
          { name: "Image Resizer", path: "/image-resizer" },
          { name: "JPG to PDF", path: "/jpg-to-pdf" },
          { name: "PDF Compressor", path: "/pdf-compressor" },
        ]
      : [
          { name: "PDF Compressor", path: "/pdf-compressor" },
          { name: "JPG to PDF", path: "/jpg-to-pdf" },
          { name: "PDF to JPG", path: "/pdf-to-jpg" },
          { name: "Image Compressor", path: "/image-compressor" },
        ],
    relatedSeoPages: [
      ...(isImage ? imageSiblings(entry.slug) : pdfSiblings(entry.slug)),
      ...(isImage
        ? [{ name: "Image Compressor for Online Forms", path: "/image-compressor-for-online-forms" }]
        : [{ name: "Convert JPG to PDF Under 100KB", path: "/convert-jpg-to-pdf-under-100kb" }]),
    ],
  };
});

export const targetPresetBySlugFull = (slug: string) =>
  targetPresets.find((p) => p.slug === slug);
