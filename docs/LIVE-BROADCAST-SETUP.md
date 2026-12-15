# CAT CPN TV — Live broadcast setup

This guide prepares the station for a real live programme from either an Android phone or a computer. The public channel must stay **OFFLINE** until the stream has been tested.

## How the signal reaches the website

1. A camera and microphone capture the programme.
2. A streaming application sends the contribution feed to a streaming service using that service's private connection settings.
3. The streaming service creates a public HTTPS playback output, preferably an HLS playlist ending in `.m3u8`.
4. An authorised CAT CPN TV administrator or producer adds that **public playback URL** in `/admin`.
5. The public website plays the stream when the channel is deliberately marked LIVE.

The website dashboard is a player/control panel. It does not itself capture a camera feed, accept an RTMP ingest feed, or generate a stream.

## Option A — Android phone

- Use a trusted, maintained mobile streaming application that supports the streaming service you have selected.
- Check camera and microphone permissions before the programme.
- Use a stable Wi-Fi or mobile-data connection and keep the phone powered.
- In the streaming service's private setup area, follow its instructions to connect the app. Keep its server/ingest address and stream key private.
- Start with a private/unlisted test stream if the provider offers one. Check the audio, picture, orientation and delay.
- Copy the provider's **public HTTPS playback URL**, not its private contribution/ingest details.

## Option B — Computer

- Install OBS Studio only from its official website.
- Add the intended camera and microphone sources in OBS and check their levels.
- Follow the selected streaming service's official instructions to connect OBS. Enter any private server address or stream key only inside OBS, never in CAT CPN TV.
- Run a private/unlisted test first. Check picture, audio, overlays, and that no private desktop notifications or personal information are visible.
- Copy the provider's **public HTTPS playback URL** for the website.

## Add the public playback URL to CAT CPN TV

1. Open the CAT CPN TV website and go to **Admin**.
2. Sign in with an authorised administrator or producer account.
3. Open **Live broadcast** in the station control menu.
4. Set the broadcast title and on-air description.
5. Paste the public HTTPS playback URL supplied by the streaming service.
6. Use **Open playback link to test**. Confirm the test stream plays in a browser.
7. Keep channel status **Offline / standby** until the scheduled broadcast is ready.
8. At broadcast time, confirm the stream is running and the public playback link works. Then select **Publish as live** and save.
9. When the programme ends, set the channel back to **Offline / standby** and save.

## Important safety and publishing rules

- Never paste stream keys, private ingest URLs, passwords, API tokens or account credentials into the CAT CPN TV dashboard, GitHub, screenshots or chat.
- A playback URL is intended for viewers. Treat it as public; do not use it if it exposes private material.
- Do not mark the channel LIVE just because a URL has been entered. Test actual playback first.
- Arrange streaming accounts and permissions with a responsible adult. Confirm the service's age requirements, costs, local broadcasting requirements and any needed permissions before creating an account or broadcasting.
- Only broadcast content that CAT CPN TV has permission to use, including music, films, sports footage, photographs and interviews. Obtain consent from people appearing on air where appropriate.
- Have a presenter/producer monitor the stream and a clear plan to take the channel offline if the wrong content or private information appears.

## Current implementation boundary

The frontend includes an HLS-capable viewer. The API stores the channel title, description, status and public playback URL. The project does not currently provide camera ingest, a broadcast relay, provider account management, automatic stream-health verification, recording, or a backup stream. Those require separate services and testing.
