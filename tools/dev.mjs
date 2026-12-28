// The game on this computer: `npm run dev`, then open http://localhost:8125
import { createServer } from 'node:http'; import { readFile } from 'node:fs/promises'; import { join, extname } from 'node:path'; import { fileURLToPath } from 'node:url';
const port = +process.env.PORT || 8125, root = fileURLToPath(new URL('..', import.meta.url));
const TYPE = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.json': 'application/json', '.glb': 'model/gltf-binary', '.png': 'image/png', '.webp': 'image/webp', '.mp3': 'audio/mpeg', '.woff2': 'font/woff2', '.svg': 'image/svg+xml' };
createServer(async (q, r) => {
  try {
    const path = decodeURIComponent(new URL(q.url, 'http://x').pathname);
    if (path.includes('..') || !/^\/($|index\.html$|(src|assets|lib|data|tools|incoming)\/[\w/.-]+$)/.test(path)) return r.writeHead(404).end(); // only the game itself
    const data = await readFile(join(root, path === '/' ? 'index.html' : path));
    r.writeHead(200, { 'content-type': TYPE[extname(path || '.html')] || (path === '/' ? TYPE['.html'] : 'application/octet-stream'), 'cache-control': 'no-cache', 'x-content-type-options': 'nosniff' }).end(data);
  } catch (e) { r.writeHead(e.code === 'ENOENT' || e.code === 'EISDIR' ? 404 : 400).end(); }
}).listen(port, '127.0.0.1', () => console.log(`Shōgun Apex: http://localhost:${port}`));
