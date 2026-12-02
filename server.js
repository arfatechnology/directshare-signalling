// DirectShare signalling server (PeerJS protocol, peerjs 1.x).
//
// This server ONLY routes signalling: peer IDs, SDP offers/answers and ICE
// candidates (a few KB of text). File bytes NEVER pass through here — they
// travel directly between the two devices over the WebRTC DataChannel.
//
// It speaks the same protocol as the public broker 0.peerjs.com that the
// DirectShare Android app uses today:
//   wss://<host>/peerjs?key=peerjs&id=<peerId>&token=<token>&version=1.5.5
// so the app only needs its signalling HOST changed to point here —
// path, key and protocol version stay identical.
//
// PATH NOTE (verified against peer@1.0.2 source): the server's WebSocket
// endpoint is always <mount-path> + "/peerjs". The app connects to
// "/peerjs", so the peer server must be mounted at "/" — mounting it at
// "/peerjs" would put the endpoint at "/peerjs/peerjs" and every client
// handshake would fail with HTTP 400.
//
// Deploy: free tier on Render (no card). Render sets PORT itself and
// terminates TLS in front of the service, so `proxied: true` is required.
// GET / answers 200 so the service has a health endpoint.
const express = require('express');
const { ExpressPeerServer } = require('peer');

const PORT = Number(process.env.PORT || 9000);

const app = express();

app.get('/', (_req, res) => {
  res.status(200).send('DirectShare signalling OK');
});

const server = app.listen(PORT, () => {
  console.log(`DirectShare signalling listening on port ${PORT} (WS path /peerjs)`);
});

const peerServer = ExpressPeerServer(server, {
  path: '/',
  key: 'peerjs',
  allow_discovery: false,
  proxied: true,
});
app.use('/', peerServer);

peerServer.on('connection', (client) => {
  console.log('peer connected:', client.getId());
});
peerServer.on('disconnect', (client) => {
  console.log('peer disconnected:', client.getId());
});
