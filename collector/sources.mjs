// Откуда берём новинки. Только официальные ленты, которые сайты сами отдают всем.
// on:     собирать ли сейчас
// images: показывать ли картинку из ленты. Включайте, когда правила сайта или его владелец это разрешают.
export default [
  { id: 'awwwards', name: 'Awwwards', feed: 'https://feeds.feedburner.com/awwwards-sites-of-the-day', on: true, images: false }, // правила: коммерческое использование только с разрешения
  { id: 'minimal', name: 'Minimal Gallery', feed: 'https://minimal.gallery/feed/', on: true, images: false },
  { id: 'onepagelove', name: 'One Page Love', feed: 'https://onepagelove.com/feed', on: true, images: false, strip: /^Website Inspiration:\s*/i }, // правила их API: скриншоты нельзя перепубликовывать как галерею
  { id: 'siteinspire', name: 'Siteinspire', feed: 'https://www.siteinspire.com/websites/feed', on: true, images: false }, // правила: картинки только с разрешения авторов
  { id: 'fwa', name: 'FWA', feed: 'https://thefwa.com/feed/winners.xml', on: true, images: false },
  { id: 'lapa', name: 'Lapa Ninja', feed: 'https://www.lapa.ninja/index.xml', on: true, images: false },
  { id: 'behance', name: 'Behance', feed: 'https://www.behance.net/feeds/projects', on: true, images: false },
  { id: 'abduzeedo', name: 'Abduzeedo', feed: 'https://abduzeedo.com/rss.xml', on: true, images: false },
  { id: 'landbook', name: 'Land-book', feed: 'https://land-book.com/feed/', on: false, images: false } // правила: сбор и коммерческое использование только с письменного согласия
];
