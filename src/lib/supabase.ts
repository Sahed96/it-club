import { createClient, type SupabaseClient } from "@supabase/supabase-js";

// Supabase client factory. Only the publishable (anon) key is used here;
// RLS in supabase/schema.sql is what protects the data. Never put a
// service-role / secret key in NEXT_PUBLIC_* variables.
//
// Cloudflare Workers: NEVER cache the client (or any promise it creates)
// at module level. A module is reused across requests in the same isolate,
// and a promise created by an earlier request can never settle in a later
// one ("handle_cross_request_promise_resolution" runtime error). So every
// call creates a fresh client — on the server that means one per request,
// and no page needs to become dynamic for this.
const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const publishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

export const isSupabaseConfigured = Boolean(url && publishableKey);

export function getSupabase(): SupabaseClient {
  if (!url || !publishableKey) {
    throw new Error(
      "Supabase env missing: set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY",
    );
  }
  const isBrowser = typeof window !== "undefined";
  return createClient(url, publishableKey, {
    auth: {
      // Session persistence / URL detection / refresh timers are browser
      // only; on the server they would create cross-request promises.
      persistSession: isBrowser,
      autoRefreshToken: isBrowser,
      detectSessionInUrl: isBrowser,
    },
  });
}

export const APPLICATION_FILES_BUCKET = "application-files";
