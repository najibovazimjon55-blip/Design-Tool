// Сайт и сбор новинок в одном процессе: node server.mjs, затем http://localhost:3000
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { collect } from './collector/collect.mjs';

const root = fileURLToPath(new URL('.', import.meta.url)), port = Number(process.env.PORT) || 3000, EVERY = 3 * 3600e3;
const types = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.woff2': 'font/woff2' };
const run = () => collect().then(r => console.log(new Date().toLocaleString('ru-RU'), 'новых:', r.added, 'всего:', r.total)).catch(e => console.error('Сбор не удался:', e.message));

createServer(async (req, res) => {
  let p; try { p = decodeURIComponent(new URL(req.url, 'http://x').pathname); } catch { res.writeHead(400).end(); return; }
  const file = normalize(join(root, p === '/' ? 'index.html' : p));
  // наружу отдаём только файлы сайта
  if (!(p === '/' || /^\/(index\.html|(css|js|fonts|data)\/[\w.-]+)$/.test(p)) || !file.startsWith(root.endsWith(sep) ? root : root + sep)) { res.writeHead(404).end('Не найдено'); return; }
  try { const b = await readFile(file); res.writeHead(200, { 'content-type': types[extname(file)] || 'application/octet-stream', 'cache-control': p.startsWith('/data/') ? 'no-cache' : 'max-age=600', 'x-content-type-options': 'nosniff' }).end(b); }
  catch { res.writeHead(404).end('Не найдено'); }
}).listen(port, () => console.log(`Design Tool: http://localhost:${port}`));
run(); setInterval(run, EVERY);
