#!/usr/bin/env node
import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = __dirname;
const PORT = Number(process.env.PORT) || 5173;

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.ico': 'image/x-icon',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf',
  '.txt': 'text/plain; charset=utf-8',
  '.map': 'application/json; charset=utf-8',
  '.zip': 'application/zip',
};

function safeResolve(urlPath) {
  const decoded = decodeURIComponent(urlPath.split('?')[0].split('#')[0]);
  const normalized = path.normalize(decoded).replace(/^(\.\.[/\\])+/, '');
  const resolved = path.join(ROOT, normalized);
  if (!resolved.startsWith(ROOT)) return null;
  return resolved;
}

async function resolveFile(urlPath) {
  let filePath = safeResolve(urlPath);
  if (!filePath) return null;

  try {
    const stat = await fs.stat(filePath);
    if (stat.isDirectory()) {
      const indexPath = path.join(filePath, 'index.html');
      await fs.access(indexPath);
      return indexPath;
    }
    return filePath;
  } catch {
    // Clean URLs without trailing slash → try as directory index
    if (!path.extname(filePath)) {
      try {
        const indexPath = path.join(filePath, 'index.html');
        await fs.access(indexPath);
        return indexPath;
      } catch {
        return null;
      }
    }
    return null;
  }
}

const THEMES_COOKIE = 'kutello_themes';
const THEMES_TOKEN = '7b89b41887e963b87013f48526f953823cc6cd1206eaae741ed823a766f3d86f';

function hasThemesAccess(req) {
  const cookie = req.headers.cookie || '';
  return cookie.split(';').some(part => part.trim() === `${THEMES_COOKIE}=${THEMES_TOKEN}`);
}

const server = http.createServer(async (req, res) => {
  const urlPath = req.url === '/' ? '/index.html' : req.url;
  const pathname = decodeURIComponent(urlPath.split('?')[0]);

  if (pathname.startsWith('/themes/files/') && !hasThemesAccess(req)) {
    res.writeHead(302, { Location: '/themes/' });
    res.end();
    return;
  }

  try {
    const filePath = await resolveFile(urlPath);
    if (!filePath) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Not found');
      return;
    }

    const data = await fs.readFile(filePath);
    const ext = path.extname(filePath).toLowerCase();
    const type = MIME[ext] || 'application/octet-stream';

    res.writeHead(200, {
      'Content-Type': type,
      'Cache-Control': pathname.startsWith('/themes/') ? 'no-store' : 'no-cache',
      ...(pathname.startsWith('/themes/') ? { 'X-Robots-Tag': 'noindex, nofollow' } : {}),
    });
    res.end(data);
  } catch (err) {
    console.error(err);
    res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Server error');
  }
});

server.on('error', (err) => {
  if (err.code === 'EADDRINUSE') {
    console.error(`Port ${PORT} is already in use. Try: PORT=5174 npm start`);
    process.exit(1);
  }
  throw err;
});

server.listen(PORT, () => {
  console.log(`Kutello preview → http://localhost:${PORT}`);
});
