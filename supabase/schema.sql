create extension if not exists "pgcrypto";

create table if not exists profiles (
  id uuid primary key default gen_random_uuid(),
  handle text not null unique,
  display_name text,
  avatar_url text,
  bio text,
  visibility text not null default 'community',
  show_event_participants boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists vehicles (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references profiles(id) on delete cascade,
  brand text not null,
  model text not null,
  year int not null,
  hp int,
  torque_nm int,
  zero_to_hundred text,
  top_speed text,
  paint_spec text,
  mods text[] not null default '{}',
  tires text,
  suspension text,
  brakes text,
  lap_times text[] not null default '{}',
  dragy_100_200 text,
  track_history text[] not null default '{}',
  image_url text,
  verified boolean not null default false,
  is_primary boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists events (
  id uuid primary key default gen_random_uuid(),
  creator_id uuid not null references profiles(id) on delete cascade,
  title text not null,
  event_type text not null,
  event_date timestamptz not null,
  location text not null,
  distance text,
  eligibility text,
  visibility text not null default 'community',
  tags text[] not null default '{}',
  image_url text,
  created_at timestamptz not null default now()
);

create table if not exists event_participants (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references events(id) on delete cascade,
  profile_id uuid not null references profiles(id) on delete cascade,
  status text not null default 'joined',
  created_at timestamptz not null default now(),
  unique (event_id, profile_id)
);

create table if not exists feed_posts (
  id uuid primary key default gen_random_uuid(),
  author_id uuid not null references profiles(id) on delete cascade,
  post_type text not null,
  title text,
  body text,
  vehicle_id uuid references vehicles(id) on delete set null,
  tags text[] not null default '{}',
  image_url text,
  created_at timestamptz not null default now()
);

create table if not exists partner_profiles (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid references profiles(id) on delete set null,
  name text not null,
  location text,
  next_trackday text,
  available_slots int,
  pricing text,
  booking_link text,
  weather text,
  best_lap text,
  featured_cars text[] not null default '{}',
  media text,
  created_at timestamptz not null default now()
);
