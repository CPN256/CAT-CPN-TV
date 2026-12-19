# CAT CPN TV live streaming server

This folder contains a MediaMTX + Caddy deployment for receiving a mobile RTMP broadcast and serving HLS playback to the CAT CPN TV website.

## Architecture

Android phone (PRISM Live Studio) -> RTMP -> MediaMTX -> HLS over HTTPS -> CAT CPN TV live player.

Vercel continues to host the website and API. MediaMTX must run on a separate Linux server or VPS that can stay online during broadcasts.

## Before deployment

1. Obtain a Linux server/VPS with a public IPv4 address and Docker Compose.
2. Add a DNS A record for stream.catcpn.cc.cd pointing to that server's public IP.
3. Allow inbound TCP ports 80, 443 and 1935 in the server firewall. Port 443/UDP is optional for HTTP/3.
4. Copy this folder to the server.
5. In this folder, copy .env.example to .env and set CATCPN_RTMP_PASSWORD to a long, unique password. Keep .env private and never upload it to GitHub.
6. The Compose environment variable overrides the publisher password in MediaMTX at runtime.
7. Start the services with docker compose up -d.
8. Check logs with docker compose logs -f mediamtx caddy.

Caddy obtains and renews the HTTPS certificate after DNS points to the server and ports 80/443 are reachable.

## PRISM Live Studio settings (Android)

In PRISM, choose LIVE -> Ready -> Add platform / Custom RTMP.

Server URL: rtmp://stream.catcpn.cc.cd/live?user=publisher&pass=YOUR_CATCPN_RTMP_PASSWORD
Stream key: catcpn

Keep the password private. Do not send screenshots showing the full server URL or password to anyone.

PRISM's custom RTMP workflow is documented at https://guide.prismlive.com/mobile/guides/streaming/rtmp/using-custom-rtmp

## Website playback URL

After a stream is publishing, its HLS playback URL is:

https://stream.catcpn.cc.cd/live/catcpn/index.m3u8

The existing CAT CPN TV homepage already reads /api/live and supports HLS playback. Once the streaming server is tested, set the live-channel record returned by that API to status=live and playbackUrl=https://stream.catcpn.cc.cd/live/catcpn/index.m3u8.

When the broadcast ends, set status=offline.

## Security and operations

- Only the named publisher account has permission to publish to live/catcpn; anonymous viewers have read-only permission.
- Do not expose MediaMTX's control API or RTMP publishing credentials publicly.
- Back up the server configuration and rotate the publisher password if it is exposed.
- Start with a short test before announcing a public broadcast.
- Use only footage, music and images CAT CPN TV has permission to broadcast.
- Check camera framing and avoid showing private information such as a home, school, precise location, personal documents or other people's faces without their permission.
- Have a trusted adult review public broadcasts and help moderate audience interaction.

## Important

This is a deployment template, not a running streaming service. It will not go live until a separate server is provisioned, DNS is configured, the services are started, and the website's /api/live setting is updated and tested.
