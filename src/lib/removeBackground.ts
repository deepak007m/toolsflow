import { extractCutoutImage } from "@/lib/passportBackground";

/**
 * AI background removal via the same-origin /api/remove-background proxy
 * (see api/remove-background.ts for why direct Supabase calls fail CORS).
 * Uploads the photo — callers must have explicit user consent first.
 * Returns the cutout as a data URL; throws a user-readable Error.
 */
export async function removeBackgroundAi(upload: Blob, filename = "photo.jpg"): Promise<string> {
  const formData = new FormData();
  formData.append("image_file", upload, filename);

  let res: Response;
  try {
    res = await fetch("/api/remove-background", { method: "POST", body: formData });
  } catch {
    throw new Error("Could not reach the background-removal service. Check your connection and try again.");
  }

  // Parse defensively: error bodies are not guaranteed to be JSON, and
  // reading them must never throw a secondary error that masks the real one.
  const data: unknown = await res.json().catch(() => null);
  if (!res.ok) {
    // Throws the service's own rate-limit/credits message when present.
    extractCutoutImage(data);
    throw new Error(`Background removal failed (${res.status}). Please try again.`);
  }
  return extractCutoutImage(data);
}
