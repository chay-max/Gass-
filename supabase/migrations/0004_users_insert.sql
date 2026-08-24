-- 0004: onboarding gate + demo identity support
-- interests list endpoint needs anon read (already in 0002 via interests_select_all).
-- users insert was missing — onboarding creates profile rows client-side until Supabase Auth (M0).

create policy "users_insert_own" on users for insert
  with check (auth.uid() = auth_id);
