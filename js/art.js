/* Обложки работ и иконки: SVG-символы, вставляются один раз и переиспользуются через <use>. */
(() => {
  const t = (x, y, s, f, str, w = 600, a = 'start') => `<text x="${x}" y="${y}" font-weight="${w}" font-size="${s}" fill="${f}" text-anchor="${a}">${str}</text>`;
  const R = (x, y, w, h, f, r = 0) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}"/>`;
  const C = (x, y, r, f, e = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" ${e}/>`;
  const P = (d, f, e = '') => `<path d="${d}" fill="${f}" ${e}/>`;
  const a = {};

  a.tosh = R(0, 0, 640, 480, '#C6CBD2') + C(486, 128, 46, '#F2683C') + P('M0 480V300L170 210V480Z', '#8D949E') + P('M170 480V210L300 268V480Z', '#A9B0B9') + P('M250 480V160L430 70V480Z', '#E9ECEF') + P('M430 480V70L560 150V480Z', '#737A84') + [0, 1, 2, 3, 4].map(i => P(`M275 ${212 + i * 54}L405 ${147 + i * 54}V${171 + i * 54}L275 ${236 + i * 54}Z`, '#59606A')).join('') + P('M520 480V330L640 280V480Z', '#4A5059') + t(32, 48, 20, '#15181C', 'Tosh') + t(608, 48, 14, '#15181C', 'Проекты', 500, 'end');

  a.hisob = R(0, 0, 640, 480, '#0B3A2D') + t(40, 60, 20, '#C5F583', 'Hisob') + t(40, 196, 84, '#FFFFFF', '84 200') + t(40, 234, 18, '#9CC4B4', 'Оборот за месяц, $', 500) + [60, 92, 74, 120, 150, 132, 178].map((h, i) => R(40 + i * 38, 440 - h, 26, h, i === 6 ? '#C5F583' : '#1E5B48', 6)).join('') + `<g transform="rotate(-10 480 290)">${R(350, 200, 280, 176, '#C5F583', 20)}${C(560, 322, 24, '#0B3A2D')}${C(588, 322, 24, '#3E7B4F', 'fill-opacity=".8"')}${R(378, 228, 42, 32, '#0B3A2D', 7)}${t(378, 346, 18, '#0B3A2D', 'Hisob karta')}</g>`;

  a.nafas = '<linearGradient id="g-nafas" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#A9B8FF"/><stop offset="1" stop-color="#FFC9B8"/></linearGradient>' + R(0, 0, 640, 480, 'url(#g-nafas)') + [230, 180, 132, 86].map((r, i) => C(320, 250, r, '#FFF', `fill-opacity="${.16 + i * .1}"`)).join('') + C(320, 250, 44, '#FFF') + t(320, 58, 20, '#2A2C5A', 'Nafas', 600, 'middle') + t(320, 257, 18, '#2A2C5A', '4:12', 700, 'middle') + R(256, 410, 128, 40, '#2A2C5A', 20) + t(320, 436, 15, '#FFF', 'Начать', 600, 'middle');

  a.qalampir = R(0, 0, 640, 480, '#D2231F') + t(30, 330, 110, '#FFD8C4', 'qalam', 800) + t(30, 434, 110, '#FFD8C4', 'pir', 800) + P('M420 62C520 60 604 128 596 232C590 318 520 372 430 384C492 336 508 280 496 216C486 162 452 126 404 116C392 88 400 66 420 62Z', '#7E0E12') + P('M420 62C500 70 566 130 562 222C560 280 530 330 484 356C512 316 516 262 504 212C490 156 456 126 404 116C392 88 400 66 420 62Z', '#F6502F') + P('M424 66C400 60 384 36 392 14L414 12C412 34 424 46 440 52C452 58 440 72 424 66Z', '#2F6B3A') + t(32, 48, 16, '#FFD8C4', 'Меню') + t(608, 48, 16, '#FFD8C4', 'Забронировать', 600, 'end');

  a.harf = R(0, 0, 640, 480, '#FFCF0D') + t(18, 402, 410, '#111', 'Aa', 800) + t(608, 44, 15, '#111', 'Тонкий', 300, 'end') + t(608, 68, 15, '#111', 'Обычный', 400, 'end') + t(608, 92, 15, '#111', 'Жирный', 800, 'end') + t(28, 456, 16, '#111', 'Harf Grotesk, 7 начертаний, кириллица и латиница');

  a.tovush = R(0, 0, 640, 480, '#17112B') + ['#FF5C39', '#FFB238', '#F7E7CE', '#3AC7B4', '#5B6CFF'].map((c, i) => P(`M${60 + i * 34} 480A${260 - i * 34} ${260 - i * 34} 0 0 1 ${580 - i * 34} 480Z`, c)).join('') + C(320, 480, 56, '#17112B') + t(320, 120, 72, '#F7E7CE', 'TOVUSH', 800, 'middle') + t(320, 160, 18, '#F7E7CE', 'Музыкальный фестиваль, 3 дня, 24 артиста', 500, 'middle');

  {
    const cs = ['#B3154B', '#F3C14B', '#1C3FAA', '#F7F1E6'];
    let s = R(0, 0, 640, 480, '#F7F1E6');
    for (let y = 0; y < 4; y++) for (let x = 0; x < 5; x++) {
      const cx = x * 160 + (y % 2) * 80, cy = y * 150 + 20;
      for (let k = 0; k < 4; k++) {
        const q = 78 - k * 19, h = 96 - k * 23;
        s += P(`M${cx} ${cy - h}L${cx + q * .55} ${cy - h * .38}L${cx + q} ${cy}L${cx + q * .55} ${cy + h * .38}L${cx} ${cy + h}L${cx - q * .55} ${cy + h * .38}L${cx - q} ${cy}L${cx - q * .55} ${cy - h * .38}Z`, cs[(k + (x + y) % 3) % 4]);
      }
    }
    a.ipak = s + R(196, 176, 248, 128, '#FFF') + t(320, 246, 50, '#1A1320', 'Ipak', 700, 'middle') + t(320, 278, 15, '#1A1320', 'Магазин атласа и адраса', 500, 'middle');
  }
  {
    const g = ['#6B9440', '#97BB63', '#B8CC6E', '#D9C35A', '#557B34'];
    let s = R(0, 0, 640, 480, '#7FA650');
    for (let i = 0; i < 14; i++) s += P(`M${-120 + i * 62} 0H${-84 + i * 62}L${40 + i * 62} 480H${4 + i * 62}Z`, g[i % 5]);
    a.dala = s + P('M0 330C160 280 300 400 640 300V350C300 450 160 330 0 380Z', '#5FA9C9') + R(32, 32, 236, 204, '#FFF', 14) + t(52, 66, 16, '#1D2B12', 'Контроль полей', 700) + t(52, 122, 44, '#1D2B12', '62%', 700) + t(52, 146, 14, '#5B6B4F', 'Влажность почвы', 500) + [30, 46, 38, 58, 50, 64, 44].map((h, i) => R(52 + i * 28, 216 - h, 18, h, i === 5 ? '#4C8A2B' : '#CFDDBE', 4)).join('');
  }
  {
    const ring = 'M96 330C70 290 190 230 330 205C470 180 570 180 586 214C602 250 500 310 356 338C230 362 120 366 96 330ZM126 318C146 344 246 338 352 314C470 288 566 246 556 222C546 200 450 206 336 230C214 256 112 296 126 318Z';
    a.orbita = '<linearGradient id="g-orbita" x1=".1" y1="0" x2=".9" y2="1"><stop stop-color="#FFE1B8"/><stop offset=".45" stop-color="#E0603A"/><stop offset="1" stop-color="#2A0D1C"/></linearGradient><clipPath id="c-orbita"><path d="M60 338L620 206L640 480L0 480Z"/></clipPath>' + R(0, 0, 640, 480, '#08080C') + P(ring, '#F2D7BE', 'fill-rule="evenodd"') + C(330, 250, 140, 'url(#g-orbita)') + P(ring, '#F2D7BE', 'fill-rule="evenodd" clip-path="url(#c-orbita)"') + t(32, 48, 18, '#FFF', 'Orbita') + t(608, 48, 14, '#A7A7B4', '3D-портфолио', 500, 'end') + t(32, 452, 14, '#A7A7B4', 'Потяните, чтобы повернуть', 500);
  }
  {
    const tin = (x, c1, c2, n, k) => P(`M${x} 170H${x + 140}V400A8 8 0 0 1 ${x + 132} 408H${x + 8}A8 8 0 0 1 ${x} 400Z`, c1) + R(x - 5, 146, 150, 30, c2, 6) + C(x + 70, 258, 42, c2) + (k === 0 ? P(`M${x + 70} 228C${x + 98} 246 ${x + 98} 272 ${x + 70} 290C${x + 42} 272 ${x + 42} 246 ${x + 70} 228Z`, c1) : k === 1 ? C(x + 70, 258, 20, c1) : P(`M${x + 42} 258H${x + 98}A28 28 0 0 1 ${x + 42} 258Z`, c1)) + t(x + 70, 356, 24, c2, n, 700, 'middle');
    a.choy = R(0, 0, 640, 480, '#0E6E68') + R(0, 408, 640, 72, '#0A5550') + tin(72, '#F5B83D', '#7A2E12', 'Чёрный', 1) + tin(250, '#F4EBDD', '#0E6E68', 'Зелёный', 0) + tin(428, '#E9694A', '#FCE7CF', 'Лимон', 2) + t(320, 76, 40, '#F4EBDD', 'Choyxona', 700, 'middle');
  }
  a.yol = R(0, 0, 640, 480, '#E6EAEE') + P('M-10 90L650 20V48L-10 118Z', '#FFF') + P('M-10 380L650 300V336L-10 416Z', '#FFF') + P('M120 -10H150L230 490H198Z', '#FFF') + P('M430 -10H456L380 490H352Z', '#FFF') + P('M480 60L620 46V180L470 200Z', '#CBE3C6') + P('M20 150L130 138L150 250L24 262Z', '#D5DBE1') + '<path d="M205 400L176 215L418 188L396 330L560 312" fill="none" stroke="#2350F0" stroke-width="11" stroke-linejoin="round" stroke-linecap="round"/>' + C(205, 400, 15, '#2350F0') + C(205, 400, 6, '#FFF') + C(560, 312, 15, '#101114') + R(32, 28, 232, 92, '#FFF', 16) + t(52, 64, 20, '#101114', 'Груз в пути', 700) + t(52, 94, 15, '#63666E', 'Прибытие в 14:20', 500);
  {
    const pop = (x, y, c, b) => R(x + 42, y + 190, 16, 76, '#E9C79A', 8) + P(`M${x} ${y + 50}A50 50 0 0 1 ${x + 100} ${y + 50}V${y + 186}A14 14 0 0 1 ${x + 86} ${y + 200}H${x + 14}A14 14 0 0 1 ${x} ${y + 186}Z`, c) + P(`M${x} ${y + 50}A50 50 0 0 1 ${x + 100} ${y + 50}V${y + 100}C${x + 84} ${y + 124} ${x + 70} ${y + 84} ${x + 50} ${y + 104}C${x + 30} ${y + 124} ${x + 18} ${y + 86} ${x} ${y + 106}Z`, b);
    a.muzqand = R(0, 0, 320, 480, '#FFB9CE') + R(320, 0, 320, 480, '#9ED6F5') + pop(92, 150, '#FFF3DC', '#E5335B') + pop(270, 110, '#FF8A3C', '#FFD84D') + pop(448, 150, '#3654D9', '#FFF') + t(320, 68, 44, '#3A1226', 'Muzqand', 800, 'middle');
  }

  const icons = {
    home: '<path d="M4 11 12 4l8 7v9H4z"/>', catalog: '<path d="M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z"/>', blocks: '<path d="M4 4h16v6H4zM4 14h7v6H4zM15 14h5v6h-5z"/>', motion: '<circle cx="12" cy="12" r="8.5"/><path d="M10 8.8v6.4l5-3.2z"/>', save: '<path d="M6 4h12v16l-6-4.5L6 20z"/>', chart: '<path d="M5 20V11M12 20V4M19 20v-6"/>', filter: '<path d="M4 7h16M7 12h10M10 17h4"/>', plug: '<path d="M9 4v5M15 4v5M6 9h12v3a6 6 0 0 1-12 0zM12 18v3"/>', theme: '<circle cx="12" cy="12" r="8.5"/><path d="M12 3.5a8.5 8.5 0 0 1 0 17z" fill="currentColor"/>', more: '<path d="M5 12h.01M12 12h.01M19 12h.01" stroke-width="3.4"/>', search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>', out: '<path d="M7 17 17 7M9 7h8v8"/>', down: '<path d="m6 9 6 6 6-6"/>', x: '<path d="M6 6l12 12M18 6 6 18"/>', plus: '<path d="M12 5v14M5 12h14"/>', back: '<path d="m15 5-7 7 7 7"/>', check: '<path d="m5 12 5 5 9-10"/>', copy: '<path d="M9 9h11v11H9zM15 9V4H4v11h5"/>', load: '<path d="M12 4v11M7 11l5 5 5-5M5 20h14"/>', image: '<path d="M4 5h16v14H4zM4 16l5-5 4 4 2-2 5 4"/><circle cx="15.5" cy="9" r="1.2"/>', pause: '<path d="M9 6v12M15 6v12"/>', play: '<path d="M8 5v14l11-7z"/>', trash: '<path d="M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13"/>'
  };
  const sprite = document.createElement('div');
  sprite.innerHTML = `<svg width="0" height="0" style="position:absolute" aria-hidden="true">${Object.entries(a).map(([k, v]) => `<symbol id="a-${k}" viewBox="0 0 640 480" preserveAspectRatio="xMidYMid slice"><g font-family="Manrope, sans-serif">${v}</g></symbol>`).join('')}${Object.entries(icons).map(([k, v]) => `<symbol id="i-${k}" viewBox="0 0 24 24"><g fill="none" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${v}</g></symbol>`).join('')}</svg>`;
  document.body.prepend(sprite.firstChild);

  window.DT = {
    art: (id, label = '', cls = '') => `<svg class="art ${cls}" viewBox="0 0 640 480" preserveAspectRatio="xMidYMid slice" ${label ? `role="img" aria-label="${label}"` : 'aria-hidden="true"'}><use href="#a-${id}"/></svg>`,
    icon: (id, s = 20) => `<svg width="${s}" height="${s}" stroke="currentColor" aria-hidden="true"><use href="#i-${id}"/></svg>`
  };
})();
