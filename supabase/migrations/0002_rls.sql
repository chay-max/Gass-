-- RLS policies — every table (AGENTS.md rule 2)
alter table users enable row level security;
alter table interests enable row level security;
alter table user_interests enable row level security;
alter table availability_windows enable row level security;
alter table activity_proposals enable row level security;
alter table activities enable row level security;
alter table participants enable row level security;
alter table messages enable row level security;
alter table ratings enable row level security;
alter table payments enable row level security;
alter table chat_snapshots enable row level security;

-- users: read any, write own
create policy "users_select_all" on users for select using (true);
create policy "users_update_own" on users for update using (auth.uid() = auth_id);

-- interests: public read
create policy "interests_select_all" on interests for select using (true);

-- user_interests: read all (needed for affinity), write own
create policy "user_interests_select_all" on user_interests for select using (true);
create policy "user_interests_write_own" on user_interests for all
  using (auth.uid() in (select auth_id from users where id = user_id));

-- availability_windows: same as above
create policy "availability_select_all" on availability_windows for select using (true);
create policy "availability_write_own" on availability_windows for all
  using (auth.uid() in (select auth_id from users where id = user_id));

-- proposals: surfaced readable by targets; write via service role only (synthesis job)
create policy "proposals_select_surfaced" on activity_proposals for select using (
  status = 'surfaced' AND auth.uid() = ANY(target_user_ids)
);
create policy "proposals_update_claimer" on activity_proposals for update
  using (auth.uid() in (select auth_id from users where id = claimed_by));

-- activities: live readable by all; host can update/delete own
create policy "activities_select_live" on activities for select using (status in ('live', 'full', 'done'));
create policy "activities_host_write" on activities for all
  using (auth.uid() in (select auth_id from users where id = host_id));

-- participants: members read; join own
create policy "participants_select_members" on participants for select using (true);
create policy "participants_insert_own" on participants for insert
  with check (auth.uid() in (select auth_id from users where id = user_id));

-- messages: activity participants only
create policy "messages_participants" on messages for select using (
  exists (
    select 1 from participants p
    join users u on u.id = p.user_id
    where p.activity_id = activity_id and u.auth_id = auth.uid()
  )
);
create policy "messages_insert_participants" on messages for insert with check (
  exists (
    select 1 from participants p
    join users u on u.id = p.user_id
    where p.activity_id = activity_id and u.auth_id = auth.uid() and p.state = 'joined'
  )
);

-- ratings: insert own rating; no public read (aggregate stats served by view later)
create policy "ratings_insert_own" on ratings for insert
  with check (auth.uid() in (select auth_id from users where id = rater_id));

-- payments: owner read; webhook writes use service role (bypasses RLS)
create policy "payments_owner_read" on payments for select
  using (auth.uid() in (select auth_id from users where id = user_id));

-- chat_snapshots: service-role only (no anon policies = no client access)
