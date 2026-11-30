// Minimal backend: one endpoint that turns a prompt into an image.
// No framework, no database, no auth provider — Node's built-in http + fetch.
//
//   HF_TOKEN=hf_...  npm start          -> real images via Hugging Face Inference
//   IMAGE_PROVIDER=mock npm start       -> placeholder images, no key needed
//
// The API key never reaches the browser.

import http from 'node:http';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildPrompt, STYLES } from './prompt.js';
import { generateImage, providerInfo } from './providers.js';

const PORT = Number(process.env.PORT || 8787);
const DIST = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'dist');
const RATE_LIMIT = Number(process.env.RATE_LIMIT_PER_MIN || 10);

const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.json': 'application/json' };
const hits = new Map(); // ip -> timestamps in the last minute

function rateLimited(ip) {
  const now = Date.now();
  const recent = (hits.get(ip) || []).filter((t) => now - t < 60_000);
  recent.push(now);
  hits.set(ip, recent);
  return recent.length > RATE_LIMIT;
}

function sendJson(res, status, body) {
  res.writeHead(status, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify(body));
}

async function readBody(req, limit = 10_000) {
  let data = '';
  for await (const chunk of req) {
    data += chunk;
    if (data.length > limit) throw new Error('Request too large');
  }
  return JSON.parse(data || '{}');
}

async function handleGenerate(req, res) {
  const ip = req.socket.remoteAddress || 'unknown';
  if (rateLimited(ip)) return sendJson(res, 429, { error: 'Too many requests, wait a minute.' });

  let finalPrompt;
  try {
    const body = await readBody(req);
    finalPrompt = buildPrompt(body);
  } catch (err) {
    return sendJson(res, 400, { error: err.message });
  }

  try {
    const { dataUrl, model } = await generateImage(finalPrompt);
    sendJson(res, 200, { image: dataUrl, finalPrompt, model });
  } catch (err) {
    console.error('[generate]', err.message);
    sendJson(res, 502, { error: err.message, finalPrompt });
  }
}

async function serveStatic(req, res) {
  const urlPath = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  let file = path.join(DIST, urlPath === '/' ? 'index.html' : urlPath);
  if (!file.startsWith(DIST)) return sendJson(res, 403, { error: 'Forbidden' });
  try {
    const data = await readFile(file).catch(() => readFile((file = path.join(DIST, 'index.html'))));
    res.writeHead(200, { 'Content-Type': MIME[path.extname(file)] || 'application/octet-stream' });
    res.end(data);
  } catch {
    res.writeHead(404).end('Not found. Run `npm run build` first, or use `npm run dev`.');
  }
}

export const server = http.createServer((req, res) => {
  if (req.method === 'POST' && req.url === '/api/generate') return handleGenerate(req, res);
  if (req.method === 'GET' && req.url === '/api/config') return sendJson(res, 200, { styles: Object.keys(STYLES), ...providerInfo() });
  if (req.method === 'GET') return serveStatic(req, res);
  sendJson(res, 405, { error: 'Method not allowed' });
});

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  server.listen(PORT, () => console.log(`Visionary AI server on http://localhost:${PORT} (${providerInfo().provider})`));
}
