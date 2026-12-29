// The game on this computer: `npm run dev`, then open http://localhost:8125
import { createServer } from 'node:http'; import { readFile } from 'node:fs/promises'; import { join, extname } from 'node:path'; import { fileURLToPath } from 'node:url'; import worker from '../server/worker.js'; import { openLocal } from '../server/local.mjs';
const port = +process.env.PORT || 8125, root = fileURLToPath(new URL('..', import.meta.url));
const TYPE = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.json': 'application/json', '.glb': 'model/gltf-binary', '.png': 'image/png', '.webp': 'image/webp', '.mp3': 'audio/mpeg', '.woff2': 'font/woff2', '.svg': 'image/svg+xml' };
// The leaderboard, with the same code as online. Its results are in server/scores.db, and OWNER_KEY is only for this computer
const env = { DB: openLocal(process.env.SCORES || join(root, 'server/scores.db')), OWNER_KEY: process.env.OWNER_KEY || 'only-on-this-computer' }, RULES = Object.fromEntries((await readFile(join(root, 'server/_headers'), 'utf8')).split('\n').slice(1).filter(l => l.includes(':')).map(l => [l.slice(0, l.indexOf(':')).trim().toLowerCase(), l.slice(l.indexOf(':') + 1).trim()]));
async function api(q, r) { const parts = []; let size = 0; for await (const p of q) { if ((size += p.length) > 1e6) return r.writeHead(413).end(); parts.push(p); } const a = await worker.fetch(new Request('http://localhost' + q.url, { method: q.method, headers: { ...Object.fromEntries(['content-type', 'x-player'].filter(n => q.headers[n]).map(n => [n, q.headers[n]])), 'cf-connecting-ip': '127.0.0.1' }, ...(q.method === 'POST' ? { body: Buffer.concat(parts) } : {}) }), env); r.writeHead(a.status, Object.fromEntries(a.headers)).end(Buffer.from(await a.arrayBuffer())); }
createServer(async (q, r) => {
  try {
    if (q.url.startsWith('/api/')) return await api(q, r); const path = decodeURIComponent(new URL(q.url, 'http://x').pathname);
    if (path.includes('..') || !/^\/($|(index|owner)\.html$|(src|assets|lib|data|tools|incoming)\/[\w/.-]+$)/.test(path)) return r.writeHead(404).end(); // only the game itself
    const data = await readFile(join(root, path === '/' ? 'index.html' : path));
    r.writeHead(200, { 'content-type': TYPE[extname(path || '.html')] || (path === '/' ? TYPE['.html'] : 'application/octet-stream'), 'cache-control': 'no-cache', ...(path.startsWith('/tools/') ? {} : RULES) /* the same rules as online */ }).end(data);
  } catch (e) { r.writeHead(e.code === 'ENOENT' || e.code === 'EISDIR' ? 404 : 400).end(); }
}).listen(port, '127.0.0.1', () => console.log(`Shōgun Apex: http://localhost:${port}`));
