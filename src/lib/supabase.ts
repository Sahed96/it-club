import { createClient, type SupabaseClient } from "@supabase/supabase-js";

// Supabase client factory. Only the publishable (anon) key is used here;
// RLS in supabase/schema.sql is what protects the data. Never put a
// service-role / secret key in NEXT_PUBLIC_* variables.
//
// Cloudflare Workers: NEVER cache the client at module level ON THE
// SERVER. A module is reused across requests in the same isolate, and a
// promise created by an earlier request can never settle in a later one
// ("handle_cross_request_promise_resolution" runtime error).
//
// In the BROWSER the opposite is true and was a real RAM leak: every
// createClient() starts a GoTrue auto-refresh interval plus storage and
// visibility listeners that are never disposed. getSupabase() is called
// for every query, auth check and signed photo URL (dozens of times on
// the admin list), so fresh clients piled up timers/listeners and the
// tab kept growing until Chrome hung. Browser = one shared client for
// the life of the tab; server = fresh client per call.
const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const publishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

export const isSupabaseConfigured = Boolean(url && publishableKey);

let browserClient: SupabaseClient | null = null;

export function getSupabase(): SupabaseClient {
  if (!url || !publishableKey) {
    throw new Error(
      "Supabase env missing: set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY",
    );
  }
  const isBrowser = typeof window !== "undefined";
  if (isBrowser && browserClient) return browserClient;
  const client = createClient(url, publishableKey, {
    auth: {
      // Session persistence / URL detection / refresh timers are browser
      // only; on the server they would create cross-request promises.
      persistSession: isBrowser,
      autoRefreshToken: isBrowser,
      detectSessionInUrl: isBrowser,
    },
  });
  if (isBrowser) browserClient = client;
  return client;
}

export const APPLICATION_FILES_BUCKET = "application-files";
