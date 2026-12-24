// Собирает новинки в data/feed.js. Запуск: node collector/collect.mjs
import { readFile, writeFile, mkdir, rename } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import sources from './sources.mjs';

const OUT = fileURLToPath(new URL('../data/feed.js', import.meta.url));
const KEEP_DAYS = 60, TIMEOUT = 20000;

const decode = s => s.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
  .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16))).replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(+d))
  .replace(/&(lt|gt|quot|apos|nbsp|amp);/g, (_, k) => ({ lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', amp: '&' }[k]));
const tag = (xml, name) => { const m = xml.match(new RegExp(`<${name}(?:\\s[^>]*)?>([\\s\\S]*?)</${name}>`, 'i')); return m ? m[1].trim() : ''; };
const text = s => decode(decode(s).replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim();
const web = u => { try { const x = new URL(u); return /^https?:$/.test(x.protocol) ? x.href : ''; } catch { return ''; } };

export function parse(xml, src) {
  return [...xml.matchAll(/<item[\s>][\s\S]*?<\/item>/gi)].map(([it]) => {
    const body = decode(tag(it, 'content:encoded') || '') + decode(tag(it, 'description') || '');
    const url = web(decode(tag(it, 'link'))), date = new Date(decode(tag(it, 'pubDate') || tag(it, 'dc:date')).trim());
    let title = text(tag(it, 'title')); if (src.strip) title = title.replace(src.strip, '');
    const image = src.images ? web(decode(body.match(/<img[^>]+src=["']([^"']+)/i)?.[1] || '')) : '';
    if (!url || !title || isNaN(date)) return null;
    return { id: 'l-' + src.id + '-' + url.replace(/\/+$/, '').split('/').pop().toLowerCase().replace(/[^a-z0-9-]/g, '').slice(0, 60), title: title.slice(0, 120), url, source: src.id, date: date.toISOString(), ...(image && { image }) };
  }).filter(Boolean);
}

export const read = async () => { try { return JSON.parse((await readFile(OUT, 'utf8')).replace(/^[^{]*/, '').replace(/;\s*$/, '')); } catch { return { items: [], status: {} }; } };

export async function collect(get = fetch) {
  const old = await read(), status = { ...old.status }, fresh = [];
  await Promise.all(sources.filter(s => s.on).map(async src => {
    try {
      const r = await get(src.feed, { signal: AbortSignal.timeout(TIMEOUT), headers: { 'user-agent': 'DesignToolFeed/1.0 (RSS reader)', accept: 'application/rss+xml, application/xml, text/xml' } });
      if (!r.ok) throw new Error('ответ ' + r.status);
      const items = parse(await r.text(), src);
      if (!items.length) throw new Error('в ленте нет работ');
      fresh.push(...items); status[src.id] = { ok: true, at: new Date().toISOString() };
    } catch (e) { status[src.id] = { ok: false, at: status[src.id]?.at || '', error: String(e.message || e).slice(0, 120) }; }
  }));
  const allowed = new Set(sources.filter(s => s.on).map(s => s.id)), edge = Date.now() - KEEP_DAYS * 864e5, seen = new Set();
  const items = [...fresh, ...old.items].filter(i => allowed.has(i.source) && +new Date(i.date) > edge && !seen.has(i.url) && seen.add(i.url)).sort((a, b) => b.date.localeCompare(a.date));
  const added = items.filter(i => !old.items.some(o => o.url === i.url)).length;
  await mkdir(new URL('../data/', import.meta.url), { recursive: true });
  await writeFile(OUT + '.tmp', 'window.DT_FEED = ' + JSON.stringify({ updated: fresh.length ? new Date().toISOString() : old.updated || '', status, items }, null, 1).replace(/</g, '\\u003c') + ';\n'); await rename(OUT + '.tmp', OUT);
  return { added, total: items.length, status };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const r = await collect(); console.log(`Новых: ${r.added}, всего: ${r.total}`);
  for (const [k, s] of Object.entries(r.status)) console.log(s.ok ? '  готово ' : '  ошибка ', k, s.error || '');
  if (!Object.values(r.status).some(s => s.ok)) process.exitCode = 1;
}
