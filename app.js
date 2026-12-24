/* Маршруты и поведение */
(() => {
  const { views: V, store } = DT, $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const main = $('main'), side = $('.side'), tabs = $('.tabbar'), dlg = $('#dialog'), toastEl = $('.toast');
  const noFilters = () => ({ spheres: [], styles: [], families: [], fontType: [], source: [] });
  const st = { day: '', theme: '', f: noFilters(), sort: 'top', block: '', motion: '', period: 'week', q: '', skip: [], img: null };
  let parts = DT.parts.map(p => p[0]), last = '', raf = 0, invoker = null;

  /* вспомогательное */
  let tt; const toast = t => { (dlg.open ? dlg : document.body).append(toastEl); toastEl.textContent = t; requestAnimationFrame(() => toastEl.classList.add('on')); clearTimeout(tt); tt = setTimeout(() => toastEl.classList.remove('on'), 2400); };
  const copy = async (text, msg = 'Скопировано') => {
    try { await navigator.clipboard.writeText(text); toast(msg); }
    catch { const a = document.createElement('textarea'); a.value = text; a.style.cssText = 'position:fixed;opacity:0'; (dlg.open ? dlg : document.body).append(a); a.select(); const ok = document.execCommand('copy'); a.remove(); toast(ok ? msg : 'Браузер не дал скопировать. Выделите текст вручную.'); }
  };
  const embedded = () => { try { return window.self !== window.top; } catch { return true; } };
  const file = (name, text, type = 'text/markdown') => {
    if (embedded()) return copy(text, 'В просмотре скачивание закрыто, поэтому текст скопирован');
    const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(new Blob([text], { type })), download: name }); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1e3); toast(`Файл ${name} скачан`);
  };
  const open = (html, narrow) => { invoker = document.activeElement; dlg.className = narrow ? 'narrow' : ''; dlg.innerHTML = html; if (!dlg.open) dlg.showModal(); };
  const close = () => dlg.open && dlg.close();
  dlg.addEventListener('close', () => { document.body.append(toastEl); dlg.innerHTML = ''; invoker?.isConnected && invoker.focus(); });
  dlg.addEventListener('click', e => { if (e.target === dlg) close(); });

  /* маршруты */
  let place = location.hash.slice(1) || 'today';
  const route = () => place;
  const render = (keep) => {
    cancelAnimationFrame(raf);
    const r = route(), i = r.indexOf('-'), key = i > 0 ? r.slice(0, i) : r, id = i > 0 ? r.slice(i + 1) : '';
    const view = key === 'motion' && id ? 'motionOne' : key in V && !['side', 'tabs', 'navbar', 'tabAt', 'sheet', 'brief'].includes(key) ? key : 'lost';
    const bare = ['login', 'register', 'interests'].includes(key), cur = { project: 'catalog', search: 'catalog', collection: 'collections', extension: 'sources' }[key] || key;
    document.body.classList.toggle('bare', bare);
    const focusId = keep && document.activeElement?.id, scroll = scrollX;
    main.innerHTML = V[view](st, id);
    side.innerHTML = V.side(cur);
    const ti = V.tabAt(cur, key); tabs.style.setProperty('--on', ti < 0 ? 0 : 1); if (ti >= 0) tabs.style.setProperty('--i', ti);
    if (tabs.dataset.i !== String(ti)) { if (!tabs.firstChild) tabs.innerHTML = V.tabs(ti); else [...$$('.tabs a', tabs), $('.find', tabs)].forEach((el, n) => { n === ti || (ti < 0 && n === 4) ? el.setAttribute('aria-current', 'page') : el.removeAttribute('aria-current'); }); tabs.dataset.i = ti; }
    if (!bare) main.insertAdjacentHTML('afterbegin', V.navbar(DT.esc($('h1', main)?.textContent || ''), $('.back', main)?.getAttribute('href')));
    if (!keep && last) { main.classList.remove('enter'); void main.offsetWidth; main.classList.add('enter'); }
    document.title = `${$('h1', main)?.textContent || 'Design Tool'} | Design Tool`;
    if (!keep) { close(); scrollTo(0, 0); if (last) main.focus({ preventScroll: true }); } else if (focusId) document.getElementById(focusId)?.focus();
    if (view === 'motionOne') player(id);
    last = r;
  };
  const onScroll = () => { const h = $('h1', main); document.body.classList.toggle('scrolled', !!h && h.getBoundingClientRect().bottom < 56); };
  addEventListener('scroll', onScroll, { passive: true });
  main.addEventListener('animationend', e => { if (e.target === main) main.classList.remove('enter'); });

  /* тема: авто, светлая или тёмная */
  const night = matchMedia('(prefers-color-scheme:dark)');
  const paint = () => { const d = (store.state.theme || (night.matches ? 'dark' : 'light')) === 'dark'; document.documentElement.dataset.theme = d ? 'dark' : 'light'; $('meta[name=theme-color]').content = d ? '#000000' : '#f2f2f7'; };
  night.addEventListener('change', paint); paint();

  /* шторку можно смахнуть вниз за верхний край */
  let drag = null;
  dlg.addEventListener('pointerdown', e => { if (innerWidth <= 700 && e.clientY - dlg.getBoundingClientRect().top < 64 && !e.target.closest('button,input,a')) { drag = { y: e.clientY, t: e.timeStamp }; dlg.setPointerCapture(e.pointerId); } });
  dlg.addEventListener('pointermove', e => { if (drag) dlg.style.translate = `0 ${Math.max(0, e.clientY - drag.y)}px`; });
  const drop = e => { if (!drag) return; const d = e.clientY - drag.y, fast = d / Math.max(1, e.timeStamp - drag.t) > .5; drag = null; if (e.type === 'pointerup' && (d > 120 || (d > 30 && fast))) { dlg.animate([{ translate: `0 ${d}px` }, { translate: '0 110%' }], 200).onfinish = () => { dlg.style.translate = ''; close(); }; } else { dlg.style.translate = ''; dlg.animate([{ translate: `0 ${d}px` }, { translate: '0 0' }], { duration: 250, easing: 'ease-out' }); } };
  dlg.addEventListener('pointerup', drop); dlg.addEventListener('pointercancel', drop);

  const go = h => { place = h; try { location.hash = h; } catch { /* просмотр без адресной строки */ } render(); };
  addEventListener('hashchange', () => { const h = location.hash.slice(1) || 'today'; if (h !== place) { place = h; render(); } });

  /* каталог: обновляем только результаты, чтобы список фильтров не закрывался */
  const refresh = () => {
    const ws = DT.filtered(st), n = Object.values(st.f).flat().length;
    $('#results').innerHTML = V.results(ws); $('#tags').innerHTML = V.tags(st);
    $('#found').textContent = `Найдено ${ws.length} из ${DT.worksN(store.works().length)}`;
    $$('[data-n]').forEach(e => { e.textContent = (e.dataset.n === 'all' ? n : st.f[e.dataset.n].length) || ''; });
    $$('[data-flt]').forEach(e => { e.checked = st.f[e.dataset.flt].includes(e.value); });
    $$('.swatch[data-k]').forEach(e => e.setAttribute('aria-pressed', st.f.families.includes(e.dataset.id)));
    const b = $('#show-n'); if (b) b.textContent = `Показать ${DT.worksN(ws.length)}`;
  };
  const flip = (k, v) => { const a = st.f[k], i = a.indexOf(v); i < 0 ? a.push(v) : a.splice(i, 1); refresh(); };

  /* проигрыватель */
  let anims = [], playing = true, rate = 1;
  const player = id => {
    const m = DT.motions.find(x => x.id === id), stage = $('#stage'), scrub = $('#scrub'), now = $('#now'), ms = m.dur * 1000;
    anims = stage.getAnimations({ subtree: true }); playing = true; rate = 1;
    const tick = () => { const a = anims[0]; if (a && playing) { const t = Math.max(0, Number(a.currentTime) || 0) % ms; scrub.value = t; now.textContent = (t / 1000).toFixed(1).replace('.', ','); } raf = requestAnimationFrame(tick); };
    tick();
    scrub.oninput = () => { setPlay(false); anims.forEach(a => { a.currentTime = Number(scrub.value); }); now.textContent = (scrub.value / 1000).toFixed(1).replace('.', ','); };
  };
  const setPlay = on => { playing = on; anims.forEach(a => on ? a.play() : a.pause()); const b = $('#play'); b.innerHTML = DT.icon(on ? 'pause' : 'play', 22); b.setAttribute('aria-label', on ? 'Пауза' : 'Играть'); };

  const motionText = m => `# Анимация: ${m.title}\n${m.desc}\nДлительность ${String(m.dur).replace('.', ',')} с, по кругу.\n\n## HTML\n${m.html}\n\n## CSS\n${m.css}\n\n## Задача\nПоставь эту анимацию в мой проект, подстрой цвета под мою палитру и отключи движение при prefers-reduced-motion.`;
  const tab = () => $('.seg [aria-pressed=true]')?.dataset.id || 'css';
  const press = (el) => $$('button', el.parentElement).forEach(b => b.hasAttribute('aria-pressed') && b.setAttribute('aria-pressed', b === el));

  const acts = {
    day: d => { st.day = d.id; st.theme = ''; render(1); }, 'live-source': (d, el, e) => { e.preventDefault(); st.day = 'week'; st.theme = d.id; go('today'); },
    later: (d, el) => { const i = DT.live.find(d.id), had = store.state.later.some(x => x.id === d.id); store.update(s => { s.later = had ? s.later.filter(x => x.id !== d.id) : [i, ...s.later]; }); render(1); toast(had ? 'Убрано из отложенных' : 'Отложено'); },
    'add-link': () => open(V.linkForm(), 1), theme: d => { st.theme = d.id; render(1); }, block: d => { st.block = d.id; render(1); }, mtype: d => { st.motion = d.id; render(1); }, period: d => { st.period = d.id; render(1); },
    flt: d => flip(d.k, d.id), reset: () => { st.f = noFilters(); refresh(); }, sheet: () => open(V.sheet(st)), close,
    'only-source': (d, el, e) => { e.preventDefault(); st.f = { ...noFilters(), source: [d.id] }; go('catalog'); },
    save: d => open(V.saveDialog(d.id), 1), 'new-coll': () => open(`<div class="stack"><div class="row"><h3 class="grow">Новая коллекция</h3><button class="icon-btn" data-act="close" aria-label="Закрыть">${DT.icon('x', 24)}</button></div>${V.newForm()}</div>`, 1),
    drop: d => { store.update(s => { const c = s.collections.find(x => x.id === d.c); c.items = c.items.filter(i => i !== d.id); }); render(1); toast('Убрано из коллекции'); },
    'del-coll': d => open(`<div class="stack"><h3>Удалить «${DT.esc(store.collection(d.id).name)}»?</h3><p class="muted">Сами работы останутся в каталоге.</p><div class="row"><button class="btn sec grow" data-act="close">Оставить</button><button class="btn danger grow" data-act="del-yes" data-id="${d.id}">Удалить</button></div></div>`, 1),
    'del-yes': d => { store.update(s => { s.collections = s.collections.filter(c => c.id !== d.id); }); close(); go('collections'); },
    keep: (d, el) => { const on = store.toggle(d.k, d.id); if ('text' in d) el.textContent = on ? 'Сохранено' : 'Сохранить'; else el.setAttribute('aria-pressed', on); toast(on ? 'Сохранено' : 'Убрано из сохранённых'); if (st.motion === 'saved' && route() === 'motion') render(1); },
    brief: d => { parts = DT.parts.map(p => p[0]); open(V.brief(DT.work(d.id), parts)); }, 'brief-copy': d => copy(DT.brief(DT.work(d.id), parts), 'Бриф скопирован, вставьте его в чат с Claude'), 'brief-file': d => file(`${d.id}.md`, DT.brief(DT.work(d.id), parts)),
    'style-copy': d => copy(DT.styleMd(store.collection(d.id)), 'Стиль скопирован, вставьте его в чат с Claude'), 'style-file': d => file('style.md', DT.styleMd(store.collection(d.id))),
    'block-copy': d => { const b = DT.blocks.find(x => x.id === d.id), w = DT.work(b.work); copy(`# Блок: ${b.type.toLowerCase()}, «${b.name}»\nРасположение: ${b.brief}.\nЦвета: ${w.colors.slice(0, 4).join(' ')}\nШрифт: ${w.font}\nСверстай такой блок адаптивно, тексты и картинки возьми мои.`, 'Описание блока скопировано'); },
    'motion-copy': d => copy(motionText(DT.motions.find(m => m.id === d.id)), 'Анимация скопирована, вставьте её в чат с Claude'),
    'motion-file': d => { const m = DT.motions.find(x => x.id === d.id), t = tab(); t === 'lottie' ? file('jump.json', DT.lottieJump(), 'application/json') : t === 'react' ? file(`${m.id}.jsx`, DT.reactOf(m), 'text/plain') : file(`${m.id}.html`, `<!DOCTYPE html>\n<meta charset="utf-8">\n<style>\n${m.css}\n</style>\n${m.html}\n`, 'text/html'); },
    tab: (d, el) => { press(el); $('#code').textContent = V.codeOf(DT.motions.find(m => 'motion-' + m.id === route()), d.id); }, 'code-copy': () => copy($('#code').textContent, 'Код скопирован'),
    play: () => setPlay(!playing), rate: (d, el) => { rate = Number(d.id); anims.forEach(a => { a.playbackRate = rate; }); $$('[data-act=rate]').forEach(b => b.setAttribute('aria-pressed', b === el)); }, seg: (d, el) => press(el),
    copy: d => copy(d.textCopy, d.textCopy.length < 12 ? `${d.textCopy} скопирован` : 'Скопировано'),
    'del-source': d => { store.update(s => { s.custom = s.custom.filter(x => x.id !== d.id); }); render(1); },
    ask: d => { st.q = d.id; st.skip = []; render(1); }, skip: d => { st.skip.push(d.id); render(1); }, 'img-off': () => { st.img = null; render(1); },
    topic: (d, el) => { el.setAttribute('aria-pressed', store.toggle('interests', d.id)); const n = store.state.interests.length; $('#picked').textContent = `Выбрано: ${n}`; $('#go').disabled = n < 3; }, 'topics-done': () => go('today'),
    'theme-set': (d, el) => { store.update(s => { s.theme = d.id; }); paint(); press(el); }, dark: () => { store.update(s => { s.theme = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark'; }); paint(); },
    logout: () => { store.update(s => { s.user = ''; }); render(1); }
  };
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="#"]'); if (a && !a.dataset.act && !e.metaKey && !e.ctrlKey) { e.preventDefault(); return go(a.getAttribute('href').slice(1)); }
    const el = e.target.closest('[data-act]'); if (el) acts[el.dataset.act]?.(el.dataset, el, e);
    $$('.dd[open]').forEach(d => { if (!d.contains(e.target)) d.open = false; });
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') $$('.dd[open]').forEach(d => { d.open = false; $('summary', d).focus(); }); });

  document.addEventListener('change', async e => {
    const el = e.target, d = el.dataset;
    if (d.flt) flip(d.flt, el.value);
    else if (el.id === 'sort') { st.sort = el.value; refresh(); }
    else if (d.part) { parts = DT.parts.map(p => p[0]).filter(p => p === d.part ? el.checked : parts.includes(p)); $('#brief-text').textContent = DT.brief(DT.work(route().slice(8)), parts); }
    else if (d.coll) { store.update(s => { const c = s.collections.find(x => x.id === d.coll); c.items = el.checked ? [d.work, ...c.items] : c.items.filter(i => i !== d.work); }); const c = store.collection(d.coll); $('i', el.closest('label')).textContent = c.items.length; synced(d.work); toast(el.checked ? `Сохранено в «${c.name}»` : `Убрано из «${c.name}»`); }
    else if (d.source) { store.toggle('off', d.source); render(1); }
    else if (d.access) store.toggle('access', d.access);
    else if (el.id === 'img' && el.files[0]) { try { st.img = await DT.imageColors(el.files[0]); render(1); } catch { toast('Не получилось открыть картинку. Подойдёт PNG, JPG или WebP.'); } }
  });
  const synced = id => { $$(`main [data-act=save][data-id="${id}"]`).forEach(b => { const on = store.isSaved(id); if ('text' in b.dataset) b.textContent = on ? 'Сохранено' : 'Сохранить'; else if (b.hasAttribute('aria-pressed')) b.setAttribute('aria-pressed', on); }); side.innerHTML = V.side(route().split('-')[0]); };

  /* формы */
  const bad = (input, msg) => { const f = input.closest('.field'), h = $('.hint', f); f.classList.toggle('bad', !!msg); h.hidden = !msg && !h.dataset.hint; h.textContent = msg || h.dataset.hint || ''; input.setAttribute('aria-invalid', !!msg); return !!msg; };
  document.addEventListener('submit', e => {
    e.preventDefault(); const f = e.target, k = f.dataset.form, v = n => f.elements[n]?.value.trim() ?? '';
    if (k === 'search') { st.q = v('q'); st.skip = []; st.img = null; route() === 'search' ? render(1) : go('search'); }
    if (k === 'collection') {
      const n = v('name'); if (bad(f.elements.name, !n ? 'Введите название' : store.state.collections.some(c => c.name.toLowerCase() === n.toLowerCase()) ? 'Такая коллекция уже есть' : '')) return f.elements.name.focus();
      const c = store.addCollection(n, f.dataset.work ? [f.dataset.work] : []); close(); if (f.dataset.work) { synced(f.dataset.work); toast(`Сохранено в «${n}»`); } else go('collection-' + c.id);
    }
    if (k === 'link') {
      let u; try { u = new URL(/^https?:/i.test(v('url')) ? v('url') : 'https://' + v('url')); } catch { u = null; }
      const href = u && /^https?:$/.test(u.protocol) && u.hostname.includes('.') ? u.href : '', errs = [bad(f.elements.url, !href ? 'Вставьте ссылку целиком' : store.state.later.some(x => x.url === href) ? 'Эта ссылка уже отложена' : ''), bad(f.elements.title, v('title') ? '' : 'Введите название')];
      if (errs.some(Boolean)) return $('.bad .input', f).focus();
      const h = u.hostname.replace(/^www\./, ''), src = store.sources().find(s => h === s.url || h.endsWith('.' + s.url));
      store.update(s => { s.later = [{ id: 'm-' + Date.now().toString(36), title: v('title'), url: href, source: src?.id || '', date: new Date().toISOString() }, ...s.later]; }); st.day = 'later'; st.theme = ''; close(); go('today'); toast('Добавлено в отложенные');
    }
    if (k === 'source') {
      const u = v('url').replace(/^https?:\/\//i, '').replace(/^www\./i, '').replace(/[/?#].*$/, '').toLowerCase(), all = store.sources();
      if (bad(f.elements.url, !u ? 'Введите адрес сайта' : !/^[a-z0-9а-яё-]+(\.[a-z0-9а-яё-]+)+$/i.test(u) ? 'Похоже, в адресе ошибка. Пример: minimal.gallery' : all.some(s => s.url === u) ? 'Этот сайт уже в списке' : '')) return f.elements.url.focus();
      store.update(s => s.custom.push({ id: 'u' + Date.now().toString(36), name: u.split('.')[0].replace(/^./, c => c.toUpperCase()), url: u, what: 'Добавлен вами', week: 0, custom: true })); render(1); toast(`${u} добавлен`);
    }
    if (k === 'login' || k === 'register') {
      const errs = [k === 'register' && bad(f.elements.name, v('name') ? '' : 'Как вас зовут?'), bad(f.elements.email, /^\S+@\S+\.\S+$/.test(v('email')) ? '' : 'Проверьте адрес, например vy@mail.uz'), bad(f.elements.password, f.elements.password.value.length < (k === 'register' ? 8 : 1) ? (k === 'register' ? 'Не меньше 8 символов' : 'Введите пароль') : '')];
      if (errs.some(Boolean)) return $('.bad .input', f).focus();
      const name = k === 'register' ? v('name') : v('email').split('@')[0]; store.update(s => { s.user = name.slice(0, 40); }); go(k === 'register' ? 'interests' : 'today');
    }
  });

  /* стили живых анимаций берутся из тех же строк, что показаны в коде */
  document.head.append(Object.assign(document.createElement('style'), { textContent: DT.motions.map(m => m.css).join('\n') + '\n@media (prefers-reduced-motion:reduce){.stage *{animation:none!important}}' }));

  /* при обновлении страницы в просмотре Claude запрос и фильтры не теряются */
  const hot = window.claude?.hot, start = d => { if (d?.f) Object.assign(st, d); render(); };
  hot?.snapshot?.(() => ({ ...st }));
  hot?.ready ? hot.ready(start) : start(hot?.data);
  DT.live.watch(() => !dlg.open && route() === 'today' && render(1));
})();
