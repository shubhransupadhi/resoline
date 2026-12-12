/**
 * Local preview server that behaves like Vercel for this site:
 * static files with clean URLs, /api/health and the real /api/lead function.
 *
 *   node scripts/dev-server.js [port]
 *
 * Lead settings come from environment variables, e.g. set
 * LEAD_SHEET_WEBHOOK_URL / LEAD_SHEET_SECRET to test against the real Sheet.
 */
'use strict';

const http = require('http');
const fs = require('fs');
const path = require('path');
const leadFn = require('../api/lead');

const ROOT = path.resolve(__dirname, '..');
const PORT = Number(process.argv[2] || process.env.PORT || 8080);
const TYPES = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8', '.json': 'application/json; charset=utf-8',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp',
  '.avif': 'image/avif', '.svg': 'image/svg+xml', '.pdf': 'application/pdf', '.xml': 'application/xml',
  '.txt': 'text/plain; charset=utf-8', '.ico': 'image/x-icon'
};

function resolveFile(urlPath) {
  let rel = decodeURIComponent(urlPath.split('?')[0]).replace(/^\/+/, '') || 'index.html';
  const full = path.resolve(ROOT, rel);
  if (!full.startsWith(ROOT)) return null;
  if (fs.existsSync(full) && fs.statSync(full).isFile()) return full;
  if (fs.existsSync(full + '.html')) return full + '.html';
  return null;
}

const server = http.createServer(async (req, res) => {
  const url = req.url.split('?')[0];
  try {
    if (url === '/api/lead') return await leadFn(req, res);
    if (url === '/api/health') {
      res.writeHead(200, { 'Content-Type': 'application/json' });
      return res.end(JSON.stringify({ status: 'ok', service: 'resoline-web-dev' }));
    }
    const file = resolveFile(url);
    if (!file) {
      res.writeHead(404, { 'Content-Type': 'text/plain' });
      return res.end('404 Not Found');
    }
    res.writeHead(200, { 'Content-Type': TYPES[path.extname(file).toLowerCase()] || 'application/octet-stream' });
    if (req.method === 'HEAD') return res.end();
    fs.createReadStream(file).pipe(res);
  } catch (err) {
    console.error(err);
    if (!res.headersSent) res.writeHead(500);
    res.end('500');
  } finally {
    console.log(new Date().toISOString(), req.method, url);
  }
});

server.listen(PORT, () => console.log('Resoline dev server on http://localhost:' + PORT));
module.exports = server;
