import type { Pool } from 'pg'
import { pg as defaultPool } from '../lib/supabase'

/**
 * Chat snapshot archiver — runs as a cron job (every 5 min).
 * Archives message snapshot at T-2h before event ends.
 * PRD §9.2 + user decision: safety retention for moderation.
 */
export async function runChatSnapshotJob(pool: Pool = defaultPool): Promise<void> {
  const now = new Date()

  try {
    // Find live activities ending within 2h that have no snapshot yet
    const { rows: activities } = await pool.query(
      `SELECT id, expires_at FROM activities
       WHERE status = 'live'
         AND expires_at < $1 + interval '2 hours'
         AND expires_at > $1
         AND NOT EXISTS (SELECT 1 FROM chat_snapshots cs WHERE cs.activity_id = activities.id)`,
      [now.toISOString()],
    )

    for (const act of activities) {
      const expiresAt = new Date(act.expires_at)
      const twoHoursBefore = new Date(expiresAt.getTime() - 2 * 60 * 60 * 1000)

      if (now >= twoHoursBefore) {
        await archiveActivityChat(pool, act.id)
      }
    }
  } catch (err) {
    console.error('[chat-snapshot] query error', err)
  }
}

/**
 * Archives all messages for an activity at snapshot time.
 * Idempotent: skips if a snapshot already exists.
 */
async function archiveActivityChat(pool: Pool, activityId: string): Promise<void> {
  try {
    const { rows: existing } = await pool.query(
      `SELECT 1 FROM chat_snapshots WHERE activity_id = $1`,
      [activityId],
    )
    if (existing.length > 0) return

    const { rows: messages } = await pool.query(
      `SELECT id, sender_id, body, created_at FROM messages WHERE activity_id = $1 ORDER BY created_at`,
      [activityId],
    )

    await pool.query(
      `INSERT INTO chat_snapshots (activity_id, archived_at, message_count, data)
       VALUES ($1, $2, $3, $4)
       ON CONFLICT (activity_id) DO NOTHING`,
      [activityId, new Date().toISOString(), messages.length, JSON.stringify(messages)],
    )

    console.log(`[chat-snapshot] archived ${messages.length} msgs for ${activityId}`)
  } catch (err) {
    console.error(`[chat-snapshot] failed for ${activityId}`, err)
  }
}