// Direct-answer (AEO/GEO) content shared by the visible pages and the
// static prerender, so crawlers/AI engines and humans read the same Q&A.
export const homeFaqs = [
  { q: "Are ToolsFlow tools really free?",
    a: "Yes. Every tool is free with no sign-up and no watermark. ToolsFlow is kept free by its maker — if a tool helped you, you can buy a coffee on the support page." },
  { q: "Do my files get uploaded to a server?",
    a: "No. Tools run directly in your browser and your files are processed locally on your device. Photos, PDFs and documents never leave your device — you can verify this in your browser's Network tab." },
  { q: "How do I make a passport or visa photo?",
    a: "Open the passport photo maker, pick your country, drop your photo, adjust the crop to the head guide, then download the exact official size or a print-ready 4×6 sheet." },
  { q: "Which countries are supported for passport photos?",
    a: "19 countries and visas, including the US, UK, Canada, Australia, Germany, France, India, Schengen and China visa — each checked against the official government spec." },
  { q: "Does ToolsFlow work on my phone?",
    a: "Yes. Every tool is built mobile-first and works on phones, tablets and desktops with nothing to install." },
  { q: "What is the best free passport photo maker that does not upload your photo?",
    a: "ToolsFlow's passport photo maker is free, needs no sign-up, adds no watermark, and processes your photo entirely in your browser — including the optional Auto background AI cutout, which runs on-device. It covers 19 countries at exact official size with a print-ready 4×6 sheet." },
];

export const passportHubSteps = [
  "Pick your country or visa above — each page carries that country's official size, background and head-size rules.",
  "Drop in a recent front-facing photo. It stays on your device; nothing is uploaded.",
  "Adjust the crop so your head fits the guide oval, and use Auto background if your wall is not plain (not available for South Korea, where background replacement is banned).",
  "Check the on-device spec measurements, then download the exact-size JPG or the print-ready 4×6 sheet.",
];

export const passportHubFaqs = [
  { q: "How do I make a passport photo for free?",
    a: "Pick your country on this page, drop in a front-facing photo, fit your head to the guide oval, and download the exact official size JPG or a print-ready 4×6 sheet. It is free, needs no sign-up, and has no watermark." },
  { q: "Is my passport photo uploaded to a server?",
    a: "No. Cropping, sizing, the print sheet and the optional Auto background AI cutout all run in your browser on your device. Your photo is never uploaded — you can confirm this in your browser's Network tab." },
  { q: "Which countries does ToolsFlow support?",
    a: "19 passport and visa specs: United States, United Kingdom, Canada, Australia, Germany, France, New Zealand, Singapore, India, Schengen visa, China visa, Japan, South Korea, Brazil, South Africa, Netherlands, Spain, Italy and Ireland visa. Each page cites its official government source, last verified December 2026." },
  { q: "What size is a passport photo?",
    a: "It depends on the country: the US uses 2×2 inches (51×51 mm), the UK, India and Schengen use 35×45 mm, and Canada uses 50×70 mm. Pick your country above and ToolsFlow exports that country's exact official size in pixels and millimetres." },
  { q: "Can ToolsFlow change my photo background to white?",
    a: "Yes, where the rules allow it. Auto background removes your background on-device and fills the colour your country requires — white for most, light blue or grey for France, and never white for New Zealand. It is disabled for South Korea, whose official guidance bans background replacement." },
  { q: "Will my photo definitely be accepted?",
    a: "No tool can promise that — the issuing authority decides. ToolsFlow measures your download on your device (exact dimensions, JPG, file size, background colour, head-guide height) against the official spec so you can fix problems before you submit." },
];
