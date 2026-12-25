// Sign in with Google, using the server-side OpenID Connect code flow with PKCE.
// Only the "openid" scope is requested, so Google never sends a name, email or photo.
import { createHash, randomBytes, timingSafeEqual } from 'node:crypto';
import { mergeUsers, newSession, userForToken } from './db.js';

const MINUTES = 10;
const MAX_PENDING = 5000;
const random = () => randomBytes(32).toString('base64url');
const same = (a, b) => typeof a === 'string' && a.length === b.length && timingSafeEqual(Buffer.from(a), Buffer.from(b));

export function createGoogle(db, { clientId, clientSecret, origin, now = Date.now, fetch = globalThis.fetch } = {}) {
  const enabled = Boolean(clientId && clientSecret && origin);
  const redirectUri = `${origin}/auth/google/callback`;
  const pending = new Map(); // state -> { nonce, verifier, linkTo, until, userId }

  function find(state) {
    const p = pending.get(state);
    if (p && p.until > now()) return p;
    pending.delete(state);
    return null;
  }

  // The state also goes in an HttpOnly cookie, so only the browser that started can finish.
  function start(token) {
    for (const [k, p] of pending) if (p.until <= now()) pending.delete(k);
    if (pending.size >= MAX_PENDING) return null;
    const state = random();
    const p = { nonce: random(), verifier: random(), linkTo: token ? userForToken(db, token)?.id : undefined, until: now() + MINUTES * 60000 };
    pending.set(state, p);
    const url = new URL('https://accounts.google.com/o/oauth2/v2/auth');
    url.search = new URLSearchParams({
      client_id: clientId, redirect_uri: redirectUri, response_type: 'code', scope: 'openid', state, nonce: p.nonce,
      code_challenge: createHash('sha256').update(p.verifier).digest('base64url'), code_challenge_method: 'S256', prompt: 'select_account',
    });
    return { url: url.href, state };
  }

  // The ID token comes straight from Google over TLS, so its claims are checked but not its signature
  // (OpenID Connect Core, 3.1.3.7).
  async function googleId(code, p) {
    const res = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST', signal: AbortSignal.timeout(10000),
      body: new URLSearchParams({ code, client_id: clientId, client_secret: clientSecret, redirect_uri: redirectUri, grant_type: 'authorization_code', code_verifier: p.verifier }),
    });
    if (!res.ok) throw new Error(`Google token request failed: ${res.status}`);
    const claims = JSON.parse(Buffer.from((await res.json()).id_token.split('.')[1], 'base64url'));
    const ok = ['https://accounts.google.com', 'accounts.google.com'].includes(claims.iss)
      && claims.aud === clientId && claims.exp * 1000 > now() && claims.nonce === p.nonce && claims.sub;
    if (!ok) throw new Error('Google ID token rejected');
    return String(claims.sub);
  }

  function signIn(sub, linkTo) {
    db.exec('BEGIN IMMEDIATE');
    try {
      const known = db.prepare('SELECT id FROM users WHERE google = ?').get(sub);
      const device = linkTo && db.prepare('SELECT id, google, banned FROM users WHERE id = ?').get(linkTo);
      let id = known?.id;
      if (known && device && !device.google && !device.banned) mergeUsers(db, device.id, known.id);
      if (!known && device && !device.google) db.prepare('UPDATE users SET google = ? WHERE id = ?').run(sub, id = device.id);
      id ??= Number(db.prepare("INSERT INTO users (name, token, google, created) VALUES ('', ?, ?, ?)").run(random(), sub, now()).lastInsertRowid);
      db.exec('COMMIT');
      return id;
    } catch (e) {
      db.exec('ROLLBACK');
      throw e;
    }
  }

  async function callback(query, cookie) {
    const state = query.get('state') ?? '';
    const p = same(cookie, state) && find(state);
    if (!p || p.used || !query.get('code')) return '/#signin-failed';
    p.used = true;
    try {
      p.userId = signIn(await googleId(query.get('code'), p), p.linkTo);
      return '/#signed-in';
    } catch (e) {
      pending.delete(state);
      console.error(e.message);
      return '/#signin-failed';
    }
  }

  // The page collects its session here, so no token ever appears in a URL.
  function finish(cookie) {
    const p = cookie && find(cookie);
    if (!p?.userId) return null;
    pending.delete(cookie);
    return { token: newSession(db, p.userId, now()) };
  }

  return { enabled, start, callback, finish, cookieSeconds: MINUTES * 60 };
}
