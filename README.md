# CAT CPN TV

A starter monorepo for a worldwide online television platform with live streaming and recorded programmes.

## Stack
- Frontend: React + TypeScript + Vite
- Backend: Node.js + Express + TypeScript
- Database: MongoDB + Mongoose
- Security: Helmet, rate limiting, Zod validation, bcrypt password hashing, JWT in HttpOnly cookies
- Video: provider-neutral playback URLs; integrate Mux or Cloudflare Stream after creating provider credentials

## Project layout
```text
frontend/  React viewer website
backend/   Express API and MongoDB models
```

## Requirements
- Node.js 20+
- npm 10+
- MongoDB database (local or managed)
- A streaming provider account for production live video

## Run locally

### 1. Backend
```bash
cd backend
cp .env.example .env
npm install
npm run dev
```
Set `MONGODB_URI`, `JWT_SECRET`, `ADMIN_EMAIL`, and `ADMIN_PASSWORD` in `.env`.
The API runs at `http://localhost:4000`.

### 2. Frontend
In another terminal:
```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```
Open the Vite URL shown in the terminal. The frontend defaults to the local API at `http://localhost:4000/api`.

## First administrator
On backend startup, the app creates the initial administrator from `ADMIN_EMAIL` and `ADMIN_PASSWORD` if no user with that email exists. Use a long unique password. Do not commit `.env`.

## Live streaming
This starter intentionally does not contain a public ingest key or hard-coded stream secret.
1. Create a live input in your chosen provider (Mux or Cloudflare Stream).
2. Keep ingest credentials and provider API tokens only in backend environment variables.
3. Configure the provider's playback URL in the admin dashboard through a future authenticated admin endpoint, or temporarily add it to the `LIVE_PLAYBACK_URL` environment variable.
4. Set `LIVE_STATUS=live` only while an authorised broadcast is actually running.
5. Embed the provider's HLS playback URL using a provider-supported player. Browser HLS support varies; use a tested HLS.js integration where needed.

The current `/api/live` endpoint reads `LIVE_STATUS` and `LIVE_PLAYBACK_URL` from the backend environment. This is a safe starter status feed, not a complete broadcast control room.

## Before public launch
- Confirm all applicable Uganda/UCC and destination-country requirements with a responsible adult and qualified advisers.
- Obtain rights for music, films, sports footage, images and other third-party content.
- Add a proper provider webhook with signature verification before trusting provider events.
- Configure HTTPS, production CORS origins, secure cookies, backups, monitoring and a privacy policy.
- Add admin CRUD screens and role checks before allowing staff to publish.
- Add moderation and accessibility checks.

## Deployment outline
- Deploy `frontend` to Vercel or another static frontend host.
- Deploy `backend` to a Node-compatible host.
- Use managed MongoDB.
- Configure `VITE_API_URL` to the production API.
- Configure `FRONTEND_ORIGIN` and `COOKIE_SECURE=true` on the backend.
- Point `tv.catcpn.cc.cd` to the frontend host after deployment.
