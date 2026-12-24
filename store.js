/* Состояние: хранится в браузере посетителя. Замените load/save на запросы к серверу, когда он появится. */
(() => {
  const KEY = 'design-tool-1';
  const base = { collections: DT.collections, off: DT.sources.filter(s => !s.on).map(s => s.id), custom: [], motions: [], blocks: [], later: [], theme: '', interests: [], user: '', access: ['collections', 'code'] };
  let s = structuredClone(base);
  try { Object.assign(s, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch { /* хранилище недоступно, работаем в памяти */ }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* то же */ } };

  DT.store = {
    get state() { return s; },
    update(fn) { fn(s); save(); },
    toggle(key, id) { this.update(x => { x[key] = x[key].includes(id) ? x[key].filter(i => i !== id) : [...x[key], id]; }); return s[key].includes(id); },
    collection: id => s.collections.find(c => c.id === id),
    isSaved: work => s.collections.some(c => c.items.includes(work)),
    addCollection(name, items = []) { const c = { id: 'c' + Date.now().toString(36), name, items }; this.update(x => x.collections.push(c)); return c; },
    sources: () => [...DT.sources, ...s.custom].map(x => ({ ...x, on: !s.off.includes(x.id) })),
    works: () => DT.works.filter(w => !s.off.includes(w.source))
  };
  DT.source = id => DT.store.sources().find(x => x.id === id);
  DT.work = id => DT.works.find(w => w.id === id);
})();
