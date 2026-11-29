-- Basic RLS for staging/public read testing

alter table profiles enable row level security;
alter table vehicles enable row level security;
alter table events enable row level security;
alter table event_participants enable row level security;
alter table feed_posts enable row level security;
alter table partner_profiles enable row level security;

drop policy if exists "public_read_profiles" on profiles;
create policy "public_read_profiles" on profiles
for select to anon, authenticated
using (true);

drop policy if exists "public_read_vehicles" on vehicles;
create policy "public_read_vehicles" on vehicles
for select to anon, authenticated
using (true);

drop policy if exists "public_read_events" on events;
create policy "public_read_events" on events
for select to anon, authenticated
using (true);

drop policy if exists "public_read_event_participants" on event_participants;
create policy "public_read_event_participants" on event_participants
for select to anon, authenticated
using (true);

drop policy if exists "public_read_feed_posts" on feed_posts;
create policy "public_read_feed_posts" on feed_posts
for select to anon, authenticated
using (true);

drop policy if exists "public_read_partner_profiles" on partner_profiles;
create policy "public_read_partner_profiles" on partner_profiles
for select to anon, authenticated
using (true);
