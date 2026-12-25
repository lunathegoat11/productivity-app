import test from 'node:test';
import assert from 'node:assert/strict';
import { openDb } from '../server/db.js';
import { createApp } from '../server/index.js';
import { moderate } from '../server/moderate.js';
import { problemWith } from '../server/filter.js';
import { challengeKeys, questionFor, weekId } from '../js/challenge.js';

async function setup(t, options = {}) {
  const db = openDb(':memory:');
  const clock = { now: Date.UTC(2026, 11, 24) };
  const server = createApp(db, { now: () => clock.now, ...options });
  await new Promise((r) => server.listen(0, r));
  t.after(() => server.close());
  const base = `http://localhost:${server.address().port}`;
  const call = async (token, method, path, body) => {
    const r = await fetch(`${base}/api${path}`, { method, headers: { Authorization: `Bearer ${token}` }, body: body && JSON.stringify(body) });
    return { status: r.status, ...(await r.json()) };
  };
  const join = async (name) => {
    const { token } = await call('', 'POST', '/signup', { name, over13: true });
    return (method, path, body) => call(token, method, path, body);
  };
  return { db, clock, base, call, join };
}
const right = (tier, week) => challengeKeys(tier, week).map((k) => { const q = questionFor(k); return q[0] === 'm' ? q[2][0] : String(q[2]); });

test('weeks start on Monday and give a stable, distinct set of questions', () => {
  assert.equal(weekId(Date.UTC(2026, 11, 27, 23)), '2026-12-21');
  assert.equal(weekId(Date.UTC(2026, 11, 28)), '2026-12-28');
  const keys = challengeKeys('high', '2026-12-21');
  assert.deepEqual(keys, challengeKeys('high', '2026-12-21'));
  assert.notDeepEqual(keys, challengeKeys('high', '2026-12-28'));
  assert.equal(new Set(keys).size, 8);
});

test('filter stops abuse and contact details but not maths', () => {
  for (const bad of ['you sh1t', 'go to evil.com', 'me@mail', 'call 555-123-4567', 'add my snapchat']) assert.ok(problemWith(bad), bad);
  for (const ok of ['2 3 5 7 9 11 13', 'n × n = n², so O(n²)', '10000 / 5 = 2000', 'class assessment', '9 / (9 + 99) = 0.083']) assert.equal(problemWith(ok), null, ok);
});

test('server files are private', async (t) => {
  const { base } = await setup(t);
  assert.equal((await fetch(base)).status, 200);
  for (const p of ['/server/db.js', '/data/learn.db', '/package.json', '/js/%2e%2e/package.json', '/.git/config']) assert.equal((await fetch(base + p)).status, 404, p);
});

test('challenge: one graded try, ranked, new one next week', async (t) => {
  const { clock, call, join } = await setup(t);
  assert.equal((await call('', 'POST', '/signup', { name: 'Kid' })).status, 403);
  assert.equal((await call('nope', 'GET', '/me')).status, 401);
  const ann = await join('Ann'), bo = await join('Bo'), eve = await join('Eve');
  const { id } = await ann('POST', '/groups', { name: 'Owls', tier: 'high' });
  const g = await ann('GET', `/groups/${id}`);
  assert.equal((await bo('POST', '/groups/join', { code: g.code.toLowerCase() })).id, id);
  assert.equal((await eve('GET', `/groups/${id}`)).status, 404);
  const answers = right('high', g.week);
  assert.equal((await bo('POST', `/groups/${id}/attempt`, { week: g.week, answers })).members[0].score, 8);
  const mine = await ann('POST', `/groups/${id}/attempt`, { week: g.week, answers: ['no', ...answers.slice(1)] });
  assert.deepEqual(mine.members.map((m) => [m.name, m.score]), [['Bo', 8], ['Ann', 7]]);
  assert.equal(mine.results[0], false);
  assert.equal((await ann('POST', `/groups/${id}/attempt`, { week: g.week, answers })).status, 409);
  clock.now += 7 * 864e5;
  assert.equal((await ann('GET', `/groups/${id}`)).results, null);
  assert.equal((await ann('POST', `/groups/${id}/attempt`, { week: g.week, answers })).status, 409);
});

