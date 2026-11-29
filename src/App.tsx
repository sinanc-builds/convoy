import { useEffect, useMemo, useState } from 'react'
import type { ReactElement } from 'react'
import {
  Bell,
  CalendarDays,
  CarFront,
  Compass,
  Globe,
  Home,
  MapPin,
  MessageSquare,
  Plus,
  Settings2,
  ShieldCheck,
  Users,
} from 'lucide-react'
import { loadRideOutData } from './lib/rideoutApi'
import { seedBundle } from './lib/seedData'
import type { FeedCard, LocationVisibility, NavKey, RideCard, TrackPartner, Vehicle } from './lib/types'
import './App.css'

type Language = 'de' | 'en'

type CopyBlock = {
  nav: Record<NavKey, string>
  heroEyebrow: string
  heroTitle: string
  heroMeta: string
  heroPrimary: string
  heroSecondary: string
  curatedMembers: string
  activeRides: string
  nearbyMembers: string
  sectionRides: string
  sectionMap: string
  sectionFeed: string
  sectionTracks: string
  sectionGarage: string
  privacy: string
  all: string
  friends: string
  hidden: string
  openMap: string
  openPlanner: string
  details: string
  join: string
  like: string
  comment: string
  share: string
  joinRide: string
  profilePreview: string
  garagePreview: string
  schedule: string
  nearby: string
  quickActions: string
  settings: string
  showParticipants: string
  participantsVisible: string
  participantsHidden: string
  partnerAccess: string
  membership: string
  footer: string
  loading: string
}

const i18n: Record<Language, CopyBlock> = {
  de: {
    nav: {
      feed: 'Feed',
      rideouts: 'Convoy Runs',
      map: 'Karte',
      community: 'Community',
      garage: 'Garage',
      tracks: 'Tracks',
    },
    heroEyebrow: 'Kuratiertes Highlight',
    heroTitle: 'Alpine Circuit Sunrise Session',
    heroMeta: '06 Apr 2026 | 342 km | Zuerich -> Furka -> Andermatt | 16 Mitglieder | Scenic Convoy',
    heroPrimary: 'Platz anfragen',
    heroSecondary: 'Route ansehen',
    curatedMembers: 'Kuratiere Mitglieder',
    activeRides: 'Aktive Convoy Runs',
    nearbyMembers: 'Mitglieder in der Naehe',
    sectionRides: 'Geplante Convoy Runs',
    sectionMap: 'Live Karten Vorschau',
    sectionFeed: 'Community Feed',
    sectionTracks: 'Racetrack & Partner',
    sectionGarage: 'Garage',
    privacy: 'Privatsphaere',
    all: 'Alle',
    friends: 'Freunde',
    hidden: 'Verborgen',
    openMap: 'Karte oeffnen',
    openPlanner: 'Planner oeffnen',
    details: 'Details',
    join: 'Mitfahren',
    like: 'Like',
    comment: 'Kommentar',
    share: 'Teilen',
    joinRide: 'Join Ride',
    profilePreview: 'Profil Ausschnitt',
    garagePreview: 'Garage Vorschau',
    schedule: 'Naechste Events',
    nearby: 'Mitglieder in der Naehe',
    quickActions: 'Quick Actions',
    settings: 'Einstellungen',
    showParticipants: 'Teilnehmer bei Events anzeigen',
    participantsVisible: 'Sichtbar',
    participantsHidden: 'Versteckt',
    partnerAccess: 'Partner Zugriff',
    membership: 'Nur auf Einladung. Anfrage wird manuell geprueft.',
    footer:
      'Basisnutzung ist kostenlos. Premium Mitgliedschaft und Partner Promotion koennen spaeter aktiviert werden.',
    loading: 'Daten werden geladen...',
  },
  en: {
    nav: {
      feed: 'Feed',
      rideouts: 'Convoy Runs',
      map: 'Map',
      community: 'Community',
      garage: 'Garage',
      tracks: 'Tracks',
    },
    heroEyebrow: 'Curated highlight',
    heroTitle: 'Alpine Circuit Sunrise Session',
    heroMeta: '06 Apr 2026 | 342 km | Zurich -> Furka -> Andermatt | 16 members | Scenic Convoy',
    heroPrimary: 'Request seat',
    heroSecondary: 'View route',
    curatedMembers: 'Curated members',
    activeRides: 'Active rides',
    nearbyMembers: 'Nearby members',
    sectionRides: 'Upcoming Convoy Runs',
    sectionMap: 'Live map preview',
    sectionFeed: 'Community feed',
    sectionTracks: 'Racetrack & partner',
    sectionGarage: 'Garage',
    privacy: 'Privacy',
    all: 'All',
    friends: 'Friends',
    hidden: 'Hidden',
    openMap: 'Open map',
    openPlanner: 'Open planner',
    details: 'Details',
    join: 'Join',
    like: 'Like',
    comment: 'Comment',
    share: 'Share',
    joinRide: 'Join ride',
    profilePreview: 'Profile preview',
    garagePreview: 'Garage preview',
    schedule: 'Upcoming events',
    nearby: 'Nearby members',
    quickActions: 'Quick actions',
    settings: 'Settings',
    showParticipants: 'Show event participants',
    participantsVisible: 'Visible',
    participantsHidden: 'Hidden',
    partnerAccess: 'Partner access',
    membership: 'Invite only. Requests are reviewed manually.',
    footer:
      'Base social usage is free. Premium membership and partner promotion tools can be enabled later.',
    loading: 'Loading data...',
  },
}

