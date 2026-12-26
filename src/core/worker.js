// src/core/Worker.js (Snippet)
async function processJob(jobId) {
    const job = await db.getIntegrationJob(jobId);
    const card = await db.getCapturedCard(jobId);
    
    // Launch Headless Browser
    const browser = await browserPool.get();
    const page = await browser.newPage();
    
    try {
        // Navigate to Stripe Checkout (or your gateway)
        await page.goto(`https://checkout.stripe.com/pay/${job.stripe_session_id}`, { waitUntil: 'networkidle' });
        
        // Fill Card Details using Human-like actions
        await humanType(page, '#card_number', card.number);
        await humanType(page, '#card_expiry', card.expiry);
        await humanType(page, '#card_cvc', card.cvv);
        
        await page.click('#pay_button');
        
        // Wait for 3DS or Success
        const result = await detect3DS(page, 15000);
        
        if (result.type === '3DS') {
            // Update DB status
            await db.updateJobStatus(jobId, 'OTP_REQUIRED');
            
            // Wait for OTP from User (Polling or WS)
            const otp = await waitForUserOTP(jobId); // This function waits until OTP is saved to DB
            
            // Enter OTP
            await fillOtp(page, otp.code);
            
            // Wait for final result
            await page.waitForSelector('#confirmation_success', { timeout: 10000 }).catch(() => {});
            
            // Check if actually successful
            const isSuccess = await page.locator('#confirmation_success').isVisible().catch(() => false);
            
            if (isSuccess) {
                await db.updateJobStatus(jobId, 'SUCCESS');
                return { status: 'SUCCESS', message: 'Payment Completed' };
            } else {
                await db.updateJobStatus(jobId, 'FAILED', '3DS Failed');
                return { status: 'FAILED', message: 'Verification Failed' };
            }
        } else {
            // Direct Success
            await db.updateJobStatus(jobId, 'SUCCESS');
            return { status: 'SUCCESS', message: 'Payment Completed' };
        }
        
    } catch (e) {
        await db.updateJobStatus(jobId, 'FAILED', e.message);
        return { status: 'FAILED', message: 'Processing Error' };
    } finally {
        await browser.close();
    }
}