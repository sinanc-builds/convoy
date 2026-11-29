export type NavKey = 'feed' | 'rideouts' | 'map' | 'community' | 'garage' | 'tracks'

export type FeedType =
  | 'user-post'
  | 'vehicle-update'
  | 'new-vehicle'
  | 'event-rideout'
  | 'trackday-slot'
  | 'member-approved'
  | 'nearby-activity'
  | 'racetrack-post'

export type LocationVisibility = 'all' | 'friends' | 'hidden'

export type MemberSnippet = {
  id: string
  initials: string
  name: string
}

export type Vehicle = {
  id: string
  brand: string
  model: string
  year: number
  hp: number
  torqueNm: number
  zeroToHundred: string
  topSpeed: string
  mods: string[]
  tires: string
  suspension: string
  brakes: string
  media: {
    photos: number
    videos: number
    soundClips: number
  }
  performance: {
    lapTimes: string[]
    dragy100200: string
    trackHistory: string[]
  }
  paintSpec: string
  verified: boolean
  primary: boolean
  imageUrl: string
}

export type RideCard = {
  id: string
  title: string
  type: 'Public' | 'Private' | 'Today' | 'Waitlist' | 'Invite-only'
  date: string
  location: string
  distance: string
  participants: string
  eligibility: string
  tags: string[]
  participantMembers: MemberSnippet[]
  imageUrl: string
}

export type FeedCard = {
  id: string
  type: FeedType
  user: string
  handle: string
  location: string
  postedAt: string
  vehicleTag: string
  title: string
  text: string
  tags: string[]
  actions: {
    likes: number
    comments: number
    shares: number
  }
  imageUrl: string
}

export type TrackPartner = {
  id: string
  name: string
  location: string
  nextTrackday: string
  availableSlots: number
  pricing: string
  bookingLink: string
  weather: string
  bestLap: string
  featuredCars: string[]
  media: string
}

export type RideOutDataBundle = {
  vehicles: Vehicle[]
  rides: RideCard[]
  feed: FeedCard[]
  tracks: TrackPartner[]
}