const navOrder: NavKey[] = ['feed', 'rideouts', 'map', 'community', 'garage', 'tracks']

const navIcons: Record<NavKey, ReactElement> = {
  feed: <Home size={16} />, 
  rideouts: <Compass size={16} />, 
  map: <MapPin size={16} />, 
  community: <Users size={16} />, 
  garage: <CarFront size={16} />, 
  tracks: <CalendarDays size={16} />, 
}

const mapActivities = [
  { id: 'm1', labelDe: '2 Mitglieder in der Naehe (friends)', labelEn: '2 nearby members (friends)' },
  { id: 'm2', labelDe: 'Convoy Startpunkt: Zuerich', labelEn: 'Convoy start point: Zurich' },
  { id: 'm3', labelDe: 'Trackday: Anneau du Rhin', labelEn: 'Trackday: Anneau du Rhin' },
]

const quickActions = ['Create Convoy Run', 'Add Vehicle', 'Publish Trackday', 'Post Update']
const upcomingSchedule = [
  { date: '06 Apr', title: 'Swiss Alpine Dawn Route', meta: '06:30 | 342 km' },
  { date: '10 Apr', title: 'City Espresso Club Drive', meta: '09:00 | Private' },
  { date: '18 Apr', title: 'Anneau du Rhin Trackday', meta: '09:00 | 6 slots' },
]
const nearbyMembers = [
  { initials: 'DK', name: 'Dario Klein', car: 'GT3 RS' },
  { initials: 'MF', name: 'Mariam Falk', car: 'M4 CSL' },
  { initials: 'AL', name: 'Aris Loew', car: 'AMG GT R' },
]

