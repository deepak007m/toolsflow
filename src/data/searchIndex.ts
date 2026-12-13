// Lightweight search index for the Ctrl+K command palette.
//
// The palette lives in Layout (every page), so it must NOT import the heavy
// source data: toolsData.ts (~196 KB of article copy) or passportSpecs.ts
// (full official-spec copy). This module carries only slug + title + search
// aliases. Keep it in sync when adding a passport country, guide or
// comparison — titles/slugs must match passportSpecs.ts / toolsData.ts
// exactly (verified against those files at build-review time).

export interface PassportSearchEntry {
  slug: string; // route: /passport-photo/<slug>
  country: string;
  document: string;
  sizeLabel: string;
  flag: string;
  aliases: string[];
}

export const passportSearchIndex: PassportSearchEntry[] = [
  { slug: "united-states", country: "United States", document: "Passport", sizeLabel: "2 × 2 inches (51 × 51 mm)", flag: "🇺🇸", aliases: ["usa", "us", "america", "american", "green card", "visa"] },
  { slug: "united-kingdom", country: "United Kingdom", document: "Passport", sizeLabel: "35 × 45 mm", flag: "🇬🇧", aliases: ["uk", "britain", "british", "england", "scotland", "wales"] },
  { slug: "canada", country: "Canada", document: "Passport", sizeLabel: "50 × 70 mm (2 × 2¾ inches)", flag: "🇨🇦", aliases: ["canadian"] },
  { slug: "australia", country: "Australia", document: "Passport", sizeLabel: "35 × 45 mm", flag: "🇦🇺", aliases: ["australian", "aussie"] },
  { slug: "germany", country: "Germany", document: "Passport", sizeLabel: "35 × 45 mm", flag: "🇩🇪", aliases: ["german", "deutschland", "biometric"] },
  { slug: "france", country: "France", document: "Passport", sizeLabel: "35 × 45 mm", flag: "🇫🇷", aliases: ["french"] },
  { slug: "new-zealand", country: "New Zealand", document: "Passport", sizeLabel: "35 × 45 mm", flag: "🇳🇿", aliases: ["nz", "kiwi"] },
  { slug: "singapore", country: "Singapore", document: "Passport", sizeLabel: "35 × 45 mm, no border", flag: "🇸🇬", aliases: ["singaporean", "sg"] },
  { slug: "india", country: "India", document: "Passport", sizeLabel: "2 × 2 inches (51 × 51 mm)", flag: "🇮🇳", aliases: ["indian", "bharat", "aadhaar", "pan card", "exam form"] },
  { slug: "schengen-visa", country: "Schengen", document: "Visa", sizeLabel: "35 × 45 mm", flag: "🇪🇺", aliases: ["europe", "eu", "european", "visa"] },
  { slug: "china-visa", country: "China", document: "Visa", sizeLabel: "33 × 48 mm", flag: "🇨🇳", aliases: ["chinese", "visa"] },
  { slug: "japan", country: "Japan", document: "Passport", sizeLabel: "35 × 45 mm, no border", flag: "🇯🇵", aliases: ["japanese"] },
  { slug: "south-korea", country: "South Korea", document: "Passport", sizeLabel: "35 × 45 mm (3.5 × 4.5 cm)", flag: "🇰🇷", aliases: ["korea", "korean"] },
  { slug: "brazil", country: "Brazil", document: "Passport", sizeLabel: "50 × 70 mm (5 × 7 cm)", flag: "🇧🇷", aliases: ["brazilian", "brasil"] },
  { slug: "south-africa", country: "South Africa", document: "Passport", sizeLabel: "35 × 45 mm", flag: "🇿🇦", aliases: ["south african"] },
  { slug: "netherlands", country: "Netherlands", document: "Passport", sizeLabel: "35 × 45 mm", flag: "🇳🇱", aliases: ["dutch", "holland"] },
  { slug: "spain", country: "Spain", document: "Passport & DNI", sizeLabel: "26 × 32 mm", flag: "🇪🇸", aliases: ["spanish", "dni", "espana"] },
  { slug: "italy", country: "Italy", document: "Passport", sizeLabel: "35 × 45 mm", flag: "🇮🇹", aliases: ["italian", "italia"] },
  { slug: "ireland-visa", country: "Ireland", document: "Visa", sizeLabel: "35 × 45 mm (official range 35–38 × 45–50 mm)", flag: "🇮🇪", aliases: ["irish", "eire", "visa"] },
];

export interface ContentSearchEntry {
  slug: string;
  title: string;
  aliases: string[];
}

/** Editorial guides — mirrors editorialGuides in toolsData.ts (slug + title). */
export const guideSearchIndex: ContentSearchEntry[] = [
  { slug: "how-to-create-a-qr-code-for-upi-payments", title: "How to Create a QR Code for UPI Payments — Get Paid on PhonePe, GPay and Paytm", aliases: ["upi", "qr", "phonepe", "gpay", "paytm", "payment"] },
  { slug: "how-to-remove-background-for-passport-photo", title: "How to Remove Background for a Passport Photo — Clean White Background in Minutes", aliases: ["passport", "white background", "background remover"] },
  { slug: "how-to-convert-jpg-to-pdf-for-exam-forms", title: "How to Convert JPG to PDF for Exam Forms and College Admission — Free and Fast", aliases: ["jpg to pdf", "exam form", "admission"] },
  { slug: "how-to-resize-photo-for-aadhaar-pan-and-exam-forms", title: "How to Resize a Photo for Aadhaar, PAN and Exam Forms — Exact Sizes for 2026", aliases: ["aadhaar", "pan", "exam form", "resize photo"] },
  { slug: "how-to-compress-pdf-online-for-free", title: "How to Compress PDF Online for Free — Reduce PDF Size Without Losing Quality", aliases: ["compress pdf", "reduce pdf"] },
  { slug: "how-to-optimize-images-for-web", title: "How to Optimize Images for Web — A Complete 2026 Guide", aliases: ["optimize images", "web", "seo"] },
  { slug: "importance-of-secure-password-generation", title: "The Importance of Secure Password Generation in 2026", aliases: ["password", "security", "secure password"] },
  { slug: "why-pdf-to-jpg-conversion-is-essential-for-students", title: "Why PDF to JPG Conversion Is Essential for Students", aliases: ["pdf to jpg", "students"] },
];

/** Comparisons — mirrors comparisonsData in toolsData.ts (slug + title). */
export const compareSearchIndex: ContentSearchEntry[] = [
  { slug: "png-vs-jpg", title: "PNG vs JPG – Which Image Format Should You Use?", aliases: ["png", "jpg", "jpeg", "image format"] },
  { slug: "image-compressor-vs-image-resizer", title: "Image Compressor vs Image Resizer – What's the Difference?", aliases: ["compressor", "resizer", "compress vs resize"] },
  { slug: "best-free-image-converter-tools", title: "Best Free Image Converter Tools in 2025", aliases: ["image converter", "best tools"] },
  { slug: "background-remover-vs-image-compressor", title: "Background Remover vs Image Compressor – When to Use Which?", aliases: ["background remover", "compressor"] },
  { slug: "text-to-speech-vs-word-counter", title: "Text to Speech vs Word Counter – Complementary Writing Tools", aliases: ["text to speech", "word counter", "tts"] },
  { slug: "qr-code-generator-vs-url-shortener", title: "QR Code Generator vs URL Shortener – Which to Use?", aliases: ["qr code", "url shortener"] },
];
