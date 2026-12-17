/** Tests for GET /api/health.   node --test tests/ */
'use strict';

const test = require('node:test');
const assert = require('node:assert');
const health = require('../api/health');

function call(method) {
  return new Promise(resolve => {
    const headers = {};
    let body = '';
    const res = {
      statusCode: 0,
      setHeader: (k, v) => { headers[k.toLowerCase()] = v; },
      end: chunk => { if (chunk) body += chunk; resolve({ status: res.statusCode, headers, body }); }
    };
    health({ method, headers: {} }, res);
  });
}

test('GET returns ok JSON with uptime', async () => {
  const r = await call('GET');
  assert.strictEqual(r.status, 200);
  assert.match(r.headers['content-type'], /application\/json/);
  const json = JSON.parse(r.body);
  assert.strictEqual(json.status, 'ok');
  assert.strictEqual(json.service, 'resoline-web');
  assert.strictEqual(typeof json.uptime_seconds, 'number');
  assert.ok(!Number.isNaN(Date.parse(json.time)));
});

test('HEAD returns 200 with no body', async () => {
  const r = await call('HEAD');
  assert.strictEqual(r.status, 200);
  assert.strictEqual(r.body, '');
});

test('POST is refused', async () => {
  const r = await call('POST');
  assert.strictEqual(r.status, 405);
  assert.strictEqual(r.headers.allow, 'GET, HEAD');
});
