const BaseGateway = require('./BaseGateway');
class CustomAdapter extends BaseGateway {
    async charge(page, card) {
        console.log('[Custom] Stub: Charging card', card.number.slice(-4));
    }
}
module.exports = CustomAdapter;