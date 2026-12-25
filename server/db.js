import { createHash, randomBytes } from 'node:crypto';
import { DatabaseSync } from 'node:sqlite';

const hash = (token) => createHash('sha256').update(token).digest('hex');

export function openDb(path) {
  const db = new DatabaseSync(path);
  db.exec(`
    PRAGMA journal_mode = WAL;
    PRAGMA foreign_keys = ON;
    PRAGMA busy_timeout = 3000;
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY, name TEXT NOT NULL, token TEXT NOT NULL UNIQUE,
      banned INTEGER NOT NULL DEFAULT 0, created INTEGER NOT NULL);
    CREATE TABLE IF NOT EXISTS groups (
      id INTEGER PRIMARY KEY, name TEXT NOT NULL, code TEXT NOT NULL UNIQUE, tier TEXT NOT NULL,
      owner INTEGER NOT NULL REFERENCES users(id));
    CREATE TABLE IF NOT EXISTS members (
      group_id INTEGER NOT NULL REFERENCES groups(id) ON DELETE CASCADE,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      joined INTEGER NOT NULL, PRIMARY KEY (group_id, user_id));
    CREATE TABLE IF NOT EXISTS attempts (
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      tier TEXT NOT NULL, week TEXT NOT NULL, answers TEXT NOT NULL, score INTEGER NOT NULL,
      PRIMARY KEY (user_id, tier, week));
    CREATE TABLE IF NOT EXISTS challenges (
      tier TEXT NOT NULL, week TEXT NOT NULL, questions TEXT NOT NULL, PRIMARY KEY (tier, week));
    CREATE TABLE IF NOT EXISTS comments (
      id INTEGER PRIMARY KEY, group_id INTEGER NOT NULL REFERENCES groups(id) ON DELETE CASCADE,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      week TEXT NOT NULL, question TEXT NOT NULL, body TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'ok', created INTEGER NOT NULL);
    CREATE INDEX IF NOT EXISTS comments_thread ON comments (group_id, week, question);
    CREATE TABLE IF NOT EXISTS votes (
      comment_id INTEGER NOT NULL REFERENCES comments(id) ON DELETE CASCADE,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE, PRIMARY KEY (comment_id, user_id));
    CREATE TABLE IF NOT EXISTS reports (
      comment_id INTEGER NOT NULL REFERENCES comments(id) ON DELETE CASCADE,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      created INTEGER NOT NULL, PRIMARY KEY (comment_id, user_id));
    CREATE TABLE IF NOT EXISTS blocks (
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      blocked INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE, PRIMARY KEY (user_id, blocked));
  `);
  // Version 1: several devices per account, Google sign-in and synced progress.
  // users.token is no longer read. It stays because old rows need it.
  if (db.prepare('PRAGMA user_version').get().user_version < 1) {
    db.exec(`
      BEGIN;
      CREATE TABLE sessions (
        token TEXT PRIMARY KEY, user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE, created INTEGER NOT NULL);
      INSERT INTO sessions SELECT token, id, created FROM users;
      ALTER TABLE users ADD COLUMN google TEXT;
      CREATE UNIQUE INDEX users_google ON users (google);
      CREATE TABLE progress (
        user_id INTEGER PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE, data TEXT NOT NULL);
      PRAGMA user_version = 1;
      COMMIT;
    `);
  }
  return db;
}

export function newSession(db, userId, now) {
  const token = randomBytes(32).toString('base64url');
  db.prepare('INSERT INTO sessions VALUES (?, ?, ?)').run(hash(token), userId, now);
  return token;
}
export const endSession = (db, token) => db.prepare('DELETE FROM sessions WHERE token = ?').run(hash(token));
export const userForToken = (db, token) =>
  db.prepare('SELECT u.id, u.name, u.banned, u.google FROM sessions s JOIN users u ON u.id = s.user_id WHERE s.token = ?').get(hash(token));

// Moves everything from one account into another, then deletes the first.
// Where both have a row for the same thing, the account that stays wins.
export function mergeUsers(db, from, to) {
  for (const [table, column] of [['groups', 'owner'], ['members', 'user_id'], ['attempts', 'user_id'], ['comments', 'user_id'],
    ['votes', 'user_id'], ['reports', 'user_id'], ['blocks', 'user_id'], ['blocks', 'blocked'], ['sessions', 'user_id'], ['progress', 'user_id']])
    db.prepare(`UPDATE OR IGNORE ${table} SET ${column} = ? WHERE ${column} = ?`).run(to, from);
  db.prepare('DELETE FROM blocks WHERE user_id = blocked').run();
  db.prepare("UPDATE users SET name = (SELECT name FROM users WHERE id = ?) WHERE id = ? AND name = ''").run(from, to);
  db.prepare('DELETE FROM users WHERE id = ?').run(from);
}

// Take someone out of a group. The longest-standing member inherits it; an empty group is deleted.
export function leaveGroup(db, groupId, userId) {
  db.prepare('DELETE FROM members WHERE group_id = ? AND user_id = ?').run(groupId, userId);
  const heir = db.prepare('SELECT user_id FROM members WHERE group_id = ? ORDER BY joined, user_id LIMIT 1').get(groupId);
  if (!heir) db.prepare('DELETE FROM groups WHERE id = ?').run(groupId);
  else db.prepare('UPDATE groups SET owner = ? WHERE id = ? AND owner = ?').run(heir.user_id, groupId, userId);
}

export function leaveAllGroups(db, userId) {
  for (const { group_id } of db.prepare('SELECT group_id FROM members WHERE user_id = ?').all(userId)) leaveGroup(db, group_id, userId);
}
