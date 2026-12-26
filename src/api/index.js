const express = require('express');
const router = express.Router();
const { v4: uuidv4 } = require('uuid');
const db = require('../db/queries');
const { processJob, setGlobals } = require('../core/JobProcessor');
const WebSocketManager = require('./websocket');

let io;
let wsManager;

function setIo(serverIo) {
    io = serverIo;
    wsManager = new WebSocketManager(serverIo);
    // Pass wsManager to JobProcessor if needed, or just use it here
}

// 1. Create a new payment job
router.post('/create-job', async (req, res) => {
    const { amount, currency, developerId } = req.body;
    const sessionId = uuidv4();

    const jobId = db.createIntegrationJob(sessionId, amount, currency, developerId);

    res.json({
        success: true,
        jobId,
        message: 'Job created. Please enter card details.'
    });
});

// 2. Capture Card Details & Start Processing
router.post('/charge', async (req, res) => {
    const { jobId, card } = req.body;

    // Save card to DB
    await db.saveCapturedCard(jobId, card);

    // Signal the Worker to start processing this job
    // In a real app, you'd push this to a queue or call directly
    processJob(jobId).then(result => {
        res.json({
            success: true,
            status: result?.status || 'UNKNOWN',
            message: result?.message || 'Processing'
        });
    }).catch(e => {
        res.status(500).json({ success: false, message: e.message });
    });
});

// 3. Submit OTP (Triggered by User in the Box)
router.post('/submit-otp', async (req, res) => {
    const { jobId, code } = req.body;

    // Save OTP to DB
    await db.setOtp(jobId, code);

    // Notify the worker that OTP is available via WebSocket
    wsManager.signalOtp(jobId);

    res.json({ success: true });
});

// 4. Get Job Status
router.get('/status/:jobId', async (req, res) => {
    const job = await db.getIntegrationJob(req.params.jobId);
    res.json({
        status: job?.status,
        message: job?.error_message || (job?.status === 'SUCCESS' ? 'Payment Successful' : '')
    });
});

module.exports = { router, setIo };