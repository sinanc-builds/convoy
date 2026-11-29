import { seedBundle } from './seedData'
import { hasSupabaseConfig, supabase } from './supabase'
import type { FeedCard, RideCard, RideOutDataBundle, TrackPartner, Vehicle } from './types'

type ProfileRow = {
  id: string
  handle: string
  display_name: string | null
}

type VehicleRow = {
  id: string
  brand: string
  model: string
  year: number
  hp: number | null
  torque_nm: number | null
  zero_to_hundred: string | null
  top_speed: string | null
  mods: string[] | null
  tires: string | null
  suspension: string | null
  brakes: string | null
  lap_times: string[] | null
  dragy_100_200: string | null
  track_history: string[] | null
  paint_spec: string | null
  verified: boolean | null
  is_primary: boolean | null
  image_url: string | null
}

type EventParticipantRow = {
  profile_id: string
}

type EventRow = {
  id: string
  title: string
  event_type: string
  event_date: string
  location: string
  distance: string | null
  eligibility: string | null
  tags: string[] | null
  image_url: string | null
  event_participants: EventParticipantRow[] | null
}

type FeedRow = {
  id: string
  post_type: string
  title: string | null
  body: string | null
  tags: string[] | null
  image_url: string | null
  created_at: string
  author_id: string
  vehicle_id: string | null
}

type PartnerRow = {
  id: string
  name: string
  location: string | null
  next_trackday: string | null
  available_slots: number | null
  pricing: string | null
  booking_link: string | null
  weather: string | null
  best_lap: string | null
  featured_cars: string[] | null
  media: string | null
}

function formatTimeAgo(value: string): string {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) {
    return 'now'
  }

  const diffMs = Date.now() - date.getTime()
  const diffMin = Math.max(1, Math.round(diffMs / (1000 * 60)))
  if (diffMin < 60) return `${diffMin}m ago`
  const diffHours = Math.round(diffMin / 60)
  if (diffHours < 24) return `${diffHours}h ago`
  const diffDays = Math.round(diffHours / 24)
  return `${diffDays}d ago`
}

function mapEventType(value: string): RideCard['type'] {
  const normalized = value.toLowerCase()
  if (normalized.includes('invite')) return 'Invite-only'
  if (normalized.includes('private')) return 'Private'
  if (normalized.includes('today')) return 'Today'
  if (normalized.includes('wait')) return 'Waitlist'
  return 'Public'
}

