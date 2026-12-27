/**
 * Supabase client (bookmarks). Configured from .env.local:
 *   VITE_SUPABASE_URL, VITE_SUPABASE_PUBLISHABLE_KEY
 * The publishable key is public by design — Row Level Security on the
 * `bookmarks` table (supabase/migrations) keeps each user's rows private.
 */
const url = import.meta.env.VITE_SUPABASE_URL
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY

export const configured = Boolean(url && key)

let client
/** Loads supabase-js on first use (keeps it out of the main bundle). */
export function getSupabase() {
  client ??= import('@supabase/supabase-js').then(({ createClient }) =>
    createClient(url, key, { auth: { persistSession: true, autoRefreshToken: true } }),
  )
  return client
}
