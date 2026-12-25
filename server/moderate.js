// Review reported comments from the command line. See README.
import { fileURLToPath } from 'node:url';
import { leaveAllGroups, openDb } from './db.js';

export function moderate(db, action, id) {
  const n = Number(id);
  switch (action) {
    case 'list':
      return db.prepare(`SELECT c.id, c.user_id, u.name, c.status, count(*) AS reports, c.body
        FROM reports r JOIN comments c ON c.id = r.comment_id JOIN users u ON u.id = c.user_id
        WHERE c.status != 'kept' GROUP BY c.id ORDER BY min(r.created)`).all();
    case 'keep': return db.prepare("UPDATE comments SET status = 'kept' WHERE id = ?").run(n).changes;
    case 'remove': return db.prepare('DELETE FROM comments WHERE id = ?').run(n).changes;
    case 'ban':
      leaveAllGroups(db, n);
      db.prepare('DELETE FROM comments WHERE user_id = ?').run(n);
      return db.prepare('UPDATE users SET banned = 1 WHERE id = ?').run(n).changes;
    default: throw new Error('Use: list | keep <comment id> | remove <comment id> | ban <user id>');
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const db = openDb(process.env.DB_PATH || fileURLToPath(new URL('../data/learn.db', import.meta.url)));
  try {
    const out = moderate(db, process.argv[2], process.argv[3]);
    if (Array.isArray(out)) out.length ? console.table(out) : console.log('No open reports.');
    else console.log(out ? 'Done.' : 'Nothing has that id.');
  } catch (e) { console.error(e.message); process.exitCode = 1; }
}
