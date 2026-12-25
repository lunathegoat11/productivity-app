import { DatabaseSync } from 'node:sqlite';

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
  return db;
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
