import test from 'node:test';
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { createHash } from 'node:crypto';
import { rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { openDb } from '../server/db.js';
import { createApp } from '../server/index.js';
import * as E from '../js/engine.js';

async function setup(t) {
  const db = openDb(':memory:');
  const fake = { sub: 'g-1', claims: {}, nonce: null };
  const google = {
    clientId: 'id', clientSecret: 'secret', origin: 'http://app.test',
    fetch: async (url, { body }) => {
      fake.sent = body;
      const claims = { iss: 'https://accounts.google.com', aud: 'id', exp: Date.now() / 1000 + 60, nonce: fake.nonce, sub: fake.sub, ...fake.claims };
      return new Response(JSON.stringify({ id_token: `x.${Buffer.from(JSON.stringify(claims)).toString('base64url')}.x` }));
    },
  };
  const server = createApp(db, { google });
  await new Promise((r) => server.listen(0, r));
  t.after(() => server.close());
  const base = `http://localhost:${server.address().port}`;
  const call = async (token, method, path, body, cookie = '') => {
    const r = await fetch(`${base}/api${path}`, { method, headers: { Authorization: `Bearer ${token}`, cookie }, body: body && JSON.stringify(body) });
    return { status: r.status, cookie: r.headers.get('set-cookie'), ...(await r.json()) };
  };
  const begin = async (token = '') => {
    const r = await call(token, 'POST', '/google/start', { over13: true });
    const url = new URL(r.url);
    fake.nonce = url.searchParams.get('nonce');
    return { url, state: url.searchParams.get('state'), cookie: r.cookie.split(';')[0], raw: r.cookie };
  };
  const back = async (state, cookie, code = 'c') => (await fetch(`${base}/auth/google/callback?state=${state}&code=${code}`, { redirect: 'manual', headers: { cookie } })).headers.get('location');
  const signIn = async (token) => {
    const b = await begin(token);
    assert.equal(await back(b.state, b.cookie), '/#signed-in');
    return (await call('', 'POST', '/google/finish', {}, b.cookie)).token;
  };
  return { db, fake, base, call, begin, back, signIn };
}

test('google: asks only for an ID, and uses PKCE', async (t) => {
  const { begin, back, fake, call } = await setup(t);
  assert.equal((await call('', 'POST', '/google/start', {})).status, 403);
  const b = await begin();
  assert.equal(b.url.searchParams.get('scope'), 'openid');
  assert.match(b.raw, /HttpOnly; SameSite=Lax/);
  await back(b.state, b.cookie);
  assert.equal(createHash('sha256').update(fake.sent.get('code_verifier')).digest('base64url'), b.url.searchParams.get('code_challenge'));
});

test('google: refuses forged, replayed and mismatched sign-ins', async (t) => {
  const { begin, back, fake, call } = await setup(t);
  let b = await begin();
  assert.equal(await back(b.state, ''), '/#signin-failed'); // another browser
  assert.equal(await back('made-up', 'signin=made-up'), '/#signin-failed');
  assert.equal((await call('', 'POST', '/google/finish', {}, b.cookie)).status, 400); // not finished yet
  assert.equal(await back(b.state, b.cookie), '/#signed-in');
  assert.equal(await back(b.state, b.cookie), '/#signin-failed');
  assert.ok((await call('', 'POST', '/google/finish', {}, b.cookie)).token);
  assert.equal((await call('', 'POST', '/google/finish', {}, b.cookie)).status, 400);
  for (const claims of [{ aud: 'other' }, { iss: 'https://evil.test' }, { nonce: 'x' }, { exp: 1 }, { sub: '' }]) {
    b = await begin();
    fake.claims = claims;
    assert.equal(await back(b.state, b.cookie), '/#signin-failed', JSON.stringify(claims));
  }
});

test('google: two devices share an account, and signing out affects one', async (t) => {
  const { call, signIn } = await setup(t);
  const phone = await signIn(), laptop = await signIn();
  assert.equal((await call(phone, 'POST', '/groups', { name: 'Owls', tier: 'high' })).status, 403); // no nickname yet
  await call(phone, 'POST', '/me/name', { name: 'Ann' });
  assert.equal((await call(laptop, 'GET', '/me')).name, 'Ann');
  await call(phone, 'POST', '/progress', { progress: { done: { 'ai-h1': 3 }, xp: 30 } });
  const { progress } = await call(laptop, 'POST', '/progress', { progress: { done: { 'bio-h1': 2 }, xp: 25 } });
  assert.deepEqual([progress.done, progress.xp], [{ 'ai-h1': 3, 'bio-h1': 2 }, 30]);
  await call(phone, 'POST', '/logout', {});
  assert.equal((await call(phone, 'GET', '/me')).status, 401);
  assert.equal((await call(laptop, 'GET', '/me')).status, 200);
});

test('google: keeps the groups of a nickname-only account', async (t) => {
  const { call, signIn, db } = await setup(t);
  const { token } = await call('', 'POST', '/signup', { name: 'Ann', over13: true });
  assert.equal((await call(token, 'POST', '/progress', { progress: {} })).status, 403);
  await call(token, 'POST', '/groups', { name: 'Owls', tier: 'high' });
  const linked = await signIn(token);
  assert.equal((await call(linked, 'GET', '/me')).groups.length, 1);
  // A second nickname-only account on another device joins the same Google account.
  const other = (await call('', 'POST', '/signup', { name: 'Ann2', over13: true })).token;
  const { id } = await call(other, 'POST', '/groups', { name: 'Bats', tier: 'high' });
  const merged = await signIn(other);
  assert.deepEqual((await call(merged, 'GET', '/me')).groups.map((g) => g.name), ['Owls', 'Bats']);
  assert.equal((await call(merged, 'GET', `/groups/${id}`)).isOwner, true);
  assert.equal(db.prepare('SELECT count(*) n FROM users').get().n, 1);
});

test('accounts made before this version still work', (t) => {
  const path = `${tmpdir()}/learn-upgrade-${process.pid}.db`;
  t.after(() => ['', '-wal', '-shm'].forEach((x) => rmSync(path + x, { force: true })));
  const old = new DatabaseSync(path);
  old.exec("CREATE TABLE users (id INTEGER PRIMARY KEY, name TEXT NOT NULL, token TEXT NOT NULL UNIQUE, banned INTEGER NOT NULL DEFAULT 0, created INTEGER NOT NULL); INSERT INTO users VALUES (1, 'Ann', 'hash', 0, 1)");
  old.close();
  for (let i = 0; i < 2; i++) { const db = openDb(path); assert.equal(db.prepare('SELECT count(*) n FROM sessions WHERE user_id = 1').get().n, 1); db.close(); }
});

test('progress: junk is dropped, and merging keeps the latest review', () => {
  assert.deepEqual(E.cleanProgress({ done: { a: 9, b: 2, '<x>': 1 }, xp: -5, lastDay: 'soon', review: { q: { box: 9, due: 1 } } }), E.cleanProgress({ done: { b: 2 } }));
  const base = E.cleanProgress({});
  const right = { ...base, review: { q: { box: 2, due: 107 } }, lastDay: '2026-03-02', streak: 4, today: 1 }; // answered on day 100
  const wrong = { ...base, review: { q: { box: 0, due: 103 } }, lastDay: '2026-03-01', streak: 9, today: 2 }; // answered on day 102
  for (const m of [E.mergeProgress(right, wrong), E.mergeProgress(wrong, right)]) {
    assert.deepEqual(m.review.q, { box: 0, due: 103 });
    assert.deepEqual([m.lastDay, m.streak, m.today], ['2026-03-02', 4, 1]);
  }
  assert.ok(!('profile' in E.progressOf(E.newState())));
});
