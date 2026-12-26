const db = require('../db/queries');
const probe = require('./ProxyHealth');

class ProxyManager {
    static async checkHealth(proxyUrl, geo) {
        const ok = await probe(proxyUrl);
        db.setProxyHealth(proxyUrl, geo, ok);
        return ok;
    }

    static async getAvailable(geo) {
        const proxies = db.getProxiesByGeo(geo);
        for (const p of proxies) {
            if (await this.checkHealth(p.proxy, geo)) {
                return p.proxy;
            }
        }
        return null;
    }
}

module.exports = ProxyManager;