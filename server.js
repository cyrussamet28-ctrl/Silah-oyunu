import { WebSocketServer, WebSocket } from 'ws';

const port = process.env.PORT || 8080;
const wss = new WebSocketServer({ port });

let oyuncular = {};

wss.on('connection', (ws) => {
  const id = Math.random().toString(36).substring(2, 8);
  oyuncular[id] = { x: 0, y: 0, z: 0, rotY: 0 };

  ws.send(JSON.stringify({ type: 'init', id }));

  ws.on('message', (msg) => {
    const data = JSON.parse(msg);

    if (data.type === 'hareket') {
      oyuncular[id] = { x: data.x, y: data.y, z: data.z, rotY: data.rotY };
      broadcast({ type: 'durum', oyuncular });
    }

    if (data.type === 'ates') {
      broadcast({ type: 'ates', id, x: data.x, y: data.y, z: data.z, dir: data.dir }, ws);
    }
  });

  ws.on('close', () => {
    delete oyuncular[id];
    broadcast({ type: 'cikti', id });
  });
});

function broadcast(veri, haric = null) {
  const mesaj = JSON.stringify(veri);
  wss.clients.forEach((client) => {
    if (client !== haric && client.readyState === WebSocket.OPEN) {
      client.send(mesaj);
    }
  });
}

console.log('Online sunucu portta calisiyor:', port);

