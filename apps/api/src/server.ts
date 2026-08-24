import 'dotenv/config'
import express from 'express'
import { supabaseAnon, pg } from './lib/supabase'
import { claimProposal } from './routes/claim'
import { joinActivity, approveJoin } from './routes/join'
import { listInterests } from './routes/interests'
import { requirePhoneVerified } from './middleware/phoneGate'
import { runSynthesisJob } from './jobs/synthesis'
import { runChatSnapshotJob } from './jobs/chatSnapshot'

const app = express()
app.use(express.json())

// Auth shim: extract user id from x-user-id header (replace with real JWT verify)
function extractUserId(req: express.Request): string | null {
  const id = req.headers['x-user-id']
  if (typeof id === 'string') return id
  return null
}

// ─── GET /api/interests — taxonomy for onboarding/host pickers ─
app.get('/api/interests', async (_req, res) => {
  try {
    res.json(await listInterests())
  } catch {
    res.status(500).json({ error: 'db_error' })
  }
})

// ─── POST /proposals/:id/claim — atomic claim-to-host ────────
app.post('/api/proposals/:id/claim', async (req, res) => {
  const { id: proposalId } = req.params
  const userId = extractUserId(req)
  if (!userId) return res.status(401).json({ error: 'unauth' })

  const result = await claimProposal(pg, proposalId, userId)
  if (!result.ok) {
    const reason = result.reason ?? 'unknown'
    if (reason === 'already_claimed') return res.status(409).json({ error: 'already_claimed' })
    if (reason === 'not_found') return res.status(404).json({ error: 'not_found' })
    return res.status(500).json({ error: 'db_error' })
  }
  res.json({ ok: true, activityId: result.activityId })
})

// ─── POST /activities/:id/join ────────────────────────────────
// NOTE: phone verify NOT required to join (only to POST)
app.post('/api/activities/:id/join', async (req, res) => {
  const { id: activityId } = req.params
  const userId = extractUserId(req)
  if (!userId) return res.status(401).json({ error: 'unauth' })

  const result = await joinActivity(pg, activityId, userId)
  if (!result.ok) {
    const reason = result.reason ?? 'unknown'
    if (reason === 'capacity_full') return res.status(409).json({ error: 'full' })
    if (reason === 'already_joined') return res.status(409).json({ error: 'already_joined' })
    if (reason === 'already_requested') return res.status(409).json({ error: 'already_requested' })
    if (reason === 'activity_not_found') return res.status(404).json({ error: 'not_found' })
    return res.status(500).json({ error: 'db_error' })
  }
  res.json({ ok: true })
})

// ─── POST /activities/:id/approve-join/:participantId ─────────
app.post('/api/activities/:id/approve-join/:participantId', async (req, res) => {
  const { id: activityId, participantId } = req.params
  const userId = extractUserId(req)
  if (!userId) return res.status(401).json({ error: 'unauth' })

  const result = await approveJoin(pg, activityId, participantId)
  if (!result.ok) return res.status(404).json({ error: 'not_found' })
  res.json({ ok: true })
})

// ─── GET /api/feed ────────────────────────────────────────────
app.get('/api/feed', async (req, res) => {
  const { lat, lng, radius = 10, interest } = req.query
  const params: { lat: number; lng: number; radiusKm: number; interest?: string } = {
    lat: Number(lat),
    lng: Number(lng),
    radiusKm: Number(radius),
  }
  if (interest) params.interest = String(interest)

  const { data, error } = await supabaseAnon
    .from('activities')
    .select(`
      id, host_id, interest_id, title, geog, starts_at, expires_at, capacity, status
    `)
    .eq('status', 'live')
    .order('starts_at', { ascending: true })

  if (error) return res.status(500).json({ error: 'db_error' })
  // TODO: apply PostGIS radius + affinity ranking (PRD §6 discovery flow)
  res.json(data)
})

// ─── POST /api/activities — manual host (phone-verify gated) ─
app.post('/api/activities', async (req, res) => {
  const userId = extractUserId(req)
  if (!userId) return res.status(401).json({ error: 'unauth' })

  const verified = await requirePhoneVerified(pg, userId)
  if (!verified) return res.status(403).json({ error: 'phone_verified_required_to_post' })

  try {
    const result = await pg.query(
      `insert into activities (host_id, interest_id, title, note, geog, starts_at, expires_at, capacity, auto_accept, status)
       values ($1,$2,$3,$4,$5,$6,$7,$8,$9,'live')
       returning id`,
      [userId, req.body.interest_id, req.body.title, req.body.note ?? null,
       req.body.geog ?? null, req.body.starts_at, req.body.expires_at,
       req.body.capacity ?? 6, req.body.auto_accept ?? false]
    )
    res.json(result.rows[0])
  } catch (e) {
    console.error('[POST /api/activities]', e)
    return res.status(500).json({ error: 'db_error' })
  }
})

// ─── GET /api/proposals/:id — surface proposal detail ─────────
app.get('/api/proposals/:id', async (req, res) => {
  const { id } = req.params
  const { data, error } = await supabaseAnon
    .from('activity_proposals')
    .select('*')
    .eq('id', id)
    .eq('status', 'surfaced')
    .single()

  if (error) return res.status(404).json({ error: 'not_found' })
  res.json(data)
})

// ─── Synthesis trigger endpoint ───────────────────────────────
app.post('/api/synthesis', async (_req, res) => {
  const { data, error } = await runSynthesisJob(pg)
  if (error) return res.status(500).json({ error })
  res.json({ ok: true, proposalsCreated: data.length })
})

// ─── Chat snapshot trigger endpoint ───────────────────────────
app.post('/api/jobs/chat-snapshot', async (_req, res) => {
  await runChatSnapshotJob(pg)
  res.json({ ok: true })
})

// ─── DB diagnostics ───────────────────────────────────────────
app.get('/api/db-status', async (_req, res) => {
  const checks = {
    anon_read: false,
    pg_read: false,
    pg_write: false,
    supabase_url: process.env.SUPABASE_URL?.substring(0, 50) ?? 'missing',
  }
  // Anon read
  try {
    const { error } = await supabaseAnon.from('interests').select('id').limit(1)
    checks.anon_read = !error
  } catch { }
  // pg read
  try {
    const r = await pg.query('select 1 as ok')
    checks.pg_read = r.rowCount === 1
  } catch { }
  // pg write — use temp table to avoid FK constraints on real tables
  try {
    await pg.query('BEGIN')
    await pg.query('CREATE TEMP TABLE _probe (id serial primary key)')
    await pg.query('INSERT INTO _probe DEFAULT VALUES')
    await pg.query('DROP TABLE _probe')
    await pg.query('ROLLBACK')
    checks.pg_write = true
  } catch { }
  res.json(checks)
})

// ─── Health ──────────────────────────────────────────────────
app.get('/health', (_req, res) => res.json({ ok: true }))

const PORT = process.env.PORT || 4000
app.listen(PORT, () => console.log(`API listening on http://localhost:${PORT}`))
