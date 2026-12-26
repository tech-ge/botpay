const BaseGateway = require('./BaseGateway');
class CorefyAdapter extends BaseGateway {
    async charge(page, card) {
        // Stub implementation
        console.log('[Corefy] Stub: Charging card', card.number.slice(-4));
        // In real impl, inject Corefy JS SDK or API call
    }
}
module.exports = CorefyAdapter;