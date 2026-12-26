// config/load.js
const fs = require('fs');
const path = require('path');

function loadConfig() {
    const configPath = path.join(__dirname, '../config/config.json');
    const binPath = path.join(__dirname, '../config/bin.json');
    
    const config = JSON.parse(fs.readFileSync(configPath, 'utf8'));
    const binData = JSON.parse(fs.readFileSync(binPath, 'utf8'));

    return {
        config,
        bins: binData
    };
}

// Helper to get target locale for fingerprint spoofing based on BIN
function getLocaleByBin(cardNumber, bins) {
    const prefix = cardNumber.substring(0, 6);
    const binInfo = bins.find(b => cardNumber.startsWith(b.prefix));
    
    if (binInfo) {
        return binInfo.locale || 'en-US';
    }
    return 'en-US'; // Default fallback
}

module.exports = { loadConfig, getLocaleByBin };