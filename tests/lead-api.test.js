/**
 * Tests for POST /api/lead and the lead sinks.   node --test tests/
 * A local HTTP server stands in for Google Apps Script (including its 302
 * redirect) and for a CRM webhook, so nothing leaves this machine.
 */
'use strict';

const test = require('node:test');
const assert = require('node:assert');
const http = require('http');
const { Readable } = require('stream');
const lead = require('../api/lead');

let mock, base;
const received = { sheet: [], crm: [] };
let sheetMode = 'ok';

test.before(async () => {
  mock = http.createServer((req, res) => {
    let raw = '';
    req.on('data', c => (raw += c));
    req.on('end', () => {
      if (req.url === '/exec' && req.method === 'POST') {
        const body = JSON.parse(raw);
        if (sheetMode === 'down') { res.writeHead(500); return res.end('boom'); }
        if (body.secret !== 's3cret') { res.writeHead(302, { Location: '/echo?r=unauth' }); return res.end(); }
        received.sheet.push(body.lead);
        res.writeHead(302, { Location: '/echo?r=ok' }); // like script.google.com
        return res.end();
      }
      if (req.url.startsWith('/echo')) {
        res.writeHead(200, { 'Content-Type': 'application/json' });
        return res.end(req.url.endsWith('ok') ? '{"ok":true}' : '{"ok":false,"error":"unauthorized"}');
      }
      if (req.url === '/crm') {
        received.crm.push({ auth: req.headers.authorization, key: req.headers['x-idempotency-key'], body: JSON.parse(raw) });
        res.writeHead(201); return res.end('{}');
      }
      res.writeHead(404); res.end();
    });
  });
  await new Promise(r => mock.listen(0, '127.0.0.1', r));
  base = 'http://127.0.0.1:' + mock.address().port;
});
test.after(() => mock.close());
test.beforeEach(() => {
  received.sheet.length = 0; received.crm.length = 0; sheetMode = 'ok';
  lead._rateBuckets.clear();
});

function call(body, env, opts) {
  opts = opts || {};
  const req = Readable.from([Buffer.from(typeof body === 'string' ? body : JSON.stringify(body))]);
  req.method = opts.method || 'POST';
  req.headers = { 'x-forwarded-for': opts.ip || '1.1.1.1', 'user-agent': 'test' };
  return new Promise(resolve => {
    const res = {
      statusCode: 200, headers: {},
      setHeader(k, v) { this.headers[k.toLowerCase()] = v; },
      end(b) { resolve({ status: this.statusCode, body: JSON.parse(b) }); }
    };
    lead.handler(req, res, env);
  });
}

const good = { name: 'Arun Mishra', email: 'Arun@Plant.in', phone: '+91 98765 43210', product: 'VFD', scope: 'Two 75 kW pumps', idempotencyKey: 'res_lead_abc' };
const sheetEnv = () => ({ LEAD_SHEET_WEBHOOK_URL: base + '/exec', LEAD_SHEET_SECRET: 's3cret' });

test('valid lead is stored in the sheet and gets 200', async () => {
  const r = await call(good, sheetEnv());
  assert.strictEqual(r.status, 200);
  assert.strictEqual(r.body.ok, true);
  assert.strictEqual(received.sheet.length, 1);
  assert.strictEqual(received.sheet[0].email, 'arun@plant.in');
  assert.strictEqual(received.sheet[0].id, 'res_lead_abc');
});

test('no sink configured: 503, never a fake success', async () => {
  const r = await call(good, {});
  assert.strictEqual(r.status, 503);
  assert.strictEqual(r.body.ok, false);
});

test('sheet down: 502 so the site shows the WhatsApp/phone fallback', async () => {
  sheetMode = 'down';
  const r = await call(good, sheetEnv());
  assert.strictEqual(r.status, 502);
});

test('wrong secret is reported as failure', async () => {
  const r = await call(good, { LEAD_SHEET_WEBHOOK_URL: base + '/exec', LEAD_SHEET_SECRET: 'nope' });
  assert.strictEqual(r.status, 502);
  assert.strictEqual(received.sheet.length, 0);
});

test('CRM webhook receives the lead alongside the sheet', async () => {
  const env = Object.assign(sheetEnv(), { LEAD_WEBHOOK_URL: base + '/crm', LEAD_WEBHOOK_TOKEN: 'tok' });
  const r = await call(good, env);
  assert.strictEqual(r.status, 200);
  assert.strictEqual(received.sheet.length, 1);
  assert.strictEqual(received.crm.length, 1);
  assert.strictEqual(received.crm[0].auth, 'Bearer tok');
  assert.strictEqual(received.crm[0].key, 'res_lead_abc');
});

test('one sink failing still delivers through the other', async () => {
  sheetMode = 'down';
  const env = Object.assign(sheetEnv(), { LEAD_WEBHOOK_URL: base + '/crm' });
  const r = await call(good, env);
  assert.strictEqual(r.status, 200);
  assert.strictEqual(received.crm.length, 1);
});

test('validation errors return 400 with a readable message', async () => {
  for (const bad of [{ ...good, name: 'A' }, { ...good, email: 'nope' }, { ...good, phone: '12345' }]) {
    const r = await call(bad, sheetEnv());
    assert.strictEqual(r.status, 400);
    assert.ok(r.body.error.length > 5);
  }
  assert.strictEqual(received.sheet.length, 0);
});

test('honeypot submissions are dropped silently', async () => {
  const r = await call({ ...good, website: 'http://spam' }, sheetEnv());
  assert.strictEqual(r.status, 200);
  assert.strictEqual(received.sheet.length, 0);
});

test('rate limit: 6th request in a minute from one IP gets 429', async () => {
  let last;
  for (let i = 0; i < 6; i++) last = await call(good, sheetEnv(), { ip: '9.9.9.9' });
  assert.strictEqual(last.status, 429);
});

test('GET is rejected and bad JSON is a 400', async () => {
  assert.strictEqual((await call(good, sheetEnv(), { method: 'GET' })).status, 405);
  assert.strictEqual((await call('{not json', sheetEnv())).status, 400);
});

test('oversized fields are truncated, control characters removed', async () => {
  await call({ ...good, scope: 'x'.repeat(5000) + '\u0007' }, sheetEnv());
  assert.strictEqual(received.sheet[0].scope.length, 2000);
});

test('GET /api/health reports ok and whether leads have a sink, without secrets', () => {
  const health = require('../api/health');
  const run = env => {
    const res = { statusCode: 0, headers: {}, setHeader(k, v) { this.headers[k] = v; }, end(b) { this.body = b; } };
    health.handler({ method: 'GET' }, res, env);
    return { res, json: JSON.parse(res.body) };
  };
  let { res, json } = run({});
  assert.strictEqual(res.statusCode, 200);
  assert.strictEqual(json.status, 'ok');
  assert.strictEqual(json.service, 'resoline-web');
  assert.strictEqual(json.leads.configured, false);
  ({ res, json } = run({ LEAD_SHEET_WEBHOOK_URL: 'https://script.google.com/x/exec', LEAD_SHEET_SECRET: 'topsecret' }));
  assert.deepStrictEqual(json.leads, { configured: true, sinks: ['google-sheet'], sheet_secret_set: true });
  assert.ok(!res.body.includes('topsecret') && !res.body.includes('script.google.com'));
});
