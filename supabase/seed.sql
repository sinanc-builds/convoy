-- Seed data for local/staging test environment
-- Run after schema.sql

insert into profiles (id, handle, display_name, bio, visibility, show_event_participants)
values
  ('11111111-1111-1111-1111-111111111111', '@alex.apex', 'Alex Apex', 'Demo profile for the Convoy test environment', 'community', true),
  ('22222222-2222-2222-2222-222222222222', '@dario.gt3', 'Dario Klein', 'Alpine route specialist', 'friends', true),
  ('33333333-3333-3333-3333-333333333333', '@mariam.cs', 'Mariam Falk', 'Track-oriented BMW setup owner', 'community', true),
  ('44444444-4444-4444-4444-444444444444', '@anneau.partner', 'Anneau Partner', 'Official partner profile', 'community', false)
on conflict (id) do update set
  handle = excluded.handle,
  display_name = excluded.display_name,
  bio = excluded.bio,
  visibility = excluded.visibility,
  show_event_participants = excluded.show_event_participants;

insert into vehicles (
  id,
  owner_id,
  brand,
  model,
  year,
  hp,
  torque_nm,
  zero_to_hundred,
  top_speed,
  paint_spec,
  mods,
  tires,
  suspension,
  brakes,
  lap_times,
  dragy_100_200,
  track_history,
  image_url,
  verified,
  is_primary
)
values
  (
    'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa',
    '11111111-1111-1111-1111-111111111111',
    'Porsche',
    '911 GT3 RS',
    2024,
    525,
    465,
    '3.2s',
    '296 km/h',
    'Arctic Grey / Satin Black wheels',
    array['Manthey aero setup', 'Half cage', 'Titanium exhaust'],
    'Michelin Pilot Sport Cup 2 R',
    'OEM PASM + track alignment',
    'PCCB ceramic',
    array['Bilster Berg: 1:55.3', 'Anneau du Rhin: 1:16.9'],
    '6.1s',
    array['Bilster Berg', 'Monza', 'Anneau du Rhin'],
    '/media/vehicle-identity.svg',
    true,
    true
  ),
  (
    'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb',
    '33333333-3333-3333-3333-333333333333',
    'BMW',
    'M4 CSL',
    2023,
    550,
    650,
    '3.7s',
    '307 km/h',
    'Frozen Brooklyn Grey / Carbon bucket trim',
    array['Eventuri intake', 'AP Racing pads', 'Clubsport rollbar'],
    'Michelin Pilot Sport Cup 2',
    'KW V4 Clubsport',
    'Carbon ceramic front, steel rear',
    array['Hockenheim Short: 1:08.7'],
    '7.0s',
    array['Hockenheim', 'Nuerburgring GP'],
    '/media/vehicle-identity.svg',
    true,
    true
  )
on conflict (id) do update set
  owner_id = excluded.owner_id,
  brand = excluded.brand,
  model = excluded.model,
  year = excluded.year,
  hp = excluded.hp,
  torque_nm = excluded.torque_nm,
  zero_to_hundred = excluded.zero_to_hundred,
  top_speed = excluded.top_speed,
  paint_spec = excluded.paint_spec,
  mods = excluded.mods,
  tires = excluded.tires,
  suspension = excluded.suspension,
  brakes = excluded.brakes,
  lap_times = excluded.lap_times,
  dragy_100_200 = excluded.dragy_100_200,
  track_history = excluded.track_history,
  image_url = excluded.image_url,
  verified = excluded.verified,
  is_primary = excluded.is_primary;

