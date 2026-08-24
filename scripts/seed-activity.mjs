/**
 * Seeds a single live demo activity so GET /api/feed returns data.
 * Also clears leftover participants/proposals for clean e2e.
 */
import 'dotenv/config'
import { Client } from 'pg'

const client = new Client({
  connectionString: `postgresql://postgres.cudtbwffujvhjxloetqw:${process.env.SUPABASE_DB_PASSWORD}@aws-0-ap-southeast-1.pooler.supabase.com:5432/postgres`,
  ssl: { rejectUnauthorized: false },
})

await client.connect()

// Clean slate for e2e
await client.query('DELETE FROM participants')
await client.query('DELETE FROM activity_proposals WHERE title = $1', ['Code Jam'])

// Host a live activity (Ayu hosts a Code Jam)
await client.query(
  `INSERT INTO activities (host_id, interest_id, title, note, starts_at, expires_at, capacity, auto_accept, status)
   SELECT '11111111-1111-1111-1111-111111111111', i.id, $1, $2,
     now() + interval '4 hours', now() + interval '10 hours', 4, false, 'live'
   FROM interests i WHERE slug = 'coding'
   ON CONFLICT DO NOTHING`,
  ['Code Jam', 'first demo'],
)

console.log('Seeded live activity for feed.')
await client.end()