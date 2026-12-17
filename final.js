/* index.html and final-pages.html: the top menu, the ten light color sets, and the ask bar.
   Everything else on the page comes from the shared scripts, which this file never changes.

   In the head:          final reads the saved color set and applies it before anything is drawn.
   First in the body:    final.rail() writes the strip along the top, the phone menu and the ask bar. The top menu
                         joins the header as soon as the header is written.
   After the page loads: the menu, the ask bar, the guide in the chat and the links are connected. */
window.final = (() => {
  const root = document.documentElement;
  const HOME = 'index.html', PAGES = 'final-pages.html';
  const onHome = !/final-pages(\.html)?$/.test(location.pathname);
  const view = new URLSearchParams(location.search).get('view') || 'locations';
  const e = value => String(value ?? '').replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
  const $ = (selector, from = document) => from.querySelector(selector), $$ = (selector, from = document) => [...from.querySelectorAll(selector)];

  /* ---------- this design keeps its own settings ----------
     The shared scripts save colors under one name for every page. Here that name points to a place of its own,
     always light, so choices in this design stay separate from the new3 preview. */
  const SHARED = 'royal-india-ano-style', MINE = 'royal-india-final-style', LOOK = 'royal-india-final-colors';
  const { getItem, setItem } = Storage.prototype;
  Storage.prototype.getItem = function (key) {
    if (key !== SHARED) return getItem.call(this, key);
    let saved = {};
    try { saved = JSON.parse(getItem.call(this, MINE)) || {}; } catch { /* Start again. */ }
    return JSON.stringify({ ...saved, design: 'palace', daylight: true, theme: 'light', palette: 'durbar' });
  };
  Storage.prototype.setItem = function (key, value) { return setItem.call(this, key === SHARED ? MINE : key, value); };

  /* ---------- ten light color sets ----------
     deep   the strip, the footer and every highlighted card    accent  headings, links and marks
     cta    the main button, always with light words            gold    the second button, always with dark words
     blush and line, where given, are used for underlines and thin rules only, never for words.
     Every pair that carries words is checked in tests/final-looks.test.cjs: 4.5 to 1 or better.

     sun, where given, is for the one thing to notice on a dark card or bar; without it the second button color does that.

     Royal Navy & Burgundy is the set these pages wear, and each of its five colors has one job:
     warm ivory is the page, royal navy the header, the footer, the ask bar and the highlighted cards, burgundy the main
     button and the links, antique brass the trim, the reservation and the second button, saffron what to notice. */
  const LOOKS = {
    navy: { name: 'Royal Navy & Burgundy', cta: '#7a1730', hover: '#5c0f22', gold: '#c9a45c', sun: '#f2a431', deep: '#13284b', accent: '#7a1730', mark: '#755314', bg: '#faf5e9', band: '#f2e8d3', card: '#fffcf4', tint: '#f4e6c8', text: '#1a2336', ink: '#0b1526', second: '#1c3b6b', blush: '#dd8e17', line: '#a98a4c' },
    bougainvillea: { name: 'Bougainvillea', cta: '#933b5b', hover: '#742a45', gold: '#aabaae', deep: '#45192e', accent: '#86304f', mark: '#5f5730', bg: '#f9f4ea', band: '#e3d6bf', card: '#fffcf6', tint: '#f3e2e3', text: '#2e1521', ink: '#200c16', second: '#4b5f52', blush: '#b5728a', line: '#9f9679' },
    pomegranate: { name: 'Pomegranate & Gold', cta: '#9b1738', hover: '#7a0f2a', gold: '#ecc069', deep: '#520a20', accent: '#8c1436', mark: '#80520f', bg: '#f8f4ee', band: '#efe7dc', card: '#fffdfa', tint: '#f6e1e2', text: '#2b141b', ink: '#1c0610', second: '#0f5257' },
    peacock: { name: 'Peacock & Marigold', cta: '#b23a16', hover: '#8e2c0f', gold: '#f3b840', deep: '#0b3c44', accent: '#0f5763', mark: '#845200', bg: '#f4f7f3', band: '#e3ece8', card: '#fdfffd', tint: '#dcebe9', text: '#14272a', ink: '#061c20', second: '#b23a16' },
    emerald: { name: 'Emerald & Rose', cta: '#a82850', hover: '#86193b', gold: '#e2bd68', deep: '#0e3a2b', accent: '#14573f', mark: '#785818', bg: '#f5f7ef', band: '#e4ebdd', card: '#fefffa', tint: '#dfebe0', text: '#16261e', ink: '#071a12', second: '#a82850' },
    saffron: { name: 'Saffron & Aubergine', cta: '#b04a00', hover: '#8c3a00', gold: '#f7b94c', deep: '#3b1532', accent: '#6b2459', mark: '#8a5200', bg: '#fdf7ec', band: '#f7e9d0', card: '#fffdf8', tint: '#fbe6c8', text: '#2a1726', ink: '#1a0817', second: '#6b2459' },
    terracotta: { name: 'Terracotta & Olive', cta: '#a8431f', hover: '#863213', gold: '#ebc56b', deep: '#363f22', accent: '#8d3c1b', mark: '#75570f', bg: '#f9f3e8', band: '#eee5d0', card: '#fffcf5', tint: '#f3dfcb', text: '#272518', ink: '#15180b', second: '#4d5b2c' },
    indigo: { name: 'Indigo & Turmeric', cta: '#4036a0', hover: '#2f2780', gold: '#f5bd3d', deep: '#241f52', accent: '#3c3391', mark: '#805400', bg: '#f7f6fa', band: '#e9e6f3', card: '#ffffff', tint: '#e5e1f5', text: '#1c1930', ink: '#100d28', second: '#a3412a' },
    mocha: { name: 'Mocha & Copper', cta: '#98491d', hover: '#783612', gold: '#e8bb8c', deep: '#382520', accent: '#7c3f20', mark: '#805230', bg: '#f8f3ed', band: '#eee3d7', card: '#fffdfa', tint: '#f1ddcd', text: '#2a1d18', ink: '#180e0a', second: '#4c5a46' },
    chili: { name: 'Charcoal & Chili', cta: '#b8261c', hover: '#951a12', gold: '#f2c25c', deep: '#262221', accent: '#a32118', mark: '#7c5510', bg: '#f8f6f3', band: '#ebe7e1', card: '#ffffff', tint: '#f6dfda', text: '#211d1c', ink: '#120f0e', second: '#375a4b' }
  };
  const FIRST = 'navy';
  let look = FIRST;
  function wear(id, keep = true) {
    look = Object.hasOwn(LOOKS, id) ? id : FIRST;
    const c = LOOKS[look], set = (name, value) => root.style.setProperty(name, value);
    root.dataset.look3 = look;
    Object.entries({
      '--bg': c.bg, '--bg-2': c.band, '--bg-3': c.card, '--text': c.text, '--wine': c.accent, '--wine-2': c.deep, '--gold': c.mark, '--champagne': c.gold, '--brass': c.gold,
      '--rose': c.tint, '--ink': c.ink, '--secondary-accent': c.second, '--action-bg': c.cta, '--action-hover': c.hover, '--accent-text': c.accent, '--brand-ink': c.deep, '--logo-gold': c.mark
    }).forEach(([name, value]) => set(name, value));
    [['--blush', c.blush], ['--rule', c.line], ['--sun', c.sun]].forEach(([name, value]) => value ? set(name, value) : root.style.removeProperty(name));
    if (keep) try { setItem.call(localStorage, LOOK, look); } catch { /* Lasts for this page. */ }
    $('meta[name="theme-color"]')?.setAttribute('content', c.deep);
    $$('[data-look-choice]').forEach(choice => choice.setAttribute('aria-checked', String(choice.dataset.lookChoice === look)));
  }
  let saved = '';
  try { saved = getItem.call(localStorage, LOOK); } catch { /* Use the first set. */ }
  /* The house set is Royal Navy & Burgundy. A page that still has the old default takes the new one once. */
  const HOUSE = 'navy-burgundy-default-v2';
  let house = '';
  try { house = getItem.call(localStorage, LOOK + '-house'); } catch { /* Apply the house set. */ }
  if (house !== HOUSE) {
    saved = FIRST;
    try {
      setItem.call(localStorage, LOOK, FIRST);
      setItem.call(localStorage, LOOK + '-house', HOUSE);
    } catch { /* Lasts for this page. */ }
  }
  root.dataset.theme = 'light';
  wear(new URLSearchParams(location.search).get('look') || saved, false);

  /* ---------- the menu ----------
     One list for both menus: the picture panels under the top bar, and the menu that slides in on a phone. */
  const OWN = { // drawn for this menu, beside the shared icons
    camera: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7l1.5-3h5L16 7"/><circle cx="12" cy="13.5" r="3.6"/>',
    rooms: '<path d="M3 20V5.5L12 3l9 2.500V20zM3 12h7m4 0h7M12 3v6m0 5v6"/>',
    family: '<circle cx="8" cy="8" r="3"/><circle cx="16.500" cy="9" r="2.500"/><path d="M2.500 20v-1.500a5 5 0 0 1 5-5h1a5 5 0 0 1 5 5V20M15 14h2a4.500 4.500 0 0 1 4.500 4.500V20"/>'
  };
  const icon = (name, css = '') => `<svg class="ico ${css}" viewBox="0 0 24 24" aria-hidden="true">${OWN[name] || `<use href="#i-${name}"/>`}</svg>`;
  const spark = '<svg class="r3-spark" viewBox="0 0 24 24" aria-hidden="true"><path d="M11 3c0 5-2 7-7 7 5 0 7 2 7 7 0-5 2-7 7-7-5 0-7-2-7-7Zm7 11c0 2.7-1.3 4-4 4 2.7 0 4 1.3 4 4 0-2.7 1.3-4 4-4-2.7 0-4-1.3-4-4Z"/></svg>';
  const dome = '<svg class="r3-spark" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4.2a1.5 1.5 0 0 1 1.4 2A8 8 0 0 1 20 14H4a8 8 0 0 1 6.6-7.8A1.5 1.5 0 0 1 12 4.2ZM3 15.8h18v1.7H3Z"/></svg>';
  const chevron = '<svg class="ico r3-chevron" aria-hidden="true" viewBox="0 0 16 16"><path d="m3 6 5 5 5-5"/></svg>';
  const here = id => (onHome ? '' : HOME) + '#' + id;
  const SERVICES = ['catering', 'banquets', 'ballroom', 'decor'];
  // [words, icon, one line about it, photograph, where it goes]
  const spot = (id, label, name, line, photo) => ({ label, name, line, photo, spot: id, attrs: `href="${here(id)}" data-spot="${id}" data-rpx-pass` });
  const page = (id, label, name, line, photo, attrs = 'data-rpx-pass') => ({ label, name, line, photo, view: id, attrs: `href="restaurant.html?view=${id}" ${attrs}${!onHome && view === id ? ' aria-current="page"' : ''}` });
  const away = (url, label, name, line, photo) => url ? { label, name, line, photo, attrs: `href="${e(url)}" target="_blank" rel="noopener" data-rpx-pass` } : null;
  function groups() {
    const data = window.Restaurant?.data || {}, branch = window.Restaurant?.branch || {};
    return [
      ['Dine', 'nav-reservations', [
        spot('signature', 'Signatures', 'nav-signatures', 'The five plates that wear the crown', 'tandoori-chicken'),
        spot('gallery', 'From the kitchens', 'nav-menu', 'Seven menus, one house', 'dishes-wine'),
        onHome ? { label: 'Sunrise to Supper', name: 'sun', line: 'Breakfast, lunch and dinner', photo: 'samosa', button: 'data-open-menu data-cat="daypart"' } : null,
        spot('combo-meals', 'Combo Meals', 'nav-combos', 'The $100 table, and plates with a drink', 'sample-butter-chicken'),
        page('reservations', 'Reserve a table', 'nav-reservations', 'Pick a day, a time and a seat', 'booths-skyline'),
        away(data.drinks, 'Drink Menu', 'nav-drinks', 'Chai, lassi, beer, wine and spirits', 'sample-mango-lassi')]],
      ['Celebrate', 'nav-celebrate', [
        page('celebrate', 'Build your celebration', 'nav-celebrate', 'Hall, food and décor in one plan', 'galaxy1'),
        page('banquets', 'Banquets &amp; Events', 'nav-banquets', 'Halls for 100 to 400 guests', 'hall-banquet'),
        page('ballroom', 'Ballroom Packages', 'nav-ballroom', 'Receptions with a dance floor', 'skylark1'),
        page('decor', 'Décor Packages', 'nav-decor', 'Draping, linens and balloons', 'buffet'),
        page('catering', 'Catering', 'nav-catering', 'By the tray, or with full service', 'dishes-wine'),
        page('my-events', 'My Royal Events', 'nav-my-events', 'The plans you have saved', 'hall-gold')]],
      ['Offers &amp; events', 'nav-offers', [
        page('offers', 'Offers', 'nav-offers', 'Combos, tables and savings', 'sample-mixed-grill', ''),
        page('events', 'Events', 'nav-events', 'What’s coming up at the Palace', 'galaxy2', ''),
        page('rewards', 'Rewards', 'nav-rewards', 'See what comes back to you', 'chole', ''),
        page('gift-cards', 'Gift Cards', 'nav-gift-cards', 'Choose a design and an amount', 'x1', '')]],
      ['Visit', 'pin', [
        page('contact', 'Contact us', 'phone', e(branch.phoneLabel || 'Call or write'), 'entrance', ''),
        page('locations', 'Find a location', 'pin', e(branch.street || 'Maps and directions'), 'entrance', ''),
        spot('rooms', 'Our rooms', 'rooms', 'The dining room, the bar and the halls', 'tables-mural'),
        spot('palace-gallery', 'Photo gallery', 'camera', 'A look inside', 'dining-booths'),
        page('about', 'Our story', 'family', 'Two generations of one family', 'booths-skyline', ''),
        away(branch.careersUrl || data.careers, 'Careers', 'nav-careers', 'Work with us', 'dough'),
        page('help', 'Restaurant help', 'nav-help', 'Ordering and visiting, answered', 'x4', '')]]
    ].map(([label, name, links]) => ({ label, name, links: links.filter(Boolean) }));
  }
  const entry = (link, inner) => link.button ? `<button type="button" ${link.button}>${inner}</button>` : `<a ${link.attrs}>${inner}</a>`;
  const menuButton = css => onHome
    ? `<button class="${css}" type="button" data-open-menu aria-haspopup="dialog" aria-controls="bookStage" aria-expanded="false">${dome}<span>Explore Menu</span></button>`
    : `<a class="${css}" href="restaurant.html?view=menu" data-rpx-pass${view === 'menu' ? ' aria-current="page"' : ''}>${dome}<span>Explore Menu</span></a>`;

  function rail() {
    const list = groups(), open = Math.max(0, onHome ? 0 : list.findIndex(({ links }) => links.some(link => link.view === view)));
    const html = `<div class="t3"><div class="t3-in">
      <div class="t3-l"></div>
      <div class="t3-r"><div class="t3-connect" role="group" aria-label="Connect with the Palace"></div><span class="t3-scan"></span><button type="button" class="t3-look" popovertarget="lookPanel"><span class="r3-dots" aria-hidden="true"><i></i><i></i><i></i></span><span>Colors</span></button></div>
    </div></div>
    <aside class="r3" id="sideMenu" aria-label="Site menu">
      <button type="button" class="r3-x" aria-label="Close menu">${icon('x')}</button>
      <a class="r3-logo" href="${onHome ? '#top' : HOME}" aria-label="Royal India Palace home"><img src="resimages/rip/logo.webp" width="1400" height="1008" alt=""></a>
      ${menuButton('r3-menu')}
      <a class="r3-reserve" href="restaurant.html?view=reservations" data-rpx-pass>${icon('nav-reservations')}<span>Reserve a table</span></a>
      <nav class="r3-nav" aria-label="Site menu">${list.map(({ label, name, links }, index) => `<details name="r3"${index === open ? ' open' : ''}>
        <summary>${icon(name)}<span>${label}</span>${chevron}</summary>
        <ul>${links.map(link => `<li>${entry(link, `${icon(link.name)}<span>${link.label}</span>`)}</li>`).join('')}</ul></details>`).join('')}</nav>
      <div class="r3-foot">
        <div class="r3-connect" role="group" aria-label="Connect with the Palace"></div>
        <div class="r3-tools"><button type="button" class="r3-look" popovertarget="lookPanel"><span class="r3-dots" aria-hidden="true"><i></i><i></i><i></i></span><span>Colors</span></button></div>
      </div>
    </aside>
    <div class="r3-scrim"></div>
    <div class="r3-looks" id="lookPanel" popover role="radiogroup" aria-labelledby="lookTitle">
      <header><h2 id="lookTitle">Colors</h2><p>Ten light sets. Each shows its main and second button.</p><button type="button" popovertarget="lookPanel" popovertargetaction="hide" aria-label="Close colors">${icon('x')}</button></header>
      <div>${Object.entries(LOOKS).map(([id, c]) => `<button type="button" role="radio" data-look-choice="${id}" aria-checked="${id === look}" style="--a:${c.deep};--b:${c.bg};--c:${c.cta};--d:${c.gold};--t:${c.accent};--k:${c.ink}">
        <span class="r3-mini" aria-hidden="true"><i></i><span><b>Aa</b><em>Order</em><em>Reserve</em></span></span><span>${e(c.name)}</span></button>`).join('')}</div>
    </div>
    <form class="ask3" id="ask3" aria-label="Ask the Palace" autocomplete="off">
      <div class="ask3-tray" id="ask3Tray"><div class="g3 is-open"></div></div>
      <span class="ask3-mark" aria-hidden="true">${spark}</span>
      <div class="ask3-say"><label for="ask3In"><b class="ask3-q">Hungry?</b> <b class="ask3-a">Let me help!</b> <i aria-hidden="true">✨</i></label>
        <div class="ask3-field"><input id="ask3In" name="message" maxlength="400" enterkeyhint="send" aria-describedby="ask3Hint"><span class="ask3-hint" id="ask3Hint"></span></div></div>
      <div class="ask3-quick" role="group" aria-label="Suggestions"></div>
      <button type="submit" class="ask3-go" aria-label="Ask">${icon('arrow')}</button>
      <button type="button" class="ask3-tap" aria-haspopup="dialog"><span class="rp-sr-only">Ask the Palace</span></button>
    </form>`;
    document.currentScript.insertAdjacentHTML('afterend', html);
  }

  /* The top menu: Explore Menu, then four words that each open a wide panel of links beside a photograph. */
  function topMenu(box, list) {
    const header = box.parentElement, nav = document.createElement('nav'), drop = document.createElement('div');
    nav.className = 'm3';
    nav.setAttribute('aria-label', 'Main navigation');
    nav.innerHTML = menuButton('m3-menu') + list.map(({ label, links }, index) => `<button type="button" class="m3-top${links.some(link => link.view && link.view === view && !onHome) ? ' is-here' : ''}" data-drop="${index}" aria-expanded="false" aria-controls="m3-${index}">${label}${chevron}</button>`).join('');
    drop.className = 'm3-drop';
    drop.innerHTML = list.map(({ label, links }, index) => `<section class="m3-pane" id="m3-${index}" aria-label="${label}">
        <ul>${links.map((link, at) => `<li>${entry(link, `${icon(link.name)}<span><b>${link.label}</b><small>${link.line}</small></span>`)}</li>`).join('')}</ul>
        <div class="m3-photo" aria-hidden="true">${links.map((link, at) => `<img data-src="resimages/rip/${link.photo}.webp" alt=""${at ? '' : ' class="is-on"'}>`).join('')}</div></section>`).join('');
    ($('.logo', box) || box.firstElementChild).after(nav);
    header.append(drop);
    const tops = $$('.m3-top', nav), panes = $$('.m3-pane', drop), mouse = matchMedia('(hover:hover) and (pointer:fine)');
    let now = -1, timer, opened = 0;
    function show(index) {
      clearTimeout(timer);
      if (index === now) return;
      if (now < 0) opened = Date.now();
      now = index;
      tops.forEach((top, at) => top.setAttribute('aria-expanded', String(at === index)));
      panes.forEach((pane, at) => { pane.classList.toggle('is-on', at === index); pane.inert = at !== index; });
      root.classList.toggle('m3-open', index >= 0);
      if (index >= 0) $$('img[data-src]', panes[index]).forEach(img => { img.src = img.dataset.src; img.removeAttribute('data-src'); });
    }
    const soon = (index, wait) => { clearTimeout(timer); timer = setTimeout(() => show(index), wait); };
    panes.forEach(pane => {
      pane.inert = true;
      const links = $$('li > *', pane), photos = $$('.m3-photo img', pane);
      links.forEach((link, at) => ['pointerenter', 'focus'].forEach(type => link.addEventListener(type, () => photos.forEach((photo, i) => photo.classList.toggle('is-on', i === at)))));
    });
    tops.forEach((top, at) => {
      top.addEventListener('pointerenter', event => { if (mouse.matches && event.pointerType === 'mouse') soon(at, now < 0 ? 130 : 60); });
      // A click right after the pointer opened it should not close it again
      top.addEventListener('click', () => show(now === at && Date.now() - opened > 500 ? -1 : at));
    });
    header.addEventListener('pointerleave', event => { if (event.pointerType === 'mouse') soon(-1, 280); });
    drop.addEventListener('pointerenter', () => clearTimeout(timer));
    [...nav.children, ...$$('.hdr-r > *', box), $('.logo', box)].forEach(item => { if (item && !item.matches('.m3-top')) item.addEventListener('pointerenter', () => { if (now >= 0) soon(-1, 200); }); });
    drop.addEventListener('click', event => { if (event.target.closest('a,button')) show(-1); });
    document.addEventListener('pointerdown', event => { if (now >= 0 && !header.contains(event.target)) show(-1); });
    header.addEventListener('focusout', event => { if (now >= 0 && event.relatedTarget && !header.contains(event.relatedTarget)) show(-1); });
    header.addEventListener('keydown', event => {
      if (event.key === 'Escape' && now >= 0) { event.stopPropagation(); const top = tops[now]; show(-1); top.focus(); return; }
      const at = tops.indexOf(document.activeElement);
      if (at < 0) return;
      if (event.key === 'ArrowDown') { event.preventDefault(); show(at); setTimeout(() => $('li > *', panes[at])?.focus(), 30); }
      const step = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
      if (step) { event.preventDefault(); const next = (at + step + tops.length) % tops.length; tops[next].focus(); if (now >= 0) show(next); }
    });
    // Tab leaves the word for its own panel, and the last link for the next word
    tops.forEach((top, at) => top.addEventListener('keydown', event => { if (event.key === 'Tab' && !event.shiftKey && now === at) { event.preventDefault(); $('li > *', panes[at])?.focus(); } }));
    panes.forEach((pane, at) => pane.addEventListener('keydown', event => {
      if (event.key !== 'Tab') return;
      const links = $$('li > *', pane), end = event.shiftKey ? links[0] : links.at(-1);
      if (document.activeElement !== end) return;
      event.preventDefault();
      const to = event.shiftKey ? tops[at] : tops[at + 1] || $('.hdr-r :is(summary,a,button)', box);
      show(-1);
      to.focus();
    }));
  }

  /* ---------- what to ask, and what to mention ----------
     `ask` is sent as it stands, and `quick` are the two in the ask bar. `say` is a point to start from: [name, the words shown, what ticks it off, the line
     a tap sends]. With words already in the box, the tap adds its own to them and sends both. Each line is tested against the assistants in
     tests/final.test.cjs. */
  const PEOPLE = /\b(?:for|of|we(?:’|')?re|are|party of)\s+(?:\d+|two|three|four|five|six|seven|eight|nine|ten|twelve)\b|\b\d+\s*(?:people|guests|adults|kids|of us)\b/i;
  const DAY = /\b(?:today|tonight|tomorrow|this weekend|next week|mon|tues?|wed(?:nes)?|thur?s?|fri|sat(?:ur)?|sun)(?:day)?\b|\b(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\b|\b\d{1,2}\/\d{1,2}\b/i;
  const TIME = /\b\d{1,2}(?::\d{2})?\s*(?:am|pm|a\.m|p\.m)\b|\bnoon\b/i, MONEY = /\$\s*\d+|\bbudget\b/i;
  const GUIDE = {
    order: { label: 'Order food', hint: 'Dinner for 4, mild, no nuts', quick: ['Dinner for 4', 'Show all combos'], ask: ['Dinner for 4', 'Show all combos', 'Something vegetarian'],
      say: [['How many are eating', 'for 4 people', PEOPLE, 'Dinner for 4 people'], ['How spicy', 'mild', /\b(?:mild|medium|hot|spicy|no spice)\b/i, 'Something mild'], ['Allergies', 'no nuts', /\ballerg|\bno (?:nuts?|dairy|egg|gluten)|(?:nut|dairy|gluten)[- ]free/i, 'No nuts, please'], ['Your budget', 'under $60', MONEY, 'Dinner under $60']] },
    table: { label: 'Book a table', hint: 'Table for 4 tonight at 7 PM', quick: ['Table for 2 tonight', 'Are you open?'], ask: ['Table for 4 tonight at 7 PM', 'Are you open on Christmas?', 'Are you open now?'],
      say: [['How many people', 'for 4 people', PEOPLE, 'Table for 4 people'], ['Which day', 'tonight', DAY, 'Reserve a table for tonight'], ['What time', 'at 7 PM', TIME, 'Reserve a table at 7 PM']] },
    event: { label: 'Plan an event', hint: 'Wedding for 150 guests in June', quick: ['Show me the halls', 'Catering for 40'], ask: ['Show me the halls', 'Wedding for 150 guests in June', 'Catering for 40 people'],
      say: [['The occasion', 'a birthday', /\b(?:wedding|birthday|anniversary|engagement|shower|party|corporate|office|reception|sweet 16|graduation|catering)\b/i, 'Plan a birthday party'], ['Number of guests', 'for 80 guests', PEOPLE, 'A hall for 80 guests'], ['The date', 'in June', DAY, 'A birthday party in June'], ['Your budget', 'around $3,000', MONEY, 'A party with a $3,000 budget']] },
    offers: { label: 'Offers & gifts', hint: 'Best offer for 4 people', quick: ['See the $100 tables', '$100 gift card'], ask: ['See the $100 tables', 'How do rewards work?', '$100 gift card'],
      say: [['How many are eating', 'for 4 people', PEOPLE, 'Best offer for 4 people'], ['Gift card amount', '$100 gift card', /\$\s*\d+/, '$100 gift card']] },
    visit: { label: 'Visit us', hint: 'Are you open on Sunday?', quick: ['Opening hours', 'How do I get there?'], ask: ['How do I get there?', 'Opening hours', 'Talk to someone'], say: [['Which day', 'on Sunday', DAY, 'Are you open on Sunday?']] }
  };
  const VIEWS = { reservations: 'table', menu: 'order', bag: 'order', celebrate: 'event', 'my-events': 'event', offers: 'offers', rewards: 'offers', 'gift-cards': 'offers', ...Object.fromEntries(SERVICES.map(id => [id, 'event'])) };
  const pageTopic = onHome ? 'order' : VIEWS[view] || 'visit';
  let topic = pageTopic === 'order' ? 'table' : pageTopic, spoken = false;
  // The inside of a guide: subjects, questions to tap, and points to mention
  const guideHTML = (id, tabs) => { const now = GUIDE[id]; return `<div class="g3-in">${tabs.length ? `<div class="g3-tabs" role="group" aria-label="Choose a subject">${tabs.map(key => `<button type="button" data-topic="${key}" aria-pressed="${key === id}">${e(GUIDE[key].label)}</button>`).join('')}</div>` : ''}
        <p>Tap a question to send it</p><div class="g3-asks">${now.ask.map(text => `<button type="button" data-g3-ask="${e(text)}">${e(text)}</button>`).join('')}</div>
        <p>Or start with one of these</p><ul class="g3-say">${now.say.map(([name, words], index) => `<li><button type="button" data-g3-say="${index}"><i aria-hidden="true"></i><span>${e(name)}<small>“${e(words)}”</small></span></button></li>`).join('')}</ul></div>`; };
  const tickOff = (box, id, text) => $$('.g3-say button', box).forEach((button, index) => { const on = GUIDE[id].say[index][2].test(text); button.classList.toggle('is-said', on); button.title = on ? 'Mentioned' : ''; });
  // The line a tap on a point sends
  const lineFor = (id, index, written) => {
    const [, words, is, line] = GUIDE[id].say[index], sofar = written.trim();
    return !sofar ? line : is.test(sofar) ? sofar : `${sofar.replace(/[.,!?]+$/, '')}, ${words}`;
  };
  function guide(viewBox) {
    const form = $('.sx-say', viewBox), input = form && $('input', form);
    if (!form || $('.g3', viewBox)) return;
    const order = viewBox.dataset.view === 'order', plain = input.placeholder, id = () => order ? 'order' : topic;
    const box = document.createElement('section');
    box.className = 'g3';
    box.setAttribute('aria-label', 'What to ask');
    form.before(box);
    const tick = () => tickOff(box, id(), input.value);
    function paint() {
      const open = box.classList.contains('is-open');
      box.innerHTML = `<button type="button" class="g3-fold" aria-expanded="${open}"><span>What to ask</span><svg class="ico" aria-hidden="true" viewBox="0 0 16 16"><path d="m3 10 5-5 5 5"/></svg></button>${guideHTML(id(), order ? [] : Object.keys(GUIDE).filter(key => key !== 'order'))}`;
      input.placeholder = open ? 'e.g. ' + GUIDE[id()].hint : plain;
      tick();
    }
    function fold(open) { box.classList.toggle('is-open', open); viewBox.classList.toggle('g3-on', open); paint(); }
    box.addEventListener('click', event => {
      const button = event.target.closest('button');
      if (!button) return;
      const { topic: next, g3Ask, g3Say } = button.dataset;
      if (next) { topic = next; paint(); $(`[data-topic="${next}"]`, box)?.focus({ preventScroll: true }); }
      else if (g3Ask) { input.value = g3Ask; form.requestSubmit(); }
      else if (g3Say) { input.value = lineFor(id(), g3Say, input.value); form.requestSubmit(); }
      else fold(!box.classList.contains('is-open'));
    });
    input.addEventListener('input', tick);
    form.addEventListener('submit', () => { if (box.classList.contains('is-open')) fold(false); }, true);
    // A suggestion tapped in the conversation also puts the guide away
    viewBox.addEventListener('click', event => { if (event.target.closest('[data-chat-say]') && box.classList.contains('is-open')) fold(false); });
    viewBox.g3 = { paint, fold };
    fold(!spoken);
  }

  /* ---------- the ask bar ----------
     One place to ask, at the foot of every page. It greets with the page's own line, suggests what fits the section
     on screen, and grows into the conversation. Orders go to MenuAssist, event pages to their own agent, and
     everything else to the Palace host, who brings in the others when needed. */
  const still = () => root.dataset.motion === 'off' || matchMedia('(prefers-reduced-motion: reduce)').matches;
  const narrow = matchMedia('(max-width:1099px)');
  function tap(name, value = '') { const go = document.createElement('button'); go.hidden = true; go.setAttribute(name, value); document.body.append(go); go.click(); go.remove(); }
  // Which subject a line from the Palace host belongs to
  const subjectOf = line => /occasion|catering|\bhall\b/i.test(line) ? 'event' : /ready to call|get a table/i.test(line) ? 'table' : /offer|combos|comes back|gift/i.test(line) ? 'offers' : /directions|coming up|work at/i.test(line) ? 'visit' : '';
  // What the guest wrote decides first; a page about food does not turn a table into an order
  const aboutText = text => /\btable for\b|\breserv(?:e|ation)|\b(?:book|get|need|want) (?:a |us |me )*table\b/i.test(text) ? 'table'
    : /\b(?:wedding|reception|banquet|ballroom|catering|caterer|halls?|engagement|sweet 16|graduation|corporate|event|party for|birthday (?:party|for))\b/i.test(text) ? 'event'
    : /\bgift cards?\b|\brewards?\b/i.test(text) ? 'offers' : /\b(?:are you open|opening hours|directions?|get there|parking|address|careers?|jobs?)\b/i.test(text) ? 'visit' : '';
  /* Where a line goes when it is about looking, not ordering. The menu understands a few exact phrases, so a looser one is put into its words.
     A line about food for people ("dinner for 4") is not here: that is an order, and MenuAssist takes it. */
  const menuTarget = text => {
    const words = text.trim().toLowerCase().replace(/[.!?,]+/g, ' ').replace(/\s+/g, ' ').trim();
    if (/\b(?:wedding|event|party|catering|banquet|hall|ballroom|table for|reserv)/.test(words)) return '';
    if (/\bsignatures?\b|known for/.test(words)) return 'signatures';
    if (/\bcombos?\b|sharing tables?|meal deals?/.test(words)) return 'show all combos';
    if (/\bvegetarian\b/.test(words) && /^(?:something|show|see|find|browse|any|only|vegetarian|i want|do you have)/.test(words)) return 'something vegetarian';
    if (/\bmild\b/.test(words) && /^(?:something|show|see)/.test(words)) return 'something mild';
    if (/^(?:(?:open|show|see|view|browse|explore|take|bring|let me see|can i see|i want to see)\b.*)?\b(?:the |your |full |regular |whole )*menu\b/.test(words) && words.split(' ').length <= 8) return 'menu';
    return /^(?:show|find|browse) /.test(words) ? words : '';
  };
  const SECTIONS = [[/\b(?:halls?|ballroom|banquets?|rooms?|private dining)\b/i, 'rooms'], [/\b\$?100 tables?|combo meals?|garden table|tandoor table/i, 'combo-meals'],
    [/\bgift cards?\b/i, 'palace-gift-cards'], [/\brewards?\b/i, 'palace-rewards'], [/\boffers?\b|\bevents\b|what.s coming up/i, 'upcoming'], [/\bgallery|photos?\b/i, 'palace-gallery'], [/\breviews?\b/i, 'reviews']];
  // Only a request to look scrolls; a question is answered in the conversation
  function jumpTo(text) {
    if (!/^(?:show|see|view|take me|go to|open|bring up|where)\b/i.test(text.trim())) return false;
    const id = SECTIONS.find(([is]) => is.test(text))?.[1], target = id && document.getElementById(id);
    if (!target || target.hidden) return false;
    goTo(target);
    history.replaceState(null, '', '#' + id);
    return true;
  }
  /* ---------- the page follows the conversation ----------
     Whatever the guest is talking about is what stands behind the chat. Food brings up the menu, and the menu turns to the
     dishes being discussed. Catering, banquets, the ballroom and décor open on their own page with their own agent, a table
     opens Reservations, and the rest goes to its section of the homepage or to its page. The chat stays at the right, and
     the guest's words go along. It works the same from the ask bar, a suggestion, or a message typed in the chat.

     placeOf says where a line belongs: { menu } for the menu, { view, agent } for a page, or nothing to stay put. */
  const CARRY = 'royal-india-final-carry';
  const SHARING = /\b(?:garden|tandoor|chaat|indo-chinese|sharing|\$?100) tables?\b/i;
  const CHECKOUT = /\b(?:check ?out|place (?:the |my )?order|(?:finish|see|review) my order|in my (?:order|bag)|pickup|pick up|delivery|deliver|that.s (?:all|everything)|remove|cancel|pay)\b/i;
  const ABOUT = [[/\bgift cards?\b/i, 'gift-cards'], [/\brewards?\b|\bpoints\b/i, 'rewards'], [/\boffers?\b|\bdeals?\b|\bdiscounts?\b/i, 'offers'], [/what.s (?:coming up|on)\b|\bupcoming\b|\blive music\b/i, 'events'],
    [/\b(?:careers?|jobs?|hiring|work (?:for|with) you)\b/i, 'careers'], [/\b(?:are you open|opening hours|your hours|what time do you (?:open|close)|directions?|get there|parking|address|where are you|talk to someone)\b/i, 'contact']];
  // The same subject on the homepage
  const SPOTS = { 'gift-cards': 'palace-gift-cards', rewards: 'palace-rewards', offers: 'combo-meals', events: 'upcoming' };
  function placeOf(text, from, lean) {
    if (from === 'agent') { // "wedding" is an answer to an event agent; another service asked for by name is a new subject
      const asked = /^\W*(?:\w+\W+)?(?:catering|banquets?|ballroom|d[eé]cor)\W*$|\b(?:add|also|too|plus|need|want|book|plan|switch|go to|show me|what about|how about|next|move)\b/i.test(text);
      const next = asked && (/\bcater/i.test(text) ? 'catering' : /\bd[eé]cor/i.test(text) ? 'decor' : /\bballroom/i.test(text) ? 'ballroom' : /\bbanquet/i.test(text) ? 'banquets' : '');
      return next && next !== view ? { view: next, agent: true } : null;
    }
    const menu = menuTarget(text), about = aboutText(text), table = about === 'table' && !SHARING.test(text);
    if (table) return { view: 'reservations' };
    if (!menu && !SHARING.test(text)) {
      const said = window.RestaurantConcierge?.create().reply(text) || {};
      // On a service's own page, the facts of an event are for its agent unless another service is named
      if ((said.handOver || about === 'event') && SERVICES.includes(view) && !onHome && !/\b(?:cater\w*|trays?|banquets?|halls?|ballroom|d[eé]cor\w*|flowers|mandap)\b/i.test(text)) return { view, agent: true };
      if (said.handOver) return { view: said.handOver, agent: true };
      if (about === 'event' || lean === 'event') return { view: /d[eé]cor|flowers|mandap/i.test(text) ? 'decor' : /cater|\btrays?\b/i.test(text) ? 'catering' : /ballroom|reception/i.test(text) ? 'ballroom' : 'banquets', agent: true };
      const subject = from !== 'order' && ABOUT.find(([is]) => is.test(text));
      if (subject) return { view: subject[1] };
      if (from === 'order' && (CHECKOUT.test(text) || ABOUT.some(([is]) => is.test(text)))) return null;
      if (lean === 'table') return { view: 'reservations' };
      if (from !== 'order' && lean !== 'order' && !said.dishes && !said.feasts && !said.combos) return null;
    }
    return { menu: menu || (SHARING.test(text) || /\b(?:dinner|lunch|food|meal) (?:for|under)\b|\bfor (?:\d+|two|three|four|five|six|seven|eight|nine|ten)\b/i.test(text) ? 'show all combos' : 'menu') };
  }

  // In the menu the chat stands exactly over the details of a dish, beside the list
  function dock() {
    const top = bookOpen() ? $('#bookStage .book-toolbar')?.offsetHeight : 0; // its place once the menu has finished opening
    if (top) { root.style.setProperty('--chat-top', top + 'px'); root.style.setProperty('--chat-col', ($('#bookStage .bk-info')?.offsetWidth || 0) + 'px'); }
  }
  const bookOpen = () => root.classList.contains('book-open');
  const shown = (name, chat = $('#palaceChat')) => root.classList.contains('chat-open') && !$(`[data-view="${name}"]`, chat)?.hidden;
  let passing = false; // this file's own messages are not looked at twice
  // Says a line to one of the assistants, and opens the chat with it
  function talk(text, who) {
    const chat = $('#palaceChat'), book = window.RestaurantMenu, browse = book?.browseRequest;
    const before = inBag();
    passing = true;
    // The shared chat would take "dinner for 4" as a wish to browse and close itself. The menu is already behind it.
    if (browse) book.browseRequest = () => false;
    try {
      if (who === 'order') tap('data-order-ask', text);
      else {
        if (who === 'agent') { if (!shown('agent')) $('.chat-button', chat).click(); } else if (!shown('host')) tap('data-chat-site');
        const form = $(`[data-view="${who}"] .sx-say`, chat);
        if (form) { $('input', form).value = text; form.requestSubmit(); }
      }
      $(`[data-view="${who}"]`, chat)?.g3?.fold(false);
    } finally { if (browse) book.browseRequest = browse; passing = false; }
    showAdded(before);
  }

  /* The menu behind the chat */
  function overMenu(target, text, who) {
    const book = window.RestaurantMenu, talker = window.RestaurantChat;
    if (bookOpen()) { turnMenu(target); talk(text, who); return; }
    if (view === 'bag' || !book?.browseRequest) { talk(text, who); return; }
    const { close } = talker, talking = root.classList.contains('chat-open');
    talker.close = () => {}; // an open conversation stays open while the menu comes up behind it
    let opened = false;
    try { opened = book.browseRequest(target) || book.browseRequest('menu'); } finally { talker.close = close; }
    if (!opened) { talk(text, who); return; }
    if (talking) setTimeout(() => talk(text, who)); // not while the message is still being submitted
    // The menu takes the keyboard as it opens, so the chat waits for that and then takes it back
    let done = false;
    const go = () => { if (done) return; done = true; removeEventListener('focusin', seen, true); if (talking) $('#chatPanel').focus({ preventScroll: true }); else talk(text, who); };
    const seen = event => { if (event.target.closest?.('#bookStage')) setTimeout(go, 60); };
    addEventListener('focusin', seen, true);
    setTimeout(go, 950);
  }
  function turnMenu(target) {
    const to = { 'show all combos': 'offers', signatures: 'signature' }[target] || (target === 'menu' ? '' : 'regular');
    if (to) press(`#bookKitchens [data-kitchen="${to}"]:not([aria-selected="true"])`);
    const [name, value] = { 'something vegetarian': ['diet', 'veg'], 'something mild': ['heat', '1'] }[target] || [];
    const choice = name && $(`#bookStage input[name="filter-${name}"][value="${value}"]`);
    if (choice && !choice.checked) { choice.checked = true; choice.dispatchEvent(new Event('change', { bubbles: true })); }
  }
  // A dish ordered in the chat is shown in the menu as well
  const showAdded = before => { if (bookOpen()) light((window.Restaurant?.bag || []).filter(line => line.dishId && line.quantity > (before.get(line.key) || 0)).map(line => line.dishId)); };
  const press = (selector, from) => { const button = $(selector, from); button?.click(); return Boolean(button); };
  // Turns the menu to what the assistant has just named, and lights those dishes up for a moment
  const inBag = () => new Map((window.Restaurant?.bag || []).map(line => [line.key, line.quantity]));
  function showNamed(items) {
    if (!bookOpen()) return;
    const ids = $$('[data-chat-dish]', items).map(button => button.dataset.chatDish);
    if ($('[data-chat-feast],[data-chat-combo]', items) || items.matches('.is-meal')) { press('#bookKitchens [data-kitchen="offers"]:not([aria-selected="true"])'); return; }
    light(ids);
  }
  function light(ids) {
    const page = $('#bookMenuPage');
    if (!ids.length || !bookOpen()) return;
    const row = id => $(`[data-row-details="${CSS.escape(id)}"]`, page)?.closest('li,article');
    const point = () => {
      const rows = ids.map(row).filter(Boolean);
      if (!rows.length) return;
      const top = rows[0].getBoundingClientRect().top - page.getBoundingClientRect().top, cover = $('.mn-rail', page)?.offsetHeight || 0;
      if (top < cover || top > page.clientHeight * .7) page.scrollTo({ top: page.scrollTop + top - cover - 24, behavior: still() ? 'instant' : 'smooth' });
      $$('.is-named', page).forEach(old => old.classList.remove('is-named'));
      rows.forEach(item => item.classList.add('is-named'));
      setTimeout(() => rows.forEach(item => item.classList.remove('is-named')), 6000);
    };
    // A filter from an earlier question may be hiding the dish
    const filters = $$('#bookStage input[name^="filter-"]:checked').filter(input => input.value);
    if (!ids.some(row) && filters.length) filters.forEach(({ name }) => { const any = $(`#bookStage input[name="${name}"][value=""]`); any.checked = true; any.dispatchEvent(new Event('change', { bubbles: true })); });
    if (ids.some(row)) point();
    else if (press('#bookKitchens [data-kitchen="regular"]:not([aria-selected="true"])')) setTimeout(point, still() ? 60 : 900);
  }

  /* Goes where the line belongs. True when the line has been dealt with; otherwise the chat answers it where it is. */
  function follow(text, from, lean) {
    const to = placeOf(text, from, lean);
    if (!to) return false;
    const who = from === 'host' ? 'host' : 'order';
    if (to.menu) {
      if (from !== 'bar' && bookOpen()) { turnMenu(to.menu); return false; }
      // "Menu" on its own is only a wish to see it
      if (from === 'bar' && to.menu === 'menu' && !bookOpen() && /\bmenu\W*$/i.test(text) && window.RestaurantMenu?.browseRequest?.('menu')) return true;
      overMenu(to.menu, text, who);
      return true;
    }
    if (!onHome && to.view === view) { if (from !== 'bar') return false; talk(text, to.agent ? 'agent' : 'host'); return true; }
    const spot = onHome && !bookOpen() && document.getElementById(SPOTS[to.view] || '');
    if (spot && !spot.hidden && spot.offsetHeight) {
      goTo(spot);
      if (from !== 'bar') return false;
      talk(text, 'host');
      return true;
    }
    carry(to, text, from);
    return true;
  }
  const goTo = target => scrollTo({ top: target.getBoundingClientRect().top + scrollY - ($('#hdr')?.offsetHeight || 0) - 8, behavior: still() ? 'instant' : 'smooth' });

  /* ---------- one conversation across the pages ----------
     A new subject opens its own page, but it is the same talk: everything said so far comes along, the guest's words are
     the next line in it, and whoever answers there goes straight on from them, without a second welcome. */
  const SERVICE_WORDS = { catering: 'catering', banquets: 'a hall', ballroom: 'the ballroom', decor: 'décor' };
  const talkSoFar = box => { // what has been said in one view of the chat, oldest first
    const log = box && $('.sx-log', box);
    const all = log ? $$('.sx-line:not(.sx-typing)', log).map(line => [line.classList.contains('sx-guest-line') ? 1 : 0, line.textContent]) : [];
    return all.some(([guest]) => guest) ? all.slice(-40) : [];
  };
  const store = kept => { try { sessionStorage.setItem(CARRY, JSON.stringify(kept)); return true; } catch { return false; } }; // private browsing: the chat starts afresh
  function carry({ view: next, agent }, text, from, label) {
    const box = from !== 'bar' && $(`#palaceChat [data-view="${from}"]`), log = box && $('.sx-log', box);
    const kept = store({ view: next, agent, text, label, past: talkSoFar(box) });
    const preview = new URLSearchParams(location.search).get('preview');
    const leave = () => location.assign(`${PAGES}?view=${next}${preview ? '&preview=' + encodeURIComponent(preview) : ''}${agent && !kept ? '#service-chat' : ''}`);
    if (!log) { leave(); return; }
    log.append(lineOf(1, text));
    log.scrollTo?.({ top: log.scrollHeight });
    setTimeout(leave, still() ? 0 : 350);
  }
  const lineOf = (guest, words, css = '') => {
    const line = document.createElement('p');
    line.className = `sx-line sx-${guest ? 'guest' : 'agent'}-line ${css}`.trim();
    line.textContent = words;
    return line;
  };
  let brought = null; // what came along to this page
  function take() {
    try { brought = JSON.parse(sessionStorage.getItem(CARRY)); sessionStorage.removeItem(CARRY); } catch { brought = null; }
    if (brought?.view !== (onHome ? 'home' : view)) brought = null;
    return brought;
  }
  // "Let’s add a hall to your birthday for 150 guests on December 26."
  function nextLead(id) {
    const plan = window.Restaurant?.read('event-plan', null) || {}, R = window.Restaurant;
    const day = /^\d{4}-\d{2}-\d{2}$/.test(plan.date || '') && new Intl.DateTimeFormat('en-US', { timeZone: 'UTC', month: 'long', day: 'numeric' }).format(new Date(plan.date + 'T12:00:00Z'));
    const event = { 'Baby or bridal shower': 'shower', Other: 'celebration' }[plan.occasion] || plan.occasion?.toLowerCase() || (plan.guests || day ? 'event' : '');
    const about = event && [`your ${event}`, plan.guests && `for ${plan.guests} guests`, day && `on ${day}`].filter(Boolean).join(' ');
    const chosen = R?.data.servicePlans?.[id]?.some(item => item.id === plan.picks?.[id]), name = SERVICE_WORDS[id];
    if (id === 'banquets' && plan.hall && !chosen) return `${plan.hall} is set${about ? ` for ${about}` : ''}.`;
    return chosen ? `Here’s ${name}${about ? ` for ${about}` : ''} again.` : `Let’s ${about ? `add ${name} to ${about}` : `plan ${name}`}.`;
  }
  /* A service page starts its own agent as soon as it is drawn, so the talk has to be in place before that.
     final-reserve.js calls this between the two. */
  function continueChat() {
    const talker = window.RestaurantChat;
    if (!talker || onHome || !SERVICES.includes(view)) return;
    const { attach } = talker;
    talker.attach = (id, options) => {
      if (!take()?.agent) return attach(id, options);
      const { text, label, past } = brought, chat = $('#palaceChat');
      // A service chosen by name gives the agent no fact to work with, so it answers with what it adds to the plan
      const questions = window.RestaurantServices?.info?.[id]?.questions, answer = ['', nextLead(id), { test: said => said === text }];
      if (past.length || label) label ? questions?.unshift(answer) : questions?.push(answer);
      spoken = true;
      const planner = attach(id, options), log = $('[data-view="agent"] .sx-log', chat);
      if (past.length) { chat.classList.add('is-carried'); log?.append(...past.map(([guest, words]) => lineOf(guest, words, 'is-past'))); }
      planner.hear(text);
      talker.open(id);
      if (log) log.scrollTop = log.scrollHeight;
      return planner;
    };
  }
  function arrive(chat) {
    const kept = brought ? null : take();
    if (!kept || kept.agent) return;
    spoken = true;
    if (kept.past.length) chat.classList.add('is-carried');
    if (kept.text) document.dispatchEvent(new CustomEvent('final:said', { detail: kept.text }));
    if (kept.text) talk(kept.text, 'host'); else tap('data-chat-site');
    const log = $('[data-view="host"] .sx-log', chat);
    // Already talking, so no welcome in the middle
    if (log && kept.past.length) new MutationObserver((list, watch) => { const line = log.lastElementChild; if (/^Welcome to the Palace\. /.test(line?.textContent)) { line.textContent = line.textContent.replace(/^Welcome to the Palace\. /, ''); watch.disconnect(); } }).observe(log, { childList: true });
    log?.prepend(...kept.past.map(([guest, words]) => lineOf(guest, words, 'is-past')));
    if (log) log.scrollTop = log.scrollHeight;
  }
  /* The same when the guest uses the page itself: another tab, the header or a button, while the chat is open beside it.
     On a phone the chat covers the page, so there a link shows the page. The bag and the booking page stand on their own. */
  function carryLink(link, event) {
    if (event.type !== 'click' || event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || link.target === '_blank' || link.hasAttribute('download')) return;
    if (narrow.matches || !root.classList.contains('chat-open') || bookOpen()) return;
    const url = new URL(link.href, location.href), file = url.pathname.split('/').pop(), chat = $('#palaceChat');
    if (url.host !== location.host || !['', HOME, PAGES].includes(file)) return;
    const next = file === PAGES ? url.searchParams.get('view') || 'locations' : 'home';
    if (next === (onHome ? 'home' : view) || ['bag', 'celebrate', 'my-events', 'menu'].includes(next)) return;
    const past = talkSoFar($('.chat-view:not([hidden])', chat));
    if (!past.length) return;
    const agent = SERVICES.includes(next), name = agent ? window.RestaurantPlanner?.AGENTS[next].label : '';
    if (store({ view: next, agent, text: name, label: agent, past })) url.hash === '#planner' && (link.href = link.href.replace(/#planner$/, ''));
  }

  // Every message in the chat passes here first
  function followChat(chat) {
    const stop = event => { event.preventDefault(); event.stopImmediatePropagation(); };
    const said = (event, text, name) => {
      if (passing || !text) return false;
      document.dispatchEvent(new CustomEvent('final:said', { detail: text }));
      const before = inBag();
      if (!follow(text, name)) { if (name === 'order') setTimeout(() => showAdded(before)); return false; }
      stop(event);
      return true;
    };
    addEventListener('submit', event => {
      const form = event.target, box = form.matches?.('.sx-say') && form.closest('#palaceChat [data-view]');
      if (!box) return;
      const input = $('input', form);
      if (said(event, input.value.trim(), box.dataset.view)) { input.value = ''; box.g3?.fold(false); }
    }, true);
    addEventListener('click', event => {
      const button = event.target.closest?.('#palaceChat [data-chat-say]');
      if (button) { said(event, button.dataset.chatSay, button.closest('[data-view]')?.dataset.view); return; }
      // A service named in the chat opens its page too
      const link = event.target.closest?.('#palaceChat [data-view] a[data-chat]');
      if (link && !event.metaKey && !event.ctrlKey && !event.shiftKey && SERVICES.includes(link.dataset.chat) && link.dataset.chat !== view) { stop(event); carry({ view: link.dataset.chat, agent: true }, link.textContent.trim(), link.closest('[data-view]').dataset.view, true); }
    }, true);
    new MutationObserver(list => list.forEach(({ addedNodes }) => addedNodes.forEach(node => { if (node.matches?.('.chat-items')) showNamed(node); }))).observe($('.chat-panel', chat), { childList: true, subtree: true });
    new MutationObserver(dock).observe(root, { attributes: true, attributeFilter: ['class'] });
    const bar = $('#bookStage .book-toolbar');
    if (bar && 'ResizeObserver' in window) new ResizeObserver(dock).observe(bar);
    arrive(chat);
  }
  function askBar() {
    const chat = $('#palaceChat'), bar = $('#ask3');
    if (!chat || !bar) { bar?.remove(); return; }
    const input = $('#ask3In'), hint = $('.ask3-hint', bar), quick = $('.ask3-quick', bar), tray = $('.g3', bar);
    const said = $('.chat-button .ask-q', chat)?.textContent, offer = $('.chat-button .ask-a', chat)?.firstChild?.textContent.trim();
    if (said) { $('.ask3-q', bar).textContent = said; $('.ask3-a', bar).textContent = offer; }
    $('.ask3-tap span', bar).textContent = `${said || ''} ${offer || ''} Ask the Palace`;
    let subject = pageTopic, picked = '', turn = 0, lines = [];

    function send(text) {
      text = text.trim();
      if (!text) { input.focus(); return; }
      const id = aboutText(text) || picked || subject;
      input.value = '';
      settle();
      spoken = true;
      bar.classList.remove('is-open');
      input.blur();
      document.dispatchEvent(new CustomEvent('final:said', { detail: text }));
      if (follow(text, 'bar', id) || onHome && jumpTo(text)) return;
      talk(text, id === 'order' ? 'order' : id === 'event' && SERVICES.includes(view) ? 'agent' : 'host');
    }
    function paint() {
      const id = picked || subject;
      tray.innerHTML = guideHTML(id, Object.keys(GUIDE));
      tickOff(tray, id, input.value);
    }
    const settle = () => { bar.classList.toggle('has-words', Boolean(input.value)); tickOff(tray, picked || subject, input.value); };
    function speak(line) {
      if (hint.textContent === line) return;
      if (still() || !hint.textContent) { hint.textContent = line; return; }
      hint.classList.add('is-out');
      setTimeout(() => { hint.textContent = line; hint.classList.remove('is-out'); }, 260);
    }
    // A long greeting takes the room of the second suggestion
    function fit() {
      const last = quick.lastElementChild, label = $('.ask3-say label', bar);
      if (!last) return;
      last.hidden = false;
      last.hidden = label.scrollWidth > label.clientWidth + 1;
    }
    addEventListener('resize', fit);
    document.fonts?.ready.then(fit);
    // What is on screen decides what it offers
    function look() {
      const whole = window.RestaurantChat?.hint?.() || '', line = whole.length > 46 ? whole.match(/^[^.?!]+[.?!]/)?.[0] || '' : whole;
      const next = onHome ? subjectOf(whole) || 'order' : pageTopic;
      const now = view === 'events' && !onHome ? { ...GUIDE.visit, quick: ['What’s coming up?', 'Opening hours'] } : GUIDE[next];
      const general = !line || line === said || line.length > 46 || /anything about the Palace|Hungry, or/.test(line);
      const fresh = [...(general ? [] : [line]), `Try “${now.hint}”`, ...now.ask.filter(text => !now.quick.includes(text)).slice(0, 2).map(text => `Try “${text}”`)];
      if (fresh.join() === lines.join()) return;
      lines = fresh; turn = 0;
      speak(lines[0]);
      if (next !== subject || !quick.childElementCount) {
        subject = next;
        quick.innerHTML = now.quick.map(text => `<button type="button" data-g3-ask="${e(text)}">${e(text)}</button>`).join('');
      }
      fit();
      if (!bar.classList.contains('is-open')) { picked = ''; paint(); }
    }
    look();
    let wait;
    addEventListener('scroll', () => { clearTimeout(wait); wait = setTimeout(look, 220); }, { passive: true });
    setInterval(() => { if (still() || document.hidden || input.value || bar.classList.contains('is-open') || root.classList.contains('chat-open')) return; speak(lines[++turn % lines.length]); }, 5200);

    const open = () => { if (!narrow.matches) bar.classList.add('is-open'); };
    const shut = () => { bar.classList.remove('is-open'); picked = ''; paint(); };
    input.addEventListener('focus', () => { if (!bar.resting) open(); });
    input.addEventListener('click', open);
    input.addEventListener('input', () => { settle(); open(); });
    bar.addEventListener('submit', event => { event.preventDefault(); send(input.value); });
    bar.addEventListener('click', event => {
      const button = event.target.closest('button');
      if (!button) { if (event.target.closest('.ask3-mark,.ask3-say')) input.focus(); return; }
      const { topic: next, g3Ask, g3Say } = button.dataset;
      if (next) { picked = next; paint(); $(`[data-topic="${next}"]`, tray).focus({ preventScroll: true }); }
      else if (g3Ask) send(g3Ask);
      else if (g3Say) send(lineFor(picked || subject, g3Say, input.value));
      else if (button.classList.contains('ask3-tap')) { // a phone goes straight to the conversation
        if (pageTopic !== 'order') topic = pageTopic;
        $('.chat-button', chat).click();
      }
    });
    document.addEventListener('pointerdown', event => { if (!bar.contains(event.target)) shut(); });
    bar.addEventListener('focusout', event => { if (event.relatedTarget && !bar.contains(event.relatedTarget)) shut(); });
    bar.addEventListener('keydown', event => { if (event.key === 'Escape' && bar.classList.contains('is-open')) { event.stopPropagation(); bar.classList.remove('is-open'); } });
    // The keyboard comes back to the bar when the conversation closes
    let talking = false;
    new MutationObserver(() => {
      const now = root.classList.contains('chat-open');
      if (now === talking) return;
      talking = now;
      if (!now && !root.classList.contains('book-open') && (document.activeElement === document.body || chat.contains(document.activeElement))) {
        bar.resting = true;
        (narrow.matches ? $('.ask3-tap', bar) : input).focus({ preventScroll: true });
        bar.resting = false;
      }
    }).observe(root, { attributes: true, attributeFilter: ['class'] });
    bar.classList.add('is-ready');
  }

  /* ---------- connecting it up ---------- */
  function connect() {
    const menu = $('#sideMenu'), burger = $('#menuBtn');
    let from = null;
    const shut = () => { if (!root.classList.contains('r3-open')) return; root.classList.remove('r3-open'); burger?.setAttribute('aria-expanded', 'false'); menu.inert = narrow.matches; from?.focus({ preventScroll: true }); };
    const settle = () => { menu.inert = narrow.matches && !root.classList.contains('r3-open'); };
    settle();
    narrow.addEventListener('change', () => { root.classList.remove('r3-open'); settle(); place(); });
    $('.r3-x', menu).addEventListener('click', shut);
    $('.r3-scrim').addEventListener('click', shut);
    addEventListener('keydown', event => { if (event.key === 'Escape') shut(); });
    menu.addEventListener('click', event => { if (event.target.closest('a,[data-open-menu]') && narrow.matches) { from = null; shut(); } });

    // Browsers without exclusive <details> groups
    const groups = $$('.r3-nav details', menu);
    groups.forEach(group => group.addEventListener('toggle', () => { if (group.open) groups.forEach(other => { if (other !== group) other.open = false; }); }));

    // The section on screen is marked in the menu
    const spots = $$('[data-spot]', menu), seen = new Map();
    if (onHome && 'IntersectionObserver' in window) {
      const mark = () => { const now = spots.findLast(link => seen.get(link.dataset.spot)); spots.forEach(link => link === now ? link.setAttribute('aria-current', 'true') : link.removeAttribute('aria-current')); };
      const watch = new IntersectionObserver(entries => { entries.forEach(entry => seen.set(entry.target.id, entry.isIntersecting)); mark(); }, { rootMargin: '-45% 0px -50% 0px' });
      spots.forEach(link => { const target = document.getElementById(link.dataset.spot); if (target) watch.observe(target); });
    }

    /* Location, hours, ordering, WhatsApp, Instagram, Facebook, reviews and the menu's QR code stand in the strip along
       the top of a wide screen. On a phone they are in the header and in the menu that slides in. */
    function place() {}
    place();
    if (!onHome) $$('#hdr a[href*="#menu-book"], #hdr a[href*="view=menu"], #drawer a[href*="view=menu"], #sideMenu a[href*="view=menu"]').forEach(link => {
      link.dataset.openMenu = '';
      link.setAttribute('aria-controls', 'bookStage');
      link.setAttribute('aria-haspopup', 'dialog');
    });

    $$('[data-look-choice]').forEach(choice => choice.addEventListener('click', () => wear(choice.dataset.lookChoice)));
    $('#lookPanel').addEventListener('keydown', event => {
      const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[event.key], all = $$('[data-look-choice]');
      if (!step || !document.activeElement.matches('[data-look-choice]')) return;
      event.preventDefault();
      const next = all[(all.indexOf(document.activeElement) + step + all.length) % all.length];
      next.focus(); next.click();
    });

    /* The chat */
    askBar();
    const chat = $('#palaceChat');
    if (chat) {
      const add = () => ['host', 'order'].forEach(name => { const box = $(`[data-view="${name}"]`, chat); if (box?.childElementCount) guide(box); });
      new MutationObserver(add).observe($('.chat-panel', chat), { childList: true, subtree: true });
      followChat(chat);
    }

    /* Links between the pages stay inside this design */
    const swap = href => {
      const url = new URL(href, location.href), file = url.pathname.split('/').pop();
      if (url.protocol !== location.protocol || url.host !== location.host) return '';
      if (file === 'restaurant.html') url.pathname = url.pathname.replace(/restaurant\.html$/, PAGES);
      else return '';
      return url.href;
    };
    const keep = event => { const link = event.target.closest?.('a[href]'), to = !event.defaultPrevented && link && swap(link.href); if (to) link.href = to; if (link && !event.defaultPrevented) carryLink(link, event); };
    ['click', 'auxclick'].forEach(type => addEventListener(type, keep));
    window.navigation?.addEventListener('navigate', event => {
      const to = event.cancelable && !event.hashChange && !event.formData && swap(event.destination.url);
      if (to) { event.preventDefault(); setTimeout(() => location.assign(to)); }
    });
  }
  // After every deferred script has run
  addEventListener('DOMContentLoaded', () => setTimeout(connect));

  return { rail, wear, LOOKS, GUIDE, subjectOf, aboutText, placeOf, continueChat };
})();
