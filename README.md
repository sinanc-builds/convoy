# Convoy

> **Your garage. Your people. Your next drive.**
> An installable web app for an invite-only sports car community: a feed, verified garages and planned ride-outs in one place.

**[▶ Live demo](https://sinanc-builds.github.io/convoy/)** – runs with demo data in the browser and installs as an app on iOS and Android.

![TypeScript](https://img.shields.io/badge/TypeScript-strict-15202B?style=flat-square&logo=typescript&logoColor=white)
![React](https://img.shields.io/badge/React-19-15202B?style=flat-square&logo=react&logoColor=white)
![Backend](https://img.shields.io/badge/backend-Supabase_+_RLS-15202B?style=flat-square&logo=supabase&logoColor=white)
![PWA](https://img.shields.io/badge/PWA-installable-C8102E?style=flat-square)

<p align="center">
  <img src="docs/desktop.png" alt="Convoy on desktop" width="72%">
  &nbsp;
  <img src="docs/mobile.png" alt="Convoy on a phone" width="22%">
</p>

## What it does

| Area | Function |
| --- | --- |
| Feed | Community posts and ride reports with tags |
| Convoy Runs | Planned ride-outs with route, distance, date and participants; public or private visibility |
| Garage | Vehicles per member with year and power; a member's lead car on the profile card |
| Map | Preview of routes and meeting points |
| Community and tracks | Members nearby, partner profiles, track days |
| Languages | English and German, switchable at runtime |

## Architecture

```mermaid
flowchart LR
    UI[React + TypeScript UI] --> API[Data layer\nrideoutApi.ts]
    API -->|configured| SB[(Supabase\nPostgres + RLS)]
    API -->|not configured or error| SEED[Seed data\nseedData.ts]
    SW[Service worker\nvite-plugin-pwa] --- UI
```

- **One data layer with fallback:** `src/lib/rideoutApi.ts` loads profiles, vehicles, events, participants, posts and partners in parallel and maps them to typed models. Without a Supabase configuration, or on any error, it falls back to local seed data – so the demo runs with no backend at all.
- **Database:** six tables (`profiles`, `vehicles`, `events`, `event_participants`, `feed_posts`, `partner_profiles`) in `supabase/schema.sql`, test data in `supabase/seed.sql`.
- **Row-level security:** enabled on all six tables (`supabase/rls.sql`). The current policies grant read access only; write policies per member are the next step.
- **Installable app:** manifest and service worker via `vite-plugin-pwa`, standalone display mode, offline cache for the app shell.
- **Secrets:** only the public Supabase URL and anon key, read from environment variables; nothing is committed (`.env.example`).

## Run it locally

```bash
npm ci
npm run dev          # local dev server, demo data unless .env is set
npm run build        # production build to dist/
```

With your own backend: create a Supabase project, run `schema.sql`, `seed.sql` and `rls.sql`, copy `.env.example` to `.env` and fill in `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`. Deployment works on any static host; `vercel.json` already handles SPA rewrites.

## Roadmap

- Member sign-in and write policies per member
- Join requests and approvals for private runs
- Live route sharing during a run

---

*Private project, built in my own time. All names, members and vehicles in the demo are fictional.*

## Licence

MIT
