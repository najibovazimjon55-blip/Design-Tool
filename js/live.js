/* Живая лента. Данные лежат в data/feed.js, их обновляет collector/collect.mjs */
(() => {
  const { store } = DT, DAY = 864e5;
  const key = d => { const x = new Date(d); return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}`; };
  const feed = () => window.DT_FEED || { items: [], status: {}, updated: '' };
  const live = DT.live = {
    key,
    items: () => feed().items.filter(i => !store.state.off.includes(i.source)),
    on: day => live.items().filter(i => key(i.date) === day),
    /* семь дней, последний из них: день последнего сбора */
    days() { const e = new Date(feed().updated || Date.now()); e.setHours(12, 0, 0, 0); return [6, 5, 4, 3, 2, 1, 0].map(n => { const d = new Date(e - n * DAY); return { id: key(d), date: d, n: live.on(key(d)).length }; }); },
    newest: () => { const ds = live.days(); return [...ds].reverse().find(d => d.n)?.id || ds[6].id; },
    updated: () => feed().updated && new Date(feed().updated),
    status: id => feed().status[id],
    find: id => feed().items.find(i => i.id === id) || store.state.later.find(i => i.id === id),
    ago(d) { const m = Math.max(0, Math.round((Date.now() - new Date(d)) / 6e4)), p = DT.plural; if (m < 1) return 'только что'; if (m < 60) return `${m} ${p(m, 'минуту', 'минуты', 'минут')} назад`; const h = Math.round(m / 60); if (h < 24) return `${h} ${p(h, 'час', 'часа', 'часов')} назад`; const n = Math.round(h / 24); return `${n} ${p(n, 'день', 'дня', 'дней')} назад`; }
  };
  /* открытая вкладка берёт свежие новинки сразу и потом раз в 10 минут */
  const src = document.querySelector('script[src^="data/feed.js"]');
  live.watch = done => { if (!src) return; const check = () => { const was = feed().updated, s = document.createElement('script'); s.src = 'data/feed.js?' + Date.now(); s.onload = () => { s.remove(); if (feed().updated !== was) done(); }; s.onerror = () => s.remove(); document.head.append(s); }; check(); setInterval(check, 6e5); };
})();
