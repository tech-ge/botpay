const BaseGateway = require('./BaseGateway');
class AuthorizeNetAdapter extends BaseGateway {
    async charge(page, card) {
        console.log('[Authorize.net] Stub: Charging card', card.number.slice(-4));
    }
}
module.exports = AuthorizeNetAdapter;