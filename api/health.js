/**
 * GET /api/health  (Vercel serverless function)
 *
 * Says the site's backend is up, and whether the quote form has somewhere to
 * deliver leads. It never shows the values of any setting, only yes or no.
 */
'use strict';

const { SINKS } = require('./_lib/lead-sinks');

const startedAt = Date.now();

function handler(req, res, env) {
  env = env || process.env;
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.statusCode = 405;
    res.setHeader('Allow', 'GET, HEAD');
    return res.end();
  }
  const sinks = SINKS.filter(s => s.enabled(env)).map(s => s.name);
  const body = {
    status: 'ok',
    service: 'resoline-web',
    uptime_seconds: Math.round((Date.now() - startedAt) / 1000),
    environment: env.VERCEL_ENV || 'local',
    leads: {
      configured: sinks.length > 0,
      sinks,
      sheet_secret_set: Boolean(env.LEAD_SHEET_SECRET)
    }
  };
  res.statusCode = 200;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(req.method === 'HEAD' ? undefined : JSON.stringify(body));
}

module.exports = (req, res) => handler(req, res);
module.exports.handler = handler;
