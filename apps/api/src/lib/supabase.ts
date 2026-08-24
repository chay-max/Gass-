import { config } from 'dotenv'
import { resolve } from 'node:path'

// .env lives at monorepo root
config({ path: resolve(process.cwd(), '../../.env') })

import { createClient, SupabaseClient } from '@supabase/supabase-js'
import { Pool } from 'pg'

if (!process.env.SUPABASE_URL || !process.env.SUPABASE_ANON_KEY) {
  throw new Error('Missing SUPABASE_URL / SUPABASE_ANON_KEY — check root .env')
}

// Anon client — public reads; RLS governs writes when we later add user JWTs
export const supabaseAnon: SupabaseClient = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_ANON_KEY,
  { auth: { persistSession: false } },
)

// Named export used by feed/proposal routes
export const supabase = supabaseAnon

// pg pool via session pooler (IPv4-safe) — migrations, admin ops, atomic transactions
function buildPool(): Pool {
  const password = process.env.SUPABASE_DB_PASSWORD
  if (!password) throw new Error('Missing SUPABASE_DB_PASSWORD — check root .env')
  const region = process.env.SUPABASE_REGION ?? 'ap-southeast-1'
  return new Pool({
    connectionString: `postgresql://postgres.cudtbwffujvhjxloetqw:${encodeURIComponent(password)}@aws-0-${region}.pooler.supabase.com:5432/postgres`,
    ssl: { rejectUnauthorized: false },
    max: 5,
  })
}

export const pg: Pool = buildPool()