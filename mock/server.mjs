// Dev-only mock of the LocalStream server (CONTRACT.md). Node built-ins only.
// Usage: node mock/server.mjs   (listens on 8787)
import http from 'node:http';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const PORT = Number(process.env.LOCALSTREAM_HTTP_PORT || 8787);
const now = () => Date.now();

const config = { serverId: 'mock-1', serverName: 'Mock Laptop', mediaRoot: '/home/mock/Movies' };
const lib = { indexing: false };

const FILES = [
  'Action/Heat (1995).mkv', 'Action/Die Hard (1988).mp4', 'Action/Marvel/Iron Man (2008).mkv',
  'Action/Marvel/The Avengers (2012).mkv', 'Drama/The Shawshank Redemption (1994).mkv',
  'Drama/A Very Long Title That Keeps Going And Going To Test Wrapping Behaviour (Extended Director\'s Cut 2019).mkv',
  'Sci-Fi/Blade Runner 2049 (2017).mkv', 'Sci-Fi/Arrival (2016).mp4', 'Sci-Fi/Interstellar (2014).mkv',
  'Home Videos/Holiday 2023.mov', 'Heat Wave Documentary.mp4',
].map((p, i) => ({ path: p, size: 1e9 + i * 7e7, mtimeMs: 1700000000000 + i * 1e8, durationMs: i === 10 ? null : (5400 + i * 420) * 1000 }));
const title = (p) => path.basename(p).replace(/\.[^.]+$/, '');
const thumb = (p) => `/api/thumb?path=${encodeURIComponent(p)}`;
const videoEntry = (f) => ({ type: 'video', name: path.basename(f.path), title: title(f.path), path: f.path, size: f.size, mtimeMs: f.mtimeMs, durationMs: f.durationMs, thumb: thumb(f.path), subtitles: [] });

const clients = [
  { id: 'tv1', name: 'Living Room TV', platform: 'tv', address: '192.168.1.31', connectedAt: now() - 3600e3, lastSeen: now(), nowPlaying: { path: FILES[6].path, title: title(FILES[6].path), positionMs: 1234000, durationMs: FILES[6].durationMs, state: 'playing', updatedAt: now() } },
  { id: 'ph1', name: 'Pixel 7', platform: 'phone', address: '192.168.1.42', connectedAt: now() - 300e3, lastSeen: now(), nowPlaying: null },
];
if (process.env.MOCK_CLIENTS === '0') clients.length = 0;
if (process.env.MOCK_CLIENTS === '1') clients.length = 1;

setInterval(() => {
  for (const c of clients) {
    const np = c.nowPlaying;
    if (np && np.state === 'playing') np.positionMs = Math.min(np.durationMs, np.positionMs + 1000);
    c.lastSeen = now();
  }
}, 1000);

const state = () => ({
  config: { ...config },
  addresses: Object.values(os.networkInterfaces()).flat().filter((a) => a && a.family === 'IPv4' && !a.internal).map((a) => a.address).slice(0, 2).concat([]).length ? Object.values(os.networkInterfaces()).flat().filter((a) => a && a.family === 'IPv4' && !a.internal).map((a) => a.address).slice(0, 2) : ['192.168.1.20'],
  library: { videoCount: FILES.length, indexing: lib.indexing, thumbsPending: lib.indexing ? 4 : 0 },
  clients,
});