insert into events (
  id,
  creator_id,
  title,
  event_type,
  event_date,
  location,
  distance,
  eligibility,
  visibility,
  tags,
  image_url
)
values
  (
    'eeeeeeee-eeee-eeee-eeee-eeeeeeeeeeee',
    '11111111-1111-1111-1111-111111111111',
    'Swiss Alpine Dawn Route',
    'public',
    now() + interval '7 days',
    'Zurich -> Furka -> Andermatt',
    '342 km',
    'Verified sports/performance vehicles',
    'community',
    array['Scenic', 'Curated pace groups'],
    '/media/hero-rideout.svg'
  ),
  (
    'ffffffff-ffff-ffff-ffff-ffffffffffff',
    '11111111-1111-1111-1111-111111111111',
    'City Espresso Club Drive',
    'invite-only',
    now() + interval '10 days',
    'Bellerive Zurich',
    '78 km',
    'Member invite required',
    'private',
    array['Private', 'Media team'],
    '/media/hero-rideout.svg'
  )
on conflict (id) do update set
  creator_id = excluded.creator_id,
  title = excluded.title,
  event_type = excluded.event_type,
  event_date = excluded.event_date,
  location = excluded.location,
  distance = excluded.distance,
  eligibility = excluded.eligibility,
  visibility = excluded.visibility,
  tags = excluded.tags,
  image_url = excluded.image_url;

insert into event_participants (event_id, profile_id, status)
values
  ('eeeeeeee-eeee-eeee-eeee-eeeeeeeeeeee', '11111111-1111-1111-1111-111111111111', 'joined'),
  ('eeeeeeee-eeee-eeee-eeee-eeeeeeeeeeee', '22222222-2222-2222-2222-222222222222', 'joined'),
  ('eeeeeeee-eeee-eeee-eeee-eeeeeeeeeeee', '33333333-3333-3333-3333-333333333333', 'joined'),
  ('ffffffff-ffff-ffff-ffff-ffffffffffff', '11111111-1111-1111-1111-111111111111', 'joined')
on conflict (event_id, profile_id) do update set
  status = excluded.status;

insert into feed_posts (
  id,
  author_id,
  post_type,
  title,
  body,
  vehicle_id,
  tags,
  image_url
)
values
  (
    '99999999-9999-9999-9999-999999999999',
    '22222222-2222-2222-2222-222222222222',
    'user-post',
    'Golden Hour Canyon Run',
    'Short clip set from today. Clean roads, no random traffic, full etiquette in convoy.',
    'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa',
    array['#convoy', '#alps', '#drivingetiquette'],
    '/media/feed-rideout.svg'
  ),
  (
    '88888888-8888-8888-8888-888888888888',
    '33333333-3333-3333-3333-333333333333',
    'vehicle-update',
    'New setup installed for track season',
    'Installed KW V4, fresh Cup 2 and AP pads. Full setup notes and dragy results uploaded.',
    'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb',
    array['#garage', '#setup', '#trackprep'],
    '/media/feed-rideout.svg'
  )
on conflict (id) do update set
  author_id = excluded.author_id,
  post_type = excluded.post_type,
  title = excluded.title,
  body = excluded.body,
  vehicle_id = excluded.vehicle_id,
  tags = excluded.tags,
  image_url = excluded.image_url;

insert into partner_profiles (
  id,
  profile_id,
  name,
  location,
  next_trackday,
  available_slots,
  pricing,
  booking_link,
  weather,
  best_lap,
  featured_cars,
  media
)
values
  (
    '77777777-7777-7777-7777-777777777777',
    '44444444-4444-4444-4444-444444444444',
    'Anneau du Rhin Performance Club',
    'Biltzheim, France',
    to_char(now() + interval '18 days', 'DD Mon YYYY'),
    6,
    'CHF 540 / full day',
    'Book via partner portal',
    'Dry, 17C, low wind',
    'GT3 RS benchmark: 1:16.9',
    array['Porsche 911 GT3 RS', 'M4 CSL'],
    'Photo gallery + pitlane video'
  )
on conflict (id) do update set
  profile_id = excluded.profile_id,
  name = excluded.name,
  location = excluded.location,
  next_trackday = excluded.next_trackday,
  available_slots = excluded.available_slots,
  pricing = excluded.pricing,
  booking_link = excluded.booking_link,
  weather = excluded.weather,
  best_lap = excluded.best_lap,
  featured_cars = excluded.featured_cars,
  media = excluded.media;
