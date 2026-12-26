require('dotenv').config();
const http = require('http');
const { Server } = require('socket.io');
const db = require('./db/init');
const BotEngine = require('./core/BotEngine');
const ApiServer = require('./api/index');
const BrowserPool = require('./browser/BrowserPool');
const { setGlobals } = require('./core/JobProcessor');

async function main() {
    // Initialize Database
    await db.open();

    // Create HTTP Server
    const server = http.createServer();
    const io = new Server(server, { cors: { origin: "*" } });

    // Initialize Components
    const browserPool = new BrowserPool(parseInt(process.env.CONCURRENCY) || 2);
    const api = new ApiServer();
    api.setIo(io);

    // Wire up JobProcessor with Globals
    setGlobals(browserPool, api.wsManager);

    // Start Web API
    await api.start(server);

    // Start Bot Engine
    const engine = new BotEngine();
    engine.setBrowserPool(browserPool); // Ensure BotEngine can access pool if needed
    await engine.start();

    // Handle Shutdown
    process.on('SIGINT', async () => {
        console.log('Shutting down...');
        engine.stop();
        await browserPool.close();
        server.close();
        process.exit(0);
    });

    server.listen(process.env.PORT || 3000, () => {
        console.log(`Server running on port ${process.env.PORT || 3000}`);
    });
}

main().catch(console.error);