import type { Pool, PoolClient } from 'pg'

export interface JoinResult {
  ok: boolean
  reason?: 'capacity_full' | 'already_joined' | 'already_requested' | 'activity_not_found' | 'db_error'
  participantId?: string
}

/**
 * Add a user to an activity as 'requested'.
 * Edge cases handled:
 * - Capacity reached → reject if auto_accept & full
 * - Duplicate request → idempotent
 * - Auto-accept: immediately becomes 'joined' if spots remain
 */
export async function joinActivity(
  pool: Pool | PoolClient,
  activityId: string,
  userId: string,
): Promise<JoinResult> {
  const client = 'connect' in pool ? await (pool as Pool).connect() : (pool as PoolClient)
  try {
    await client.query('BEGIN')

    // 1. Check activity exists and get capacity
    const { rows: actRows } = await client.query(
      `SELECT capacity, auto_accept, status FROM activities WHERE id = $1`,
      [activityId],
    )
    if (actRows.length === 0) return { ok: false, reason: 'activity_not_found' }
    const act = actRows[0]
    if (act.status !== 'live') return { ok: false, reason: 'db_error' }

    // 1b. Check user exists (clean 404 instead of FK violation)
    const { rows: userRows } = await client.query(
      `SELECT 1 FROM users WHERE id = $1`,
      [userId],
    )
    if (userRows.length === 0) return { ok: false, reason: 'activity_not_found' }

    // 2. Check if user already has a state
    const { rows: existRows } = await client.query(
      `SELECT state FROM participants WHERE activity_id = $1 AND user_id = $2`,
      [activityId, userId],
    )
    if (existRows.length > 0) {
      const s = existRows[0].state as string
      if (s === 'joined' || s === 'checked_in') return { ok: false, reason: 'already_joined' }
      if (s === 'requested') return { ok: false, reason: 'already_requested' }
      // no_show or left → allows rejoining
    }

    // 3. Count current participants (joined + checked_in)
    const { rows: countRows } = await client.query(
      `SELECT count(*)::int AS filled FROM participants WHERE activity_id = $1 AND state IN ('joined','checked_in')`,
      [activityId],
    )
    const filled: number = countRows[0].filled ?? 0

    // 4. If auto_accept and full, reject
    if (act.auto_accept && filled >= act.capacity) return { ok: false, reason: 'capacity_full' }

    // 5. Insert participant
    const initialState: string = act.auto_accept ? 'joined' : 'requested'
    const { rows: pRows } = await client.query(
      `INSERT INTO participants (activity_id, user_id, state) VALUES ($1,$2,$3) RETURNING participant_id`,
      [activityId, userId, initialState],
    )
    const participantId: string = pRows[0].participant_id

    // 6. If auto_accept and now full, mark activity full
    if (act.auto_accept && filled + 1 >= act.capacity) {
      await client.query(`UPDATE activities SET status = 'full' WHERE id = $1`, [activityId])
    }

    await client.query('COMMIT')
    return { ok: true, participantId }
  } catch (err) {
    await client.query('ROLLBACK').catch(() => {})
    console.error('[join] error', err)
    return { ok: false, reason: 'db_error' }
  } finally {
    if ('connect' in pool) (client as PoolClient).release()
  }
}

/**
 * Host approves a requested participant.
 */
export async function approveJoin(
  pool: Pool | PoolClient,
  activityId: string,
  participantId: string,
): Promise<{ ok: boolean; reason?: string }> {
  // Validate UUID format early
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(participantId)) {
    return { ok: false, reason: 'invalid_participant_id' }
  }
  const { rowCount } = await pool.query(
    `UPDATE participants SET state = 'joined'
     WHERE activity_id = $1 AND participant_id = $2 AND state = 'requested'`,
    [activityId, participantId],
  )
  if ((rowCount ?? 0) === 0) return { ok: false, reason: 'not_found' }
  return { ok: true }
}