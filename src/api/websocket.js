const io = require('socket.io-client'); // Or use server-side io if integrated

class WebSocketManager {
    constructor(server) {
        this.io = server; // Assuming server is passed in or global
        this.listeners = new Map();
        this.initListeners();
    }

    initListeners() {
        this.io.on('connection', (socket) => {
            socket.on('otp_signal', ({ job_id }) => {
                // If you want to push a signal to the bot worker
                // This is usually handled by the API setting the OTP in DB
            });

            socket.on('disconnect', () => {});
        });
    }

    // Wait for OTP signal from external source (e.g., user dashboard)
    waitOtpSignal(jobId, ms) {
        return new Promise((resolve) => {
            const t = setTimeout(() => { clear(); resolve(false); }, ms);
            const fn = () => { clear(); resolve(true); };
            function clear() { clearTimeout(t); }
            
            if (!this.listeners.has(jobId)) this.listeners.set(jobId, new Set());
            this.listeners.get(jobId).add(fn);
        });
    }

    signalOtp(jobId) {
        const s = this.listeners.get(jobId);
        if (s) for (const fn of s) fn();
    }

    push(jobId, data) {
        this.io.to(jobId).emit('state', data);
    }
}

module.exports = WebSocketManager;