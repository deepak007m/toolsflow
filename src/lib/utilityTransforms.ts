/**
 * Pure client-side transform helpers powering the ToolsFlow utility tools.
 * Everything here runs in the browser — no network calls, no server round trips.
 */
import CryptoJS from "crypto-js";
import beautify from "js-beautify";

const { js: beautifyJs, css: beautifyCss, html: beautifyHtml } = beautify;

/* ---------------------------------- text --------------------------------- */

export const toUpper = (s: string) => s.toUpperCase();
export const toLower = (s: string) => s.toLowerCase();

export const capitalizeWords = (s: string) =>
  s.replace(/\b([a-zà-ÿ])(\w*)/gi, (_m, a: string, b: string) => a.toUpperCase() + b.toLowerCase());

export const titleCaseSmart = (s: string) => {
  const minor = new Set(["a", "an", "and", "as", "at", "but", "by", "for", "in", "nor", "of", "on", "or", "the", "to", "up", "vs"]);
  const words = s.toLowerCase().split(/(\s+)/);
  return words
    .map((w, i) => {
      if (!w.trim()) return w;
      if (i !== 0 && i !== words.length - 1 && minor.has(w)) return w;
      return w.charAt(0).toUpperCase() + w.slice(1);
    })
    .join("");
};

export const sentenceCase = (s: string) =>
  s.toLowerCase().replace(/(^\s*\w|[.!?]\s+\w)/g, (c) => c.toUpperCase());

const lines = (s: string) => s.split(/\r?\n/).filter((l) => l.trim() !== "");

export const reverseList = (s: string) => lines(s).reverse().join("\n");

export const randomizeList = (s: string) => {
  const arr = lines(s);
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr.join("\n");
};

export const sortList = (s: string) => lines(s).sort((a, b) => a.localeCompare(b)).join("\n");
export const dedupeList = (s: string) => Array.from(new Set(lines(s))).join("\n");
export const reverseText = (s: string) => Array.from(s).reverse().join("");

export const repeatText = (s: string, times = 5, separator = "\n") =>
  Array.from({ length: Math.max(1, Math.min(1000, Math.floor(times))) }, () => s).join(separator);

export const textToBinary = (s: string) =>
  Array.from(new TextEncoder().encode(s))
    .map((b) => b.toString(2).padStart(8, "0"))
    .join(" ");

export const binaryToText = (s: string) => {
  const bits = s.replace(/[^01]/g, "");
  if (!bits.length || bits.length % 8 !== 0) throw new Error("Binary input must be a multiple of 8 bits.");
  const bytes = new Uint8Array(bits.length / 8);
  for (let i = 0; i < bytes.length; i++) bytes[i] = parseInt(bits.slice(i * 8, i * 8 + 8), 2);
  return new TextDecoder().decode(bytes);
};

export const textToAscii = (s: string) => Array.from(s).map((c) => c.codePointAt(0)).join(" ");

export const asciiToText = (s: string) => {
  const codes = s.split(/[^0-9]+/).filter(Boolean).map(Number);
  if (!codes.length) throw new Error("Enter space or comma separated character codes.");
  return codes.map((c) => String.fromCodePoint(c)).join("");
};

export const textToHex = (s: string) =>
  Array.from(new TextEncoder().encode(s)).map((b) => b.toString(16).padStart(2, "0")).join(" ");

export const hexToText = (s: string) => {
  const hex = s.replace(/[^0-9a-f]/gi, "");
  if (!hex.length || hex.length % 2 !== 0) throw new Error("Hex input must have an even number of digits.");
  const bytes = new Uint8Array(hex.length / 2);
  for (let i = 0; i < bytes.length; i++) bytes[i] = parseInt(hex.substr(i * 2, 2), 16);
  return new TextDecoder().decode(bytes);
};

export const ipToBinary = (s: string) =>
  lines(s)
    .map((ip) => {
      const parts = ip.trim().split(".");
      if (parts.length !== 4 || parts.some((p) => !/^\d+$/.test(p) || Number(p) > 255))
        throw new Error(`"${ip}" is not a valid IPv4 address.`);
      return `${ip.trim()} → ${parts.map((p) => Number(p).toString(2).padStart(8, "0")).join(".")}`;
    })
    .join("\n");

const escapeHtml = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

