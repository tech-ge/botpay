const { rnd, rndInt, pick } = require('../utils/helpers');

function generateFingerprint(pan) {
    const width = pick([1366, 1920, 1440]);
    const height = pick([768, 1080, 900]);
    const dpr = rndInt(1, 2);
    const webglParams = {
        maxTextureUnits: rndInt(8, 32),
        maxVertexAttribs: 1024
    };

    return {
        width,
        height,
        dpr,
        webgl: webglParams.maxTextureUnits,
        canvasSeed: Math.random().toString(36).substring(7),
        platform: Math.random() > 0.5 ? 'Win32' : 'MacIntel',
        hc: rndInt(2, 8),
        dm: rndInt(2, 16),
        touch: 0
    };
}

module.exports = { generateFingerprint };