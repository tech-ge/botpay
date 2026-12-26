const { chromium } = require('playwright');

class BrowserPool {
    constructor(size = 5) {
        this.pool = [];
        this.size = size;
        this.inUse = new Set();
        this.isInitialized = false;
        this.browsers = []; // Track browser instances for cleanup
    }

    async init(proxyConfig = null) {
        if (this.isInitialized) return;

        for (let i = 0; i < this.size; i++) {
            const launchOpts = {
                headless: true,
                args: [
                    '--no-sandbox',
                    '--disable-setuid-sandbox',
                    '--disable-blink-features=AutomationControlled'
                ]
            };

            if (proxyConfig) {
                launchOpts.proxy = {
                    server: proxyConfig.server,
                    username: proxyConfig.username || '',
                    password: proxyConfig.password || ''
                };
            }

            const browser = await chromium.launch(launchOpts);
            this.browsers.push(browser);
            this.pool.push(browser);
        }
        this.isInitialized = true;
    }

    async get(proxyConfig = null) {
        if (!this.isInitialized) await this.init(proxyConfig);

        while (this.pool.length === 0) {
            await new Promise(r => setTimeout(r, 100));
        }

        const browser = this.pool.pop();
        this.inUse.add(browser);
        return browser;
    }

    release(browser) {
        this.inUse.delete(browser);
        this.pool.push(browser);
    }

    async close() {
        for (const b of this.browsers) {
            try {
                await b.close();
            } catch {}
        }
        this.pool = [];
        this.inUse.clear();
        this.browsers = [];
        this.isInitialized = false;
    }
}

module.exports = BrowserPool;