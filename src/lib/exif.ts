// Manual, dependency-free image metadata parser (JPEG APP1/TIFF, PNG chunks,
// WebP chunks). Pure functions over an ArrayBuffer so they can be unit-tested
// outside the browser. GPS coordinates are deliberately never read into the
// report — only their presence is reported.

export interface MetadataField {
  label: string;
  value: string;
}

export interface MetadataReport {
  format: "jpeg" | "png" | "webp" | "unknown";
  hasExif: boolean;
  hasXmp: boolean;
  hasTextChunks: boolean;
  hasGps: boolean;
  hasComment: boolean;
  hasIptc: boolean;
  /** Display-safe fields (camera, dates, software…). Never GPS coordinates. */
  fields: MetadataField[];
  /** Human-readable list of metadata segments found, e.g. "EXIF (APP1)". */
  segments: string[];
  parseError?: string;
}

const emptyReport = (format: MetadataReport["format"]): MetadataReport => ({
  format,
  hasExif: false,
  hasXmp: false,
  hasTextChunks: false,
  hasGps: false,
  hasComment: false,
  hasIptc: false,
  fields: [],
  segments: [],
});

export const hasAnyMetadata = (r: MetadataReport): boolean =>
  r.hasExif || r.hasXmp || r.hasTextChunks || r.hasGps || r.hasComment || r.hasIptc;

// ---------- TIFF (the structure inside EXIF) ----------

const TYPE_SIZES: Record<number, number> = {
  1: 1, 2: 1, 3: 2, 4: 4, 5: 8, 6: 1, 7: 1, 8: 2, 9: 4, 10: 8, 11: 4, 12: 8,
};

interface TiffReader {
  view: DataView;
  base: number; // offset of TIFF header within the buffer
  little: boolean;
  length: number;
}

const u16 = (t: TiffReader, off: number) => t.view.getUint16(t.base + off, t.little);
const u32 = (t: TiffReader, off: number) => t.view.getUint32(t.base + off, t.little);
const inBounds = (t: TiffReader, off: number, size: number) =>
  off >= 0 && size >= 0 && t.base + off + size <= t.length;

function readAscii(t: TiffReader, off: number, count: number): string {
  let out = "";
  for (let i = 0; i < count && inBounds(t, off + i, 1); i++) {
    const code = t.view.getUint8(t.base + off + i);
    if (code === 0) break;
    out += String.fromCharCode(code);
  }
  return out.trim();
}

function readRational(t: TiffReader, off: number): number | null {
  if (!inBounds(t, off, 8)) return null;
  const num = u32(t, off);
  const den = u32(t, off + 4);
  return den === 0 ? null : num / den;
}

interface IfdEntry {
  tag: number;
  type: number;
  count: number;
  valueOff: number; // offset (from TIFF base) where the value lives
}

function readIfd(t: TiffReader, ifdOff: number): IfdEntry[] {
  if (!inBounds(t, ifdOff, 2)) return [];
  const count = u16(t, ifdOff);
  if (count > 512) return []; // sanity guard against corrupt files
  const entries: IfdEntry[] = [];
  for (let i = 0; i < count; i++) {
    const entryOff = ifdOff + 2 + i * 12;
    if (!inBounds(t, entryOff, 12)) break;
    const tag = u16(t, entryOff);
    const type = u16(t, entryOff + 2);
    const valueCount = u32(t, entryOff + 4);
    const totalSize = (TYPE_SIZES[type] ?? 1) * valueCount;
    // Values of 4 bytes or fewer are stored inline in the entry itself.
    const valueOff = totalSize <= 4 ? entryOff + 8 : u32(t, entryOff + 8);
    entries.push({ tag, type, count: valueCount, valueOff });
  }
  return entries;
}

const entryAscii = (t: TiffReader, e: IfdEntry) =>
  e.type === 2 ? readAscii(t, e.valueOff, e.count) : "";
const entryShort = (t: TiffReader, e: IfdEntry) =>
  inBounds(t, e.valueOff, 2) ? u16(t, e.valueOff) : null;
const entryLong = (t: TiffReader, e: IfdEntry) =>
  inBounds(t, e.valueOff, 4) ? u32(t, e.valueOff) : null;

