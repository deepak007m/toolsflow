// Official passport / visa photo specifications, verified December 2026.
// Every entry cites the official government source the spec was checked against.
// Do not add a country without an official source URL.

export interface PassportSpec {
  slug: string; // route: /passport-photo/<slug>
  country: string;
  document: string; // e.g. "Passport", "Schengen visa"
  mmW: number;
  mmH: number;
  sizeLabel: string; // e.g. "35 × 45 mm" or "2 × 2 inches (51 × 51 mm)"
  pxW: number; // download pixels (300 DPI print equivalent unless official digital spec)
  pxH: number;
  pixelLabel: string;
  background: string; // e.g. "Plain white or off-white"
  bgHex: string;
  headRule: string; // official head/face size rule in plain words
  headTopPct: number; // guide overlay only
  headHeightPct: number;
  headWidthPct: number;
  fileRule?: string; // official digital file limits, if any
  fileMinKB?: number; // structured limits from fileRule, for the measured spec check
  fileMaxKB?: number;
  sourceUrl: string;
  sourceName: string;
  notes: string; // country-specific guidance, unique copy
}

export const passportSpecs: PassportSpec[] = [
  {
    slug: "united-states", country: "United States", document: "Passport",
    mmW: 50.8, mmH: 50.8, sizeLabel: "2 × 2 inches (51 × 51 mm)", pxW: 600, pxH: 600,
    pixelLabel: "600×600px at 300 DPI print size",
    background: "Plain white or off-white", bgHex: "#ffffff",
    headRule: "Your head (chin to top of head) must measure 25–35 mm (1–1⅜ inches) in the 51 mm photo — roughly half to two-thirds of the height.",
    headTopPct: 12, headHeightPct: 58, headWidthPct: 52,
    fileRule: "Online renewal upload: JPG, PNG or HEIC, 54 KB–10 MB. If the portal rejects the file size, shrink it with our Image Compressor.",
    fileMinKB: 54,
    fileMaxKB: 10240,
    sourceUrl: "https://travel.state.gov/content/travel/en/passports/how-apply/photos.html",
    sourceName: "U.S. Department of State — passport photo requirements",
    notes: "The US square 2×2 inch format is also used for many US visa and Green Card photos, but always confirm the exact document's rules. No glasses, no shadows on the white background, and the photo must be taken within the last 6 months.",
  },
  {
    slug: "united-kingdom", country: "United Kingdom", document: "Passport",
    mmW: 35, mmH: 45, sizeLabel: "35 × 45 mm", pxW: 826, pxH: 1063,
    pixelLabel: "above the official digital minimum of 600×750px",
    background: "Plain light-coloured (printed: cream or light grey)", bgHex: "#e8e8e8",
    headRule: "Crown to chin must measure 29–34 mm in the 45 mm tall photo.",
    headTopPct: 8, headHeightPct: 70, headWidthPct: 62,
    fileRule: "Digital photo file must be 50 KB–10 MB and at least 600×750 pixels.",
    fileMinKB: 50,
    fileMaxKB: 10240,
    sourceUrl: "https://www.gov.uk/photos-for-passports/print",
    sourceName: "GOV.UK — passport photo requirements",
    notes: "UK digital applications check the photo automatically and reject shadows, red-eye and busy backgrounds. A plain cream or light grey wall works best; pure white can fail the contrast check for printed photos.",
  },
  {
    slug: "canada", country: "Canada", document: "Passport",
    mmW: 50, mmH: 70, sizeLabel: "50 × 70 mm (2 × 2¾ inches)", pxW: 1500, pxH: 2100,
    pixelLabel: "within the official online range of 1,200–3,000 × 1,800–4,500px",
    background: "Plain white or light-coloured", bgHex: "#ffffff",
    headRule: "Face height chin to crown must be 31–36 mm printed; for online renewal, chin to crown must be 45–50% of the photo height.",
    headTopPct: 18, headHeightPct: 48, headWidthPct: 48,
    fileRule: "Online renewal: JPEG, 200 KB–5 MB. If your download is under 200 KB, re-export from a higher-resolution original.",
    fileMinKB: 200,
    fileMaxKB: 5120,
    sourceUrl: "https://www.canada.ca/en/immigration-refugees-citizenship/services/canadian-passports/photos.html",
    sourceName: "Government of Canada — passport photo requirements",
    notes: "Canada's 50×70 mm size is larger than the common 35×45 mm — do not reuse a UK/EU photo. Printed Canadian photos also need the photographer's name, address and date on the back, which a home print cannot provide; check whether your application type accepts self-taken photos.",
  },
  {
    slug: "australia", country: "Australia", document: "Passport",
    mmW: 35, mmH: 45, sizeLabel: "35 × 45 mm (official range 35–40 × 45–50 mm)", pxW: 826, pxH: 1063,
    pixelLabel: "print-quality export of the standard 35×45 mm size",
    background: "Plain white or light grey", bgHex: "#ffffff",
    headRule: "Face height chin to crown must be 32–36 mm.",
    headTopPct: 8, headHeightPct: 74, headWidthPct: 64,
    sourceUrl: "https://www.passports.gov.au/PhotoGuidelines",
    sourceName: "Australian Passport Office — photo guidelines",
    notes: "Australia allows a size range (35–40 mm wide, 45–50 mm high); this tool uses the standard 35×45 mm inside that range. The background must contrast clearly with your face and hair.",
  },
  {
    slug: "germany", country: "Germany", document: "Passport",
    mmW: 35, mmH: 45, sizeLabel: "35 × 45 mm", pxW: 826, pxH: 1063,
    pixelLabel: "print-quality export of the 35×45 mm biometric size",
    background: "Plain bright single colour, ideally neutral grey", bgHex: "#e8e8e8",
    headRule: "Biometric rule: face height chin to crown 32–36 mm, about 70–80% of the photo height.",
    headTopPct: 7, headHeightPct: 75, headWidthPct: 64,
    sourceUrl: "https://india.diplo.de/in-en/service/2773642-2773642",
    sourceName: "German Federal Foreign Office — biometric photo requirements",
    notes: "Germany uses the ICAO biometric template: neutral expression, mouth closed, no shadows, neutral grey background preferred. Domestic applications increasingly capture the photo digitally at the office — this maker suits visa and consular applications that still ask for a printed photo.",
  },
  {
    slug: "france", country: "France", document: "Passport",
    mmW: 35, mmH: 45, sizeLabel: "35 × 45 mm", pxW: 826, pxH: 1063,
    pixelLabel: "print-quality export of the 35×45 mm size",
    background: "Plain light colour such as light blue or light grey — white is NOT allowed", bgHex: "#dbeafe",
    headRule: "Face height chin to top of skull (excluding hair) must be 32–36 mm, 70–80% of the photo.",
    headTopPct: 7, headHeightPct: 75, headWidthPct: 64,
    sourceUrl: "https://www.service-public.gouv.fr/particuliers/vosdroits/F10619?lang=en",
    sourceName: "Service-Public.fr — identity photo standards",
    notes: "France is the trap most photo sites miss: a white background is forbidden for French passports and ID cards. Use a light blue or light grey wall. The same standard applies to French visa photos.",
  },
  {
    slug: "new-zealand", country: "New Zealand", document: "Passport",
    mmW: 35, mmH: 45, sizeLabel: "35 × 45 mm", pxW: 1050, pxH: 1350,
    pixelLabel: "within the official digital range of 900–4,500 × 1,200–6,000px (3:4)",
    background: "Plain and light, but NOT white", bgHex: "#e8e8e8",
    headRule: "Head including hair must fill about 80% of the image height, centred, with a clear gap at the sides and top.",
    headTopPct: 6, headHeightPct: 80, headWidthPct: 66,
    fileRule: "Online application: JPG/JPEG, 250 KB–5 MB.",
    fileMinKB: 250,
    fileMaxKB: 5120,
    sourceUrl: "https://www.passports.govt.nz/passport-photos",
    sourceName: "New Zealand Passports — photo requirements",
    notes: "New Zealand rejects pure white backgrounds — use light grey or another pale colour with strong contrast against your face and hair. The head must fill most of the frame, larger than in UK or EU photos.",
  },
  {
    slug: "singapore", country: "Singapore", document: "Passport",
    mmW: 35, mmH: 45, sizeLabel: "35 × 45 mm, no border", pxW: 400, pxH: 514,
    pixelLabel: "official ICA e-Services upload size",
    background: "Plain white (light grey if your hair is white)", bgHex: "#ffffff",
    headRule: "Face height chin to crown must be 25–35 mm in the 45 mm photo.",
    headTopPct: 12, headHeightPct: 66, headWidthPct: 60,
    fileRule: "ICA e-Services upload: JPG, PNG or HEIC, maximum 8 MB, 400×514 pixels.",
    fileMaxKB: 8192,
    sourceUrl: "https://sta.ica.gov.sg/photo-guidelines",
    sourceName: "Singapore ICA — photo guidelines",
    notes: "Singapore's online upload size is exactly 400×514 pixels, which is what this tool exports — no resizing step needed before ICA e-Services. The print sheet gives you 35×45 mm paper copies from the same crop.",
  },
  {
    slug: "india", country: "India", document: "Passport",
    mmW: 50.8, mmH: 50.8, sizeLabel: "2 × 2 inches (51 × 51 mm)", pxW: 600, pxH: 600,
    pixelLabel: "600×600px square export",
    background: "Plain white", bgHex: "#ffffff",
    headRule: "Face should take up about 60–70% of the photograph, full face, head and top of shoulders visible, ears and eyes clear.",
    headTopPct: 10, headHeightPct: 65, headWidthPct: 58,
    fileRule: "Digital uploads are typically JPEG 350×350 to 1000×1000px, 20–100 KB — shrink the download with our Image Compressor if the portal caps size. Inside India, Passport Seva Kendra usually captures your photo live.",
    fileMinKB: 20,
    fileMaxKB: 100,
    sourceUrl: "https://hcigeorgetown.gov.in/pages/Njg3",
    sourceName: "High Commission of India — passport photograph specifications",
    notes: "Indian passport, visa and OCI applications at missions abroad use the square 2×2 inch white-background photo. Inside India, Passport Seva Kendra captures your photo live, and where a printed photo is asked for on paper forms it is 35×45 mm — use our Schengen/UK size for that. Wear dark clothing so you contrast with the white background, and keep ears visible.",
  },
  {
    slug: "schengen-visa", country: "Schengen", document: "Visa",
    mmW: 35, mmH: 45, sizeLabel: "35 × 45 mm", pxW: 826, pxH: 1063,
    pixelLabel: "print-quality export of the ICAO 35×45 mm size",
    background: "Plain light-coloured (light grey or light blue safest; France rejects white)", bgHex: "#e8e8e8",
    headRule: "ICAO biometric rule: face height chin to crown 32–36 mm, 70–80% of the photo height.",
    headTopPct: 7, headHeightPct: 75, headWidthPct: 64,
    sourceUrl: "https://home-affairs.ec.europa.eu/policies/schengen/visa-policy/applying-schengen-visa_en",
    sourceName: "European Commission — applying for a Schengen visa (ICAO photo standard)",
    notes: "One ICAO photo standard covers all 29 Schengen states, including France, Germany, Spain, Italy and the Netherlands. Consulates differ on background shade — light grey is the safest choice, and France explicitly rejects white. Photo must be under 6 months old.",
  },
  {
    slug: "china-visa", country: "China", document: "Visa",
    mmW: 33, mmH: 48, sizeLabel: "33 × 48 mm", pxW: 390, pxH: 567,
    pixelLabel: "33×48 mm at 300 DPI",
    background: "White or close to white, no border", bgHex: "#ffffff",
    headRule: "Full face, bare head, centred with a small space above the head — frame head and shoulders with the guide and confirm exact head measurements on the official photo sheet.",
    headTopPct: 8, headHeightPct: 64, headWidthPct: 56,
    fileRule: "Online COVA upload: JPEG 354×472 to 420×560px, 40–120 KB. Use our Image Resizer/Compressor on the download if the form rejects its size.",
    fileMinKB: 40,
    fileMaxKB: 120,
    sourceUrl: "https://www.visaforchina.cn/SGP4_EN/qianzhengyewu/jichuzhishi/changjianwenti/p2.html",
    sourceName: "Chinese Visa Application Service Center — photo requirements",
    notes: "China's 33×48 mm size is narrower and taller than the European 35×45 mm — a Schengen photo will not fit. Glossy photo paper for prints, taken within the last 6 months, bare head and full face.",
  },
  {
    slug: "japan", country: "Japan", document: "Passport",
    mmW: 35, mmH: 45, sizeLabel: "35 × 45 mm, no border", pxW: 826, pxH: 1063,
    pixelLabel: "print-quality export of the 35×45 mm size",
    background: "Plain, shadow-free — white recommended, pale blue accepted", bgHex: "#ffffff",
    headRule: "Face height chin to crown 34 ± 2 mm (32–36 mm), with about 4 ± 2 mm of space above the head.",
    headTopPct: 9, headHeightPct: 75, headWidthPct: 64,
    fileRule: "Online application via Mynaportal uses its own 600×730px JPG (max 600 KB) crop — this tool covers the standard print/counter size.",
    fileMaxKB: 600,
    sourceUrl: "https://www.mofa.go.jp/mofaj/toko/passport/page24_002222.html",
    sourceName: "Ministry of Foreign Affairs of Japan — passport photo standards",
    notes: "Japan publishes the head size as a target with tolerance (34 ± 2 mm) rather than a wide range, so frame carefully with the guide. No retouching that changes your appearance.",
  },
  {
    slug: "south-korea", country: "South Korea", document: "Passport",
    mmW: 35, mmH: 45, sizeLabel: "35 × 45 mm (3.5 × 4.5 cm)", pxW: 413, pxH: 531,
    pixelLabel: "official recommended online size, 413×531px at 300 DPI",
    background: "Uniform plain white, no border", bgHex: "#ffffff",
    headRule: "Head height crown (excluding hair) to chin must be 32–36 mm (3.2–3.6 cm).",
    headTopPct: 8, headHeightPct: 74, headWidthPct: 64,
    fileRule: "Online reissue: JPG up to 500 KB, 395–431 × 507–550px (413×531 recommended).",
    fileMaxKB: 500,
    sourceUrl: "https://www.passport.go.kr/",
    sourceName: "Republic of Korea Ministry of Foreign Affairs — passport photo guide",
    notes: "Korea explicitly bans removing or replacing the background with editing software — photograph against a genuinely white wall and use this tool only to crop and size. Taken within the last 6 months.",
  },
  {
    slug: "brazil", country: "Brazil", document: "Passport",
    mmW: 50, mmH: 70, sizeLabel: "50 × 70 mm (5 × 7 cm)", pxW: 591, pxH: 827,
    pixelLabel: "50×70 mm at 300 DPI",
    background: "Plain white", bgHex: "#ffffff",
    headRule: "Recent colour photo, face fully identifiable and centred; frame head and shoulders with the guide.",
    headTopPct: 14, headHeightPct: 58, headWidthPct: 52,
    sourceUrl: "https://www.gov.br/pf/pt-br/assuntos/passaporte",
    sourceName: "Polícia Federal (gov.br) — passport photo 5×7 guidance",
    notes: "Inside Brazil the Polícia Federal photographs applicants aged 5 and over at the appointment; the 5×7 cm white-background print is required for children under 5 and at many consulates abroad. Blue backgrounds are rejected.",
  },
  {
    slug: "south-africa", country: "South Africa", document: "Passport",
    mmW: 35, mmH: 45, sizeLabel: "35 × 45 mm", pxW: 826, pxH: 1063,
    pixelLabel: "print-quality export of the 35×45 mm size",
    background: "White (some missions accept light grey or plain cream — check yours)", bgHex: "#ffffff",
    headRule: "Head and shoulders, head to chin 29–34 mm, mouth closed.",
    headTopPct: 10, headHeightPct: 70, headWidthPct: 62,
    sourceUrl: "https://dirco.gov.za/mexico/consular-services/",
    sourceName: "South African Embassy (DIRCO) — passport application photo requirements",
    notes: "Domestic Home Affairs offices capture biometrics live; printed 35×45 mm photos are mainly for missions abroad and offices without live capture. Background shade varies by mission — white is the common requirement, confirm with yours.",
  },
  {
    slug: "netherlands", country: "Netherlands", document: "Passport",
    mmW: 35, mmH: 45, sizeLabel: "35 × 45 mm", pxW: 826, pxH: 1063,
    pixelLabel: "above the official 400 DPI print minimum",
    background: "Plain light grey, light blue or white — one even colour", bgHex: "#e8e8e8",
    headRule: "Face length chin to crown 26–30 mm (age 11+), face width 16–20 mm — a smaller head in frame than most 35×45 mm countries.",
    headTopPct: 16, headHeightPct: 62, headWidthPct: 52,
    sourceUrl: "https://www.government.nl/themes/justice-security-and-defence/identification-documents/requirements-for-photos",
    sourceName: "Government of the Netherlands — requirements for ID photos",
    notes: "The Dutch head-size range (26–30 mm) is noticeably smaller than the ICAO 32–36 mm used by neighbours — zoom out more than you would for a German or French photo. Same photo serves passport, ID card and driving licence.",
  },
  {
    slug: "spain", country: "Spain", document: "Passport & DNI",
    mmW: 26, mmH: 32, sizeLabel: "26 × 32 mm (written 32 × 26 mm, height first)", pxW: 614, pxH: 755,
    pixelLabel: "print-quality export of the 26×32 mm size",
    background: "Uniform plain white", bgHex: "#ffffff",
    headRule: "Full oval of the face clearly visible — eyebrows, eyes, nose, mouth and chin — head uncovered, no dark glasses.",
    headTopPct: 8, headHeightPct: 76, headWidthPct: 68,
    sourceUrl: "https://www.interior.gob.es/opencms/es/servicios-al-ciudadano/tramites-y-gestiones/pasaporte/procedimiento-de-expedicion/",
    sourceName: "Spain Ministry of the Interior — passport issuance procedure",
    notes: "Spain's 26×32 mm photo is one of the smallest in Europe and the same size serves passport and DNI. If you renew your DNI the same day, the passport reuses that image and no photo is needed.",
  },
  {
    slug: "italy", country: "Italy", document: "Passport",
    mmW: 35, mmH: 45, sizeLabel: "35 × 45 mm", pxW: 826, pxH: 1063,
    pixelLabel: "print-quality export of the 35×45 mm ICAO size",
    background: "White (light grey or light blue if your hair is white/fair, for contrast)", bgHex: "#ffffff",
    headRule: "Face from base of chin to forehead must occupy 70–80% of the photo.",
    headTopPct: 10, headHeightPct: 68, headWidthPct: 62,
    sourceUrl: "https://www.esteri.it/it/servizi-opportunita/italiani-all-estero/documenti_di_viaggio/linee-guida-foto-icao/",
    sourceName: "Italian Ministry of Foreign Affairs (esteri.it) — ICAO photo guidelines",
    notes: "Italy follows the ICAO 35×45 mm standard for electronic passports. Some Questura/consulate pages still quote the older 35×40 mm formato tessera — confirm with your issuing office before printing. Recent photo, under 6 months old, on high-quality photo paper.",
  },
  {
    slug: "ireland-visa", country: "Ireland", document: "Visa",
    mmW: 35, mmH: 45, sizeLabel: "35 × 45 mm (official range 35–38 × 45–50 mm)", pxW: 826, pxH: 1063,
    pixelLabel: "print-quality export of the 35×45 mm size inside the official range",
    background: "Plain white or light grey", bgHex: "#ffffff",
    headRule: "Close up of your face and the top of your shoulders, head centred, with your face taking up 70–80% of the photo.",
    headTopPct: 7, headHeightPct: 75, headWidthPct: 64,
    sourceUrl: "https://www.irishimmigration.ie/photograph-rules-for-visa-applications/",
    sourceName: "Irish Immigration Service — photograph rules for visa applications",
    notes: "This is the Irish visa photo, not an Irish passport photo — passport applicants follow the Department of Foreign Affairs photo guidelines instead. A visa application needs two identical colour photos under 6 months old, printed on photographic paper with a white, unglazed reverse. Write your name and visa application/transaction number in block capitals on the back of each photo (ignore the number for a re-entry visa), put them in the same envelope as the form, and do not staple or attach them to it. Neutral expression, mouth closed, eyes open, no hair covering your eyes, and no shadows or glare.",
  },

];