export const bionicReading = (s: string, fixation = 0.45) =>
  escapeHtml(s)
    .split(/\n/)
    .map((line) =>
      line.replace(/[\p{L}\p{N}'’-]+/gu, (w) => {
        const cut = Math.max(1, Math.round(w.length * fixation));
        return `<b>${w.slice(0, cut)}</b>${w.slice(cut)}`;
      }),
    )
    .join("<br/>");

const ONES = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen"];
const TENS = ["", "", "twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety"];

const below1000 = (n: number): string => {
  if (n < 20) return ONES[n];
  if (n < 100) return TENS[Math.floor(n / 10)] + (n % 10 ? `-${ONES[n % 10]}` : "");
  return `${ONES[Math.floor(n / 100)]} hundred${n % 100 ? ` ${below1000(n % 100)}` : ""}`;
};

export const numberToWords = (input: string, system: "international" | "indian" = "international"): string =>
  lines(input.trim() || "0")
    .map((raw) => {
      const cleaned = raw.replace(/[, ]/g, "");
      if (!/^-?\d+(\.\d+)?$/.test(cleaned)) throw new Error(`"${raw}" is not a valid number.`);
      const negative = cleaned.startsWith("-");
      const [intPart, decPart] = cleaned.replace("-", "").split(".");
      let n = Number(intPart);
      if (!Number.isSafeInteger(n)) throw new Error("Number is too large to convert accurately.");
      let words = "";
      if (n === 0) words = "zero";
      else if (system === "indian") {
        const groups: [number, string][] = [[10000000, "crore"], [100000, "lakh"], [1000, "thousand"]];
        const parts: string[] = [];
        for (const [value, label] of groups) {
          if (n >= value) {
            parts.push(`${below1000(Math.floor(n / value))} ${label}`);
            n %= value;
          }
        }
        if (n) parts.push(below1000(n));
        words = parts.join(" ");
      } else {
        const groups: [number, string][] = [[1e12, "trillion"], [1e9, "billion"], [1e6, "million"], [1e3, "thousand"]];
        const parts: string[] = [];
        for (const [value, label] of groups) {
          if (n >= value) {
            parts.push(`${below1000(Math.floor(n / value))} ${label}`);
            n %= value;
          }
        }
        if (n) parts.push(below1000(n));
        words = parts.join(" ");
      }
      const decimals = decPart ? ` point ${Array.from(decPart).map((d) => ONES[Number(d)]).join(" ")}` : "";
      return `${raw.trim()} = ${negative ? "minus " : ""}${words}${decimals}`;
    })
    .join("\n");

/* ------------------------------- Krutidev ------------------------------- */
// Legacy Kruti Dev 010 <-> Unicode (Devanagari) mapping for the most common glyphs.
const KRUTI_PAIRS: [string, string][] = [
  ["क्ष", "{"], ["त्र", "=+"], ["ज्ञ", "K"], ["श्र", "J"],
  ["क", "d"], ["ख", "[k"], ["ग", "x"], ["घ", "?k"], ["ङ", "Ä"],
  ["च", "p"], ["छ", "N"], ["ज", "t"], ["झ", ">"], ["ञ", "¥"],
  ["ट", "V"], ["ठ", "B"], ["ड", "M"], ["ढ", "<"], ["ण", ".k"],
  ["त", "r"], ["थ", "Fk"], ["द", "n"], ["ध", "/"], ["न", "u"],
  ["प", "i"], ["फ", "Q"], ["ब", "c"], ["भ", "Hk"], ["म", "e"],
  ["य", ";"], ["र", "j"], ["ल", "y"], ["व", "o"],
  ["श", "'k"], ["ष", '"k'], ["स", "l"], ["ह", "g"],
  ["ॉ", "‚"], ["ो", "ks"], ["ौ", "kS"], ["ा", "k"], ["ी", "h"],
  ["ु", "q"], ["ू", "w"], ["ृ", "`"], ["े", "s"], ["ै", "S"],
  ["ं", "a"], ["ँ", "¡"], ["ः", "%"], ["्", "~"],
  ["अ", "v"], ["आ", "vk"], ["इ", "b"], ["ई", "bZ"], ["उ", "m"], ["ऊ", "Å"],
  ["ऐ", ",s"], ["ए", ","], ["ओ", "vks"], ["औ", "vkS"],
  ["०", "0"], ["१", "1"], ["२", "2"], ["३", "3"], ["४", "4"],
  ["५", "5"], ["६", "6"], ["७", "7"], ["८", "8"], ["९", "9"],
  ["।", "A"],
];


