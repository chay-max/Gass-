import 'dotenv/config'
import { Client } from 'pg'

const client = new Client({
  connectionString: `postgresql://postgres.cudtbwffujvhjxloetqw:${process.env.SUPABASE_DB_PASSWORD}@aws-0-ap-southeast-1.pooler.supabase.com:5432/postgres`,
  ssl: { rejectUnauthorized: false },
})
await client.connect()

const coding = '5b804899-2cbf-4ff0-bf74-323f9c4d6a9c'
const now = new Date()
const starts = new Date(now.getTime() + 4 * 3600 * 1000)
const expires = new Date(starts.getTime() - 30 * 60 * 1000)

const r = await client.query(
  `INSERT INTO activity_proposals (interest_id, title, venue_hint, geog, starts_at, expires_at, capacity, target_user_ids, status)
   VALUES ($1, 'Atomic Claim Test', 'Test venue', ST_SetSRID(ST_MakePoint(106.82,-6.22),4326)::geography, $2, $3, 6, $4, 'surfaced')
   RETURNING id`,
  [coding, starts.toISOString(), expires.toISOString(),
   ['11111111-1111-1111-1111-111111111111','22222222-2222-2222-2222-222222222222']],
)
const proposalId = r.rows[0].id
console.log(`Proposal ${proposalId}`)

const AYU = '11111111-1111-1111-1111-111111111111'
const BIMA = '22222222-2222-2222-2222-222222222222'

const c1 = await fetch(`http://localhost:4000/api/proposals/${proposalId}/claim`, {
  method: 'POST', headers: { 'x-user-id': AYU },
}).then(r => r.json())

const c2 = await fetch(`http://localhost:4000/api/proposals/${proposalId}/claim`, {
  method: 'POST', headers: { 'x-user-id': BIMA },
}).then(r => r.json())

console.log('Claim 1:', JSON.stringify(c1))
console.log('Claim 2:', JSON.stringify(c2))

const ok = (c1.ok && c2.error === 'already_claimed') || (c2.ok && c1.error === 'already_claimed')
if (ok) {
  console.log('OK exactly one claimed')
} else if (c1.ok && c2.ok) {
  console.log('FAIL both claimed')
  process.exit(1)
} else {
  console.log('UNEXPECTED')
  process.exit(1)
}

const act = c1.activityId || c2.activityId
if (act) {
  await client.query('DELETE FROM participants WHERE activity_id=$1', [act])
  await client.query('DELETE FROM activities WHERE id=$1', [act])
}
await client.query('DELETE FROM activity_proposals WHERE id=$1', [proposalId])
await client.end()
console.log('cleaned + passed')