/** When the specs below were last checked against their official sources. */
export const SPEC_LAST_VERIFIED = "December 2026";

export const specBySlug = (slug: string) => passportSpecs.find((s) => s.slug === slug);

/**
 * The exact fill colour used by the optional Auto background mode, derived
 * from the spec: France gets light blue, Germany / New Zealand / Schengen /
 * UK / Netherlands light grey, white-background countries white. Where the
 * official rule forbids white, white is never returned. South Korea bans
 * digitally removing/replacing the background, so Auto is disabled there.
 */
export const autoBackgroundForSpec = (s: PassportSpec) => {
  const whiteForbidden = /white is NOT|NOT white/i.test(s.background);
  const hex = whiteForbidden && s.bgHex.toLowerCase() === "#ffffff" ? "#e8e8e8" : s.bgHex;
  const label =
    hex.toLowerCase() === "#ffffff" ? "white"
    : hex.toLowerCase() === "#dbeafe" ? "light blue"
    : hex.toLowerCase() === "#e8e8e8" ? "light grey"
    : hex;
  return { hex, label, restricted: s.slug === "south-korea" };
};

export const specTitle = (s: PassportSpec) =>
  `${s.country} ${s.document} Photo Maker – Free ${s.sizeLabel} | ToolsFlow`;

