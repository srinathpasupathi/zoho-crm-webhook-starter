'use strict';
const crypto = require('crypto');
const onEvent = require('./on-event');

const MAX_BODY_BYTES = 64 * 1024;

// Zoho CRM calls this function every time your workflow rule fires.
module.exports = async (req, res) => {
  try {
    if (req.method !== 'POST') return reply(res, 405, { error: 'Use POST' });
    if (!secretIsValid(req.headers['x-webhook-secret'])) return reply(res, 401, { error: 'Wrong or missing secret' });

    let event;
    try {
      event = JSON.parse(await readBody(req));
    } catch (err) {
      return reply(res, err.status || 400, { error: err.status ? err.message : 'Body is not valid JSON' });
    }
    if (!event || !event.event || !event.record_id) {
      return reply(res, 400, { error: 'Send both "event" and "record_id"' });
    }

    await onEvent(event);
    return reply(res, 200, { ok: true });
  } catch (err) {
    // Shows up in Catalyst logs. The reply stays vague on purpose.
    console.error(`crm_webhook failed: ${err.message}`);
    return reply(res, 500, { error: 'Could not process the event' });
  }
};

function reply(res, status, body) {
  res.writeHead(status, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify(body));
}

// Function URLs are public by default, so check the secret on every call.
function secretIsValid(given) {
  const expected = process.env.WEBHOOK_SECRET;
  if (!expected || typeof given !== 'string') return false;
  const hash = (value) => crypto.createHash('sha256').update(value).digest();
  return crypto.timingSafeEqual(hash(given), hash(expected));
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;
    req.on('data', (chunk) => {
      size += chunk.length;
      if (size <= MAX_BODY_BYTES) chunks.push(chunk);
    });
    req.on('end', () => {
      if (size > MAX_BODY_BYTES) return reject(Object.assign(new Error('Body is too large'), { status: 413 }));
      resolve(Buffer.concat(chunks).toString('utf8'));
    });
    req.on('error', reject);
  });
}
