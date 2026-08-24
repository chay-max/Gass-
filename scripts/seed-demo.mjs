/**
 * Seeds demo users, interests links, one proposal — for e2e testing.
 * Usage: node scripts/seed-demo.mjs
 */
import 'dotenv/config'
import { Client } from 'pg'

const client = new Client({
  connectionString: `postgresql://postgres.cudtbwffujvhjxloetqw:${process.env.SUPABASE_DB_PASSWORD}@aws-0-ap-southeast-1.pooler.supabase.com:5432/postgres`,
  ssl: { rejectUnauthorized: false },
})

await client.connect()

// Demo users (fixed UUIDs so re-runs are idempotent)
const demoUsers = [
  { id: '11111111-1111-1111-1111-111111111111', name: 'Ayu', lat: -6.2295, lng: 106.8295, verified: true },   // Jakarta
  { id: '22222222-2222-2222-2222-222222222222', name: 'Bima', lat: -6.2425, lng: 106.8155, verified: false }, // nearby
  { id: '33333333-3333-3333-3333-333333333333', name: 'Citra', lat: -6.3015, lng: 106.8195, verified: true }, // south
]

for (const u of demoUsers) {
  await client.query(
    `INSERT INTO users (id, auth_id, name, birth_date, home_geog, phone_verified)
     VALUES ($1, $1, $2, '2000-01-01', ST_SetSRID(ST_MakePoint($3,$4),4326)::geography, $5)
     ON CONFLICT (id) DO NOTHING`,
    [u.id, u.name, u.lng, u.lat, u.verified],
  )
}

// Link all to "Coding" interest
const coding = await client.query(`SELECT id FROM interests WHERE slug = 'coding' LIMIT 1`)
if (coding.rows.length > 0) {
  for (const u of demoUsers) {
    await client.query(
      `INSERT INTO user_interests (user_id, interest_id, weight) VALUES ($1,$2,0.8)
       ON CONFLICT DO NOTHING`,
      [u.id, coding.rows[0].id],
    )
  }
}

// Availability: today evening
const today = new Date().getDay()
for (const u of demoUsers) {
  await client.query(
    `INSERT INTO availability_windows (user_id, day_of_week, start_time, end_time) VALUES ($1,$2,'17:00','23:59')
     ON CONFLICT DO NOTHING`,
    [u.id, today],
  )
}

// One surfaced proposal targeting Ayu+Bima+Citra
if (coding.rows.length > 0) {
  const startsAt = new Date(Date.now() + 4 * 60 * 60 * 1000)
  const expiresAt = new Date(Date.now() + 3 * 60 * 60 * 1000)
  await client.query(
    `INSERT INTO activity_proposals (interest_id, title, venue_hint, geog, starts_at, expires_at, capacity, target_user_ids, status)
     VALUES ($1, $2, $3, ST_SetSRID(ST_MakePoint(106.8245,-6.2253),4326)::geography, $4, $5, 6, $6, 'surfaced')`,
    [coding.rows[0].id, 'Code Jam', 'Near Sudirman coffee shop',
     startsAt.toISOString(), expiresAt.toISOString(),
     [demoUsers[0].id, demoUsers[1].id, demoUsers[2].id]],
  )
}

console.log('Seed complete.')
await client.end()