export const unicodeToKrutidev = (input: string): string => {
  // "ि" appears before its consonant in Unicode logic but after it in Kruti Dev.
  let s = input.replace(/([\u0915-\u0939])\u093F/g, "f$1");
  for (const [uni, kruti] of KRUTI_PAIRS) s = s.split(uni).join(kruti);
  s = s.replace(/\u093F/g, "f");
  return s;
};

export const krutidevToUnicode = (input: string): string => {
  let s = input;
  const sorted = [...KRUTI_PAIRS].filter(([, k]) => k).sort((a, b) => b[1].length - a[1].length);
  for (const [uni, kruti] of sorted) s = s.split(kruti).join(uni);
  // move the "f" (short i) back in front of its consonant as a Unicode matra
  s = s.replace(/f([\u0915-\u0939])/g, "$1\u093F");
  return s;
};

/* ------------------------------- generators ------------------------------ */

const rand = (max: number) => {
  const buf = new Uint32Array(1);
  crypto.getRandomValues(buf);
  return buf[0] % max;
};

export const randomIps = (count = 10, version: "ipv4" | "ipv6" = "ipv4") =>
  Array.from({ length: Math.max(1, Math.min(500, count)) }, () =>
    version === "ipv4"
      ? Array.from({ length: 4 }, () => rand(256)).join(".")
      : Array.from({ length: 8 }, () => rand(65536).toString(16).padStart(4, "0")).join(":"),
  ).join("\n");

const OBJECT_POOL = ["umbrella", "notebook", "lantern", "bicycle", "teapot", "compass", "guitar", "mirror", "backpack", "candle", "puzzle", "telescope", "kettle", "sketchbook", "hammock", "postcard", "wristwatch", "toolbox", "seashell", "keyboard", "violin", "thermos", "passport", "skateboard", "flashlight", "typewriter", "chessboard", "binoculars", "wallet", "sunglasses", "paintbrush", "microphone", "envelope", "jigsaw", "camera", "raincoat", "globe", "stopwatch", "sleeping bag", "birdhouse"];

export const randomObjects = (count = 5) =>
  Array.from({ length: Math.max(1, Math.min(100, count)) }, () => OBJECT_POOL[rand(OBJECT_POOL.length)]).join("\n");

const luhnCheckDigit = (partial: string) => {
  let sum = 0;
  let double = true;
  for (let i = partial.length - 1; i >= 0; i--) {
    let d = Number(partial[i]);
    if (double) {
      d *= 2;
      if (d > 9) d -= 9;
    }
    sum += d;
    double = !double;
  }
  return (10 - (sum % 10)) % 10;
};

const CARD_PREFIXES: Record<string, { prefix: string; length: number }> = {
  visa: { prefix: "4", length: 16 },
  mastercard: { prefix: "51", length: 16 },
  amex: { prefix: "37", length: 15 },
  discover: { prefix: "6011", length: 16 },
};

export const fakeCards = (count = 5, brand: keyof typeof CARD_PREFIXES | string = "visa") => {
  const spec = CARD_PREFIXES[brand] ?? CARD_PREFIXES.visa;
  return Array.from({ length: Math.max(1, Math.min(100, count)) }, () => {
    let body = spec.prefix;
    while (body.length < spec.length - 1) body += rand(10);
    const number = body + luhnCheckDigit(body);
    const month = String(1 + rand(12)).padStart(2, "0");
    const year = String(new Date().getFullYear() + 1 + rand(5)).slice(2);
    const cvv = String(rand(spec.length === 15 ? 10000 : 1000)).padStart(spec.length === 15 ? 4 : 3, "0");
    return `${number}  |  exp ${month}/${year}  |  cvv ${cvv}  (test data only)`;
  }).join("\n");
};

/* --------------------------- hashes & encryption -------------------------- */

export const hash = (algo: "MD5" | "SHA1" | "SHA256" | "SHA384" | "SHA512" | "RIPEMD160", input: string) => {
  if (!input) throw new Error("Enter some text to hash.");
  switch (algo) {
    case "MD5": return CryptoJS.MD5(input).toString();
    case "SHA1": return CryptoJS.SHA1(input).toString();
    case "SHA256": return CryptoJS.SHA256(input).toString();
    case "SHA384": return CryptoJS.SHA384(input).toString();
    case "SHA512": return CryptoJS.SHA512(input).toString();
    case "RIPEMD160": return CryptoJS.RIPEMD160(input).toString();
  }
};

