const axios = require('axios');

const JAHDA_OS_URL = process.env.JAHDA_OS_WEBHOOK_URL || 'https://jahda-os-client.vercel.app/api/balogun-alert';

async function postToJahdaOS(threat) {
  if (!['HIGH', 'CRITICAL'].includes(threat.severity)) return;
  try {
    await axios.post(JAHDA_OS_URL, {
      tool: 'BALOGUN',
      severity: threat.severity,
      title: threat.title,
      detail: threat.detail,
      timestamp: threat.timestamp,
      source: threat.source,
      ip: threat.ip || null,
      platform: threat.platform || null
    }, {
      timeout: 5000,
      headers: {
        'Content-Type': 'application/json',
        'X-BALOGUN-Key': process.env.JAHDA_OS_API_KEY || ''
      }
    });
    console.log(`[BALOGUN] Jahda OS notified: ${threat.title}`);
  } catch (err) {
    console.error(`[BALOGUN] Jahda OS webhook failed: ${err.message}`);
  }
}

module.exports = { postToJahdaOS };
