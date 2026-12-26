const BaseGateway = require('./BaseGateway');
class CheckoutComAdapter extends BaseGateway {
    async charge(page, card) {
        console.log('[Checkout.com] Stub: Charging card', card.number.slice(-4));
    }
}
module.exports = CheckoutComAdapter;