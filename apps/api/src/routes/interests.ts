import { supabaseAnon } from '../lib/supabase'

export type InterestRow = {
  id: string
  category: string
  slug: string
  label: string
}

/** GET /api/interests — public taxonomy read (RLS: interests_select_all). */
export async function listInterests(): Promise<InterestRow[]> {
  const { data, error } = await supabaseAnon
    .from('interests')
    .select('id, category, slug, label')
    .order('category', { ascending: true })
    .order('label', { ascending: true })

  if (error) throw new Error('db_error')
  return data ?? []
}
