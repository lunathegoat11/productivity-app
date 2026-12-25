import { createServer } from 'node:http';
import { mkdirSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { dirname, extname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { openDb } from './db.js';
import { createApi, Refusal } from './api.js';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
// Only these paths are public. Everything else, the database included, is a 404.
const PUBLIC = /^\/(index\.html|admin\.html|sw\.js|manifest\.webmanifest|icon\.svg|css\/[\w-]+\.css|js\/[\w-]+\.js)$/;
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.webmanifest': 'application/manifest+json' };
const HEADERS = {
  'Content-Security-Policy': "default-src 'self'; style-src 'self' 'unsafe-inline'; frame-ancestors 'none'",
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'no-referrer',
};

async function readJson(req) {
  let text = '';
  for await (const chunk of req.setEncoding('utf8')) {
    text += chunk;
    if (text.length > 10000) throw new Refusal(413, 'Too much data.');
  }
  try {
    const body = JSON.parse(text || '{}');
    if (body && typeof body === 'object') return body;
  } catch { /* refused below */ }
  throw new Refusal(400, 'Bad request.');
}

// ipHeader: the header holding the visitor's address. Only safe behind a host that always sets it.
export function createApp(db, { ipHeader, now, adminPassword } = {}) {
  const api = createApi(db, { now, adminPassword });
  return createServer(async (req, res) => {
    const send = (status, type, body) => res.writeHead(status, { ...HEADERS, 'Content-Type': type, 'Cache-Control': type === 'application/json' ? 'no-store' : 'no-cache' }).end(body);
    try {
      const url = new URL(req.url, 'http://localhost');
      if (url.pathname.startsWith('/api/')) {
        const out = api({
          method: req.method, path: url.pathname.slice(4), query: url.searchParams,
          body: req.method === 'POST' ? await readJson(req) : {},
          token: req.headers.authorization?.replace(/^Bearer /, ''),
          ip: (ipHeader && req.headers[ipHeader.toLowerCase()]) || req.socket.remoteAddress,
        });
        return send(200, 'application/json', JSON.stringify(out));
      }
      const path = url.pathname === '/' ? '/index.html' : url.pathname;
      if (!PUBLIC.test(path) || !['GET', 'HEAD'].includes(req.method)) return send(404, 'text/plain', 'Not found');
      send(200, TYPES[extname(path)], await readFile(ROOT + path.slice(1)));
    } catch (e) {
      if (e instanceof Refusal) return send(e.status, 'application/json', JSON.stringify({ error: e.message }));
      if (e.code === 'ENOENT') return send(404, 'text/plain', 'Not found');
      console.error(e);
      send(500, 'application/json', JSON.stringify({ error: 'Something went wrong.' }));
    }
  });
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const path = process.env.DB_PATH || `${ROOT}data/learn.db`;
  mkdirSync(dirname(path), { recursive: true });
  const port = Number(process.env.PORT) || 8080;
  createApp(openDb(path), { ipHeader: process.env.IP_HEADER, adminPassword: process.env.ADMIN_PASSWORD }).listen(port, () => console.log(`http://localhost:${port}`));
}
