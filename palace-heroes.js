/* Ten layouts for the homepage opening, and the bar above it that tries them on.
   The layout visitors get is data-look on the .hero section in index.html. Once one is chosen, set it there and
   delete data-look-picker: the bar and its button disappear and everyone sees the chosen layout. */
(() => {
  const hero = document.querySelector('.hero[data-look]');
  if (!hero) return;
  const root = document.documentElement, KEY = 'palace-hero-look', home = hero.dataset.look;
  // Small drawings of each layout. p paper, d dark wall, c picture, g gold, t words
  const box = (kind, x, y, w, h, r = 0) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${{ p: '#f6ecdd', d: '#5a0b23', c: '#b98a63', g: '#ecc069', t: '#5a0b23', w: '#fff5e7', k: '#8b6248' }[kind]}"/>`;
  const dot = (kind, x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${kind === 'c' ? '#b98a63' : '#ecc069'}"/>`;
  const LOOKS = [
    ['paper', 'Sliding Paper', false, box('p', 0, 0, 58, 34) + box('c', 26, 0, 32, 34) + box('t', 6, 12, 18, 3) + box('w', 26, 12, 14, 3) + box('w', 36, 22, 18, 8, 1)],
    ['long', 'The Long Table', false, box('p', 0, 0, 58, 34) + box('c', 0, 0, 35, 22) + box('k', 36, 0, 22, 22) + box('t', 5, 25, 22, 2.4) + box('t', 5, 29, 15, 2.4) + box('g', 42, 26, 11, 4)],
    ['panels', 'Three Panels', false, box('p', 0, 0, 58, 34) + box('k', 0, 2, 9, 32) + box('c', 11, 2, 36, 32) + box('k', 49, 2, 9, 32) + box('w', 15, 24, 20, 3)],
    ['crescent', 'Crescent', true, box('d', 0, 0, 58, 34) + '<path d="M58-4H40C29 0 25 9 25 17s4 17 15 21h18z" fill="#b98a63"/><path d="M37-4C26 1 22.500 10 22.500 17S26 33 37 38" fill="none" stroke="#ecc069"/>' + box('w', 4, 13, 14, 2.6) + box('w', 4, 18, 10, 2.6)],
    ['procession', 'Procession', false, box('p', 0, 0, 58, 34) + box('c', 24, 4, 17, 30) + box('k', 43, 21, 7, 13) + box('k', 52, 21, 7, 13) + box('t', 4, 13, 15, 2.6) + box('t', 4, 18, 11, 2.6)],
    ['plate', 'Royal Plate', false, box('p', 0, 0, 58, 34) + dot('g', 41, 17, 15.5) + dot('c', 41, 17, 13.5) + box('t', 5, 12, 17, 3) + box('t', 5, 17, 12, 3)],
    ['portrait', 'Royal Portrait', true, box('d', 0, 0, 58, 34) + box('g', 4, 5, 30, 23) + box('c', 6, 7, 26, 19) + box('w', 39, 13, 15, 2.6) + box('w', 39, 18, 10, 2.6)],
    ['cover', 'Cover Story', false, box('p', 0, 0, 58, 34) + box('c', 18, 0, 22, 34) + box('t', 4, 11, 14, 4) + box('w', 18, 11, 18, 4) + box('w', 24, 18, 16, 4) + box('t', 40, 18, 14, 4)],
    ['candle', 'Candlelight', true, box('d', 0, 0, 58, 34) + `<defs><linearGradient id="lk-fade"><stop stop-color="#5a0b23"/><stop offset=".75" stop-color="#b98a63"/></linearGradient></defs><rect x="20" width="38" height="34" fill="url(#lk-fade)"/>` + box('w', 4, 20, 24, 3.4) + box('w', 4, 26, 15, 2)],
    ['pair', 'Picture Pair', false, box('p', 0, 0, 58, 34) + box('c', 29, 0, 15, 28) + box('p', 39, 8, 19, 26) + box('k', 41, 10, 15, 24) + box('t', 5, 13, 17, 3) + box('t', 5, 18, 12, 2)]
  ].map(([id, name, night, art], i) => ({ id, name, night, art, no: i + 1 }));
  const byId = id => LOOKS.find(look => look.id === id);

  let saved = {};
  if (hero.hasAttribute('data-look-picker')) {
    try { saved = JSON.parse(localStorage.getItem(KEY)) || {}; } catch { /* The bar still works without storage. */ }
    const asked = LOOKS[Number(new URLSearchParams(location.search).get('hero')) - 1];
    if (asked) saved.look = asked.id;
  }
  let look = byId(saved.look) || byId(home) || LOOKS[0];
  let out = (Array.isArray(saved.out) ? saved.out : []).filter(id => byId(id) && id !== look.id);

  function wear() {
    hero.dataset.look = look.id;
    hero.classList.toggle('lk', look.id !== 'paper');
    hero.classList.toggle('is-night', look.night);
  }
  wear();
  // In Three Panels and Procession, a click on a waiting picture brings it forward. The names below do the same for the keyboard.
  hero.querySelector('.hero-stage').addEventListener('click', event => {
    if (!['panels', 'procession'].includes(look.id) || event.target.closest('a,button')) return;
    const under = slide => {
      const box = slide.querySelector('.hs-photo').getBoundingClientRect();
      return event.clientX >= box.left && event.clientX <= box.right && event.clientY >= box.top && event.clientY <= box.bottom;
    };
    const slides = [...hero.querySelectorAll('.hs')];
    if (slides.some(slide => slide.matches('.is-on') && under(slide))) return;
    const steps = slide => Number(slide.style.getPropertyValue('--d'));
    const next = slides.find(slide => (look.id === 'panels' ? slide.matches('.is-before,.is-after') : steps(slide) > 0) && under(slide));
    if (next) window.PalaceHero.step(steps(next));
  });
  if (!hero.hasAttribute('data-look-picker')) return;

  const bar = document.createElement('section');
  bar.className = 'looks';
  bar.setAttribute('aria-label', 'Choose a layout for the opening');
  bar.innerHTML = `<div class="looks-bar">
      <p class="looks-now" aria-live="polite"></p>
      <ol></ol>
      <div class="looks-do"><button type="button" class="looks-keep">Keep this layout</button><button type="button" data-out>Remove it</button><button type="button" data-all>Show all 10</button></div>
    </div>
    <button type="button" class="looks-open" hidden><svg viewBox="0 0 58 34" aria-hidden="true"></svg>Hero layouts</button>`;
  hero.before(bar);
  const $ = selector => bar.querySelector(selector);
  const list = $('ol'), now = $('.looks-now'), opener = $('.looks-open');
  const left = () => LOOKS.filter(item => !out.includes(item.id));
  const store = extra => { try { localStorage.setItem(KEY, JSON.stringify({ look: look.id, out, shut: bar.classList.contains('is-shut'), ...extra })); } catch { /* It lasts for this visit. */ } };

  function draw() {
    now.innerHTML = `<small>Hero layout ${look.no} of ${LOOKS.length}</small>${look.name}`;
    list.innerHTML = left().map(item => `<li><button type="button" data-look-go="${item.id}" aria-pressed="${item === look}" aria-label="Layout ${item.no}, ${item.name}" title="${item.name}"><svg viewBox="0 0 58 34" aria-hidden="true">${item.art}</svg>${item.no}</button></li>`).join('');
    $('[data-out]').hidden = left().length < 2;
    $('[data-all]').hidden = !out.length;
    opener.querySelector('svg').innerHTML = look.art;
  }
  function shut(value) {
    bar.classList.toggle('is-shut', value);
    $('.looks-bar').hidden = value;
    opener.hidden = !value;
  }
  function choose(next) {
    if (!next || next === look) return;
    const change = () => { look = next; wear(); draw(); store(); };
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches || root.dataset.motion === 'off';
    if (document.startViewTransition && !calm) return document.startViewTransition(change).updateCallbackDone;
    change();
  }
  const point = () => list.querySelector('[aria-pressed="true"]')?.focus({ preventScroll: true });
  bar.addEventListener('click', event => {
    const button = event.target.closest('button');
    if (!button) return;
    if (button.dataset.lookGo) {
      Promise.resolve(choose(byId(button.dataset.lookGo))).then(point);
    } else if (button.matches('[data-out]')) {
      const row = left(), at = row.indexOf(look);
      out.push(look.id);
      choose(row[at + 1] || row[at - 1]);
    } else if (button.matches('[data-all]')) { out = []; draw(); store(); }
    else if (button === opener) { shut(false); store(); $('.looks-keep').focus({ preventScroll: true }); }
    else { shut(true); store(); opener.focus({ preventScroll: true }); }
  });
  list.addEventListener('keydown', event => {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
    if (!step) return;
    event.preventDefault();
    const row = left();
    Promise.resolve(choose(row[(row.indexOf(look) + step + row.length) % row.length])).then(point);
  });
  draw();
  shut(Boolean(saved.shut));
})();
