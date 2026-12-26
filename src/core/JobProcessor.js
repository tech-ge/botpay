const { detect, fillOtp } = require('../browser/Detect3DS');
const { humanType, humanMouseMove, humanScroll, warmPath } = require('../browser/PageActions');
const AntiDetect = require('../browser/AntiDetect');
const Fingerprinter = require('../core/Fingerprinter');
const GatewayFactory = require('../gateway/GatewayFactory');
const db = require('../db/queries');
const { sleep, rnd } = require('../utils/helpers');
const logger = require('../utils/logger')('JobProcessor');

// Global references passed from index.js
let browserPool;
let websocket;

function setGlobals(pool, ws) {
    browserPool = pool;
    websocket = ws;
}

async function processJob(jobId, proxyInfo = null) {
    const job = await db.getIntegrationJob(jobId);
    if (!job) return;

    let page;
    let context;
    try {
        // 1. Get Browser & Create Context
        const browser = await browserPool.get(proxyInfo);
        const fp = Fingerprinter.generateFingerprint(job.card?.pan || '42424242');
        
        context = await browser.newContext({
            locale: 'en-US',
            viewport: { width: 1920, height: 1080 },
            userAgent: `Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/${rnd(126, 127)}.0.0.0 Safari/537.36`
        });

        page = await context.newPage();
        await AntiDetect.init(page, { locale: 'en-US', platform: 'Win32' }, fp);

        // 2. Warmup
        await warmPath(page, { home: 'https://example-shop.tld/', cart: null });

        // 3. Navigate to Checkout
        await page.goto(job.url || 'https://example-shop.tld/checkout', { waitUntil: 'domcontentloaded' });
        await humanMouseMove(page, 3);
        await humanScroll(page);

        // 4. Fill Card Details
        const card = await db.getCapturedCard(jobId);
        if (card) {
            await humanType(page, 'input[name="cardnumber"], input[autocomplete="cc-number"]', card.number_last4.padStart(16, '0')); // Placeholder logic
            await humanType(page, 'input[autocomplete="cc-exp"]', card.expiry);
            await humanType(page, 'input[autocomplete="cc-csc"]', card.cvv);
        }

        // 5. Trigger Charge & Detect 3DS
        const gateway = GatewayFactory.create(job.stripe_payment_intent_id ? 'STRIPE' : 'CUSTOM', {});
        await gateway.charge(page, card);

        // Start listening for 3DS
        const detectionPromise = detect(page, '.order-confirm, .success', 15000);

        // Wait for 3DS result
        const result = await detectionPromise;

        if (result === '3ds') {
            // Notify via WebSocket that we are waiting for OTP
            websocket.signalOtp(jobId);

            // Wait for OTP signal with timeout
            const hasOtp = await websocket.waitOtpSignal(jobId, 180000); // 3 min timeout
            
            if (!hasOtp) {
                throw new Error('OTP Timeout');
            }

            // Fetch OTP from DB (set by API)
            const otpCode = db.getOtp(jobId);
            if (!otpCode) throw new Error('No OTP received');

            await fillOtp(result, otpCode);
            
            // Wait for success after OTP
            await page.waitForSelector('.order-confirm, .success', { timeout: 10000 }).catch(() => {});
        }

        // 6. Final Check
        const isSuccess = await page.locator('.order-confirm, .success').isVisible().catch(() => false);
        
        if (isSuccess) {
            await db.updateJobStatus(jobId, 'SUCCESS');
            logger.info({ jobId }, 'Payment Success');
        } else {
            await db.updateJobStatus(jobId, 'FAILED', 'Final check failed');
            logger.warn({ jobId }, 'Payment Failed');
        }

    } catch (e) {
        logger.error({ jobId, e: e.message }, 'Job Error');
        await db.updateJobStatus(jobId, 'FAILED', e.message);
    } finally {
        if (context) await context.close().catch(() => {});
        browserPool.release(browser);
    }
}

module.exports = { processJob, setGlobals };