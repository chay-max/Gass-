import type { Pool, PoolClient } from 'pg'

/**
 * Phone verification gate — required only to POST a manual activity.
 * Join path does not require phone (PRD §9.4 + user decision 2026-08-23).
 */
export async function requirePhoneVerified(
  pool: Pool | PoolClient,
  userId: string,
): Promise<boolean> {
  const { rows } = await pool.query(
    `SELECT phone_verified FROM users WHERE id = $1`,
    [userId],
  )
  if (rows.length === 0) return false
  return rows[0].phone_verified === true
}