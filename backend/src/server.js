'use strict';

const http = require('http');
const { URL } = require('url');
const { JsonStore, DATA_FILE } = require('./db');
const { handleApi } = require('./routes');

const PORT = Number(process.env.PORT) || 4000;
const HOST = process.env.HOST || '0.0.0.0';
const CORS_ORIGIN = process.env.CORS_ORIGIN || '*';
const MAX_BODY_BYTES = 1024 * 1024; // 1 MB

const store = new JsonStore(DATA_FILE);

function setCors(res) {
  res.setHeader('Access-Control-Allow-Origin', CORS_ORIGIN);
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PATCH, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, X-Device-Id');
  res.setHeader('Access-Control-Max-Age', '86400');
}

function sendJson(res, status, data) {
  setCors(res);
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(data));
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    let total = 0;
    const chunks = [];
    req.on('data', (chunk) => {
      total += chunk.length;
      if (total > MAX_BODY_BYTES) {
        reject(new Error('PAYLOAD_TOO_LARGE'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      if (chunks.length === 0) return resolve({});
      try {
        const raw = Buffer.concat(chunks).toString('utf8');
        resolve(raw ? JSON.parse(raw) : {});
      } catch {
        reject(new Error('INVALID_JSON'));
      }
    });
    req.on('error', reject);
  });
}

const server = http.createServer(async (req, res) => {
  if (req.method === 'OPTIONS') {
    setCors(res);
    res.writeHead(204);
    res.end();
    return;
  }

  let parsed;
  try {
    parsed = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);
  } catch {
    sendJson(res, 400, { error: 'Invalid URL' });
    return;
  }

  const pathname = parsed.pathname.replace(/\/+$/, '') || '/';
  const query = Object.fromEntries(parsed.searchParams.entries());

  if (pathname === '/') {
    sendJson(res, 200, {
      name: 'Focus Guard Backend API',
      freeForever: true,
      docs: 'See backend/README.md',
      health: '/api/health'
    });
    return;
  }

  if (!pathname.startsWith('/api/')) {
    sendJson(res, 404, { error: 'Not found. All API routes live under /api/*' });
    return;
  }

  let body = {};
  if (req.method === 'POST' || req.method === 'PATCH' || req.method === 'PUT') {
    try {
      body = await readJsonBody(req);
    } catch (err) {
      if (err.message === 'PAYLOAD_TOO_LARGE') {
        sendJson(res, 413, { error: 'Payload too large' });
      } else {
        sendJson(res, 400, { error: 'Invalid JSON body' });
      }
      return;
    }
  }

  try {
    const result = handleApi(req.method, pathname, query, body, req.headers, store);
    sendJson(res, result.status, result.data);
  } catch (err) {
    console.error('[server] Error:', err);
    sendJson(res, 500, { error: 'Internal server error' });
  }
});

server.listen(PORT, HOST, () => {
  console.log(`Focus Guard Backend running at http://localhost:${PORT}/api/health (data: ${DATA_FILE})`);
});

process.on('SIGINT', () => {
  server.close(() => process.exit(0));
});
