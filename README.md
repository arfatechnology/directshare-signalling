# DirectShare signalling server

Self-hosted PeerJS signalling for the DirectShare Android app. Replaces the
public test broker `0.peerjs.com` so signalling no longer depends on a
shared, rate-limited free broker.

**What passes through here:** peer IDs, SDP offers/answers, ICE candidates
(a few KB of text per share). **What never does:** file bytes — those travel
P2P over the WebRTC DataChannel directly between the two devices.

## Deploy (Render free tier, no card)

1. Create a **Web Service** from this repo.
2. Build command: `npm install`
3. Start command: `npm start`
4. Instance type: **Free** (512 MB, 750 hrs/month — one service running
   24/7 uses ~720 hrs, so a full month is covered).
5. Render assigns the URL, e.g. `https://directshare-signalling.onrender.com`.

Note: free services sleep after 15 minutes without traffic; the first share
after a sleep takes ~30–60 seconds while the service wakes up.

## App side

In the Android app, `PeerJsSignalling.HOST` changes from `0.peerjs.com` to
the Render host (e.g. `directshare-signalling.onrender.com`). Path
(`/peerjs`), key (`peerjs`) and protocol version (`1.5.5`) stay the same.

## Local test

```
npm install
npm start          # listens on :9000
node test-handshake.js   # two test peers register + route an OFFER
```
