import { createHash, randomBytes, randomInt, timingSafeEqual } from 'node:crypto';
import { TIERS } from '../js/content.js';
import { CHALLENGE_SIZE, challengeKeys, grade, weekId } from '../js/challenge.js';
import { cleanProgress, mergeProgress } from '../js/engine.js';
import { endSession, leaveAllGroups, leaveGroup, newSession, userForToken } from './db.js';
import { problemWith } from './filter.js';
import { moderate } from './moderate.js';

const MAX_MEMBERS = 20;
const MAX_GROUPS = 5;
const REPORTS_TO_HIDE = 2;
const ADMIN_PASSWORD_MIN = 12;
const ADMIN_HOURS = 12;
const CODE_CHARS = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';

export class Refusal extends Error {
  constructor(status, message) { super(message); this.status = status; }
}
const refuse = (status, message) => { throw new Refusal(status, message); };
const hash = (token) => createHash('sha256').update(token).digest('hex');

function cleanText(value, max, what) {
  const text = typeof value === 'string' ? value.normalize('NFKC').replace(/[\u200b-\u200f\u202a-\u202e\u2060\ufeff]/g, '').trim() : '';
  if (!text) refuse(400, `${what} cannot be empty.`);
  if (text.length > max) refuse(400, `${what} can be ${max} characters at most.`);
  const problem = problemWith(text);
  if (problem) refuse(400, problem);
  return text;
}

