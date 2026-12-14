# CAT CPN TV

CAT CPN TV is a worldwide digital television project, built in Uganda, for live broadcasts and recorded programmes.

## Repository structure

```text
src/                 React + TypeScript viewer website
backend/             Express + TypeScript API starter
index.html           Vite application entry
package.json         Frontend scripts and dependencies
```

## Current website features

- Responsive dark broadcast-network design
- CAT CPN TV branding and navigation
- Live channel standby panel (no live stream is connected yet)
- Programme cards for news, culture and sports
- Programme search
- Schedule and station information sections

## Run the frontend

Requirements: Node.js 20+ and npm 10+.

```bash
npm install
npm run dev
```

To create a production build:

```bash
npm run build
npm run preview
```

## Run the API

In a second terminal:

```bash
cd backend
cp .env.example .env
npm install
npm run dev
```

The API listens on port 4000 by default. Available endpoints:

- `GET /api/health`
- `GET /api/live`
- `GET /api/videos`
- `GET /api/news`
- `GET /api/schedule`

Configure `FRONTEND_ORIGIN`, `LIVE_STATUS`, `LIVE_TITLE` and `LIVE_PLAYBACK_URL` in the backend environment. Never commit real credentials or private stream keys.

## Streaming and publishing roadmap

The live player and broadcast control room are not connected yet. The next engineering stages are:
1. Connect a managed video streaming provider and HLS playback.
2. Add a protected admin area for programmes, news and schedules.
3. Add database persistence and staff roles.
4. Add signed provider webhooks, moderation, monitoring and backups.
5. Test mobile playback, accessibility and production deployment.

Before public broadcasting, confirm applicable Uganda and destination-country requirements with a responsible adult and qualified advisers. Only publish music, films, sports footage, images and other content for which the station has permission.


## Station dashboard prototype

Open `/admin` to view the CAT CPN TV station dashboard prototype. It includes a programme list, a local-only add-programme interaction, broadcast status and schedule placeholders. **This is not an authenticated admin system:** changes are not persisted, and the route must not be treated as private. Before production use, implement server-side authentication, role-based authorization, database persistence, audit logging and secure media-management endpoints.
