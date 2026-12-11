// Sends one good and one bad event to your deployed function.
// Usage: npm run send -- https://your-function-url/
const fs = require('node:fs');
const path = require('node:path');
const url = process.argv[2];
if (!url) { console.error('Add your function URL: npm run send -- https://...'); process.exit(1); }
const config = JSON.parse(fs.readFileSync(path.join(__dirname, '../functions/crm_webhook/catalyst-config.json'), 'utf8'));
const secret = config.deployment.env_variables.WEBHOOK_SECRET;
const body = JSON.stringify({ event: 'lead_created', record_id: 'test-1' });
const post = (key) => fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-webhook-secret': key }, body });
(async () => {
  const good = (await post(secret)).status, bad = (await post('wrong')).status;
  console.log(`Right secret: ${good} (want 200)\nWrong secret: ${bad} (want 401)`);
  process.exit(good === 200 && bad === 401 ? 0 : 1);
})();
