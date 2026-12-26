const BaseGateway = require('./BaseGateway');
const fetch = require('node-fetch'); // Or use built-in fetch in Node 18+

class StripeAdapter extends BaseGateway {
    constructor(config) {
        super(config);
        this.key = process.env.GW_KEY;
    }

    async charge(jobId, card, profile) {
        const url = 'https://api.stripe.com/v1/payment_intents';
        const body = new URLSearchParams({
            amount: process.env.AMOUNT,
            currency: process.env.CURRENCY,
            'payment_method_data[type]': 'card',
            'payment_method_data[card][number]': card.pan,
            'payment_method_data[card][exp_month]': card.exp.split('/')[0],
            'payment_method_data[card][exp_year]': '20' + card.exp.split('/')[1],
            'payment_method_data[card][cvc]': card.cvv,
            confirm: 'true',
            'automatic_payment_methods[enabled]': 'true',
            'automatic_payment_methods[allow_redirects]': 'never'
        });

        const res = await fetch(url, {
            method: 'POST',
            headers: { Authorization: `Bearer ${this.key}`, 'Content-Type': 'application/x-www-form-urlencoded' },
            body
        });
        return await res.json();
    }

    async confirm(jobId, otp, pm) {
        // Stripe confirmation usually happens via client-side 3DS, but if manual:
        const url = `https://api.stripe.com/v1/payment_intents/${jobId}/confirm`;
        const res = await fetch(url, {
            method: 'POST',
            headers: { Authorization: `Bearer ${this.key}` }
        });
        return await res.json();
    }
}

module.exports = StripeAdapter;