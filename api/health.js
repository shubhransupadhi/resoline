/**
 * GET /api/health  (Vercel serverless function)
 *
 * Tells uptime monitors that the site and its API are alive.
 * It shares no secrets: only the service name, the time, how long this
 * warm instance has been up, and which commit is deployed.
 */
'use strict';

const STARTED = Date.now();

function handler(req, res) {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.statusCode = 405;
    res.setHeader('Allow', 'GET, HEAD');
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    return res.end(JSON.stringify({ status: 'error', error: 'Method not allowed' }));
  }
  const body = JSON.stringify({
    status: 'ok',
    service: 'resoline-web',
    time: new Date().toISOString(),
    uptime_seconds: Math.round((Date.now() - STARTED) / 1000),
    environment: process.env.VERCEL_ENV || 'development',
    commit: (process.env.VERCEL_GIT_COMMIT_SHA || '').slice(0, 7) || null
  });
  res.statusCode = 200;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
  if (req.method === 'HEAD') return res.end();
  return res.end(body);
}

module.exports = (req, res) => handler(req, res);
module.exports.handler = handler;
