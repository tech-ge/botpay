const http = require('http');
const https = require('https');

module.exports = function probe(proxyUrl, timeout = 6000) {
    return new Promise((resolve) => {
        let p;
        try { p = new URL(proxyUrl); } catch { return resolve(false); }
        const target = new URL('http://api.ipify.org/');
        const auth = p.username
            ? 'Basic ' + Buffer.from(`${decodeURIComponent(p.username)}:${decodeURIComponent(p.password || '')}`).toString('base64')
            : null;

        const connectReq = (p.protocol === 'https:' ? https : http).request({
            host: p.hostname,
            port: p.port || (p.protocol === 'https:' ? 8443 : 8080),
            method: 'CONNECT',
            path: `${target.hostname}:80`,
            headers: auth ? { 'proxy-authorization': auth } : {},
            timeout
        });
        connectReq.on('connect', (res, socket) => {
            if (res.statusCode !== 200) { socket.destroy(); return resolve(false); }
            const r = http.request({
                host: target.hostname, path: '/', method: 'GET',
                createConnection: () => socket, headers: { host: target.hostname }
            }, (resp) => {
                resp.resume();
                socket.destroy();
                resolve(resp.statusCode === 200);
            });
            r.on('error', () => { socket.destroy(); resolve(false); });
            r.end();
        });
        connectReq.on('error', () => resolve(false));
        connectReq.on('timeout', () => { connectReq.destroy(); resolve(false); });
        connectReq.end();
    });
};