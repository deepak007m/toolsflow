// Privacy-safe, first-party analytics. No cookies, no fingerprinting, no
// third-party tracker, no personal data. Events are anonymous counts:
// event name + page path + optional country slug + language.
//
// Storage: inserts into the `events` table in Deepak's own Supabase project
// (same project as feedback, anon INSERT-only RLS). Until that table is
// created (see docs/analytics-events.sql) inserts fail silently and counts
// are kept locally in localStorage only — the site never breaks or blocks
// on analytics. Respects Do Not Track.

const SUPABASE_URL =
  import.meta.env.VITE_FEEDBACK_SUPABASE_URL ||
  "https://abfztosghleviopjofvf.supabase.co";
const SUPABASE_KEY =
  import.meta.env.VITE_FEEDBACK_SUPABASE_PUBLISHABLE_KEY ||
  "sb_publishable_jo8Uiv4HNJvHooKFBbxMfA_c5cxHXxh";

export type AnalyticsEvent =
  | "pageview"
  | "passport_download"
  | "passport_redo"
  | "print_sheet_download"
  | "coffee_click"
  | "share_click"
  | "passport_country"
  | "tool_used"
  | "install_prompt_shown"
  | "install_prompt_clicked"
  | "app_installed";

const LOCAL_KEY = "toolsflow:analytics-counts";

function bumpLocal(event: AnalyticsEvent) {
  try {
    const raw = localStorage.getItem(LOCAL_KEY);
    const counts: Record<string, number> = raw ? JSON.parse(raw) : {};
    counts[event] = (counts[event] ?? 0) + 1;
    localStorage.setItem(LOCAL_KEY, JSON.stringify(counts));
  } catch {
    /* storage unavailable — analytics is best-effort */
  }
}

export function track(event: AnalyticsEvent, meta?: { country?: string; tool?: string }) {
  if (typeof window === "undefined") return;
  if (navigator.doNotTrack === "1") return;
  bumpLocal(event);
  try {
    const body = JSON.stringify({
      event,
      page: window.location.pathname,
      country: meta?.country ?? null,
      // Only sent when set, so existing events keep working before the
      // `tool` column migration (docs/analytics-events.sql) is run.
      ...(meta?.tool ? { tool: meta.tool } : {}),
      lang: document.documentElement.lang || "en",
      referrer: document.referrer ? new URL(document.referrer).hostname : null,
    });
    // keepalive fetch survives page unload; failures are silent by design.
    void fetch(`${SUPABASE_URL}/rest/v1/events`, {
      method: "POST",
      keepalive: true,
      headers: {
        "Content-Type": "application/json",
        apikey: SUPABASE_KEY,
        Authorization: `Bearer ${SUPABASE_KEY}`,
        Prefer: "return=minimal",
      },
      body,
    }).catch(() => undefined);
  } catch {
    /* never let analytics break the product */
  }
}
