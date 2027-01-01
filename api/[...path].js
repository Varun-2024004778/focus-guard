'use strict';

const os = require('os');
const path = require('path');
const { URL } = require('url');

if (!process.env.DATA_FILE) {
  process.env.DATA_FILE = path.join(os.tmpdir(), 'focus-guard-db.json');
}

const { JsonStore, DATA_FILE } = require('../backend/src/db');
const { handleApi } = require('../backend/src/routes');

const store = new JsonStore(DATA_FILE);

module.exports = async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PATCH, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, X-Device-Id');

  if (req.method === 'OPTIONS') {
    res.statusCode = 204;
    res.end();
    return;
  }

  const parsed = new URL(req.url || '/api/health', `https://${req.headers.host || 'localhost'}`);
  const pathname = parsed.pathname.replace(/\/+$/, '') || '/';
  const query = Object.fromEntries(parsed.searchParams.entries());

  let body = {};
  if (req.body && typeof req.body === 'object') {
    body = req.body;
  } else if (typeof req.body === 'string' && req.body.trim()) {
    try {
      body = JSON.parse(req.body);
    } catch {
      res.statusCode = 400;
      res.setHeader('Content-Type', 'application/json; charset=utf-8');
      res.end(JSON.stringify({ error: 'Invalid JSON body' }));
      return;
    }
  }

  try {
    const result = handleApi(req.method, pathname, query, body, req.headers, store);
    res.statusCode = result.status;
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.end(JSON.stringify(result.data));
  } catch (err) {
    console.error('[vercel-api] Error:', err);
    res.statusCode = 500;
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.end(JSON.stringify({ error: 'Internal server error' }));
  }
};
