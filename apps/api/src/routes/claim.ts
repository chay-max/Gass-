/**
 * Proposal claim — atomic exactly-once conversion.
 * PRD §4.1 + AGENTS.md rule 3: single conditional UPDATE ... WHERE status='surfaced'.
 * Raw SQL via pg: the conditional update + activity insert run in ONE transaction,
 * so two concurrent claims can never both win (row lock on UPDATE serializes them).
 */
import type { Pool, PoolClient } from 'pg'

export interface ClaimResult {
  ok: boolean
  reason?: 'already_claimed' | 'not_found' | 'db_error'
  activityId?: string
}

export async function claimProposal(
  pool: Pool | PoolClient,
  proposalId: string,
  claimerId: string,
): Promise<ClaimResult> {
  const client = 'connect' in pool ? await (pool as Pool).connect() : (pool as PoolClient)
  try {
    await client.query('BEGIN')

    // Atomic conditional update — only wins if still surfaced. Row lock held till COMMIT.
    const { rows } = await client.query(
      `UPDATE activity_proposals
       SET status = 'claimed', claimed_by = $2
       WHERE id = $1 AND status = 'surfaced'
       RETURNING id, interest_id, title, venue_hint, geog, starts_at, expires_at, capacity`,
      [proposalId, claimerId],
    )

    if (rows.length === 0) {
      await client.query('ROLLBACK')
      return { ok: false, reason: 'already_claimed' } // either claimed or gone
    }

    const p = rows[0]

    // Create live activity with claimer as host.
    const act = await client.query(
      `INSERT INTO activities (host_id, interest_id, proposal_id, title, note, geog, starts_at, expires_at, capacity, auto_accept, status)
       VALUES ($1,$2,$3,$4,NULL,$5,$6,$7,$8,false,'live')
       RETURNING id`,
      [claimerId, p.interest_id, proposalId, p.title, p.geog, p.starts_at, p.expires_at, p.capacity],
    )
    const activityId: string = act.rows[0].id

    // Host joins own activity immediately.
    await client.query(
      `INSERT INTO participants (activity_id, user_id, state) VALUES ($1,$2,'joined')`,
      [activityId, claimerId],
    )

    await client.query('COMMIT')
    return { ok: true, activityId }
  } catch (err) {
    await client.query('ROLLBACK').catch(() => {})
    console.error('[claim] error', err)
    return { ok: false, reason: 'db_error' }
  } finally {
    if ('connect' in pool) (client as PoolClient).release()
  }
}