// Local protocol test: two peers register with the signalling server and
// route an OFFER from one to the other, exactly like the Android app does
// (same path, key, token and version query params).
// Run: node test-handshake.js  (server must be running on :9000)
const WebSocket = require('ws');

const BASE = 'ws://localhost:9000/peerjs?key=peerjs&version=1.5.5';

function connect(id) {
  return new Promise((resolve, reject) => {
    const ws = new WebSocket(`${BASE}&id=${id}&token=0123456789abcdef`);
    const timer = setTimeout(() => reject(new Error(id + ': no OPEN in 5s')), 5000);
    ws.on('message', (data) => {
      try {
        const msg = JSON.parse(data.toString());
        if (msg.type === 'OPEN') {
          clearTimeout(timer);
          resolve(ws);
        }
      } catch (_) { /* ignore */ }
    });
    ws.on('error', reject);
  });
}

(async () => {
  const a = await connect('ds-TESTA1');
  console.log('peer A registered (OPEN received)');
  const b = await connect('ds-TESTB2');
  console.log('peer B registered (OPEN received)');

  const offerArrived = new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('OFFER never arrived at B')), 5000);
    b.on('message', (data) => {
      try {
        const msg = JSON.parse(data.toString());
        if (msg.type === 'OFFER' && msg.src === 'ds-TESTA1') {
          clearTimeout(timer);
          resolve(msg);
        }
      } catch (_) { /* ignore */ }
    });
  });

  a.send(JSON.stringify({
    type: 'OFFER', dst: 'ds-TESTB2', payload: { sdp: 'test-sdp', type: 'offer' },
  }));
  const offer = await offerArrived;
  console.log('OFFER routed A -> B OK, payload:', JSON.stringify(offer.payload));
  console.log('HANDSHAKE TEST PASSED');
  a.close();
  b.close();
  process.exit(0);
})().catch((e) => {
  console.error('HANDSHAKE TEST FAILED:', e.message);
  process.exit(1);
});
