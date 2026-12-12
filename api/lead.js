/**
 * POST /api/lead  (Vercel serverless function)
 *
 * Validates a quote request from the website and delivers it to every
 * configured sink (Google Sheet + Gmail today, a CRM later).
 * It only answers success when at least one sink really received the lead.
 */
'use strict';

const { deliverLead } = require('./_lib/lead-sinks');

const RATE_WINDOW_MS = 60 * 1000;
const RATE_MAX = 5;
const rateBuckets = new Map(); // best effort: per warm serverless instance

const LIMITS = { name: 80, email: 120, phone: 20, company: 120, product: 120, scope: 2000, sourceUrl: 300 };
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function clean(value, max) {
  return String(value == null ? '' : value)
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .trim()
    .slice(0, max);
}

function clientIp(req) {
  const fwd = req.headers['x-forwarded-for'];
  if (fwd) return String(fwd).split(',')[0].trim();
  return (req.socket && req.socket.remoteAddress) || 'unknown';
}

function rateLimited(ip, now) {
  const recent = (rateBuckets.get(ip) || []).filter(t => now - t < RATE_WINDOW_MS);
  recent.push(now);
  rateBuckets.set(ip, recent);
  if (rateBuckets.size > 5000) rateBuckets.clear();
  return recent.length > RATE_MAX;
}

function send(res, status, body) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(body));
}

async function readBody(req) {
  if (req.body && typeof req.body === 'object') return req.body;
  if (typeof req.body === 'string') return JSON.parse(req.body || '{}');
  const chunks = [];
  let size = 0;
  for await (const chunk of req) {
    size += chunk.length;
    if (size > 20000) throw new Error('too large');
    chunks.push(chunk);
  }
  const raw = Buffer.concat(chunks).toString('utf8');
  return raw ? JSON.parse(raw) : {};
}

function validate(body) {
  const lead = {
    name: clean(body.name, LIMITS.name),
    email: clean(body.email, LIMITS.email).toLowerCase(),
    phone: clean(body.phone, LIMITS.phone),
    company: clean(body.company, LIMITS.company),
    product: clean(body.product, LIMITS.product),
    scope: clean(body.scope, LIMITS.scope),
    sourceUrl: clean(body.sourceUrl, LIMITS.sourceUrl)
  };
  if (lead.name.length < 2) return { error: 'Please enter your full name.' };
  if (!EMAIL_RE.test(lead.email)) return { error: 'Please enter a valid email address.' };
  if (lead.phone.replace(/\D/g, '').length < 10) return { error: 'Please enter a phone number with at least 10 digits.' };
  return { lead };
}

async function handler(req, res, env) {
  env = env || process.env;

  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return send(res, 405, { ok: false, error: 'Method not allowed' });
  }

  const ip = clientIp(req);
  if (rateLimited(ip, Date.now())) {
    return send(res, 429, { ok: false, error: 'Too many requests. Please wait a minute and try again.' });
  }

  let body;
  try {
    body = await readBody(req);
  } catch (_) {
    return send(res, 400, { ok: false, error: 'Invalid request.' });
  }

  // Honeypot: bots fill the hidden field. Pretend success, deliver nothing.
  if (body && body.website) {
    return send(res, 200, { ok: true });
  }

  const { lead, error } = validate(body || {});
  if (error) return send(res, 400, { ok: false, error });

  lead.id = clean(body.idempotencyKey, 64) || ('lead_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8));
  lead.receivedAt = new Date().toISOString();
  lead.userAgent = clean(req.headers['user-agent'], 200);

  const result = await deliverLead(lead, env);

  if (result.configured === 0) {
    console.error('[lead] No lead sink configured. Set LEAD_SHEET_WEBHOOK_URL in Vercel.', { id: lead.id });
    return send(res, 503, { ok: false, error: 'Online requests are temporarily unavailable.' });
  }
  if (result.delivered.length === 0) {
    console.error('[lead] All sinks failed', { id: lead.id, failed: result.failed });
    return send(res, 502, { ok: false, error: 'We could not send your request right now.' });
  }
  if (result.failed.length) {
    console.warn('[lead] Some sinks failed', { id: lead.id, failed: result.failed });
  }
  return send(res, 200, { ok: true, id: lead.id });
}

module.exports = (req, res) => handler(req, res);
module.exports.handler = handler;
module.exports._rateBuckets = rateBuckets;
