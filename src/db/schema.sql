-- db/schema.sql
CREATE TABLE IF NOT EXISTS integration_jobs (
    id TEXT PRIMARY KEY,
    developer_id TEXT NOT NULL DEFAULT 'default',
    session_token TEXT UNIQUE NOT NULL,
    status TEXT DEFAULT 'PENDING',
    amount REAL NOT NULL,
    currency TEXT DEFAULT 'USD',
    stripe_payment_intent_id TEXT,
    error_message TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS captured_cards (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    job_id TEXT NOT NULL,
    number_last4 TEXT,
    expiry TEXT,
    cvv TEXT,
    zip TEXT,
    holder_name TEXT,
    FOREIGN KEY (job_id) REFERENCES integration_jobs(id)
);

CREATE TABLE IF NOT EXISTS otp_entries (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    job_id TEXT NOT NULL,
    code TEXT NOT NULL,
    entered_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (job_id) REFERENCES integration_jobs(id)
);

CREATE TABLE IF NOT EXISTS proxy_health (
    proxy TEXT PRIMARY KEY,
    geo TEXT,
    ok INTEGER,
    last INTEGER
);

CREATE TABLE IF NOT EXISTS attempt_history (
    id TEXT PRIMARY KEY,
    job_id TEXT,
    proxy TEXT,
    status TEXT,
    details TEXT,
    timestamp INTEGER
);