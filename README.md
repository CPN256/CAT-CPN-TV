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
