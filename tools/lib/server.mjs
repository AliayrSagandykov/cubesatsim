// Static server for the project root (the game is at /site/index.html). `npm run dev` runs it in the foreground;
// tests call ensureServer(), which starts it inside their own process only when nothing answers on the port.
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { ROOT, PORT } from './paths.mjs';

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.woff2': 'font/woff2',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.mp3': 'audio/mpeg',
  '.csv': 'text/csv; charset=utf-8',
  '.md': 'text/plain; charset=utf-8',
};
export function startServer(port = PORT) {
  const server = http.createServer((req, res) => {
    let rel;
    try {
      rel = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    } catch (e) {
      res.writeHead(400).end();
      return;
    }
    let file = path.join(ROOT, path.normalize(rel));
    if (file !== ROOT && !file.startsWith(ROOT + path.sep)) {
      res.writeHead(403).end();
      return;
    }
    if (fs.existsSync(file) && fs.statSync(file).isDirectory()) {
      if (!rel.endsWith('/')) {
        res.writeHead(301, { Location: rel + '/' }).end();
        return;
      }
      file = path.join(file, 'index.html');
    }
    if (!fs.existsSync(file)) {
      res.writeHead(404).end('not found');
      return;
    }
    res.writeHead(200, {
      'Content-Type': MIME[path.extname(file)] || 'application/octet-stream',
      'Content-Length': fs.statSync(file).size,
      'Cache-Control': 'no-cache',
    });
    fs.createReadStream(file).pipe(res);
  });
  return new Promise((ok, no) => {
    server.once('error', no);
    server.listen(port, '127.0.0.1', () => ok(server));
  });
}
const answers = (port) =>
  new Promise((ok) => {
    const r = http.get({ host: 'localhost', port, path: '/site/index.html' }, (x) => {
      x.resume();
      ok(x.statusCode === 200);
    });
    r.on('error', () => ok(false));
    r.setTimeout(1500, () => {
      r.destroy();
      ok(false);
    });
  });
export async function ensureServer(port = PORT) {
  if (await answers(port)) return null;
  try {
    const s = await startServer(port);
    s.unref();
    return s;
  } catch (e) {
    if (await answers(port)) return null;
    throw e;
  }
}
