/* new3.html and new3-pages.html: the left menu, and ten layouts each for the header, the footer and the bottom bar.

   Number 1 is always the layout the pages already had. The others only rearrange what is there: the same links, the
   same bag, the same ask bar and the same chat, so everything keeps working whichever one is worn.
   The looks themselves are in new3-layouts.css, under :root[data-head], [data-foot] and [data-dock].

   new3Layouts.head() runs right after the header is written. new3Layouts.body() runs before palace.js, which connects
   the links in the menu. On the inner pages this file comes after restaurant-page.js, which writes
   the header there, and both run on their own. */
window.new3Layouts = (() => {
  const root = document.documentElement, KEPT = 'royal-india-new3-layouts';
  const $ = (selector, from = document) => from.querySelector(selector), $$ = (selector, from = document) => [...from.querySelectorAll(selector)];
  const onHome = /new3\.html$/.test(location.pathname);
  const e = value => String(value ?? '').replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
  const icon = name => `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><use href="#i-${name}"/></svg>`;

  const SETS = {
    head: { title: 'Header', ask: 'header', names: ['Royal classic', 'Long bar', 'Hanging crest', 'Floating bar', 'Dining room', 'Quiet', 'Crest block', 'Masthead', 'Picture icons', 'Grand hotel'] },
    foot: { title: 'Footer', ask: 'footer', names: ['Royal classic', 'Ivory columns', 'Skyline', 'Two halves', 'Compact', 'Directory', 'Big number', 'Four pictures', 'Take us with you', 'Ivory card'] },
    dock: { title: 'Bottom bar', ask: 'bar', names: ['Royal classic', 'One bar', 'Floating', 'Three blocks', 'Corners', 'Serving dish', 'Slim line', 'Right-hand stack', 'Picture card', 'Tabs'] }
  };
  const worn = { head: 1, foot: 1, dock: 1 };
  try { Object.assign(worn, JSON.parse(localStorage.getItem(KEPT))); } catch { /* Start with the first of each. */ }
  const asked = new URLSearchParams(location.search);
  for (const [kind, { ask, names }] of Object.entries(SETS)) {
    const n = Number(asked.get(ask)) || Number(worn[kind]);
    worn[kind] = Number.isInteger(n) && n >= 1 && n <= names.length ? n : 1;
    root.dataset[kind] = worn[kind];
  }

  /* The shared header styles hang on the class "hdr" and two attributes. Another layout takes those off and starts clean. */
  function head() {
    const bar = $('#hdr');
    if (!bar) return;
    bar.classList.toggle('hdr', worn.head === 1);
    bar.classList.toggle('hd', worn.head !== 1);
    for (const [name, value] of [['data-links', 'full'], ['data-row', 'one']]) worn.head === 1 ? bar.setAttribute(name, value) : bar.removeAttribute(name);
  }

  /* ---------- the left menu ----------
     Every place to go is in sight at once: two pictures for the two things most guests come for, then four short lists.
     The links are the ones the shared header wrote, moved into place. */
  function menu() {
    const drawer = $('#drawer'), nav = $('.site-menu', drawer || document);
    if (!drawer || !nav || drawer.classList.contains('lm')) return;
    drawer.classList.add('lm');
    const tile = (link, words, line, photo) => {
      link.className = 'lm-tile';
      link.innerHTML = `<img src="resimages/${photo}.webp" width="800" height="800" alt=""><span><b>${words}</b><small>${line}</small></span>`;
      return link;
    };
    const full = $('.site-menu-full', nav), table = $('a[href*="view=reservations"]', nav), item = table?.closest('li');
    const tiles = document.createElement('div');
    tiles.className = 'lm-tiles';
    if (full) tiles.append(tile(full, 'Explore Menu', 'Every dish and drink', 'rip/dishes-wine'));
    if (table) tiles.append(tile(table, 'Reserve a table', 'Pick a day, a time and a seat', 'rip/booths-skyline'));
    item?.remove();
    const lists = document.createElement('div');
    lists.className = 'lm-lists';
    $$('.site-menu-tree details', nav).forEach((group, i) => {
      const part = document.createElement('section'), title = document.createElement('h2');
      title.id = 'lmTitle' + i;
      title.textContent = $('summary span', group).textContent;
      part.setAttribute('aria-labelledby', title.id);
      const list = $('ul', group);
      if (i === 0) list.insertAdjacentHTML('afterbegin', `<li><a href="${onHome ? '' : 'new3.html'}#signature" data-rpx-pass>${icon('nav-signatures')}Signatures</a></li>`);
      part.append(title, list);
      lists.append(part);
    });
    nav.replaceChildren(tiles, lists);

    const foot = $('.site-menu-foot', drawer);
    if (!$('.rp-status', foot)) foot.insertAdjacentHTML('beforeend', '<span class="rp-status lm-status"></span>');
    foot.insertAdjacentHTML('beforeend', `<button type="button" class="lm-tool" data-lm-open="looks">${icon('sun')}Colors</button><button type="button" class="lm-tool" data-lm-open="layouts">${icon('header-layout')}Layouts</button>`);
    const shut = () => drawer.matches('dialog') ? drawer.close() : $('#closeBtn')?.click();
    foot.addEventListener('click', event => {
      const open = event.target.closest('[data-lm-open]')?.dataset.lmOpen;
      if (!open) return;
      shut();
      setTimeout(() => open === 'looks' ? $('#lookPanel')?.showPopover() : show(true), 60);
    });
    // An inner page shows the hours its header shows
    const hours = $('.lm-status', foot), from = $('#utilityBranchStatus');
    if (hours && from) {
      const copy = () => { hours.dataset.state = from.dataset.state || ''; hours.textContent = [...from.children].map(part => part.textContent.trim()).filter(Boolean).join(' · '); hours.hidden = !hours.textContent; };
      copy();
      new MutationObserver(copy).observe(from, { childList: true, subtree: true, characterData: true, attributes: true });
    }
  }

  /* ---------- the footer ----------
     The homepage has the whole footer. An inner page has a short one, and puts on the whole one with any other layout. */
  function foot() {
    const home = $('#contact.pf, #contact.fo'), short = $('#pageFooter');
    if (onHome && home) {
      // Every class in it changes from pf to fo and back, so the shared footer styles drop off like the header's do
      const [was, now] = worn.foot === 1 ? ['fo', 'pf'] : ['pf', 'fo'];
      for (const part of [home, ...$$(`[class*="${was}-"]`, home)]) {
        for (const name of [...part.classList]) if (name === was || name.startsWith(was + '-')) part.classList.replace(name, now + name.slice(2));
      }
      return;
    }
    if (!short) return;
    let whole = $('#siteFooter');
    if (!whole && worn.foot !== 1) {
      short.insertAdjacentHTML('afterend', wholeFooter());
      whole = $('#siteFooter');
      inside(whole);
    }
    short.hidden = worn.foot !== 1;
    if (whole) whole.hidden = worn.foot === 1;
  }
  function wholeFooter() {
    const R = window.Restaurant || {}, branch = R.branch || {}, data = R.data || {};
    const away = 'target="_blank" rel="noopener" data-rpx-pass', hours = [...($('#utilityBranchStatus')?.children || [])].at(-1)?.textContent.trim();
    const page = (view, words) => `<li><a href="restaurant.html?view=${view}" data-rpx-pass>${words}</a></li>`, spot = (id, words) => `<li><a href="new3.html#${id}" data-rpx-pass>${words}</a></li>`;
    const part = (title, items) => `<section><h3>${title}</h3><ul>${items}</ul></section>`;
    const address = [branch.street, branch.city && `${branch.city}, ${branch.state || 'NY'} ${branch.postalCode || ''}`.trim()].filter(Boolean).join(', ') || '118-06 Atlantic Ave, South Richmond Hill, NY 11419';
    const store = (words, small) => `<a role="link" aria-disabled="true"><span><small>${small}</small>${words}</span></a>`;
    return `<footer class="fo" id="siteFooter"><div class="wrap">
      <div class="fo-house">
        <section class="fo-side"><h2>Visit us</h2><address>${e(branch.address && typeof branch.address === 'string' ? branch.address : address)}</address>
          <a class="fo-way" href="${e(branch.directionsUrl || 'https://www.google.com/maps/search/?api=1&query=118-06+Atlantic+Ave+South+Richmond+Hill+NY+11419')}" ${away}>Get directions ${icon('arrow')}</a></section>
        <img class="brand-mark header-mark" src="resimages/rip/logo.webp" width="1400" height="1008" alt="Royal India Palace" loading="lazy">
        <section class="fo-side"><h2>Call or write</h2><a href="tel:${e(branch.phone || '+17188461800')}" data-branch-phone>${e(branch.phoneLabel || '(718) 846-1800')}</a>
          <a href="mailto:${e(branch.email || 'royalindiamgmt@gmail.com')}" data-branch-email>${e(branch.email || 'royalindiamgmt@gmail.com')}</a>${hours ? `<p class="fo-hours">Today · ${e(hours)}</p>` : ''}</section>
      </div>
      <nav class="fo-links" aria-label="Footer navigation">
        ${part('Dine', `<li><a href="restaurant.html?view=menu" data-rpx-pass>Menus</a></li>${spot('gallery', 'From the kitchens')}${spot('combo-meals', 'Combo Meals')}${spot('rooms', 'Experiences')}`)}
        ${part('Celebrate', page('celebrate', 'Plan an event') + page('banquets', 'Private dining') + page('catering', 'Catering') + page('my-events', 'My Royal Events'))}
        ${part('Offers &amp; gifts', page('offers', 'Offers') + page('events', 'Events') + page('rewards', 'Rewards') + page('gift-cards', 'Gift cards'))}
        ${part('The Palace', page('about', 'Our story') + spot('palace-gallery', 'Photo gallery') + page('locations', 'Find a location') + page('careers', 'Careers'))}
      </nav>
      <div class="fo-extra">
        <section class="fo-qr"><img src="resimages/rip/richmond-hill-order-qr.svg" width="104" height="104" alt="QR code for online ordering" loading="lazy"><div><h2>Scan to order</h2><p>Point your phone’s camera here.</p>${branch.orderUrl ? `<a class="fo-way" href="${e(branch.orderUrl)}" ${away}>Or order online ${icon('arrow')}</a>` : ''}</div></section>
        <section class="fo-app"><h2>The Palace app</h2><div class="fo-stores">${store('App Store', 'Coming soon to the')}${store('Google Play', 'Coming soon to')}</div></section>
        <section class="fo-letters"><h2>Letters from the kitchen</h2><p>News of menus, special offers, and events.</p><a class="fo-way" href="new3.html#newsletter" data-rpx-pass>Sign up for the newsletter ${icon('arrow')}</a></section>
      </div>
      <div class="fo-close"><span>© 2026 Royal India Palace</span>
        <section aria-label="Find us on"><ul>${$$('.restaurant-connect .connect-social-option a').map(link => `<li><a href="${e(link.href)}" ${away}>${e(link.getAttribute('aria-label') || link.textContent.trim())}</a></li>`).join('')}</ul></section>
        <span><a href="restaurant.html?view=help" data-rpx-pass>Help</a></span></div>
    </div></footer>`;
  }
  // A footer written after the page has loaded points to this design's own pages
  const inside = box => $$('a[href^="restaurant.html"]', box).forEach(link => { link.href = link.getAttribute('href').replace('restaurant.html', 'new3-pages.html'); });

  /* ---------- the chooser ---------- */
  function wear(kind, n) {
    worn[kind] = n;
    root.dataset[kind] = n;
    if (kind === 'head') head();
    if (kind === 'foot') foot();
    try { localStorage.setItem(KEPT, JSON.stringify(worn)); } catch { /* Lasts for this page. */ }
    paint();
    greeting();
    dispatchEvent(new Event('resize'));
  }
  // The ask bar greets differently on each page. Where the whole line does not fit, it keeps the question.
  function greeting() {
    const bar = $('#ask3'), say = $('.ask3-say', bar || document), label = $('label', say || document);
    if (!bar || !say || !label) return;
    bar.classList.remove('is-long');
    if (worn.dock !== 1 && bar.offsetHeight) bar.classList.toggle('is-long', label.scrollWidth > say.clientWidth + 1 || label.offsetHeight > bar.clientHeight - 10);
  }
  let panel, tab;
  function paint() {
    if (!panel) return;
    for (const [kind, { names }] of Object.entries(SETS)) {
      $(`[data-name="${kind}"]`, panel).textContent = names[worn[kind] - 1];
      $$(`[data-set="${kind}"]`, panel).forEach(button => { const on = Number(button.dataset.n) === worn[kind]; button.setAttribute('aria-checked', String(on)); button.tabIndex = on ? 0 : -1; });
    }
  }
  function show(open) {
    if (!panel) return;
    panel.classList.toggle('is-open', open);
    panel.inert = !open;
    tab.setAttribute('aria-expanded', String(open));
    root.classList.toggle('lay-open', open);
    if (open) $('[aria-checked="true"]', panel)?.focus({ preventScroll: true });
    else if (panel.contains(document.activeElement) || document.activeElement === document.body) tab.focus({ preventScroll: true });
  }
  function chooser() {
    document.body.insertAdjacentHTML('beforeend', `<button type="button" class="lay-tab" aria-expanded="false" aria-controls="layPanel"><span>Layouts</span></button>
      <section class="lay" id="layPanel" aria-label="Choose the layouts" inert>
        <button type="button" class="lay-x" aria-label="Close layouts">${icon('x')}</button>
        ${Object.entries(SETS).map(([kind, { title, names }]) => `<div class="lay-set"><p><b>${title}</b> <span data-name="${kind}" aria-live="polite"></span></p>
          <div role="radiogroup" aria-label="${title}">${names.map((name, i) => `<button type="button" role="radio" data-set="${kind}" data-n="${i + 1}" aria-label="${i + 1}, ${name}" title="${name}">${i + 1}</button>`).join('')}</div></div>`).join('')}
      </section>`);
    panel = $('#layPanel'); tab = $('.lay-tab');
    tab.addEventListener('click', () => show(!panel.classList.contains('is-open')));
    $('.lay-x', panel).addEventListener('click', () => show(false));
    const pick = button => {
      const kind = button.dataset.set;
      wear(kind, Number(button.dataset.n));
      // The footer is far down the page: go there, so the choice can be seen
      if (kind === 'foot') requestAnimationFrame(() => {
        const last = $('#contact') || [$('#siteFooter'), $('#pageFooter')].find(box => box && !box.hidden);
        scrollTo({ top: root.scrollHeight, behavior: root.dataset.motion === 'off' || matchMedia('(prefers-reduced-motion:reduce)').matches || last?.getBoundingClientRect().top < innerHeight ? 'instant' : 'smooth' });
      });
    };
    panel.addEventListener('click', event => { const button = event.target.closest('[data-set]'); if (button) pick(button); });
    panel.addEventListener('keydown', event => {
      if (event.key === 'Escape') { event.stopPropagation(); return show(false); }
      const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[event.key], at = document.activeElement.closest('[data-set]');
      if (!step || !at) return;
      event.preventDefault();
      const all = $$(`[data-set="${at.dataset.set}"]`, panel), next = all[(all.indexOf(at) + step + all.length) % all.length];
      next.focus(); pick(next);
    });
    paint();
  }

  function body() {
    menu();
    if (onHome) foot(); // an inner page builds its whole footer once the hours and the links to reach us are there
    const ready = () => { $('.restaurant-connect')?.setAttribute('data-dock-links', ''); chooser(); if (!onHome) foot(); greeting(); document.fonts?.ready.then(greeting); let wait; addEventListener('resize', () => { clearTimeout(wait); wait = setTimeout(greeting, 150); }); };
    if (document.readyState === 'complete') ready(); else addEventListener('load', ready, { once: true });
  }
  if (!onHome) { head(); body(); }
  return { head, body, wear, show, SETS };
})();
