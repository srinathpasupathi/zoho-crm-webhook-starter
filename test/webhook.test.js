const test = require('node:test');
const assert = require('node:assert');
const http = require('node:http');
process.env.WEBHOOK_SECRET = 'test-secret';
const server = http.createServer(require('../functions/crm_webhook'));
let url;
test.before(() => new Promise((done) => server.listen(0, () => { url = `http://localhost:${server.address().port}`; done(); })));
test.after(() => server.close());

const good = { event: 'lead_created', record_id: '123' };
const send = (body, secret = 'test-secret', method = 'POST') => fetch(url, {
  method, headers: secret ? { 'x-webhook-secret': secret } : {},
  body: method === 'GET' ? undefined : typeof body === 'string' ? body : JSON.stringify(body),
}).then((r) => r.status);

test('accepts a valid event', async () => assert.equal(await send(good), 200));
test('rejects a missing secret', async () => assert.equal(await send(good, null), 401));
test('rejects a wrong secret', async () => assert.equal(await send(good, 'nope'), 401));
test('rejects GET', async () => assert.equal(await send(null, 'test-secret', 'GET'), 405));
test('rejects bad JSON', async () => assert.equal(await send('{oops'), 400));
test('rejects JSON null', async () => assert.equal(await send('null'), 400));
test('rejects missing fields', async () => assert.equal(await send({ event: 'lead_created' }), 400));
test('rejects a very large body', async () => assert.equal(await send({ ...good, x: 'a'.repeat(70000) }), 413));
test('rejects everything when no secret is set', async () => {
  delete process.env.WEBHOOK_SECRET;
  assert.equal(await send(good, 'undefined'), 401);
  process.env.WEBHOOK_SECRET = 'test-secret';
});
