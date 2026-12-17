# CAT CPN TV Football Match Centre

## Current free-data adapter

The public page reads match information from GET /api/football/matches?days=7.

The backend uses football-data.org v4. Its API token is read only from the backend environment variable FOOTBALL_DATA_API_TOKEN; it must never be exposed to the browser or committed to Git. The endpoint returns a clear unconfigured response until the token is set.

The free provider plan has competition and request limits. The page displays only matches returned by the provider; it does not invent fixtures or scores. Results are cached briefly in the API process and through Vercel shared cache headers to reduce provider calls.

## Enable the free data feed

1. Create a provider account at https://www.football-data.org/client/register.
2. Copy the API token from the provider account.
3. In the Vercel cat-cpntv-api project, add FOOTBALL_DATA_API_TOKEN as an encrypted environment variable for Production (and Preview if required).
4. Redeploy the backend project.
5. Check https://cat-cpntv-api.vercel.app/api/football/matches?days=7 and confirm configured: true with a matches array.

Do not put the token in VITE_ variables, frontend code, or a public file. Never paste it into a public chat or GitHub issue.

## Match video / licensed-feed adapter

Fixture data and video distribution are separate integrations. The normalized match object reserves:

- watchUrl: optional public player or official viewing URL.
- streamProvider: identifier for the authorized video provider.

The free fixtures adapter intentionally returns both as null. It does not scrape stream directories, extract protected video URLs, or proxy third-party broadcasts.

A future licensed provider adapter should implement a server-side contract that maps a provider authorized event identifier to a match ID and returns only the playback URL, embed URL, or player configuration explicitly supplied for website embedding under the station licence. Keep provider credentials on the server. Store the licence territory, allowed domains, expiry, and competition scope with each feed configuration. If embedding is not permitted, show the official broadcaster link instead.

The front-end match cards should remain provider-neutral so a licensed video provider can be added later without replacing the fixtures provider.

## On-site live streams and match highlights

CAT CPN TV now has a public highlights feed at GET /api/football/highlights and protected staff endpoints:
- GET /api/admin/football/videos
- POST /api/admin/football/videos
- PATCH /api/admin/football/videos/:id
- DELETE /api/admin/football/videos/:id (admin only)

The admin dashboard includes a Football videos panel for adding live streams linked to a football-data match ID and match highlights. Every video record requires an explicit rights-confirmation field and an HTTPS embed URL. The backend rejects YouTube hosts and rejects any video host not listed in FOOTBALL_VIDEO_ALLOWED_HOSTS.

Set FOOTBALL_VIDEO_ALLOWED_HOSTS only to exact provider hostnames that have been approved in writing for CAT CPN TV website embedding. This allowlist is a technical safeguard, not a licence. Do not add FIFA+, DAZN, or any other platform domain unless its rights-holder has explicitly authorised embedding. A published highlight appears in the on-site Match highlights section; a published live record is attached to the corresponding match card. Records remain drafts until deliberately published.

The feed is not automatically populated by FIFA or DAZN. No video rights, provider feed, or permission are included with the fixtures API. The page shows an empty state until CAT CPN TV receives an authorised partner feed and staff publish it.
