const Database = require('better-sqlite3');
const fs = require('fs');
const path = require('path');

let db;

function open() {
    if (db) return db;
    const p = process.env.DB_PATH || path.join(__dirname, '../../data/jobs.db');
    fs.mkdirSync(path.dirname(p), { recursive: true });
    db = new Database(p);
    db.pragma('journal_mode = WAL');
    db.pragma('foreign_keys = ON');

    // Load schema from file
    const schemaPath = path.join(__dirname, 'schema.sql');
    const schema = fs.readFileSync(schemaPath, 'utf8');
    db.exec(schema);
    
    return db;
}

module.exports = { open };