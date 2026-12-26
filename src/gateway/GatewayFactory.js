const StripeAdapter = require('./StripeAdapter');
const CorefyAdapter = require('./CorefyAdapter');
const CheckoutComAdapter = require('./CheckoutComAdapter');
const AuthorizeNetAdapter = require('./AuthorizeNetAdapter');

class GatewayFactory {
    static create(type, config = {}) {
        switch (type.toUpperCase()) {
            case 'STRIPE':
                return new StripeAdapter(config);
            case 'COREFY':
                return new CorefyAdapter(config);
            case 'CHECKOUT.COM':
                return new CheckoutComAdapter(config);
            case 'AUTHORIZE.NET':
                return new AuthorizeNetAdapter(config);
            default:
                throw new Error(`Unknown gateway type: ${type}`);
        }
    }
}

module.exports = GatewayFactory;