export function createApi(db, { now = Date.now, adminPassword } = {}) {
  const get = (sql, ...a) => db.prepare(sql).get(...a);
  const all = (sql, ...a) => db.prepare(sql).all(...a);
  const run = (sql, ...a) => db.prepare(sql).run(...a);

  const hits = new Map();
  function limit(key, max, minutes) {
    const t = now();
    if (hits.size > 10000) for (const [k, v] of hits) if (v.until < t) hits.delete(k);
    let h = hits.get(key);
    if (!h || h.until < t) hits.set(key, h = { n: 0, until: t + minutes * 60000 });
    if (++h.n > max) refuse(429, 'Too many tries. Wait a few minutes.');
  }

  const needName = (user) => { if (!user.name) refuse(403, 'Choose a nickname first.'); };

  function newCode() {
    for (;;) {
      const code = Array.from({ length: 6 }, () => CODE_CHARS[randomInt(CODE_CHARS.length)]).join('');
      if (!get('SELECT 1 FROM groups WHERE code = ?', code)) return code;
    }
  }

  // Saved the first time a week is seen, so adding lessons cannot change a challenge in progress.
  function keysFor(tier, week) {
    const saved = get('SELECT questions FROM challenges WHERE tier = ? AND week = ?', tier, week);
    if (saved) return JSON.parse(saved.questions);
    const keys = challengeKeys(tier, week);
    run('INSERT INTO challenges VALUES (?, ?, ?)', tier, week, JSON.stringify(keys));
    return keys;
  }
  for (const tier of TIERS) keysFor(tier, weekId(now()));

  // Not being a member and not existing look the same from outside.
  const groupFor = (user, id) =>
    get('SELECT g.* FROM groups g JOIN members m ON m.group_id = g.id WHERE g.id = ? AND m.user_id = ?', Number(id) || 0, user.id)
      ?? refuse(404, 'Group not found.');

  const attemptFor = (user, group, week) =>
    get('SELECT * FROM attempts WHERE user_id = ? AND tier = ? AND week = ?', user.id, group.tier, week);

  function commentFor(user, id) {
    const c = get('SELECT * FROM comments WHERE id = ?', Number(id) || 0) ?? refuse(404, 'Comment not found.');
    return { ...c, group: groupFor(user, c.group_id) };
  }

  function showGroup(user, id) {
    const g = groupFor(user, id);
    const week = weekId(now());
    const mine = attemptFor(user, g, week);
    const keys = keysFor(g.tier, week);
    const answers = mine && JSON.parse(mine.answers);
    return {
      id: g.id, name: g.name, code: g.code, tier: g.tier, week, isOwner: g.owner === user.id, me: user.id,
      members: all(`SELECT u.id, u.name, a.score FROM members m JOIN users u ON u.id = m.user_id
        LEFT JOIN attempts a ON a.user_id = u.id AND a.tier = ? AND a.week = ?
        WHERE m.group_id = ? ORDER BY a.score IS NULL, a.score DESC, u.name COLLATE NOCASE`, g.tier, week, g.id),
      questions: keys,
      results: mine ? grade(keys, answers) : null,
    };
  }

  // Comments open once you have played, so nobody reads the answers first.
  function thread(user, groupId, question) {
    const g = groupFor(user, groupId);
    const week = weekId(now());
    if (!keysFor(g.tier, week).includes(question)) refuse(404, 'That question is not in this week\'s challenge.');
    if (!attemptFor(user, g, week)) refuse(403, 'Play the challenge first.');
    return { g, week };
  }

  // Admin sessions live in memory, so a restart signs everyone out.
  const adminOn = (adminPassword?.length ?? 0) >= ADMIN_PASSWORD_MIN;
  const adminSessions = new Map();
  const adminView = () => ({ reports: moderate(db, 'list'), banned: moderate(db, 'banned') });

  const adminRoutes = {
    'GET /admin/reports': () => adminView(),
    'POST /admin/act': ({ body }) => {
      if (!['keep', 'remove', 'ban', 'unban'].includes(body.action) || !Number.isInteger(body.id)) refuse(400, 'Bad request.');
      moderate(db, body.action, body.id);
      return adminView();
    },
    'POST /admin/logout': ({ token }) => { adminSessions.delete(hash(token)); return {}; },
  };

  const routes = {
    'POST /admin/login': ({ body, ip }) => {
      if (!adminOn) refuse(503, `Admin is off. Set ADMIN_PASSWORD (${ADMIN_PASSWORD_MIN} characters or more) on the server.`);
      limit(`admin ${ip}`, 10, 15);
      limit('admin', 100, 15); // across all addresses
      if (!timingSafeEqual(Buffer.from(hash(String(body.password ?? ''))), Buffer.from(hash(adminPassword)))) refuse(401, 'Wrong password.');
      for (const [k, until] of adminSessions) if (until < now()) adminSessions.delete(k);
      const token = randomBytes(32).toString('base64url');
      adminSessions.set(hash(token), now() + ADMIN_HOURS * 3600000);
      return { token };
    },
    'POST /signup': ({ body, ip }) => {
      limit(`signup ${ip}`, 20, 60);
      if (body.over13 !== true) refuse(403, 'The community is for people aged 13 and over.');
      const name = cleanText(body.name, 20, 'A nickname');
      const id = Number(run('INSERT INTO users (name, token, created) VALUES (?, ?, ?)', name, randomBytes(32).toString('base64url'), now()).lastInsertRowid);
      return { token: newSession(db, id, now()), name };
    },
    'GET /me': ({ user }) => ({
      name: user.name,
      google: Boolean(user.google),
      groups: all('SELECT g.id, g.name, g.tier FROM groups g JOIN members m ON m.group_id = g.id WHERE m.user_id = ? ORDER BY m.joined', user.id),
    }),
    // Someone who signed in with Google has no nickname until they join the community.
    'POST /me/name': ({ user, body }) => {
      limit(`name ${user.id}`, 5, 60);
      run('UPDATE users SET name = ? WHERE id = ?', cleanText(body.name, 20, 'A nickname'), user.id);
      return {};
    },
    'POST /logout': ({ token }) => { endSession(db, token); return {}; },
    'POST /progress': ({ user, body }) => {
      if (!user.google) refuse(403, 'Sign in with Google to sync progress.');
      const saved = get('SELECT data FROM progress WHERE user_id = ?', user.id);
      const merged = mergeProgress(cleanProgress(saved && JSON.parse(saved.data)), cleanProgress(body.progress));
      run('INSERT OR REPLACE INTO progress VALUES (?, ?)', user.id, JSON.stringify(merged));
      return { progress: merged };
    },
    'DELETE /me': ({ user }) => {
      leaveAllGroups(db, user.id);
      run('DELETE FROM users WHERE id = ?', user.id);
      return {};
    },
    'POST /groups': ({ user, body }) => {
      needName(user);
      limit(`create ${user.id}`, 10, 60);
      const name = cleanText(body.name, 30, 'A group name');
      if (!TIERS.includes(body.tier)) refuse(400, 'Choose a level.');
      if (get('SELECT count(*) n FROM members WHERE user_id = ?', user.id).n >= MAX_GROUPS) refuse(400, `You can be in ${MAX_GROUPS} groups at most.`);
      const id = Number(run('INSERT INTO groups (name, code, tier, owner) VALUES (?, ?, ?, ?)', name, newCode(), body.tier, user.id).lastInsertRowid);
      run('INSERT INTO members VALUES (?, ?, ?)', id, user.id, now());
      return { id };
    },
    'POST /groups/join': ({ user, body }) => {
      needName(user);
      limit(`join ${user.id}`, 10, 10);
      const g = get('SELECT * FROM groups WHERE code = ?', String(body.code ?? '').trim().toUpperCase()) ?? refuse(404, 'No group has that code.');
      if (get('SELECT 1 FROM members WHERE group_id = ? AND user_id = ?', g.id, user.id)) return { id: g.id };
      if (get('SELECT count(*) n FROM members WHERE group_id = ?', g.id).n >= MAX_MEMBERS) refuse(400, 'That group is full.');
      if (get('SELECT count(*) n FROM members WHERE user_id = ?', user.id).n >= MAX_GROUPS) refuse(400, `You can be in ${MAX_GROUPS} groups at most.`);
      run('INSERT INTO members VALUES (?, ?, ?)', g.id, user.id, now());
      return { id: g.id };
    },
    'GET /groups/:id': ({ user, id }) => showGroup(user, id),
    'POST /groups/:id/leave': ({ user, id }) => { leaveGroup(db, groupFor(user, id).id, user.id); return {}; },
    'POST /groups/:id/remove': ({ user, id, body }) => {
      const g = groupFor(user, id);
      if (g.owner !== user.id) refuse(403, 'Only the group owner can do that.');
      if (body.user === user.id) refuse(400, 'Leave the group instead.');
      run('DELETE FROM members WHERE group_id = ? AND user_id = ?', g.id, Number(body.user) || 0);
      run('UPDATE groups SET code = ? WHERE id = ?', newCode(), g.id); // the old code would let them back in
      return showGroup(user, id);
    },
    'POST /groups/:id/attempt': ({ user, id, body }) => {
      const g = groupFor(user, id);
      const week = weekId(now());
      if (body.week !== week) refuse(409, 'A new week has started. Open the group again for the new challenge.');
      if (attemptFor(user, g, week)) refuse(409, 'You already played this week.');
      if (!Array.isArray(body.answers) || body.answers.length !== CHALLENGE_SIZE) refuse(400, 'Answer every question.');
      const answers = body.answers.map((a) => String(a).slice(0, 200));
      const score = grade(keysFor(g.tier, week), answers).filter(Boolean).length;
      run('INSERT INTO attempts VALUES (?, ?, ?, ?, ?)', user.id, g.tier, week, JSON.stringify(answers), score);
      return showGroup(user, id);
    },
    'GET /groups/:id/comments': ({ user, id, query }) => {
      const question = query.get('q');
      const { g, week } = thread(user, id, question);
      return {
        comments: all(`SELECT c.id, c.body, u.id AS userId, u.name, c.user_id = :me AS mine,
            (SELECT count(*) FROM votes v WHERE v.comment_id = c.id) AS votes,
            EXISTS (SELECT 1 FROM votes v WHERE v.comment_id = c.id AND v.user_id = :me) AS voted
          FROM comments c JOIN users u ON u.id = c.user_id
          WHERE c.group_id = :g AND c.week = :week AND c.question = :q AND c.status != 'hidden'
            AND NOT EXISTS (SELECT 1 FROM reports r WHERE r.comment_id = c.id AND r.user_id = :me)
            AND NOT EXISTS (SELECT 1 FROM blocks b WHERE (b.user_id = :me AND b.blocked = u.id) OR (b.user_id = u.id AND b.blocked = :me))
          ORDER BY votes DESC, c.id`, { me: user.id, g: g.id, week, q: question }),
        canRemove: g.owner === user.id,
      };
    },
    'POST /groups/:id/comments': ({ user, id, body }) => {
      const { g, week } = thread(user, id, body.question);
      const text = cleanText(body.body, 280, 'A comment');
      limit(`comment ${user.id}`, 10, 10);
      run('INSERT INTO comments (group_id, user_id, week, question, body, created) VALUES (?, ?, ?, ?, ?, ?)', g.id, user.id, week, body.question, text, now());
      return {};
    },
    'POST /comments/:id/vote': ({ user, id }) => {
      const c = commentFor(user, id);
      if (c.user_id === user.id) refuse(400, 'You cannot vote for your own comment.');
      if (!run('DELETE FROM votes WHERE comment_id = ? AND user_id = ?', c.id, user.id).changes) run('INSERT INTO votes VALUES (?, ?)', c.id, user.id);
      return {};
    },
    'POST /comments/:id/report': ({ user, id }) => {
      const c = commentFor(user, id);
      run('INSERT OR IGNORE INTO reports VALUES (?, ?, ?)', c.id, user.id, now());
      // 'kept' means a moderator already looked at it and allowed it.
      if (get('SELECT count(*) n FROM reports WHERE comment_id = ?', c.id).n >= REPORTS_TO_HIDE) run("UPDATE comments SET status = 'hidden' WHERE id = ? AND status = 'ok'", c.id);
      return {};
    },
    'DELETE /comments/:id': ({ user, id }) => {
      const c = commentFor(user, id);
      if (c.user_id !== user.id && c.group.owner !== user.id) refuse(403, 'You cannot remove that comment.');
      run('DELETE FROM comments WHERE id = ?', c.id);
      return {};
    },
    'POST /users/:id/block': ({ user, id }) => {
      const other = Number(id) || 0;
      if (other === user.id) refuse(400, 'You cannot block yourself.');
      if (!get('SELECT 1 FROM members a JOIN members b ON a.group_id = b.group_id WHERE a.user_id = ? AND b.user_id = ?', user.id, other)) refuse(404, 'Person not found.');
      run('INSERT OR IGNORE INTO blocks VALUES (?, ?)', user.id, other);
      return {};
    },
  };

  return function handle({ method, path, query, body, token, ip }) {
    const parts = path.split('/');
    let id;
    // Only the second segment can be an id: /groups/12/leave
    if (/^\d+$/.test(parts[2] ?? '')) { id = parts[2]; parts[2] = ':id'; }
    const route = `${method} ${parts.join('/')}`;
    const isAdmin = Object.hasOwn(adminRoutes, route);
    if (!isAdmin && !Object.hasOwn(routes, route)) refuse(404, 'Not found.');
    let user = null;
    if (isAdmin) {
      if (!token || !(adminSessions.get(hash(token)) > now())) refuse(401, 'Sign in again.');
    } else if (!['POST /signup', 'POST /admin/login'].includes(route)) {
      user = token && userForToken(db, token);
      if (!user) refuse(401, 'Join the community first.');
      if (user.banned && !['DELETE /me', 'POST /logout'].includes(route)) refuse(403, 'This account has been suspended.');
    }
    db.exec('BEGIN IMMEDIATE');
    try {
      const out = (isAdmin ? adminRoutes : routes)[route]({ user, id, query, body, ip, token });
      db.exec('COMMIT');
      return out;
    } catch (e) {
      db.exec('ROLLBACK');
      throw e;
    }
  };
}
