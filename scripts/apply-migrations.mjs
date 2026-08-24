/**
 * Applies SQL migrations via Supabase session pooler (IPv4-compatible).
 * Usage: node scripts/apply-migrations.mjs
 * .env must have SUPABASE_DB_PASSWORD set.
 */
import 'dotenv/config'
import { Client } from 'pg'
import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'

const projectRef = 'cudtbwffujvhjxloetqw'
const _region = 'ap-southeast-1'

const poolerHost = 'aws-0-ap-southeast-1.pooler.supabase.com'
const connectionString = `postgresql://postgres.${projectRef}:${process.env.SUPABASE_DB_PASSWORD}@${poolerHost}:5432/postgres`

const migrationsDir = join(process.cwd(), 'supabase', 'migrations')
const files = readdirSync(migrationsDir).filter((f) => f.endsWith('.sql')).sort()

const client = new Client({
  connectionString,
  ssl: { rejectUnauthorized: false },
})

try {
  await client.connect()
  console.log('Connected to Supabase pooler.')

  for (const file of files) {
    console.log(`Applying ${file}...`)
    const sql = readFileSync(join(migrationsDir, file), 'utf8')
    await client.query(sql)
    console.log(`✓ ${file}`)
  }
  console.log('All migrations applied.')
} catch (err) {
  console.error('Migration failed:', err)
  process.exit(1)
} finally {
  await client.end()
}
