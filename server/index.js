import { createServer } from 'node:http';
import { mkdirSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { dirname, extname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { openDb } from './db.js';
import { createApi, Refusal } from './api.js';
import { createGoogle } from './google.js';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
// Only these paths are public. Everything else, the database included, is a 404.
const PUBLIC = /^\/(index\.html|admin\.html|sw\.js|manifest\.webmanifest|icon\.svg|css\/[\w-]+\.css|js\/[\w-]+\.js|fonts\/[\w-]+\.woff2)$/;
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.webmanifest': 'application/manifest+json' };
const HEADERS = {
  'Content-Security-Policy': "default-src 'self'; style-src 'self' 'unsafe-inline'; frame-ancestors 'none'",
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'no-referrer',
};

async function readJson(req) {
  let text = '';
  for await (const chunk of req.setEncoding('utf8')) {
    text += chunk;
    if (text.length > 60000) throw new Refusal(413, 'Too much data.');
  }
  try {
    const body = JSON.parse(text || '{}');
    if (body && typeof body === 'object') return body;
  } catch { /* refused below */ }
  throw new Refusal(400, 'Bad request.');
}

// ipHeader: the header holding the visitor's address. Only safe behind a host that always sets it.
export function createApp(db, { ipHeader, now, adminPassword, google: googleOptions } = {}) {
  const api = createApi(db, { now, adminPassword });
  const google = createGoogle(db, { now, ...googleOptions });
  const secure = googleOptions?.origin?.startsWith('https:') ? '; Secure' : '';
  const setCookie = (value, seconds) => `signin=${value}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${seconds}${secure}`;
  return createServer(async (req, res) => {
    const send = (status, type, body) => res.writeHead(status, { ...HEADERS, 'Content-Type': type, 'Cache-Control': type === 'application/json' ? 'no-store' : 'no-cache' }).end(body);
    try {
      const url = new URL(req.url, 'http://localhost');
      const cookie = req.headers.cookie?.match(/(?:^|; )signin=([\w-]+)/)?.[1];
      const token = req.headers.authorization?.replace(/^Bearer /, '');
      switch (`${req.method} ${url.pathname}`) {
        case 'GET /api/config': return send(200, 'application/json', JSON.stringify({ google: google.enabled }));
        case 'POST /api/google/start': {
          if ((await readJson(req)).over13 !== true) throw new Refusal(403, 'This app is for people aged 13 and over.');
          const begun = google.enabled && google.start(token);
          if (!begun) throw new Refusal(503, 'Google sign-in is not available right now.');
          res.setHeader('Set-Cookie', setCookie(begun.state, google.cookieSeconds));
          return send(200, 'application/json', JSON.stringify({ url: begun.url }));
        }
        case 'GET /auth/google/callback':
          return res.writeHead(302, { ...HEADERS, Location: await google.callback(url.searchParams, cookie), 'Cache-Control': 'no-store' }).end();
        case 'POST /api/google/finish': {
          const done = google.finish(cookie);
          if (!done) throw new Refusal(400, 'Google sign-in did not finish. Please try again.');
          res.setHeader('Set-Cookie', setCookie('', 0));
          return send(200, 'application/json', JSON.stringify(done));
        }
      }
      if (url.pathname.startsWith('/api/')) {
        const out = api({
          method: req.method, path: url.pathname.slice(4), query: url.searchParams,
          body: req.method === 'POST' ? await readJson(req) : {},
          token,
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
  createApp(openDb(path), {
    ipHeader: process.env.IP_HEADER,
    adminPassword: process.env.ADMIN_PASSWORD,
    google: { clientId: process.env.GOOGLE_CLIENT_ID, clientSecret: process.env.GOOGLE_CLIENT_SECRET, origin: process.env.PUBLIC_URL?.replace(/\/$/, '') },
  }).listen(port, () => console.log(`http://localhost:${port}`));
}
