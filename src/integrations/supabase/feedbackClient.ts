import { createClient } from "@supabase/supabase-js";

// Dedicated Supabase client for the in-site feedback form ONLY.
//
// This is a SEPARATE Supabase project from the background-remover one in
// ./client.ts (which serves the `remove-background` edge function). Do not
// merge them: feedback rows live in Deepak's own project, and the two
// projects have different tables, RLS policies, and owners' dashboards.
//
// Publishable (anon) key: public by design, shipped in the browser bundle.
// It is NOT a secret; access is controlled by Row Level Security on the
// `feedback` table (anon INSERT-only — no anon SELECT/UPDATE/DELETE).
// Never put a service_role/secret key here. Env vars override these
// defaults so production works with zero dashboard configuration.
const FEEDBACK_SUPABASE_URL =
  import.meta.env.VITE_FEEDBACK_SUPABASE_URL ||
  "https://abfztosghleviopjofvf.supabase.co";
const FEEDBACK_SUPABASE_PUBLISHABLE_KEY =
  import.meta.env.VITE_FEEDBACK_SUPABASE_PUBLISHABLE_KEY ||
  "sb_publishable_jo8Uiv4HNJvHooKFBbxMfA_c5cxHXxh";

/** Row shape for the `feedback` table (anon INSERT-only). */
export interface FeedbackRow {
  type: string;
  country: string | null;
  message: string;
  email: string | null;
  page: string;
  lang: string;
  user_agent: string;
}

export const feedbackSupabase = createClient(
  FEEDBACK_SUPABASE_URL,
  FEEDBACK_SUPABASE_PUBLISHABLE_KEY,
  {
    // Anonymous insert only — no session to persist or refresh, and never
    // pick up auth state from the URL.
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
  },
);