function parseTiff(view: DataView, base: number, report: MetadataReport): void {
  if (base + 8 > view.byteLength) return;
  const byteOrder = view.getUint16(base, false);
  const little = byteOrder === 0x4949; // "II"
  if (!little && byteOrder !== 0x4d4d) return; // not "MM" either
  const t: TiffReader = { view, base, little, length: view.byteLength };
  if (u16(t, 2) !== 42) return;
  const ifd0Off = u32(t, 4);

  const addField = (label: string, value: string) => {
    if (value && !report.fields.some((f) => f.label === label)) {
      report.fields.push({ label, value });
    }
  };

  let exifIfdOff: number | null = null;
  let gpsIfdOff: number | null = null;

  for (const e of readIfd(t, ifd0Off)) {
    switch (e.tag) {
      case 0x010f: addField("Camera make", entryAscii(t, e)); break;
      case 0x0110: addField("Camera model", entryAscii(t, e)); break;
      case 0x0112: {
        const v = entryShort(t, e);
        if (v !== null && v !== 1) addField("Orientation", String(v));
        break;
      }
      case 0x0131: addField("Software", entryAscii(t, e)); break;
      case 0x0132: addField("Date / time", entryAscii(t, e)); break;
      case 0x013b: addField("Artist", entryAscii(t, e)); break;
      case 0x8769: exifIfdOff = entryLong(t, e); break;
      case 0x8825: gpsIfdOff = entryLong(t, e); break;
    }
  }

  if (exifIfdOff !== null) {
    for (const e of readIfd(t, exifIfdOff)) {
      switch (e.tag) {
        case 0x9003: addField("Date taken", entryAscii(t, e)); break;
        case 0x9004: addField("Date digitised", entryAscii(t, e)); break;
        case 0xa434: addField("Lens", entryAscii(t, e)); break;
        case 0x829a: {
          const v = readRational(t, e.valueOff);
          if (v && v > 0) addField("Exposure", v >= 1 ? `${v}s` : `1/${Math.round(1 / v)}s`);
          break;
        }
        case 0x829d: {
          const v = readRational(t, e.valueOff);
          if (v) addField("Aperture", `f/${v.toFixed(1)}`);
          break;
        }
        case 0x8827: {
          const v = entryShort(t, e);
          if (v !== null) addField("ISO", String(v));
          break;
        }
        case 0x920a: {
          const v = readRational(t, e.valueOff);
          if (v) addField("Focal length", `${Math.round(v)}mm`);
          break;
        }
      }
    }
  }

  if (gpsIfdOff !== null) {
    // Presence only — coordinate values are never read or displayed.
    const gpsEntries = readIfd(t, gpsIfdOff);
    if (gpsEntries.length > 0) {
      report.hasGps = true;
      addField("GPS location", "Present (coordinates hidden here)");
    }
  }
}

// ---------- JPEG ----------

function parseJpeg(view: DataView): MetadataReport {
  const report = emptyReport("jpeg");
  let off = 2; // skip SOI
  while (off + 4 <= view.byteLength) {
    if (view.getUint8(off) !== 0xff) break;
    let marker = view.getUint8(off + 1);
    // Skip padding 0xFF bytes
    while (marker === 0xff && off + 2 < view.byteLength) {
      off++;
      marker = view.getUint8(off + 1);
    }
    if (marker === 0xda || marker === 0xd9) break; // SOS / EOI: metadata ends
    if (marker >= 0xd0 && marker <= 0xd7) { off += 2; continue; } // RSTn, no length
    const segLen = view.getUint16(off + 2, false);
    if (segLen < 2 || off + 2 + segLen > view.byteLength + 2) break;
    const dataOff = off + 4;
    const dataLen = segLen - 2;

    const startsWith = (s: string) => {
      if (dataLen < s.length) return false;
      for (let i = 0; i < s.length; i++) {
        if (view.getUint8(dataOff + i) !== s.charCodeAt(i)) return false;
      }
      return true;
    };

    if (marker === 0xe1 && startsWith("Exif\0\0")) {
      report.hasExif = true;
      report.segments.push("EXIF (APP1)");
      parseTiff(view, dataOff + 6, report);
    } else if (marker === 0xe1 && startsWith("http://ns.adobe.com/xap/1.0/\0")) {
      report.hasXmp = true;
      report.segments.push("XMP (APP1)");
    } else if (marker === 0xed && startsWith("Photoshop 3.0\0")) {
      report.hasIptc = true;
      report.segments.push("Photoshop IRB / IPTC (APP13)");
    } else if (marker === 0xfe) {
      report.hasComment = true;
      report.segments.push("JPEG comment (COM)");
      let text = "";
      for (let i = 0; i < Math.min(dataLen, 80); i++) {
        const code = view.getUint8(dataOff + i);
        if (code === 0) break;
        text += String.fromCharCode(code);
      }
      if (text.trim()) report.fields.push({ label: "Comment", value: text.trim() });
    }
    off += 2 + segLen;
  }
  return report;
}

