-- Unamed Project — schema (PRD §4 data model)
-- Run with: supabase db push or psql -f

create extension if not exists postgis;

-- Users
create table if not exists users (
  id uuid primary key default gen_random_uuid(),
  auth_id uuid unique not null,
  name text not null,
  photo_url text,
  bio text,
  birth_date date not null,
  home_geog geography(point, 4326),
  rep_score int default 50,
  phone_verified boolean default false,
  created_at timestamptz default now()
);

-- Interest taxonomy
create table if not exists interests (
  id uuid primary key default gen_random_uuid(),
  category text not null,
  slug text unique not null,
  label text not null,
  template_pool jsonb default '[]'::jsonb
);

-- User-interest edges
create table if not exists user_interests (
  user_id uuid references users(id) on delete cascade,
  interest_id uuid references interests(id) on delete cascade,
  weight numeric default 0.5 check (weight >= 0 and weight <= 1),
  primary key (user_id, interest_id)
);

-- Availability windows
create table if not exists availability_windows (
  user_id uuid references users(id) on delete cascade,
  day_of_week int not null check (day_of_week between 0 and 6),
  start_time time not null,
  end_time time not null,
  primary key (user_id, day_of_week, start_time, end_time)
);

-- Synthesized proposals
create table if not exists activity_proposals (
  id uuid primary key default gen_random_uuid(),
  interest_id uuid references interests(id),
  title text not null,
  venue_hint text,
  geog geography(point, 4326),
  starts_at timestamptz not null,
  expires_at timestamptz not null,
  capacity int default 6 check (capacity between 2 and 8),
  target_user_ids uuid[],
  status text not null check (status in ('surfaced', 'claimed', 'expired')) default 'surfaced',
  claimed_by uuid references users(id),
  created_at timestamptz default now()
);

-- Live activities
create table if not exists activities (
  id uuid primary key default gen_random_uuid(),
  host_id uuid references users(id),
  interest_id uuid references interests(id),
  proposal_id uuid references activity_proposals(id),
  title text not null,
  note text,
  geog geography(point, 4326),
  starts_at timestamptz not null,
  expires_at timestamptz not null,
  capacity int not null check (capacity between 2 and 8),
  auto_accept boolean default false,
  status text not null check (status in ('live', 'full', 'done', 'cancelled')) default 'live',
  created_at timestamptz default now()
);

-- Participants
create table if not exists participants (
  activity_id uuid references activities(id) on delete cascade,
  user_id uuid references users(id) on delete cascade,
  participant_id uuid primary key default gen_random_uuid(),
  state text not null check (state in ('requested', 'joined', 'checked_in', 'no_show', 'left')) default 'requested',
  joined_at timestamptz default now()
);

-- Messages
create table if not exists messages (
  id uuid primary key default gen_random_uuid(),
  activity_id uuid references activities(id) on delete cascade,
  sender_id uuid references users(id),
  body text not null,
  created_at timestamptz default now()
);

-- Ratings
create table if not exists ratings (
  activity_id uuid references activities(id) on delete cascade,
  rater_id uuid references users(id),
  ratee_id uuid references users(id),
  thumbs_up boolean not null,
  flagged boolean default false,
  created_at timestamptz default now(),
  primary key (activity_id, rater_id, ratee_id)
);

-- Payments (M3 — disabled until PayPal merchant onboarding complete)
-- create table if not exists payments (
--   id uuid primary key default gen_random_uuid(),
--   user_id uuid references users(id),
--   paypal_order_id text,
--   product text check (product in ('boost', 'premium')),
--   amount_idr int,
--   status text default 'pending',
--   created_at timestamptz default now()
-- );

-- Chat snapshots (T-2h safety archive)
create table if not exists chat_snapshots (
  activity_id uuid references activities(id) on delete cascade primary key,
  archived_at timestamptz default now(),
  message_count int default 0,
  data jsonb default '[]'::jsonb
);

-- Spatial indexes
create index if not exists users_home_geog_idx on users using gist (home_geog);
create index if not exists proposals_geog_idx on activity_proposals using gist (geog);
create index if not exists activities_geog_idx on activities using gist (geog);
create index if not exists proposals_status_idx on activity_proposals(status);
create index if not exists activities_status_idx on activities(status);
create index if not exists messages_activity_idx on messages(activity_id);