function App() {
  const [language, setLanguage] = useState<Language>('en')
  const [activeTab, setActiveTab] = useState<NavKey>('feed')
  const [locationVisibility, setLocationVisibility] = useState<LocationVisibility>('friends')
  const [showParticipants, setShowParticipants] = useState(true)
  const [vehiclePanelOpen, setVehiclePanelOpen] = useState(false)
  const [vehicles, setVehicles] = useState<Vehicle[]>(seedBundle.vehicles)
  const [rides, setRides] = useState<RideCard[]>(seedBundle.rides)
  const [feed, setFeed] = useState<FeedCard[]>(seedBundle.feed)
  const [tracks, setTracks] = useState<TrackPartner[]>(seedBundle.tracks)
  const [activeVehicleId, setActiveVehicleId] = useState(seedBundle.vehicles[0].id)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    let isMounted = true

    const loadData = async () => {
      try {
        const data = await loadRideOutData()
        if (!isMounted) return
        setVehicles(data.vehicles)
        setRides(data.rides)
        setFeed(data.feed)
        setTracks(data.tracks)
        setActiveVehicleId(data.vehicles[0]?.id ?? seedBundle.vehicles[0].id)
      } finally {
        if (isMounted) setIsLoading(false)
      }
    }

    void loadData()

    return () => {
      isMounted = false
    }
  }, [])

  const t = i18n[language]

  const activeVehicle = useMemo(
    () => vehicles.find((vehicle) => vehicle.id === activeVehicleId) ?? vehicles[0],
    [activeVehicleId, vehicles],
  )

  const primaryVehicle = useMemo(
    () => vehicles.find((vehicle) => vehicle.primary) ?? vehicles[0],
    [vehicles],
  )

  const visibleMapActivities = useMemo(() => {
    if (locationVisibility === 'hidden') {
      return mapActivities.filter((item) => !item.labelEn.includes('nearby members'))
    }
    return mapActivities
  }, [locationVisibility])

  return (
    <main className="rideout-app">
      <header className="top-nav top-nav-transparent">
        <div className="brand">Convoy<small className="brand-tagline">Your garage. Your people. Your next drive.</small></div>

        <nav className="main-nav" aria-label="Primary">
          {navOrder.map((tabKey) => (
            <button
              key={tabKey}
              type="button"
              className={activeTab === tabKey ? 'active' : ''}
              onClick={() => setActiveTab(tabKey)}
            >
              {navIcons[tabKey]}
              <span>{t.nav[tabKey]}</span>
            </button>
          ))}
        </nav>

        <div className="nav-actions nav-actions-wide">
          <div className="language-toggle" role="group" aria-label="Language">
            <button
              type="button"
              className={language === 'de' ? 'active' : ''}
              onClick={() => setLanguage('de')}
            >
              DE
            </button>
            <button
              type="button"
              className={language === 'en' ? 'active' : ''}
              onClick={() => setLanguage('en')}
            >
              EN
            </button>
          </div>
          <button type="button" aria-label="Language">
            <Globe size={16} />
          </button>
          <button type="button" aria-label="Notifications">
            <Bell size={16} />
          </button>
          <button type="button" aria-label="Messages">
            <MessageSquare size={16} />
          </button>

          <article className="profile-chip" aria-label={t.profilePreview}>
            <div className="avatar-btn">AA</div>
            <div className="profile-chip-text">
              <strong>@alex.apex</strong>
              <small>
                {primaryVehicle?.model ?? 'Garage'} | {vehicles.length} Cars
              </small>
            </div>
          </article>
        </div>
      </header>

      <section className="hero-block animate-rise">
        <div className="hero-text hero-media-wrap">
          <img src={`${import.meta.env.BASE_URL}media/hero-rideout.svg`} alt="Featured Convoy run" className="hero-image" />
          <div className="hero-content-overlay">
            <p className="eyebrow">{t.heroEyebrow}</p>
            <h1>{t.heroTitle}</h1>
            <p className="hero-meta">{t.heroMeta}</p>
            <div className="hero-ctas">
              <button type="button" className="btn-primary">
                <ShieldCheck size={15} />
                <span>{t.heroPrimary}</span>
              </button>
              <button type="button" className="btn-secondary">
                <MapPin size={15} />
                <span>{t.heroSecondary}</span>
              </button>
            </div>
          </div>
        </div>
        <aside className="hero-stats hero-profile-card animate-fade">
          <article className="hero-profile-main">
            <img src={`${import.meta.env.BASE_URL}media/profile-avatar.svg`} alt="Profile" className="hero-profile-image" />
            <strong>@alex.apex</strong>
            <span>{t.profilePreview}</span>
            <p>{primaryVehicle?.brand} {primaryVehicle?.model} | {vehicles.length} cars</p>
          </article>
          <article className="hero-profile-garage">
            <h4>{t.garagePreview}</h4>
            <ul>
              {vehicles.slice(0, 3).map((vehicle) => (
                <li key={vehicle.id}>
                  <button
                    type="button"
                    className="hero-garage-row"
                    onClick={() => {
                      setActiveVehicleId(vehicle.id)
                      setVehiclePanelOpen(true)
                    }}
                  >
                    <img
                      src={vehicle.imageUrl}
                      alt={`${vehicle.brand} ${vehicle.model}`}
                      className="hero-garage-thumb"
                    />
                    <span className="hero-garage-text">
                      <strong>{vehicle.brand} {vehicle.model}</strong>
                      <small>{vehicle.year} | {vehicle.hp} HP</small>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </article>
        </aside>
      </section>

      <div className="app-grid">
        <section className="main-column">
          {(activeTab === 'feed' || activeTab === 'rideouts') && (
            <section className="rideout-section animate-fade">
              <div className="section-head">
                <h2>{t.sectionRides}</h2>
                <button type="button" className="link-btn">
                  {t.openPlanner}
                </button>
              </div>
              <div className="rides-grid">
                {rides.map((ride) => (
                  <article key={ride.id} className="ride-card hover-lift">
                    <img src={ride.imageUrl} alt={ride.title} className="ride-image" />
                    <div className="ride-body">
                      <span className="ride-badge">{ride.type}</span>
                      <h3>{ride.title}</h3>
                      <p>{ride.location}</p>
                      <div className="ride-meta">
                        <span>{ride.date}</span>
                        <span>{ride.distance}</span>
                        <span>{ride.participants}</span>
                      </div>
                      <p className="eligibility">Eligibility: {ride.eligibility}</p>
                      <div className="ride-tags">
                        {ride.tags.map((tag) => (
                          <span key={tag}>{tag}</span>
                        ))}
                      </div>

                      <div className="event-participants-block">
                        <p className="participant-label">
                          {showParticipants ? t.participantsVisible : t.participantsHidden}
                        </p>
                        {showParticipants ? (
                          <div className="participant-list">
                            {ride.participantMembers.map((member) => (
                              <span key={member.id} className="participant-pill">
                                {member.initials}
                              </span>
                            ))}
                          </div>
                        ) : (
                          <p className="participant-hidden-note">{ride.participants}</p>
                        )}
                      </div>

                      <div className="ride-actions">
                        <button type="button" className="btn-primary">
                          <Plus size={14} />
                          <span>{t.join}</span>
                        </button>
                        <button type="button" className="btn-secondary">
                          <Compass size={14} />
                          <span>{t.details}</span>
                        </button>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            </section>
          )}

          {(activeTab === 'feed' || activeTab === 'map') && (
            <section className="map-preview-block animate-fade">
              <div className="section-head">
                <h2>{t.sectionMap}</h2>
                <button type="button" className="link-btn">
                  {t.openMap}
                </button>
              </div>
              <article className="map-card">
                <div className="map-toolbar">
                  <span>{t.privacy}</span>
                  <div className="visibility-controls">
                    <button
                      type="button"
                      className={locationVisibility === 'all' ? 'is-active' : ''}
                      onClick={() => setLocationVisibility('all')}
                    >
                      {t.all}
                    </button>
                    <button
                      type="button"
                      className={locationVisibility === 'friends' ? 'is-active' : ''}
                      onClick={() => setLocationVisibility('friends')}
                    >
                      {t.friends}
                    </button>
                    <button
                      type="button"
                      className={locationVisibility === 'hidden' ? 'is-active' : ''}
                      onClick={() => setLocationVisibility('hidden')}
                    >
                      {t.hidden}
                    </button>
                  </div>
                </div>
                <img src={`${import.meta.env.BASE_URL}media/map-preview.svg`} alt="Map preview" className="map-image" />
                <ul className="map-legend">
                  {visibleMapActivities.map((activity) => (
                    <li key={activity.id}>{language === 'de' ? activity.labelDe : activity.labelEn}</li>
                  ))}
                </ul>
              </article>
            </section>
          )}

          {(activeTab === 'feed' || activeTab === 'community') && (
            <section className="feed-section animate-fade">
              <div className="section-head">
                <h2>{t.sectionFeed}</h2>
              </div>
              {feed.map((item) => (
                <article key={item.id} className={`feed-card ${item.type} hover-lift`}>
                  <div className="feed-head">
                    <div className="avatar">
                      {item.user
                        .split(' ')
                        .map((part) => part[0])
                        .slice(0, 2)
                        .join('')}
                    </div>
                    <div>
                      <h3>{item.user}</h3>
                      <p>
                        {item.handle} | {item.location} | {item.postedAt}
                      </p>
                    </div>
                    <span className="vehicle-tag">{item.vehicleTag}</span>
                  </div>
                  <h4>{item.title}</h4>
                  <p className="feed-text">{item.text}</p>
                  <img src={item.imageUrl} alt={item.title} className="feed-image" />
                  <div className="feed-tags">
                    {item.tags.map((tag) => (
                      <span key={tag}>{tag}</span>
                    ))}
                  </div>
                  <div className="feed-actions">
                    <button type="button">{t.like} {item.actions.likes}</button>
                    <button type="button">{t.comment} {item.actions.comments}</button>
                    <button type="button">{t.share} {item.actions.shares}</button>
                    <button type="button">{t.joinRide}</button>
                  </div>
                </article>
              ))}
            </section>
          )}

          {(activeTab === 'tracks' || activeTab === 'feed') && (
            <section className="tracks-section animate-fade">
              <div className="section-head">
                <h2>{t.sectionTracks}</h2>
              </div>
              <div className="tracks-grid">
                {tracks.map((track) => (
                  <article key={track.id} className="track-card hover-lift">
                    <h3>{track.name}</h3>
                    <p>{track.location}</p>
                    <p>
                      {track.nextTrackday} | Slots: {track.availableSlots}
                    </p>
                    <p>{track.pricing}</p>
                    <p>{track.weather}</p>
                  </article>
                ))}
              </div>
            </section>
          )}

          {activeTab === 'garage' && (
            <section className="garage-page animate-fade">
              <div className="section-head">
                <h2>{t.sectionGarage}</h2>
              </div>
              <div className="garage-grid">
                {vehicles.map((vehicle) => (
                  <button
                    key={vehicle.id}
                    type="button"
                    className="garage-vehicle-card hover-lift"
                    onClick={() => {
                      setActiveVehicleId(vehicle.id)
                      setVehiclePanelOpen(true)
                    }}
                  >
                    <img src={vehicle.imageUrl} alt={vehicle.model} className="garage-thumb-img" />
                    <div>
                      <h3>{vehicle.brand} {vehicle.model}</h3>
                      <p>{vehicle.year} | {vehicle.paintSpec}</p>
                      {vehicle.verified ? <span className="verified">Verified</span> : null}
                    </div>
                  </button>
                ))}
              </div>
            </section>
          )}
        </section>

        <aside className="sidebar animate-fade">
          <article className="side-card">
            <h3>{t.schedule}</h3>
            <ul className="schedule-list">
              {upcomingSchedule.map((event) => (
                <li key={event.title}>
                  <span>{event.date}</span>
                  <div>
                    <strong>{event.title}</strong>
                    <small>{event.meta}</small>
                  </div>
                </li>
              ))}
            </ul>
          </article>

          <article className="side-card">
            <h3>{t.nearby}</h3>
            <ul className="nearby-list">
              {nearbyMembers.map((member) => (
                <li key={member.name}>
                  <span className="member-initials">{member.initials}</span>
                  <div>
                    <strong>{member.name}</strong>
                    <small>{member.car}</small>
                  </div>
                </li>
              ))}
            </ul>
          </article>

          <article className="side-card">
            <h3>{t.quickActions}</h3>
            <div className="quick-actions">
              {quickActions.map((action) => (
                <button key={action} type="button">{action}</button>
              ))}
            </div>
          </article>

          <article className="side-card settings-card">
            <h3>
              <Settings2 size={14} />
              <span>{t.settings}</span>
            </h3>
            <label className="toggle-row">
              <span>{t.showParticipants}</span>
              <input
                type="checkbox"
                checked={showParticipants}
                onChange={(event) => setShowParticipants(event.target.checked)}
              />
            </label>
          </article>

          <article className="side-card partner-module">
            <h3>{t.partnerAccess}</h3>
            <p>{t.membership}</p>
          </article>
        </aside>
      </div>

      {vehiclePanelOpen && activeVehicle ? (
        <section className="vehicle-panel animate-panel" role="dialog" aria-label="Vehicle profile">
          <button type="button" className="panel-close" onClick={() => setVehiclePanelOpen(false)}>
            Close
          </button>
          <img src={activeVehicle.imageUrl} alt={activeVehicle.model} className="vehicle-hero-photo" />
          <h2>{activeVehicle.year} {activeVehicle.brand} {activeVehicle.model}</h2>
          <p className="vehicle-sub">{activeVehicle.paintSpec}</p>
          <div className="vehicle-spec-grid">
            <article><span>Power</span><strong>{activeVehicle.hp} HP</strong></article>
            <article><span>Torque</span><strong>{activeVehicle.torqueNm} Nm</strong></article>
            <article><span>0-100</span><strong>{activeVehicle.zeroToHundred}</strong></article>
            <article><span>Top Speed</span><strong>{activeVehicle.topSpeed}</strong></article>
          </div>
          <div className="vehicle-columns">
            <article>
              <h3>Mods</h3>
              <p>{activeVehicle.mods.join(', ')}</p>
              <p>Tires: {activeVehicle.tires}</p>
              <p>Suspension: {activeVehicle.suspension}</p>
              <p>Brakes: {activeVehicle.brakes}</p>
            </article>
            <article>
              <h3>Media</h3>
              <p>{activeVehicle.media.photos} photos</p>
              <p>{activeVehicle.media.videos} videos</p>
              <p>{activeVehicle.media.soundClips} sound clips</p>
            </article>
            <article>
              <h3>Performance</h3>
              <p>Lap times: {activeVehicle.performance.lapTimes.join(' | ')}</p>
              <p>100-200: {activeVehicle.performance.dragy100200}</p>
              <p>Tracks: {activeVehicle.performance.trackHistory.join(', ')}</p>
            </article>
          </div>
        </section>
      ) : null}

      <button className="fab" type="button" aria-label="Create">
        <Plus size={22} />
      </button>

      <nav className="mobile-bottom-nav" aria-label="Mobile navigation">
        {navOrder.slice(0, 5).map((tabKey) => (
          <button
            key={tabKey}
            type="button"
            className={activeTab === tabKey ? 'active' : ''}
            onClick={() => setActiveTab(tabKey)}
          >
            {navIcons[tabKey]}
            <span>{t.nav[tabKey]}</span>
          </button>
        ))}
      </nav>

      <footer className="monetization-note">
        {isLoading ? t.loading : t.footer}
      </footer>
    </main>
  )
}

export default App
