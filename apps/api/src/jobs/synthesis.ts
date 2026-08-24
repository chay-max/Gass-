import type { Pool, PoolClient } from 'pg'
import {
  SynthesisEngine,
  DEFAULT_SYNTHESIS_CONFIG,
  type CandidateUser,
  type SynthesizedProposal,
} from '../engine/synthesis'

/**
 * Cron-driven synthesis job — PRD §4.1 + §6 backend flows.
 * Runs every N minutes per metro cell.
 */
export async function runSynthesisJob(
  pool: Pool | PoolClient,
): Promise<{ data: SynthesizedProposal[]; error?: string }> {
  try {
    // 1. Load 24h-active candidates with their interests and availability
    const since = new Date(Date.now() - 24 * 60 * 60 * 1000)
    const { rows: users } = await pool.query(`
      SELECT u.id,
        COALESCE(ST_Y(u.home_geog::geometry), 0) AS lat,
        COALESCE(ST_X(u.home_geog::geometry), 0) AS lng,
        COALESCE(ui.ui_interests, '[]'::json) AS user_interests,
        COALESCE(aw.aw_windows, '[]'::json) AS availability_windows
      FROM users u
      LEFT JOIN LATERAL (
        SELECT json_agg(json_build_object('interest_id', i.interest_id, 'weight', i.weight)) AS ui_interests
        FROM user_interests i WHERE i.user_id = u.id
      ) ui ON true
      LEFT JOIN LATERAL (
        SELECT json_agg(json_build_object('day_of_week', w.day_of_week, 'start_time', w.start_time, 'end_time', w.end_time)) AS aw_windows
        FROM availability_windows w WHERE w.user_id = u.id
      ) aw ON true
      WHERE u.created_at >= $1
    `, [since.toISOString()])

    if (!users || users.length === 0) return { data: [] }

    type UserRow = {
      id: string
      lat: number
      lng: number
      user_interests: { interest_id: string; weight: string | number }[] | null
      availability_windows: { day_of_week: number; start_time: string; end_time: string }[] | null
    }
    const candidates: CandidateUser[] = (users as UserRow[]).map((u) => ({
      userId: String(u.id),
      geo: { lat: Number(u.lat), lng: Number(u.lng) },
      interests: (u.user_interests ?? []).map(
        (ui: { interest_id: string; weight: string | number }) => ({
          interestId: String(ui.interest_id),
          weight: Number(ui.weight),
        }),
      ),
      availability: (u.availability_windows ?? []).map(
        (w: { day_of_week: number; start_time: string; end_time: string }) => ({
          userId: String(u.id),
          dayOfWeek: Number(w.day_of_week),
          startTime: String(w.start_time),
          endTime: String(w.end_time),
        }),
      ),
      lastSeen: new Date(),
    }))

    // 2. Load interest taxonomy title templates
    const { rows: taxonomy } = await pool.query<{ id: string; template_pool: string[] | null }>(
      `SELECT id, template_pool FROM interests`,
    )
    const templates = new Map<string, string[]>(
      taxonomy.map((t) => [String(t.id), t.template_pool ?? []]),
    )

    // 3. ponytail: OSM POI lookup is a stub for MVP; wire Overpass API when venue hints matter
    const poiLookup = (geo: { lat: number; lng: number }): string =>
      `Near ${geo.lat.toFixed(4)}, ${geo.lng.toFixed(4)}`

    const engine = new SynthesisEngine(DEFAULT_SYNTHESIS_CONFIG, templates, poiLookup)

    // 4. Run clustering + synthesis
    const proposals = engine.run(candidates, new Date())

    // 5. Persist to activity_proposals
    if (proposals.length > 0) {
      for (const p of proposals) {
        const expiryMs = p.startsAt.getTime() - DEFAULT_SYNTHESIS_CONFIG.expiryBeforeStartMinutes * 60 * 1000
        await pool.query(
          `INSERT INTO activity_proposals (interest_id, title, venue_hint, geog, starts_at, expires_at, capacity, target_user_ids, status)
           VALUES ($1,$2,$3,ST_SetSRID(ST_MakePoint($4,$5),4326)::geography,$6,$7,$8,$9,'surfaced')`,
          [p.interestId, p.title, p.venueHint, p.geo.lng, p.geo.lat,
           p.startsAt.toISOString(), new Date(expiryMs).toISOString(),
           p.capacity, p.targetUserIds],
        )
      }
    }

    return { data: proposals }
  } catch (err) {
    console.error('[synthesis] job error', err)
    return { data: [], error: err instanceof Error ? err.message : 'unknown' }
  }
}