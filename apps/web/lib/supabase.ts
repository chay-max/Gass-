import { createClient, type SupabaseClient } from '@supabase/supabase-js'

export const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? ''
export const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? ''

let browserClient: SupabaseClient | null = null

export function getSupabase(): SupabaseClient {
  if (!browserClient) browserClient = createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
  return browserClient
}
