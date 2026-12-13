// Same-origin proxy for the remove-background Supabase edge function.
//
// Why this exists: the deployed edge function (old Lovable-era Supabase
// project, which we cannot redeploy) only sends
// `Access-Control-Allow-Origin: https://toolsflow.lovable.app`, so browsers
// on toolsflow.deepakmahto.me block the direct call — that surfaced as
// "j.clone is not a function" when the client tried to read the fetch
// error's context. Server-to-server calls are not subject to CORS, so the
// browser posts here and we forward the multipart body unchanged.
//
// The anon/publishable key below is public by design (it already ships in
// the browser bundle); access control is the edge function's own rate limit
// plus the origin check and per-IP cap here.

export const config = { api: { bodyParser: false } };

const SUPABASE_URL =
  process.env.SUPABASE_URL || "https://yiqsiyloukbgnuqxmlvv.supabase.co";
const SUPABASE_ANON_KEY =
  process.env.SUPABASE_ANON_KEY ||
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InlpcXNpeWxvdWtiZ251cXhtbHZ2Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjM0NTgzNDcsImV4cCI6MjA3OTAzNDM0N30.399ichu7zGylaEZ9g10HbFVuM6CxECpF1fOHF-tQp5U";

const ALLOWED_ORIGINS = new Set([
  "https://toolsflow.deepakmahto.me",
  "https://toolsflow-ivory.vercel.app",
]);

// Vercel functions cap request bodies at ~4.5MB; the client compresses
// anything over 4MB before uploading.
const MAX_BODY_BYTES = 4.4 * 1024 * 1024;

// Best-effort per-IP cap to protect remove.bg credits (per warm instance).
const hits = new Map<string, { count: number; resetAt: number }>();
const MAX_PER_DAY = 10;

type Req = {
  method?: string;
  headers: Record<string, string | string[] | undefined>;
  on: (event: string, cb: (chunk?: Buffer) => void) => void;
};
type Res = {
  status: (code: number) => Res;
  setHeader: (name: string, value: string) => void;
  send: (body: string) => void;
  json: (body: unknown) => void;
};

export default async function handler(req: Req, res: Res) {
  if (req.method !== "POST") {
    res.status(405).json({ error: "Method not allowed." });
    return;
  }

  const origin = String(req.headers.origin || "");
  const referer = String(req.headers.referer || "");
  const fromSite =
    ALLOWED_ORIGINS.has(origin) ||
    [...ALLOWED_ORIGINS].some((o) => referer.startsWith(o + "/")) ||
    /^https:\/\/toolsflow-[a-z0-9-]+\.vercel\.app$/.test(origin);
  if (!fromSite) {
    res.status(403).json({ error: "Forbidden." });
    return;
  }

  const ip = String(req.headers["x-forwarded-for"] || "unknown").split(",")[0].trim();
  const now = Date.now();
  const entry = hits.get(ip);
  if (entry && now <= entry.resetAt && entry.count >= MAX_PER_DAY) {
    res.status(429).json({ error: "Free limit reached. Try again tomorrow.", rateLimited: true });
    return;
  }
  if (!entry || now > entry.resetAt) hits.set(ip, { count: 1, resetAt: now + 24 * 60 * 60 * 1000 });
  else entry.count++;

  const chunks: Buffer[] = [];
  let size = 0;
  const body = await new Promise<Buffer | null>((resolve) => {
    req.on("data", (chunk?: Buffer) => {
      if (!chunk) return;
      size += chunk.length;
      if (size > MAX_BODY_BYTES) {
        resolve(null);
        return;
      }
      chunks.push(chunk);
    });
    req.on("end", () => resolve(Buffer.concat(chunks)));
    req.on("error", () => resolve(null));
  });
  if (!body) {
    res.status(413).json({ error: "Photo is too large. Use a JPG/PNG under 4MB." });
    return;
  }

  try {
    const upstream = await fetch(`${SUPABASE_URL}/functions/v1/remove-background`, {
      method: "POST",
      headers: {
        apikey: SUPABASE_ANON_KEY,
        Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
        "Content-Type": String(req.headers["content-type"] || "multipart/form-data"),
        // Forward the real client IP so the edge function's own rate
        // limit buckets per user, not per Vercel egress address.
        "x-forwarded-for": ip,
        "user-agent": String(req.headers["user-agent"] || "ToolsFlow"),
      },
      body: new Uint8Array(body),
    });
    const text = await upstream.text();
    res.setHeader("Content-Type", upstream.headers.get("content-type") || "application/json");
    res.setHeader("Cache-Control", "no-store");
    res.status(upstream.status).send(text);
  } catch {
    res.status(502).json({ error: "Background removal service is unreachable. Try again." });
  }
}
