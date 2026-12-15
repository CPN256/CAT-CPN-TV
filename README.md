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
- Public broadcast schedule populated from published programmes
- Newsroom cards for published station articles
- Protected `/admin` station dashboard backed by the API and MongoDB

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

## MongoDB setup

The API uses Mongoose and expects a MongoDB database before it starts. Two options are supported.

### Option A: local MongoDB with Docker

From the repository root on a computer with Docker installed:

```bash
docker compose up -d
cd backend
cp .env.example .env
npm install
npm run dev
```

The local database is available at `mongodb://127.0.0.1:27017/catcpntv`. Docker stores data in the named `catcpn_tv_mongo_data` volume. Stop the database with `docker compose down`; keep the volume to preserve data. Do not use this local-only address for a deployed API.

### Option B: MongoDB Atlas (cloud database)

1. With a responsible adult helping manage the service account, create a MongoDB Atlas project and a free/shared cluster if available in your region.
2. In Atlas, create a dedicated database user with a strong, unique password. This is separate from the Atlas website login.
3. Configure Network Access to allow only the deployed API host's outbound IP addresses where the host provides stable egress IPs. For local testing, add your current IP temporarily; avoid opening access to everyone.
4. Choose **Connect → Drivers → Node.js** and copy the connection string.
5. Replace the username, password and database name in that string. URL-encode special characters in the password.
6. Put the finished string in the backend environment as `MONGODB_URI`. Do not put it in Vite variables, browser code, GitHub commits, screenshots or public messages.
7. Keep `MONGODB_URI` private and restart/redeploy the backend. Check `GET /api/health`; its database field should say `connected`.

### API setup and first admin account

For local development, create `backend/.env` from `.env.example`, then set `MONGODB_URI` and a private random `JWT_SECRET` of at least 32 characters. Keep the one-time bootstrap admin credentials private.

```bash
cd backend
npm install
npm run bootstrap-admin
npm run dev
```

Run `npm run bootstrap-admin` only once after the database is connected, then remove the bootstrap email and password from the environment. For deployment, configure all environment variables in the backend host's secret/environment settings instead of uploading a `.env` file.

The API listens on port 4000 by default. Available endpoints include `GET /api/health`, `GET /api/live`, `GET /api/videos`, `GET /api/news` and `GET /api/schedule`.

Never commit real database credentials, admin passwords, JWT secrets or private stream keys.
 
## Streaming and publishing

See the step-by-step [Live Broadcast Setup Guide](docs/LIVE-BROADCAST-SETUP.md) for Android and computer workflows, playback URL testing, going on air, and taking the channel offline.

The application includes an HLS-capable public live player and a protected broadcast control panel. A station administrator or producer can configure a public HTTPS HLS playback URL and mark the channel live or offline. The dashboard does not create a stream: connect a legitimate streaming provider first, and enter only its public playback URL. Never enter private ingest URLs, stream keys or provider passwords.

The authenticated dashboard supports programme creation, editing, publishing, scheduling and deletion (deletion is administrator-only); newsroom article creation, editing and publishing; staff account creation, role changes and access disabling (administrator-only); and live-channel settings (administrator/producer). Public schedule and programme/news pages show published content only.

Before production broadcasting, add provider-side stream health monitoring, backups, audit logging and a full end-to-end security review. Test mobile playback, accessibility, permissions and the production deployment.

Before public broadcasting, confirm applicable Uganda and destination-country requirements with a responsible adult and qualified advisers. Only publish music, films, sports footage, images and other content for which the station has permission.


## Station dashboard

Open `/admin` to access the authenticated CAT CPN TV station dashboard. Staff sign in with accounts created by an administrator. Roles are enforced by the API, not only by the interface:

- **Admin:** manage programmes, newsroom, staff accounts and live channel settings.
- **Editor:** create, edit, publish and schedule programmes; manage newsroom articles.
- **Producer:** manage newsroom articles and live channel settings.
- **Presenter:** view station content in the dashboard.

The staff-management screen requires an administrator session. New staff passwords must be at least 14 characters and are hashed by the server. Share temporary credentials privately, and ask staff to use unique passwords. Do not send passwords, database connection strings, JWT secrets or stream keys through chat or public issue trackers.

The dashboard requires the frontend `VITE_API_URL` to point to the deployed API and the backend `FRONTEND_ORIGIN` to match the public website origin. Cross-site session cookies require HTTPS and `COOKIE_SAME_SITE=none` in the backend environment. Environment changes take effect after a successful deployment.
