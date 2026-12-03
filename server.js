// Servidor de señalización: solo conecta a las personas entre sí.
// El video va directo de navegador a navegador (WebRTC).
const http = require('http');
const fs = require('fs');
const path = require('path');
const { WebSocketServer } = require('ws');

const PORT = process.env.PORT || 3000;
const MAX_VIEWERS = 20;
const CLAVE = process.env.CLAVE || ''; // clave para poder compartir (se configura en Render)
const rooms = new Map(); // código -> { host, viewers: Map(id -> ws) }
let counter = 0;

const html = fs.readFileSync(path.join(__dirname, 'public', 'index.html'));
const server = http.createServer((req, res) => {
  if (req.url === '/health') { res.writeHead(200); return res.end('ok'); }
  res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
  res.end(html);
});

const wss = new WebSocketServer({ server, maxPayload: 64 * 1024 });

function send(ws, obj) {
  if (ws && ws.readyState === 1) ws.send(JSON.stringify(obj));
}
function newCode() {
  const a = 'abcdefghjkmnpqrstuvwxyz23456789';
  let c;
  do { c = Array.from({ length: 6 }, () => a[Math.floor(Math.random() * a.length)]).join(''); }
  while (rooms.has(c));
  return c;
}
function leave(ws) {
  const r = rooms.get(ws.room);
  if (!r) return;
  if (ws.role === 'host') {
    r.viewers.forEach(v => send(v, { type: 'bye' }));
    rooms.delete(ws.room);
  } else {
    r.viewers.delete(ws.id);
    send(r.host, { type: 'gone', id: ws.id });
  }
  ws.room = null;
}

wss.on('connection', ws => {
  ws.id = 'v' + (++counter);
  ws.alive = true;
  ws.on('pong', () => { ws.alive = true; });
  ws.on('message', raw => {
    let m;
    try { m = JSON.parse(raw); } catch { return; }
    if (m.type === 'host' && !ws.room) {
      if (!CLAVE || m.clave !== CLAVE) {
        setTimeout(() => send(ws, { type: 'error', msg: 'clave' }), 1000);
        return;
      }
      const code = newCode();
      rooms.set(code, { host: ws, viewers: new Map() });
      ws.room = code; ws.role = 'host';
      send(ws, { type: 'hosting', code });
    } else if (m.type === 'join' && !ws.room) {
      const code = String(m.code || '').toLowerCase();
      const r = rooms.get(code);
      if (!r) return send(ws, { type: 'error', msg: 'noroom' });
      if (r.viewers.size >= MAX_VIEWERS) return send(ws, { type: 'error', msg: 'full' });
      r.viewers.set(ws.id, ws);
      ws.room = code; ws.role = 'viewer';
      send(ws, { type: 'joined' });
      send(r.host, { type: 'viewer', id: ws.id });
    } else if (m.type === 'relay') {
      const r = rooms.get(ws.room);
      if (!r) return;
      if (ws.role === 'host') send(r.viewers.get(m.to), { type: 'relay', data: m.data });
      else send(r.host, { type: 'relay', from: ws.id, data: m.data });
    }
  });
  ws.on('close', () => leave(ws));
});

// Limpia conexiones muertas
setInterval(() => {
  wss.clients.forEach(ws => {
    if (!ws.alive) return ws.terminate();
    ws.alive = false; ws.ping();
  });
}, 30000);

server.listen(PORT, () => console.log('Funcionando en el puerto ' + PORT));
