// HEIC/HEIF detection via the ISO-BMFF `ftyp` box brand. Pure function over
// the first bytes of a file so it can be unit-tested outside the browser.

const HEIC_BRANDS = new Set([
  "heic", "heix", "hevc", "hevx", "heim", "heis", "hevm", "hevs",
  "mif1", "mif2", "msf1", "heif",
]);

/**
 * Returns the major brand string if the bytes look like a HEIC/HEIF file,
 * otherwise null. Checks the ftyp major brand and compatible brands.
 */
export function detectHeicBrand(buffer: ArrayBuffer): string | null {
  if (buffer.byteLength < 12) return null;
  const view = new DataView(buffer);
  const boxType = String.fromCharCode(
    view.getUint8(4), view.getUint8(5), view.getUint8(6), view.getUint8(7),
  );
  if (boxType !== "ftyp") return null;
  const boxSize = view.getUint32(0, false);
  const brandAt = (off: number) =>
    off + 4 <= buffer.byteLength
      ? String.fromCharCode(
          view.getUint8(off), view.getUint8(off + 1),
          view.getUint8(off + 2), view.getUint8(off + 3),
        )
      : "";
  const major = brandAt(8);
  if (HEIC_BRANDS.has(major)) return major;
  // Compatible brands follow major brand + minor version (offset 16).
  const end = Math.min(boxSize || buffer.byteLength, buffer.byteLength);
  for (let off = 16; off + 4 <= end; off += 4) {
    const brand = brandAt(off);
    if (HEIC_BRANDS.has(brand)) return brand;
  }
  return null;
}

export const isHeicFileName = (name: string): boolean =>
  /\.(heic|heif)$/i.test(name);
