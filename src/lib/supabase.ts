import { createClient } from "@supabase/supabase-js";

// Fallbacks keep the prototype working even if Vite has not picked up .env.local yet.
// VITE_* env vars still take precedence when present.
const defaultSupabaseUrl = "https://kqezglbjgfbjtvzrvhpr.supabase.co";
const defaultSupabaseAnonKey = "sb_publishable_qadP7cLnQn5M6TCnAv8KIA_4Pf_w6r8";

const supabaseUrl = (import.meta.env.VITE_SUPABASE_URL as string | undefined) ?? defaultSupabaseUrl;
const supabaseAnonKey = (import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined) ?? defaultSupabaseAnonKey;

export const supabase =
  supabaseUrl && supabaseAnonKey
    ? createClient(supabaseUrl, supabaseAnonKey, {
        auth: {
          persistSession: true,
          autoRefreshToken: true,
          detectSessionInUrl: true
        }
      })
    : null;

export function assertSupabase() {
  if (!supabase) {
    throw new Error("Supabase is not configured. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.");
  }
  return supabase;
}

export function hasSupabaseConfig() {
  return Boolean(supabaseUrl && supabaseAnonKey);
}