export const aesEncrypt = (text: string, key: string) => {
  if (!key) throw new Error("A secret key is required.");
  return CryptoJS.AES.encrypt(text, key).toString();
};

export const aesDecrypt = (cipher: string, key: string) => {
  if (!key) throw new Error("A secret key is required.");
  const out = CryptoJS.AES.decrypt(cipher.trim(), key).toString(CryptoJS.enc.Utf8);
  if (!out) throw new Error("Decryption failed — check the ciphertext and secret key.");
  return out;
};

export const desEncrypt = (text: string, key: string) => {
  if (!key) throw new Error("A secret key is required.");
  return CryptoJS.TripleDES.encrypt(text, key).toString();
};

export const desDecrypt = (cipher: string, key: string) => {
  if (!key) throw new Error("A secret key is required.");
  const out = CryptoJS.TripleDES.decrypt(cipher.trim(), key).toString(CryptoJS.enc.Utf8);
  if (!out) throw new Error("Decryption failed — check the ciphertext and secret key.");
  return out;
};

export const urlEncode = (s: string) => encodeURIComponent(s);
export const urlDecode = (s: string) => {
  try {
    return decodeURIComponent(s.trim());
  } catch {
    throw new Error("That is not a valid percent-encoded string.");
  }
};

const HTML_ENTITIES: [string, string][] = [
  ["&", "&amp;"], ["<", "&lt;"], [">", "&gt;"], ['"', "&quot;"], ["'", "&#39;"],
];

export const htmlEncode = (s: string) => HTML_ENTITIES.reduce((acc, [c, e]) => acc.split(c).join(e), s);
export const htmlDecode = (s: string) =>
  [...HTML_ENTITIES].reverse().reduce((acc, [c, e]) => acc.split(e).join(c), s).replace(/&nbsp;/g, " ");

/* ------------------------------- web / code ------------------------------- */

export const beautifyJavascript = (s: string) => beautifyJs(s, { indent_size: 2, space_in_empty_paren: true });
export const minifyJavascriptish = (s: string) =>
  s.replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s+|\s+$/gm, "").replace(/\n+/g, "\n");
export const beautifyStylesheet = (s: string) => beautifyCss(s, { indent_size: 2 });
export const beautifyMarkup = (s: string) => beautifyHtml(s, { indent_size: 2, wrap_line_length: 120 });

export const jsonBeautify = (s: string) => JSON.stringify(parseJson(s), null, 2);
export const jsonMinify = (s: string) => JSON.stringify(parseJson(s));

function parseJson(s: string): unknown {
  try {
    return JSON.parse(s);
  } catch (e) {
    throw new Error(`Invalid JSON: ${(e as Error).message}`);
  }
}

const xmlEscape = (v: string) => v.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

const toXml = (value: unknown, nodeName: string, depth = 1): string => {
  const pad = "  ".repeat(depth);
  if (Array.isArray(value)) return value.map((v) => toXml(v, singular(nodeName), depth)).join("\n");
  if (value && typeof value === "object")
    return `${pad}<${nodeName}>\n${Object.entries(value as Record<string, unknown>)
      .map(([k, v]) => toXml(v, sanitizeTag(k), depth + 1))
      .join("\n")}\n${pad}</${nodeName}>`;
  return `${pad}<${nodeName}>${xmlEscape(String(value ?? ""))}</${nodeName}>`;
};

const sanitizeTag = (k: string) => k.replace(/[^\w.-]/g, "_").replace(/^(\d)/, "_$1");
const singular = (k: string) => (k.endsWith("s") ? k.slice(0, -1) : `${k}_item`);

export const jsonToXml = (s: string) => {
  const data = parseJson(s);
  return `<?xml version="1.0" encoding="UTF-8"?>\n<root>\n${Object.entries(
    (typeof data === "object" && data !== null && !Array.isArray(data) ? data : { item: data }) as Record<string, unknown>,
  )
    .map(([k, v]) => toXml(v, sanitizeTag(k), 1))
    .join("\n")}\n</root>`;
};

/* --------------------------------- colors -------------------------------- */