// ---------- PNG ----------

function parsePng(view: DataView): MetadataReport {
  const report = emptyReport("png");
  let off = 8; // skip signature
  while (off + 12 <= view.byteLength) {
    const len = view.getUint32(off, false);
    const type = String.fromCharCode(
      view.getUint8(off + 4), view.getUint8(off + 5),
      view.getUint8(off + 6), view.getUint8(off + 7),
    );
    const dataOff = off + 8;
    if (dataOff + len > view.byteLength) break;

    if (type === "eXIf") {
      report.hasExif = true;
      report.segments.push("EXIF (eXIf chunk)");
      parseTiff(view, dataOff, report);
    } else if (type === "tEXt" || type === "iTXt" || type === "zTXt") {
      report.hasTextChunks = true;
      let keyword = "";
      for (let i = 0; i < Math.min(len, 80); i++) {
        const code = view.getUint8(dataOff + i);
        if (code === 0) break;
        keyword += String.fromCharCode(code);
      }
      report.segments.push(`Text chunk (${type}${keyword ? `: ${keyword}` : ""})`);
      if (/xml:com\.adobe\.xmp/i.test(keyword)) report.hasXmp = true;
    } else if (type === "tIME" && len >= 7) {
      const year = view.getUint16(dataOff, false);
      const month = view.getUint8(dataOff + 2);
      const day = view.getUint8(dataOff + 3);
      report.fields.push({
        label: "Last modified (tIME)",
        value: `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`,
      });
      report.segments.push("Modification time (tIME chunk)");
      report.hasTextChunks = true; // counts as metadata the re-encode drops
    } else if (type === "iCCP") {
      report.segments.push("Colour profile (iCCP chunk)");
    }
    if (type === "IEND") break;
    off = dataOff + len + 4; // data + CRC
  }
  return report;
}

// ---------- WebP ----------

function parseWebp(view: DataView): MetadataReport {
  const report = emptyReport("webp");
  let off = 12; // RIFF + size + WEBP
  while (off + 8 <= view.byteLength) {
    const type = String.fromCharCode(
      view.getUint8(off), view.getUint8(off + 1),
      view.getUint8(off + 2), view.getUint8(off + 3),
    );
    const len = view.getUint32(off + 4, true);
    const dataOff = off + 8;
    if (dataOff + len > view.byteLength) break;

    if (type === "EXIF") {
      report.hasExif = true;
      report.segments.push("EXIF chunk");
      // WebP EXIF payload is a TIFF stream (occasionally with an Exif\0\0 prefix)
      const hasPrefix =
        len > 6 &&
        view.getUint8(dataOff) === 0x45 && view.getUint8(dataOff + 1) === 0x78;
      parseTiff(view, hasPrefix ? dataOff + 6 : dataOff, report);
    } else if (type === "XMP ") {
      report.hasXmp = true;
      report.segments.push("XMP chunk");
    } else if (type === "ICCP") {
      report.segments.push("Colour profile (ICCP chunk)");
    }
    off = dataOff + len + (len % 2); // chunks are padded to even sizes
  }
  return report;
}

// ---------- Entry point ----------

export function parseImageMetadata(buffer: ArrayBuffer): MetadataReport {
  const view = new DataView(buffer);
  try {
    if (buffer.byteLength >= 2 && view.getUint16(0, false) === 0xffd8) {
      return parseJpeg(view);
    }
    if (
      buffer.byteLength >= 8 &&
      view.getUint32(0, false) === 0x89504e47 &&
      view.getUint32(4, false) === 0x0d0a1a0a
    ) {
      return parsePng(view);
    }
    if (
      buffer.byteLength >= 12 &&
      view.getUint32(0, false) === 0x52494646 && // RIFF
      view.getUint32(8, false) === 0x57454250 // WEBP
    ) {
      return parseWebp(view);
    }
  } catch (error) {
    const report = emptyReport("unknown");
    report.parseError =
      error instanceof Error ? error.message : "Could not parse this file's metadata.";
    return report;
  }
  return emptyReport("unknown");
}
