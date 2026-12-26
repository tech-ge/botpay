class Metrics {
    constructor() {
        this.stats = { total: 0, succeeded: 0, failed: 0 };
    }

    record(status) {
        this.stats.total++;
        if (status === 'succeeded') this.stats.succeeded++;
        else this.stats.failed++;
    }

    getStats() {
        return this.stats;
    }
}

module.exports = Metrics;