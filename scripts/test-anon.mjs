import { createClient } from '@supabase/supabase-js';
import 'dotenv/config';

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_ANON_KEY,
  { auth: { persistSession: false } }
);

const { data: act, error: actErr } = await supabase
  .from('activities')
  .select('id, title, status')
  .limit(5);
console.log('anon activities:', JSON.stringify(act), 'error:', actErr?.message);

const { data: prop, error: propErr } = await supabase
  .from('activity_proposals')
  .select('id, title, status')
  .limit(5);
console.log('anon proposals:', JSON.stringify(prop), 'error:', propErr?.message);

const { error: insErr } = await supabase
  .from('activities')
  .insert({ title: 'test', status: 'live', capacity: 2, starts_at: new Date().toISOString(), expires_at: new Date(Date.now()+3600000).toISOString() });
console.log('anon insert err (expected RLS block):', insErr?.message);
