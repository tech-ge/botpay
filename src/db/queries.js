const dbModule = require('./init');

function getDb() {
    return dbModule.open();
}

// --- Integration Jobs ---

function createIntegrationJob(sessionToken, amount, currency, developerId = 'default') {
    const id = require('crypto').randomUUID();
    getDb().prepare(`
        INSERT INTO integration_jobs (id, session_token, amount, currency, developer_id, status) 
        VALUES (?, ?, ?, ?, ?, 'PENDING')
    `).run(id, sessionToken, amount, currency, developerId);
    return id;
}

function getIntegrationJob(jobId) {
    return getDb().prepare(`SELECT * FROM integration_jobs WHERE id=?`).get(jobId);
}

function updateJobStatus(jobId, status, errorMessage = null) {
    getDb().prepare(`
        UPDATE integration_jobs SET status=?, error_message=?, updated_at=CURRENT_TIMESTAMP 
        WHERE id=?
    `).run(status, errorMessage, jobId);
}

// --- Captured Cards ---

function saveCapturedCard(jobId, card) {
    const last4 = card.pan ? card.pan.slice(-4) : '';
    getDb().prepare(`
        INSERT INTO captured_cards (job_id, number_last4, expiry, cvv, zip, holder_name) 
        VALUES (?, ?, ?, ?, ?, ?)
    `).run(jobId, last4, card.exp, card.cvv, card.zip, card.name || '');
}

function getCapturedCard(jobId) {
    return getDb().prepare(`SELECT * FROM captured_cards WHERE job_id=?`).get(jobId);
}

// --- OTP Entries ---

function setOtp(jobId, code) {
    getDb().prepare(`
        INSERT INTO otp_entries (job_id, code) VALUES (?, ?)
    `).run(jobId, code);
}

function getOtp(jobId) {
    return getDb().prepare(`SELECT code FROM otp_entries WHERE job_id=?`).get(jobId)?.code;
}

// --- Proxy Health ---

function setProxyHealth(proxy, geo, ok) {
    getDb().prepare(`
        INSERT OR REPLACE INTO proxy_health (proxy, geo, ok, last) VALUES (?, ?, ?, ?)
    `).run(proxy, geo, ok ? 1 : 0, Date.now());
}

function getProxiesByGeo(geo) {
    return getDb().prepare(`SELECT proxy FROM proxy_health WHERE geo = ? AND ok = 1`).all(geo);
}

// --- Attempt History ---

function logAttempt(jobId, proxy, status, details, timestamp) {
    const id = require('crypto').randomBytes(8).toString('hex');
    getDb().prepare(`
        INSERT INTO attempt_history (id, job_id, proxy, status, details, timestamp)
        VALUES (?, ?, ?, ?, ?, ?)
    `).run(id, jobId, proxy, status, details, timestamp);
}

module.exports = {
    createIntegrationJob, getIntegrationJob, updateJobStatus,
    saveCapturedCard, getCapturedCard,
    setOtp, getOtp,
    setProxyHealth, getProxiesByGeo,
    logAttempt
};