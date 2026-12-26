class BaseGateway {
    constructor(config) {
        this.config = config;
    }

    async charge(jobId, card, profile) {
        // Implement in subclass
        throw new Error('Not implemented');
    }

    async confirm(jobId, otp, pm) {
        throw new Error('Not implemented');
    }
}

module.exports = BaseGateway;