export const hexToRgb = (input: string) =>
  lines(input)
    .map((raw) => {
      const hex = raw.trim().replace("#", "");
      const full = hex.length === 3 ? hex.split("").map((c) => c + c).join("") : hex;
      if (!/^[0-9a-f]{6}$/i.test(full)) throw new Error(`"${raw}" is not a valid HEX colour.`);
      const [r, g, b] = [0, 2, 4].map((i) => parseInt(full.substr(i, 2), 16));
      return `#${full.toUpperCase()} → rgb(${r}, ${g}, ${b})  |  hsl(${rgbToHslString(r, g, b)})`;
    })
    .join("\n");

export const rgbToHex = (input: string) =>
  lines(input)
    .map((raw) => {
      const nums = raw.match(/\d+/g)?.map(Number) ?? [];
      if (nums.length < 3 || nums.slice(0, 3).some((n) => n > 255))
        throw new Error(`"${raw}" is not a valid RGB colour.`);
      const [r, g, b] = nums;
      const hex = `#${[r, g, b].map((n) => n.toString(16).padStart(2, "0")).join("").toUpperCase()}`;
      return `rgb(${r}, ${g}, ${b}) → ${hex}  |  hsl(${rgbToHslString(r, g, b)})`;
    })
    .join("\n");

function rgbToHslString(r: number, g: number, b: number) {
  const rr = r / 255, gg = g / 255, bb = b / 255;
  const max = Math.max(rr, gg, bb), min = Math.min(rr, gg, bb);
  const l = (max + min) / 2;
  let h = 0, s = 0;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    if (max === rr) h = ((gg - bb) / d + (gg < bb ? 6 : 0));
    else if (max === gg) h = (bb - rr) / d + 2;
    else h = (rr - gg) / d + 4;
    h /= 6;
  }
  return `${Math.round(h * 360)}, ${Math.round(s * 100)}%, ${Math.round(l * 100)}%`;
}

/* ------------------------------ doc generators ---------------------------- */

export const privacyPolicyTemplate = (site = "Your Website", email = "contact@example.com") =>
  `Privacy Policy for ${site}
Last updated: ${new Date().toISOString().slice(0, 10)}

1. Information We Collect
${site} collects only the information needed to operate the website. This may include anonymous usage analytics (pages visited, browser type, approximate region) and any details you voluntarily submit through a contact form.

2. How We Use Information
We use collected information to keep the service running, diagnose technical problems, measure which pages are useful, and reply to enquiries. We never sell personal information.

3. Cookies and Advertising
${site} may use cookies for essential functionality, analytics, and advertising. Third-party vendors, including Google, may use cookies to serve ads based on prior visits. You can opt out of personalised advertising in your Google Ads Settings or disable cookies in your browser.

4. Data Retention and Security
Data is retained only as long as necessary for the purposes described above and is protected with industry-standard safeguards.

5. Your Rights
Depending on your location you may request access to, correction of, or deletion of your personal data. Contact ${email} to make a request.

6. Children's Privacy
${site} is not directed to children under 13 and we do not knowingly collect their data.

7. Changes to This Policy
We may update this policy from time to time. Material changes will be reflected by the "last updated" date above.

8. Contact
Questions about this policy can be sent to ${email}.`;

export const termsTemplate = (site = "Your Website", email = "contact@example.com") =>
  `Terms of Service for ${site}
Last updated: ${new Date().toISOString().slice(0, 10)}

1. Acceptance of Terms
By accessing ${site} you agree to these Terms of Service. If you do not agree, please discontinue use of the site.

2. Use of the Service
You may use ${site} for lawful purposes only. You agree not to disrupt the service, attempt unauthorised access, scrape at abusive rates, or use it to process illegal content.

3. Intellectual Property
All site content, branding, and code are owned by ${site} or its licensors unless stated otherwise. Content you submit remains yours.

4. Disclaimer of Warranties
The service is provided "as is" without warranties of any kind. We do not guarantee uninterrupted availability or that output will be error free.

5. Limitation of Liability
To the maximum extent permitted by law, ${site} is not liable for indirect, incidental, or consequential damages arising from use of the service.

6. Third-Party Links and Services
The site may link to third-party resources. We are not responsible for their content or policies.

7. Changes to the Terms
We may revise these terms; continued use after changes constitutes acceptance.

8. Contact
Questions about these terms can be sent to ${email}.`;