const json = (res, code, body) => {
  res.writeHead(code, { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' });
  res.end(JSON.stringify(body));
};
const err = (res, code, error, message) => json(res, code, { error, message: message || error });
const readBody = (req) => new Promise((r) => { let b = ''; req.on('data', (d) => (b += d)); req.on('end', () => { try { r(JSON.parse(b || '{}')); } catch { r({}); } }); });

function browse(rel) {
  const prefix = rel ? `${rel}/` : '';
  const under = FILES.filter((f) => f.path.startsWith(prefix));
  if (rel && under.length === 0) return null;
  const dirs = new Map();
  const vids = [];
  for (const f of under) {
    const rest = f.path.slice(prefix.length);
    const i = rest.indexOf('/');
    if (i < 0) vids.push(f);
    else { const d = rest.slice(0, i); dirs.set(d, [...(dirs.get(d) || []), f]); }
  }
  return {
    path: rel, name: rel ? path.basename(rel) : 'Library', parent: rel ? path.dirname(rel).replace(/^\.$/, '') : null,
    entries: [
      ...[...dirs].map(([d, fs_]) => ({ type: 'dir', name: d, path: prefix + d, videoCount: fs_.length, thumb: d === 'Home Videos' ? null : thumb(prefix + d) })),
      ...vids.map(videoEntry),
    ],
  };
}

const svgThumb = (p) => {
  const hue = [...p].reduce((a, c) => a + c.charCodeAt(0), 0) % 360;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 270"><rect width="480" height="270" fill="hsl(${hue} 35% 22%)"/><circle cx="360" cy="70" r="90" fill="hsl(${(hue + 40) % 360} 45% 32%)"/><text x="24" y="240" font-family="sans-serif" font-size="26" fill="#fff" fill-opacity=".8">${title(p).slice(0, 22).replace(/[<&]/g, '')}</text></svg>`;
};

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://x');
  const p = url.pathname;
  const q = url.searchParams;
  try {
    if (p === '/api/info') return json(res, 200, { app: 'localstream', v: 1, id: config.serverId, name: config.serverName, hasLibrary: !!config.mediaRoot });
    if (p === '/api/admin/state') return json(res, 200, state());
    if (p === '/api/browse') {
      if (!config.mediaRoot) return err(res, 503, 'no_library');
      const b = browse(q.get('path') || '');
      return b ? json(res, 200, b) : err(res, 404, 'not_found');
    }
    if (p === '/api/search') {
      const s = (q.get('q') || '').toLowerCase();
      return json(res, 200, { q: s, results: FILES.filter((f) => f.path.toLowerCase().includes(s)).map(videoEntry) });
    }
    if (p === '/api/thumb') {
      const tp = q.get('path') || '';
      if (tp.includes('Shawshank') || tp === 'Home Videos') return err(res, 404, 'not_found');
      res.writeHead(200, { 'Content-Type': 'image/svg+xml' });
      return res.end(svgThumb(tp));
    }
    if (p === '/api/admin/fs') {
      const dir = q.get('path') || os.homedir();
      let names;
      try { names = fs.readdirSync(dir, { withFileTypes: true }); } catch { return err(res, 400, 'bad_dir', 'Cannot read that folder'); }
      const dirs = names.filter((d) => d.isDirectory() && !d.name.startsWith('.')).map((d) => ({ name: d.name, path: path.join(dir, d.name) })).sort((a, b) => a.name.localeCompare(b.name));
      return json(res, 200, { path: dir, parent: dir === '/' ? null : path.dirname(dir), dirs });
    }
    if (p === '/api/admin/config' && req.method === 'PUT') {
      const b = await readBody(req);
      if (b.mediaRoot !== undefined) {
        try { fs.accessSync(b.mediaRoot, fs.constants.R_OK); if (!fs.statSync(b.mediaRoot).isDirectory()) throw new Error(); } catch { return err(res, 400, 'bad_dir', 'Folder does not exist or is not readable'); }
        if (b.mediaRoot.includes('Documents')) return err(res, 400, 'bad_dir', 'Mock rejects folders containing "Documents"');
        config.mediaRoot = b.mediaRoot;
        lib.indexing = true; setTimeout(() => (lib.indexing = false), 3000);
      }
      if (b.serverName) config.serverName = b.serverName;
      return json(res, 200, state());
    }
    if (p === '/api/admin/reindex' && req.method === 'POST') { lib.indexing = true; setTimeout(() => (lib.indexing = false), 3000); res.writeHead(202); return res.end(); }
    if (p === '/api/admin/play' && req.method === 'POST') {
      const b = await readBody(req);
      const c = clients.find((x) => x.id === b.clientId);
      if (!c) return err(res, 404, 'client_offline', 'Device is offline');
      const f = FILES.find((x) => x.path === b.path);
      if (!f) return err(res, 404, 'not_found');
      c.nowPlaying = { path: f.path, title: title(f.path), positionMs: b.startPositionMs ?? 0, durationMs: f.durationMs || 3600000, state: 'playing', updatedAt: now() };
      return json(res, 200, { ok: true });
    }
    if (p === '/api/admin/control' && req.method === 'POST') {
      const b = await readBody(req);
      const c = clients.find((x) => x.id === b.clientId);
      if (!c) return err(res, 404, 'client_offline', 'Device is offline');
      const np = c.nowPlaying;
      if (np) {
        if (b.action === 'pause') np.state = 'paused';
        if (b.action === 'resume') np.state = 'playing';
        if (b.action === 'seek') np.positionMs = b.positionMs ?? np.positionMs;
        if (b.action === 'stop') c.nowPlaying = null;
      }
      return json(res, 200, { ok: true });
    }
    err(res, 404, 'not_found');
  } catch (e) {
    err(res, 500, 'internal', String(e));
  }
});

// Minimal WebSocket: handshake + unmasked server text frames.
const sockets = new Set();
server.on('upgrade', (req, socket) => {
  if (!req.url.startsWith('/ws/admin')) return socket.destroy();
  const accept = crypto.createHash('sha1').update(`${req.headers['sec-websocket-key']}258EAFA5-E914-47DA-95CA-C5AB0DC85B11`).digest('base64');
  socket.write(`HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Accept: ${accept}\r\n\r\n`);
  sockets.add(socket);
  socket.on('close', () => sockets.delete(socket));
  socket.on('error', () => sockets.delete(socket));
  socket.on('data', () => {});
});
function frame(text) {
  const payload = Buffer.from(text);
  const n = payload.length;
  const head = n < 126 ? Buffer.from([0x81, n]) : Buffer.from([0x81, 126, n >> 8, n & 255]);
  return Buffer.concat([head, payload]);
}
setInterval(() => {
  if (process.env.MOCK_NO_WS) return;
  const f = frame(JSON.stringify({ type: 'state', ...state() }));
  for (const s of sockets) s.write(f);
}, 1000);

server.listen(PORT, () => console.log(`mock LocalStream server on :${PORT}`));