test('comments: play first, then vote, report, block and moderate', async (t) => {
  const { db, join } = await setup(t);
  const people = [];
  for (const n of ['Ann', 'Bo', 'Cy', 'Di']) people.push(await join(n));
  const [ann, bo, cy, di] = people;
  const eve = await join('Eve');
  const { id } = await ann('POST', '/groups', { name: 'Owls', tier: 'middle' });
  const { code, week, questions: [question] } = await ann('GET', `/groups/${id}`);
  for (const p of people.slice(1)) await p('POST', '/groups/join', { code });
  const read = async (p) => (await p('GET', `/groups/${id}/comments?q=${question}`)).comments;
  const post = (p, body) => p('POST', `/groups/${id}/comments`, { question, body });
  assert.equal((await post(bo, 'hi')).status, 403);
  for (const p of people) await p('POST', `/groups/${id}/attempt`, { week, answers: right('middle', week) });
  assert.equal((await post(bo, 'see evil.com')).status, 400);
  await post(bo, 'first');
  await post(cy, 'second');
  const [c1, c2] = await read(ann);
  assert.equal((await eve('POST', `/comments/${c1.id}/vote`, {})).status, 404);
  assert.equal((await bo('POST', `/comments/${c1.id}/vote`, {})).status, 400);
  await ann('POST', `/comments/${c2.id}/vote`, {});
  assert.deepEqual((await read(di)).map((c) => [c.body, c.votes]), [['second', 1], ['first', 0]]);
  assert.equal((await di('DELETE', `/comments/${c1.id}`)).status, 403);

  await di('POST', `/users/${c2.userId}/block`, {});
  assert.deepEqual((await read(di)).map((c) => c.body), ['first']);
  assert.deepEqual((await read(cy)).map((c) => c.body), ['second', 'first']);

  await ann('POST', `/comments/${c1.id}/report`, {});
  assert.equal((await read(ann)).length, 1);
  assert.equal((await read(cy)).length, 2);
  await cy('POST', `/comments/${c1.id}/report`, {});
  assert.equal((await read(di)).length, 0);
  assert.equal(moderate(db, 'list').length, 1);
  moderate(db, 'keep', c1.id);
  assert.equal((await read(di)).length, 1);
  assert.equal(moderate(db, 'list').length, 0);
  moderate(db, 'ban', c1.userId);
  assert.equal((await read(di)).length, 0);
  assert.equal((await bo('GET', '/me')).status, 403);
});

test('removing a member changes the code; deleting an account passes the group on', async (t) => {
  const { db, join } = await setup(t);
  const ann = await join('Ann'), bo = await join('Bo'), cy = await join('Cy');
  const { id } = await ann('POST', '/groups', { name: 'Owls', tier: 'high' });
  const { code } = await ann('GET', `/groups/${id}`);
  await bo('POST', '/groups/join', { code });
  await cy('POST', '/groups/join', { code });
  const boId = (await bo('GET', `/groups/${id}`)).me;
  assert.equal((await cy('POST', `/groups/${id}/remove`, { user: boId })).status, 403);
  await ann('POST', `/groups/${id}/remove`, { user: boId });
  assert.equal((await bo('POST', '/groups/join', { code })).status, 404);
  assert.equal((await ann('DELETE', '/me')).status, 200);
  assert.equal((await cy('GET', `/groups/${id}`)).isOwner, true);
  await cy('POST', `/groups/${id}/leave`, {});
  assert.equal(db.prepare('SELECT count(*) n FROM groups').get().n, 0);
});

test('admin: needs the password, reviews reports, expires', async (t) => {
  const adminPassword = 'correct horse battery';
  const { db, clock, call, join } = await setup(t, { adminPassword });
  const ann = await join('Ann'), bo = await join('Bo');
  const { id } = await ann('POST', '/groups', { name: 'Owls', tier: 'high' });
  const { code, week, questions: [question] } = await ann('GET', `/groups/${id}`);
  await bo('POST', '/groups/join', { code });
  for (const p of [ann, bo]) await p('POST', `/groups/${id}/attempt`, { week, answers: right('high', week) });
  await bo('POST', `/groups/${id}/comments`, { question, body: 'mean words' });
  const [c] = (await ann('GET', `/groups/${id}/comments?q=${question}`)).comments;
  await ann('POST', `/comments/${c.id}/report`, {});

  assert.equal((await call('', 'GET', '/admin/reports')).status, 401);
  assert.equal((await ann('GET', '/admin/reports')).status, 401);
  assert.equal((await ann('POST', '/admin/act', { action: 'ban', id: c.userId })).status, 401);
  assert.equal((await call('', 'POST', '/admin/login', { password: 'wrong' })).status, 401);
  const { token } = await call('', 'POST', '/admin/login', { password: adminPassword });
  const admin = (method, path, body) => call(token, method, `/admin${path}`, body);
  assert.deepEqual((await admin('GET', '/reports')).reports.map((r) => [r.name, r.group_name, r.body]), [['Bo', 'Owls', 'mean words']]);
  assert.equal((await admin('POST', '/act', { action: 'banned', id: 1 })).status, 400);
  const after = await admin('POST', '/act', { action: 'ban', id: c.userId });
  assert.deepEqual([after.reports.length, after.banned.length], [0, 1]);
  assert.equal((await bo('GET', '/me')).status, 403);
  await admin('POST', '/act', { action: 'unban', id: c.userId });
  assert.equal((await bo('GET', '/me')).status, 200);
  clock.now += 13 * 3600000;
  assert.equal((await admin('GET', '/reports')).status, 401);
  for (let i = 0; i < 10; i++) await call('', 'POST', '/admin/login', { password: 'wrong' });
  assert.equal((await call('', 'POST', '/admin/login', { password: adminPassword })).status, 429);
});

test('admin is off without a long enough password', async (t) => {
  for (const adminPassword of [undefined, '', 'short']) {
    const { call } = await setup(t, { adminPassword });
    assert.equal((await call('', 'POST', '/admin/login', { password: adminPassword ?? '' })).status, 503);
  }
});

test('a saved challenge does not change when lessons are added', async (t) => {
  const { db, join } = await setup(t);
  const saved = challengeKeys('high', '2001-01-01'); // stands in for a pick from older content
  db.prepare("UPDATE challenges SET questions = ? WHERE tier = 'high'").run(JSON.stringify(saved));
  const ann = await join('Ann');
  const { id } = await ann('POST', '/groups', { name: 'Owls', tier: 'high' });
  assert.deepEqual((await ann('GET', `/groups/${id}`)).questions, saved);
});
