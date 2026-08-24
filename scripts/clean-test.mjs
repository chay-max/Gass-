/**
 * Cleans test participants + re-seeds demo state for clean e2e runs.
 */
import 'dotenv/config'
import { Client } from 'pg'

const client = new Client({
  connectionString: `postgresql://postgres.cudtbwffujvhjxloetqw:${process.env.SUPABASE_DB_PASSWORD}@aws-0-ap-southeast-1.pooler.supabase.com:5432/postgres`,
  ssl: { rejectUnauthorized: false },
})

await client.connect()
await client.query('DELETE FROM participants')
await client.query('DELETE FROM messages')
await client.query('DELETE FROM ratings')
await client.query("DELETE FROM activities WHERE title IN ('Tiny Meetup','Auto Meetup','Phone Pass Test','Phone Gate Test')")
await client.end()
console.log('Cleaned test state.')