export async function loadRideOutData(): Promise<RideOutDataBundle> {
  if (!hasSupabaseConfig || !supabase) {
    return seedBundle
  }

  const [profilesRes, vehiclesRes, ridesRes, participantsRes, feedRes, tracksRes] = await Promise.all([
    supabase.from('profiles').select('id, handle, display_name'),
    supabase.from('vehicles').select('*').order('created_at', { ascending: false }),
    supabase.from('events').select('*').order('event_date', { ascending: true }),
    supabase.from('event_participants').select('event_id, profile_id').order('created_at', { ascending: true }),
    supabase.from('feed_posts').select('*').order('created_at', { ascending: false }),
    supabase.from('partner_profiles').select('*').order('name', { ascending: true }),
  ])

  if (
    profilesRes.error ||
    vehiclesRes.error ||
    ridesRes.error ||
    participantsRes.error ||
    feedRes.error ||
    tracksRes.error
  ) {
    return seedBundle
  }

  const profileRows = (profilesRes.data as ProfileRow[] | null) ?? []
  const vehicleRows = (vehiclesRes.data as VehicleRow[] | null) ?? []
  const eventRows = (ridesRes.data as EventRow[] | null) ?? []
  const participantRows =
    ((participantsRes.data as Array<{ event_id: string; profile_id: string }> | null) ?? [])
  const feedRows = (feedRes.data as FeedRow[] | null) ?? []
  const partnerRows = (tracksRes.data as PartnerRow[] | null) ?? []

  if (!profileRows.length || !vehicleRows.length || !eventRows.length || !feedRows.length) {
    return seedBundle
  }

  const profileById = new Map(profileRows.map((profile) => [profile.id, profile]))
  const vehicleById = new Map(vehicleRows.map((vehicle) => [vehicle.id, vehicle]))

  const participantsByEvent = new Map<string, string[]>()
  for (const row of participantRows) {
    const existing = participantsByEvent.get(row.event_id) ?? []
    existing.push(row.profile_id)
    participantsByEvent.set(row.event_id, existing)
  }

  const vehicles: Vehicle[] = vehicleRows.map((row, index) => ({
    id: row.id,
    brand: row.brand,
    model: row.model,
    year: row.year,
    hp: row.hp ?? 0,
    torqueNm: row.torque_nm ?? 0,
    zeroToHundred: row.zero_to_hundred ?? '-',
    topSpeed: row.top_speed ?? '-',
    mods: row.mods ?? [],
    tires: row.tires ?? '-',
    suspension: row.suspension ?? '-',
    brakes: row.brakes ?? '-',
    media: {
      photos: 12,
      videos: 4,
      soundClips: 2,
    },
    performance: {
      lapTimes: row.lap_times ?? [],
      dragy100200: row.dragy_100_200 ?? '-',
      trackHistory: row.track_history ?? [],
    },
    paintSpec: row.paint_spec ?? '-',
    verified: row.verified ?? false,
    primary: row.is_primary ?? index === 0,
    imageUrl: row.image_url || '/media/vehicle-identity.svg',
  }))

  const rides: RideCard[] = eventRows.map((row) => {
    const profileIds = participantsByEvent.get(row.id) ?? []
    return {
      id: row.id,
      title: row.title,
      type: mapEventType(row.event_type),
      date: new Date(row.event_date).toLocaleString('en-GB', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      }),
      location: row.location,
      distance: row.distance ?? 'n/a',
      participants: `${profileIds.length} joined`,
      eligibility: row.eligibility ?? 'Member verification required',
      tags: row.tags ?? [],
      participantMembers: profileIds.map((profileId) => {
        const profile = profileById.get(profileId)
        const initials = (profile?.display_name ?? profile?.handle ?? 'RO')
          .replace('@', '')
          .split(' ')
          .map((token) => token[0])
          .slice(0, 2)
          .join('')
          .toUpperCase()
        return {
          id: profileId,
          initials,
          name: profile?.display_name ?? profile?.handle ?? 'Member',
        }
      }),
      imageUrl: row.image_url || '/media/hero-rideout.svg',
    }
  })

  const feed: FeedCard[] = feedRows.map((row) => {
    const author = profileById.get(row.author_id)
    const vehicle = row.vehicle_id ? vehicleById.get(row.vehicle_id) : undefined
    return {
      id: row.id,
      type: (row.post_type as FeedCard['type']) || 'user-post',
      user: author?.display_name ?? author?.handle ?? 'Member',
      handle: author?.handle ?? '@member',
      location: 'Community',
      postedAt: formatTimeAgo(row.created_at),
      vehicleTag: vehicle ? `${vehicle.brand} ${vehicle.model}` : 'Convoy',
      title: row.title ?? 'Update',
      text: row.body ?? '',
      tags: row.tags ?? [],
      actions: {
        likes: 0,
        comments: 0,
        shares: 0,
      },
      imageUrl: row.image_url || '/media/feed-rideout.svg',
    }
  })

  const tracks: TrackPartner[] = partnerRows.map((row) => ({
    id: row.id,
    name: row.name,
    location: row.location ?? 'n/a',
    nextTrackday: row.next_trackday ?? 'n/a',
    availableSlots: row.available_slots ?? 0,
    pricing: row.pricing ?? 'n/a',
    bookingLink: row.booking_link ?? 'n/a',
    weather: row.weather ?? 'n/a',
    bestLap: row.best_lap ?? 'n/a',
    featuredCars: row.featured_cars ?? [],
    media: row.media ?? 'n/a',
  }))

  return {
    vehicles,
    rides,
    feed,
    tracks,
  }
}
