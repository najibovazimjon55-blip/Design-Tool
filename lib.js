/* Общие функции: цвет, тексты для Claude, разбор запроса */
(() => {
  DT.esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  DT.plural = (n, one, few, many) => { const a = n % 10, b = n % 100; return a === 1 && b !== 11 ? one : a > 1 && a < 5 && (b < 12 || b > 14) ? few : many; };
  DT.worksN = n => `${n} ${DT.plural(n, 'работа', 'работы', 'работ')}`;
  DT.num = n => n.toLocaleString('ru-RU');

  const lab = h => {
    const c = [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255).map(v => v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4);
    const f = t => t > .008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116;
    const x = f((.4124 * c[0] + .3576 * c[1] + .1805 * c[2]) / .9505), y = f(.2126 * c[0] + .7152 * c[1] + .0722 * c[2]), z = f((.0193 * c[0] + .1192 * c[1] + .9505 * c[2]) / 1.089);
    return [116 * y - 16, 500 * (x - y), 200 * (y - z)];
  };
  DT.dist = (a, b) => { const p = lab(a), q = lab(b); return Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]); };
  DT.family = h => DT.swatches.reduce((m, s) => { const d = DT.dist(h, s[1]); return d < m[1] ? [s[0], d] : m; }, ['', 1e9])[0];
  DT.works.forEach(w => { w.families = [...new Set(w.colors.map(DT.family))]; });

  /* Бриф по одной работе. parts: какие разделы включить */
  DT.brief = (w, parts) => {
    const has = p => parts.includes(p), src = DT.source(w.source);
    return [`# Референс: ${w.title}`, `Автор: ${w.author} (${src.name})`,
      has('colors') && `\n## Цвета\nфон ${w.colors[0]}, акценты ${w.colors.slice(1, 3).join(' ')}${w.colors.length > 3 ? `\nдополнительные ${w.colors.slice(3).join(' ')}` : ''}`,
      has('fonts') && `\n## Шрифт\n${w.font}: ${w.type}`,
      has('grid') && `\n## Композиция\n${w.comp}`,
      has('mood') && `\n## Настроение\n${w.mood.join(', ').toLowerCase()}, стиль: ${w.styles.join(', ').toLowerCase()}\n${w.desc}`,
      `\n## Важно\nБери настроение и принципы.\nНе копируй рисунки, логотип и тексты.`].filter(Boolean).join('\n');
  };

  /* Общий стиль коллекции: чем чаще цвет встречается, тем больше его доля */
  DT.styleOf = c => {
    const works = c.items.map(DT.work).filter(Boolean), pool = [];
    works.forEach(w => w.colors.forEach((h, i) => { const v = 5 - i, p = pool.find(x => DT.dist(x.h, h) < 18); p ? p.v += v : pool.push({ h, v }); }));
    const top = pool.sort((a, b) => b.v - a.v).slice(0, 6), sum = top.reduce((n, x) => n + x.v, 0) || 1;
    const count = key => Object.entries(works.flatMap(w => w[key]).reduce((m, k) => (m[k] = (m[k] || 0) + 1, m), {})).sort((a, b) => b[1] - a[1]).map(x => x[0]);
    return { works, colors: top.map(x => [x.h, Math.round(x.v / sum * 100)]), fonts: count('font').slice(0, 3), styles: count('styles').slice(0, 2), mood: count('mood').slice(0, 4), tone: count('tone')[0] || '' };
  };
  DT.styleMd = c => {
    const s = DT.styleOf(c);
    return [`# Стиль: ${c.name}`, `Собран из: ${DT.worksN(s.works.length)}`, '\n## Цвета', ...s.colors.map(x => `- ${x[0]}, около ${x[1]}%`), '\n## Шрифты', s.fonts.join(', '), '\n## Характер', `Фон: ${s.tone.toLowerCase()}. Стиль: ${s.styles.join(', ').toLowerCase()}.`, `Настроение: ${s.mood.join(', ').toLowerCase()}.`, '\n## Приёмы композиции', ...s.works.map(w => `- ${w.comp}`), '\n## Важно', 'Бери принципы, не копируй рисунки, логотипы и тексты.'].join('\n');
  };

  /* Умный поиск: корни слов переводятся в признаки работы */
  const dict = [
    [/банк|финанс|плат[её]ж/, 'Тема', 'Банки', w => w.id === 'hisob'], [/ч[аa]й|еда|ресторан|кафе|кофе/, 'Тема', 'Еда', w => ['choy', 'qalampir', 'muzqand'].includes(w.id)], [/дом|архитект|жил|недвиж/, 'Тема', 'Недвижимость', w => w.id === 'tosh'], [/ткан|одежд|мод[аыу]|магазин/, 'Тема', 'Магазины', w => w.id === 'ipak'], [/груз|карт[аеу]|достав|логист/, 'Тема', 'Карты', w => ['yol', 'dala'].includes(w.id)],
    [/т[её]мн|ч[её]рн/, 'Фон', 'Тёмный', w => w.tone === 'Тёмный'], [/светл|бел/, 'Фон', 'Светлый', w => w.tone === 'Светлый'],
    [/спокой|тих|мягк/, 'Настроение', 'Спокойный', w => w.mood.some(m => /Спокой|Мягк/.test(m))], [/дерзк|громк|смел/, 'Настроение', 'Дерзкий', w => w.mood.some(m => /Дерз|Гром/.test(m))], [/праздн|игрив|вес[её]л/, 'Настроение', 'Праздничный', w => w.mood.some(m => /Празд|Игрив/.test(m))],
    [/минимал/, 'Стиль', 'Минимализм', w => w.styles.includes('Минимализм')], [/ярк/, 'Стиль', 'Яркий', w => w.styles.includes('Яркий')], [/типограф|шрифт|букв/, 'Стиль', 'Типографика', w => w.styles.includes('Типографика')], [/3d|объ[её]м/, 'Стиль', '3D', w => w.styles.includes('3D')], [/орнамент|узор|национал/, 'Стиль', 'Орнамент', w => w.styles.includes('Национальный орнамент')],
    [/сайт|лендинг/, 'Сфера', 'Сайты', w => w.spheres.includes('Сайты')], [/приложен|мобильн/, 'Сфера', 'Приложения', w => w.spheres.includes('Мобильные приложения')], [/упаков/, 'Сфера', 'Упаковка', w => w.spheres.includes('Упаковка')], [/бренд|логотип/, 'Сфера', 'Брендинг', w => w.spheres.includes('Брендинг')], [/дашборд|панел/, 'Сфера', 'Дашборды', w => w.spheres.includes('Дашборды')],
    ...DT.swatches.filter(s => !/Ч[её]рный|Белый/.test(s[0])).map(s => [new RegExp(s[0].toLowerCase().slice(0, -2).replace('ё', '[её]')), 'Цвет', s[0], w => w.families.includes(s[0])])
  ];
  DT.parse = (q, skip = []) => dict.filter(d => d[0].test(q.toLowerCase()) && !skip.includes(d[2])).map(d => ({ kind: d[1], label: d[2], test: d[3] }));
  DT.find = (q, skip) => {
    const signs = DT.parse(q, skip), words = q.toLowerCase().split(/[^a-zа-яё0-9‘']+/i).filter(x => x.length > 2);
    return DT.store.works().map(w => {
      const text = `${w.title} ${w.author} ${DT.source(w.source).name} ${w.desc}`.toLowerCase();
      return [w, signs.reduce((n, s) => n + (s.test(w) ? (s.kind === 'Тема' ? 4 : 2) : 0), 0) + words.reduce((n, x) => n + (text.includes(x) ? 1 : 0), 0)];
    }).filter(x => x[1] > 0).sort((a, b) => b[1] - a[1]).map(x => x[0]);
  };

  /* Главные цвета загруженной картинки. Файл не покидает браузер */
  DT.imageColors = async file => {
    const img = await createImageBitmap(file), c = document.createElement('canvas'); c.width = c.height = 48;
    const x = c.getContext('2d'); x.drawImage(img, 0, 0, 48, 48);
    const d = x.getImageData(0, 0, 48, 48).data, m = {};
    for (let i = 0; i < d.length; i += 4) { if (d[i + 3] < 128) continue; const k = [d[i], d[i + 1], d[i + 2]].map(v => Math.min(255, Math.round(v / 24) * 24)); const h = '#' + k.map(v => v.toString(16).padStart(2, '0')).join(''); m[h] = (m[h] || 0) + 1; }
    const out = []; for (const [h] of Object.entries(m).sort((a, b) => b[1] - a[1])) { if (out.every(o => DT.dist(o, h) > 22)) out.push(h); if (out.length === 5) break; }
    return out;
  };
  DT.byColors = cs => DT.store.works().map(w => [w, cs.reduce((n, c, i) => n + Math.min(...w.colors.map(h => DT.dist(c, h))) / (i + 1), 0)]).sort((a, b) => a[1] - b[1]).map(x => x[0]);

  /* Lottie-файл прыжка мяча */
  DT.lottieJump = () => {
    const e = { i: { x: [.6], y: [1] }, o: { x: [.4], y: [0] } }, dn = { i: { x: [1], y: [1] }, o: { x: [.42], y: [0] } }, up = { i: { x: [.58], y: [1] }, o: { x: [0], y: [0] } };
    const kf = (a, b) => ({ a: 1, k: [{ t: 0, s: a, ...dn }, { t: 42, s: b, ...up }, { t: 84, s: a }] });
    const layer = (ind, nm, size, color, ks) => ({ ddd: 0, ind, ty: 4, nm, sr: 1, ks: { r: { a: 0, k: 0 }, a: { a: 0, k: [0, 0, 0] }, ...ks }, ao: 0, ip: 0, op: 84, st: 0, bm: 0, shapes: [{ ty: 'gr', nm, it: [{ ty: 'el', d: 1, s: { a: 0, k: size }, p: { a: 0, k: [0, -size[1] / 2] }, nm: 'Форма' }, { ty: 'fl', c: { a: 0, k: color }, o: { a: 0, k: 100 }, r: 1, nm: 'Цвет' }, { ty: 'tr', p: { a: 0, k: [0, 0] }, a: { a: 0, k: [0, 0] }, s: { a: 0, k: [100, 100] }, r: { a: 0, k: 0 }, o: { a: 0, k: 100 } }] }] });
    const s1 = kf([100, 100, 100], [117, 83, 100]); s1.k = [{ t: 0, s: [100, 100, 100], ...e }, { t: 34, s: [100, 100, 100], ...e }, { t: 42, s: [117, 83, 100], ...e }, { t: 50, s: [100, 100, 100] }];
    return JSON.stringify({ v: '5.9.0', fr: 60, ip: 0, op: 84, w: 200, h: 220, nm: 'Прыжок мяча', ddd: 0, assets: [], layers: [layer(1, 'Мяч', [72, 72], [.063, .067, .078, 1], { o: { a: 0, k: 100 }, p: kf([100, 88, 0], [100, 198, 0]), s: s1 }), layer(2, 'Тень', [100, 14], [.722, .561, 0, 1], { o: kf([35], [80]), p: { a: 0, k: [100, 208, 0] }, s: kf([60, 60, 100], [100, 100, 100]) })] }, null, 1);
  };
  DT.reactOf = m => {
    const name = m.id[0].toUpperCase() + m.id.slice(1);
    return `import './${m.id}.css'\n\nexport function ${name}() {\n  return (\n    ${m.html.replace(/class=/g, 'className=').replace(/<(\w+)([^>]*)><\/\1>/g, '<$1$2 />').replace(/></g, '>\n      <').replace(/\n {6}(<\/div>)$/, '\n    $1')}\n  )\n}`;
  };
})();