export const specDescription = (s: PassportSpec) =>
  autoBackgroundForSpec(s).restricted
    ? `Make a ${s.country} ${s.document.toLowerCase()} photo free: exact ${s.sizeLabel} (${s.pxW}×${s.pxH}px), ${s.background.toLowerCase()} background, print-ready 4×6 sheet. No sign-up, no watermark. Cropping and sizing stay in your browser — nothing is ever uploaded. Note: ${s.country} bans background replacement, so photograph against a real plain wall.`
    : `Make a ${s.country} ${s.document.toLowerCase()} photo free: exact ${s.sizeLabel} (${s.pxW}×${s.pxH}px), ${s.background.toLowerCase()} background, print-ready 4×6 sheet. No sign-up, no watermark. Everything stays in your browser, including optional Auto background — nothing is ever uploaded.`;

export const specFaqs = (s: PassportSpec) => [
  {
    question: `What size is a ${s.country} ${s.document.toLowerCase()} photo?`,
    answer: `The official size is ${s.sizeLabel}. This tool exports exactly ${s.pxW}×${s.pxH} pixels (${s.pixelLabel}), plus a 4×6 inch print sheet with copies at true physical size. Spec verified December 2026 against ${s.sourceName}.`,
  },
  {
    question: `What background does a ${s.country} ${s.document.toLowerCase()} photo need?`,
    answer: autoBackgroundForSpec(s).restricted
      ? `${s.background}. Shoot facing a window against a genuinely plain wall, avoid shadows behind your head, and keep the background even. ${s.country} bans removing or replacing the background with editing software, so Auto background is disabled here — the wall in your photo must be real.`
      : `${s.background}. Shoot facing a window against a plain wall, avoid shadows behind your head, and keep the background even. The optional Auto background mode can replace a non-plain background with ${autoBackgroundForSpec(s).label}, but a real plain wall is always the safest option — see the Auto background question below.`,
  },
  {
    question: `How big should my head be in the photo?`,
    answer: `${s.headRule} Use the dashed oval guide and zoom slider to frame your head, then drag the photo to centre it.`,
  },
  {
    question: `Is this ${s.country} photo maker really free? Is my photo uploaded?`,
    answer: autoBackgroundForSpec(s).restricted
      ? `Yes, free with no sign-up and no watermark — most sites charge around $8 for the same download. Cropping, sizing and the print sheet run entirely in your browser — your photo is never uploaded. Auto background is disabled for ${s.country} because the official guide bans background replacement.`
      : `Yes, free with no sign-up and no watermark — most sites charge around $8 for the same download. Cropping, sizing, the print sheet and even the optional Auto background AI cutout run entirely in your browser — your photo is never uploaded. First use of Auto background downloads the AI model once; after that it is cached and works offline.`,
  },
  {
    question: `Can the tool replace my background automatically?`,
    answer: autoBackgroundForSpec(s).restricted
      ? `Not for ${s.country}: the official guide bans removing or replacing the background with editing software, so Auto background is disabled on this page. Photograph against a genuinely plain ${autoBackgroundForSpec(s).label} wall and use the tool only to crop and size.`
      : `Yes — switch from Original to Auto background and the tool fills the frame with ${autoBackgroundForSpec(s).label}, the colour this spec requires (${s.background}). The AI cutout runs entirely on your device — your photo is never uploaded; first use downloads the model once, then it is cached. Check hair and shoulder edges closely before submitting: cutouts can trim fine hair, and some authorities restrict digitally edited backgrounds or may reject them. Your original photo is always one tap away, and a real plain wall remains the safest background.`,
  },
  {
    question: `How do I print ${s.country} ${s.document.toLowerCase()} photos at home?`,
    answer: `Download the 4×6 print sheet, print it on photo paper at 4×6 inches with scaling set to 100% (not "fit to page"), then cut along the light guide lines. Each copy is exactly ${s.sizeLabel}.`,
  },
];

export const specSteps = (s: PassportSpec) => [
  { step: "Drop your photo", detail: `Add a clear front-facing photo. Everything stays in your browser — nothing is ever uploaded, even with Auto background.` },
  { step: "Frame your head", detail: `Drag to position and zoom until your head fits the dashed guide. ${s.headRule}` },
  { step: "Check the background", detail: autoBackgroundForSpec(s).restricted
      ? `${s.background}. Background replacement is banned for this document, so re-shoot against a plain wall if yours is busy or shadowed.`
      : `${s.background}. If yours is busy or shadowed, re-shoot against a plain wall, or use the optional Auto background mode to fill it with ${autoBackgroundForSpec(s).label} — then check the edges carefully.` },
  { step: "Download", detail: `Get the exact ${s.pxW}×${s.pxH}px JPG for online applications, or the 4×6 print sheet for paper copies — free, no watermark.` },
];
