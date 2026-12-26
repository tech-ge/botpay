const db = require('../db/queries');
const { processJob, setGlobals } = require('./JobProcessor');
const log = require('../utils/logger')('BotEngine');

class BotEngine {
    constructor() {
        this.concurrency = parseInt(process.env.CONCURRENCY) || 2;
        this.running = 0;
        this.isRunning = false;
        this.browserPool = null;
    }

    setBrowserPool(pool) {
        this.browserPool = pool;
    }

    async start() {
        this.isRunning = true;
        log.info({ concurrency: this.concurrency }, 'Bot Engine Started');
        this.loop();
    }

    async loop() {
        while (this.isRunning) {
            if (this.running >= this.concurrency) {
                await new Promise(r => setTimeout(r, 800));
                continue;
            }

            // Claim next NEW job
            const job = await db.getIntegrationJob(/* logic to claim */); 
            // Note: You need a specific "claim" query in queries.js for this
            // For now, assume you poll for jobs with status 'PENDING'
            
            const pendingJobs = db.getPendingJobs(); // Add this query
            if (!pendingJobs.length) {
                await new Promise(r => setTimeout(r, 1500));
                continue;
            }

            const job = pendingJobs.shift();
            this.running++;
            log.info({ id: job.id }, 'Job picked');

            // Process job with proxy info if available
            processJob(job.id).catch((e) => {
                log.warn({ id: job.id, e: String(e.message || e) }, 'Job Error');
            }).finally(() => {
                this.running--;
            });
        }
    }

    stop() {
        this.isRunning = false;
    }
}

module.exports = BotEngine;