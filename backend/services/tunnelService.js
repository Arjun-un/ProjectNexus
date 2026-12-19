const ngrok = require('@ngrok/ngrok');

let activeListener = null;

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * Initializes public ngrok webhook tunnel for development
 * @param {number} port Local server port to expose
 */
const startTunnel = async (port) => {
  // Only start tunnel if explicitly enabled (default: true in development)
  if (process.env.ENABLE_NGROK_TUNNEL === 'false') {
    return;
  }

  const rawDomain = process.env.NGROK_DOMAIN || 'support-shy-overcook.ngrok-free.dev';
  const domain = rawDomain.trim().replace(/^https?:\/\//i, '').replace(/\/+$/, '');
  const authtoken = (process.env.NGROK_AUTHTOKEN || '').trim();

  const options = {
    addr: port,
    domain: domain
  };

  if (authtoken) {
    options.authtoken = authtoken;
  }

  const maxAttempts = 6;
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      await stopTunnel();
      activeListener = await ngrok.forward(options);
      console.log(`🌐 [ProjectNexus] Public Webhook Tunnel Active: ${activeListener.url()}`);
      console.log(`📡 Webhook Tracking Base: ${activeListener.url()}/api/webhooks/repo/<projectId>`);
      return;
    } catch (error) {
      const msg = error?.message || String(error);
      if (msg.includes('ERR_NGROK_334') && attempt < maxAttempts) {
        console.log(`⏳ [ProjectNexus] Waiting for previous ngrok session on ${domain} to release (retry ${attempt}/${maxAttempts - 1})...`);
        await sleep(2500);
        continue;
      }

      if (msg.includes('ERR_NGROK_334')) {
        console.warn(`⚠️ [ProjectNexus] Domain ${domain} is still held by another ngrok session (ERR_NGROK_334). Close any stray ngrok/node processes if webhooks return 404.`);
      } else {
        console.warn(`⚠️ [ProjectNexus] ngrok tunnel notice: ${msg}`);
      }
      return;
    }
  }
};

/**
 * Gracefully disconnects active tunnel on server shutdown
 */
const stopTunnel = async () => {
  if (activeListener) {
    try {
      await activeListener.close();
      activeListener = null;
    } catch {
      // Ignore cleanup error on process exit
    }
  }
};

process.once('SIGINT', async () => {
  await stopTunnel();
  process.exit(0);
});

process.once('SIGTERM', async () => {
  await stopTunnel();
  process.exit(0);
});

module.exports = {
  startTunnel,
  stopTunnel
};
