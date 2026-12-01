#!/usr/bin/env node
'use strict';

const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');

const { renderPage } = require('./lib/render');
const { streamAnswer, chatMode, MAX_QUESTION } = require('./lib/chat');
const { RATE_WINDOW_MS, RATE_PER_WINDOW, RATE_DAILY } = require('./lib/limits');

const PORT = Number(process.env.PORT) || 3000;
const HOST = process.env.HOST || '0.0.0.0';
const IS_PROD = process.env.NODE_ENV === 'production';
const PUBLIC_DIR = path.join(__dirname, 'public');

const MIME = {
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.txt': 'text/plain; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
};

const SECURITY_HEADERS = {
  'x-content-type-options': 'nosniff',
  'referrer-policy': 'strict-origin-when-cross-origin',
  'permissions-policy': 'camera=(), microphone=(), geolocation=()',
  'content-security-policy':
    "default-src 'self'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'; " +
    "img-src 'self' data:; style-src 'self'; script-src 'self'; connect-src 'self'",
};

const WINDOW_MS = RATE_WINDOW_MS;
const PER_WINDOW = RATE_PER_WINDOW;
const DAILY_LIMIT = RATE_DAILY;

const buckets = new Map();
let daily = { day: new Date().toISOString().slice(0, 10), count: 0 };

function clientIp(req) {
  const forwarded = req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded) return forwarded.split(',')[0].trim();
  return req.socket.remoteAddress || 'unknown';
}

function rateLimited(ip) {
  const now = Date.now();
  const today = new Date(now).toISOString().slice(0, 10);

  if (daily.day !== today) daily = { day: today, count: 0 };
  daily.count += 1;
  if (daily.count > DAILY_LIMIT) return true;

  const bucket = buckets.get(ip);
  if (!bucket || now > bucket.resetAt) {
    buckets.set(ip, { count: 1, resetAt: now + WINDOW_MS });
    return false;
  }

  bucket.count += 1;
  return bucket.count > PER_WINDOW;
}

setInterval(() => {
  const now = Date.now();
  for (const [ip, bucket] of buckets) {
    if (now > bucket.resetAt) buckets.delete(ip);
  }
}, 5 * 60 * 1000).unref();

function sendJson(res, status, body) {
  const payload = JSON.stringify(body);
  res.writeHead(status, {
    ...SECURITY_HEADERS,
    'content-type': 'application/json; charset=utf-8',
    'cache-control': 'no-store',
    'content-length': Buffer.byteLength(payload),
  });
  res.end(payload);
}

function readBody(req, limit = 16 * 1024) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];

    req.on('data', (chunk) => {
      size += chunk.length;
      if (size > limit) {
        reject(Object.assign(new Error('Gövde çok büyük'), { status: 413 }));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
    req.on('error', reject);
  });
}

function serveStatic(req, res, pathname) {
  const filePath = path.join(PUBLIC_DIR, pathname);
  if (!filePath.startsWith(PUBLIC_DIR + path.sep)) {
    sendJson(res, 403, { error: 'Yasak' });
    return;
  }

  fs.readFile(filePath, (error, data) => {
    if (error) {
      sendJson(res, 404, { error: 'Bulunamadı' });
      return;
    }
    const ext = path.extname(filePath).toLowerCase();
    res.writeHead(200, {
      ...SECURITY_HEADERS,
      'content-type': MIME[ext] || 'application/octet-stream',
      'cache-control': ext === '.html'
        ? 'no-store'
        : IS_PROD
          ? 'public, max-age=3600'
          : 'no-store',
    });
    res.end(req.method === 'HEAD' ? undefined : data);
  });
}

async function handleChat(req, res) {
  if (rateLimited(clientIp(req))) {
    sendJson(res, 429, { error: 'Çok fazla istek. Biraz sonra tekrar dene.' });
    return;
  }

  let payload;
  try {
    payload = JSON.parse(await readBody(req));
  } catch (error) {
    sendJson(res, error.status || 400, { error: 'Geçersiz istek gövdesi.' });
    return;
  }

  const question = typeof payload.question === 'string' ? payload.question.trim() : '';
  const lang = payload.lang === 'en' ? 'en' : 'tr';
  if (!question) {
    sendJson(res, 400, { error: 'Soru boş olamaz.' });
    return;
  }
  if (question.length > MAX_QUESTION) {
    sendJson(res, 400, { error: `Soru en fazla ${MAX_QUESTION} karakter olabilir.` });
    return;
  }

  const controller = new AbortController();
  res.on('close', () => {
    if (!res.writableEnded) controller.abort();
  });

  let started = false;
  const startStream = () => {
    if (started) return;
    started = true;
    res.writeHead(200, {
      ...SECURITY_HEADERS,
      'content-type': 'text/plain; charset=utf-8',
      'cache-control': 'no-store',
      'x-accel-buffering': 'no',
    });
  };

  try {
    for await (const chunk of streamAnswer({
      question,
      history: payload.history,
      signal: controller.signal,
      lang,
    })) {
      startStream();
      res.write(chunk);
    }
    startStream();
    res.end();
  } catch (error) {
    console.error('[chat]', error.message);
    if (!started) {
      sendJson(res, 502, {
        error: 'Rehbere şu an ulaşılamıyor. GitHub profili üzerinden iletişime geçebilirsin.',
      });
      return;
    }
    res.end();
  }
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
  const pathname = decodeURIComponent(url.pathname);

  if ((req.method === 'GET' || req.method === 'HEAD') && (pathname === '/' || pathname === '/index.html')) {
    const lang = url.searchParams.get('lang') === 'en' ? 'en' : 'tr';
    const html = renderPage(lang);
    res.writeHead(200, {
      ...SECURITY_HEADERS,
      'content-type': 'text/html; charset=utf-8',
      'cache-control': 'no-store',
      'content-language': lang,
    });
    res.end(html);
    return;
  }

  if (req.method === 'GET' && pathname === '/healthz') {
    sendJson(res, 200, {
      status: 'ok',
      chat: chatMode(),
      uptime: Math.round(process.uptime()),
      commit: (process.env.RENDER_GIT_COMMIT || 'local').slice(0, 7),
    });
    return;
  }

  if (req.method === 'POST' && pathname === '/api/chat') {
    await handleChat(req, res);
    return;
  }

  if (req.method === 'GET' || req.method === 'HEAD') {
    serveStatic(req, res, pathname);
    return;
  }

  sendJson(res, 405, { error: 'Desteklenmeyen metot' });
});

server.listen(PORT, HOST, () => {
  console.log(`cv-site http://${HOST}:${PORT} · sohbet: ${chatMode()}`);
});

for (const signal of ['SIGINT', 'SIGTERM']) {
  process.on(signal, () => {
    server.close(() => process.exit(0));
  });
}
