require('dotenv').config();
const db = require('../src/db/queries');
const since = Date.now() - 1000 * 60 * 10;
const rows = db.getDb().prepare(`SELECT id FROM jobs WHERE state='DEAD' AND finished < ?`).all(since);
for (const r of rows) {
    try { db.setJobState(r.id, 'NEW'); } catch {}
}
console.log('requeued', rows.length);
process.exit(0);