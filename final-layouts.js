/* index.html and final-pages.html: the left menu, the header, the footer and the bottom bar.
   They only arrange what the shared scripts write: the same links, the same bag, the same ask bar and the same chat.
   How they look is in final-layouts.css.

   finalLayouts.head() runs right after the header is written. finalLayouts.body() runs before palace.js, which connects
   the links in the menu. On the inner pages this file comes after restaurant-page.js, which writes
   the header there, and both run on their own. */
window.finalLayouts = (() => {
  const $ = (selector, from = document) => from.querySelector(selector), $$ = (selector, from = document) => [...from.querySelectorAll(selector)];
  const onHome = !/final-pages(\.html)?$/.test(location.pathname);
  const e = value => String(value ?? '').replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
  const icon = name => `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><use href="#i-${name}"/></svg>`;

  /* The shared header styles hang on the class "hdr" and two attributes. This header takes those off and starts clean. */
  function head() {
    const bar = $('#hdr');
    if (!bar) return;
    bar.classList.replace('hdr', 'hd');
    ['data-links', 'data-row'].forEach(name => bar.removeAttribute(name));
    homeButton(bar);
    place(bar);
    headerBag(bar);
    tableCard();
    tryHeader(bar);
    tryBar();
  }

  /* The branch by name, with its hours. The shared header keeps both up to date when a guest picks another branch:
     it writes the name into anything with the class utility-location, and the hours into the status beside it. */
  function place(bar) {
    const button = $('#locationNav', bar), name = $('span', button || bar), hours = $('#utilityBranchStatus', bar), R = window.Restaurant;
    if (!button || !hours || $('.hd-place', bar)) return;
    name.className = 'utility-location';
    name.textContent = R?.branch?.name || 'Our location';
    button.setAttribute('aria-describedby', hours.id);
    const box = document.createElement('div');
    box.className = 'hd-place';
    button.before(box);
    box.append(button, hours);
    // In the list of locations, each one has its hours under its name
    const list = $('#locationList');
    if (!list || !R) return;
    const branches = [...R.branches, ...(R.data.sampleLocations || [])];
    new MutationObserver(() => $$('[data-preview-branch]', list).forEach(item => {
      const branch = branches.find(entry => entry.id === item.dataset.previewBranch), words = $('span', item);
      if (!branch || !words || $('em', words)) return;
      const line = document.createElement('em'), today = branch.sampleHours ? { today: branch.sampleHours } : R.status(branch);
      line.textContent = today.today || today.label;
      if (line.textContent) words.append(line);
    })).observe(list, { childList: true });
  }

  /* The site wears arrangement 2, the crest in the middle: final-headers.css. Another one can be tried with ?header=1 to 5,
     and it stays while that window is open (header-options.html). */
  function tryHeader(bar) {
    const asked = new URLSearchParams(location.search).get('header');
    if (/^[1-5]$/.test(asked || '')) window.name = 'palace-header-' + asked;
    const pick = /^palace-header-([1-5])$/.exec(window.name)?.[1] || '2';
    if (pick !== '1') bar.dataset.head = pick;
  }

  /* The site wears bottom bar 5, the floating tray: final-bars.css. Another can be tried with ?bar=1 to 5, or 0 for the earlier
     one, and it stays while that window is open (bar-options.html). */
  function tryBar() {
    const asked = new URLSearchParams(location.search).get('bar');
    if (/^[0-5]$/.test(asked || '')) window.name = 'palace-bar-' + asked;
    const pick = /^palace-bar-([0-5])$/.exec(window.name)?.[1] || '5';
    if (pick !== '0') document.documentElement.dataset.bar = pick;
  }

  /* The homepage has no Home in its header: the guest is there. Every other page has it as a gold tab beside Menu.
     The full-screen menu has it beside Back. */
  function homeButton(bar) {
    const burger = $('#menuBtn', bar), to = $('.logo', bar)?.getAttribute('href') || 'index.html';
    if (!burger) return;
    const link = css => `<a class="${css}" href="${e(onHome ? 'index.html' : to)}" aria-label="Home"${onHome ? ' aria-current="page"' : ''} data-home data-rpx-pass><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 11.500 12 4l9 7.500M5.500 10v9.500h13V10M10 19.500V15h4v4.500"/></svg><span>Home</span></a>`;
    if (!onHome) burger.insertAdjacentHTML('afterend', link('hd-home'));
    const toBook = () => $('#bookStage .book-back')?.insertAdjacentHTML('afterend', link('bk-home'));
    if ($('#bookStage')) toBook(); else addEventListener('DOMContentLoaded', toBook, { once: true });
    if (!onHome) return;
    const root = document.documentElement;
    // Already here: back to the top, and out of the menu when it is open
    document.addEventListener('click', event => {
      if (!event.target.closest('[data-home]') || event.metaKey || event.ctrlKey || event.shiftKey) return;
      event.preventDefault();
      const open = root.classList.contains('book-open'), calm = root.dataset.motion === 'off' || matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (open) $('#bookClose')?.click();
      setTimeout(() => scrollTo({ top: 0, behavior: open || calm ? 'instant' : 'smooth' }), open ? 120 : 0);
    });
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
      if (i === 0) list.insertAdjacentHTML('afterbegin', `<li><a href="${onHome ? '' : 'index.html'}#signature" data-rpx-pass>${icon('nav-signatures')}Signatures</a></li>`);
      part.append(title, list);
      lists.append(part);
    });
    nav.replaceChildren(tiles, lists);

    const foot = $('.site-menu-foot', drawer);
    if (!$('.rp-status', foot)) foot.insertAdjacentHTML('beforeend', '<span class="rp-status lm-status"></span>');
    foot.insertAdjacentHTML('beforeend', `<button type="button" class="lm-tool" data-lm-open="looks">${icon('sun')}Colors</button>`);
    const shut = () => drawer.matches('dialog') ? drawer.close() : $('#closeBtn')?.click();
    foot.addEventListener('click', event => {
      if (!event.target.closest('[data-lm-open]')) return;
      shut();
      setTimeout(() => $('#lookPanel')?.showPopover(), 60);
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
     The homepage has it in the page. An inner page has a short one from the shared script, and wears this one instead. */
  function foot() {
    const short = $('#pageFooter');
    if (!short || $('#siteFooter')) return;
    short.hidden = true;
    short.insertAdjacentHTML('afterend', wholeFooter());
    inside($('#siteFooter'));
  }
  const STORE = {
    'App Store': '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12.152 6.896c-.948 0-2.415-1.078-3.96-1.04-2.04.027-3.91 1.183-4.961 3.014-2.117 3.675-.546 9.103 1.519 12.09 1.013 1.454 2.208 3.09 3.792 3.039 1.52-.065 2.09-.987 3.935-.987 1.831 0 2.35.987 3.96.948 1.637-.026 2.676-1.48 3.676-2.948 1.156-1.688 1.636-3.325 1.662-3.415-.039-.013-3.182-1.221-3.22-4.857-.026-3.04 2.48-4.494 2.597-4.559-1.429-2.09-3.623-2.324-4.39-2.376-2-.156-3.675 1.09-4.61 1.09zM15.53 3.83c.843-1.012 1.4-2.427 1.245-3.83-1.207.052-2.662.805-3.532 1.818-.78.896-1.454 2.338-1.273 3.714 1.338.104 2.715-.688 3.559-1.701"/></svg>',
    'Google Play': '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#4fc3f7" d="M4 2.600v18.800L13.400 12z"/><path fill="#66d17a" d="M4 2.600 13.400 12l3-3L5.400 2.100C4.900 1.800 4 2 4 2.600z"/><path fill="#ff6b62" d="M4 21.400 13.400 12l3 3-11 6.900c-.5.3-1.400.1-1.400-.5z"/><path fill="#ffd04d" d="M16.400 9 13.400 12l3 3 3.900-2.200c.7-.4.7-1.200 0-1.600z"/></svg>'
  };
  function wholeFooter() {
    const R = window.Restaurant || {}, branch = R.branch || {}, data = R.data || {};
    const away = 'target="_blank" rel="noopener" data-rpx-pass', hours = [...($('#utilityBranchStatus')?.children || [])].at(-1)?.textContent.trim();
    const page = (view, words) => `<li><a href="restaurant.html?view=${view}" data-rpx-pass>${words}</a></li>`, spot = (id, words) => `<li><a href="index.html#${id}" data-rpx-pass>${words}</a></li>`;
    const part = (title, items) => `<section><h3>${title}</h3><ul>${items}</ul></section>`;
    const address = [branch.street, branch.city && `${branch.city}, ${branch.state || 'NY'} ${branch.postalCode || ''}`.trim()].filter(Boolean).join(', ') || '118-06 Atlantic Ave, South Richmond Hill, NY 11419';
    const store = (words, small) => `<a role="link" aria-disabled="true">${STORE[words]}<span><small>${small}</small>${words}</span></a>`;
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
        <section class="fo-letters"><h2>Letters from the kitchen</h2><p>News of menus, special offers, and events.</p><a class="fo-way" href="index.html#newsletter" data-rpx-pass aria-label="Sign up for the newsletter">Sign up ${icon('arrow')}</a></section>
      </div>
      <div class="fo-close"><span>© 2026 Royal India Palace</span>
        <section aria-label="Find us on"><ul data-restaurant-social>${$('#pageFooter [data-restaurant-social]')?.innerHTML || ''}</ul></section>
        <span><a href="restaurant.html?view=help" data-rpx-pass>Help</a></span></div>
    </div></footer>`;
  }
  // A footer written after the page has loaded points to this design's own pages
  const inside = box => $$('a[href^="restaurant.html"]', box).forEach(link => { link.href = link.getAttribute('href').replace('restaurant.html', 'final-pages.html'); });

  // The ask bar greets differently on each page. Where the whole line does not fit, it keeps the question.
  function greeting() {
    const bar = $('#ask3'), say = $('.ask3-say', bar || document), label = $('label', say || document);
    if (!bar || !say || !label) return;
    bar.classList.remove('is-long');
    if (bar.offsetHeight) bar.classList.toggle('is-long', label.scrollWidth > say.clientWidth + 1 || label.offsetHeight > bar.clientHeight - 10);
  }
  /* ---------- Reserve a table ----------
     The folded card that stands on a kept table. It stands on the bottom bar, and the words are written on the card itself. */
  function tableCard() {
    const link = $('.table-card');
    if (!link || $('.tc-art', link)) return;
    const scroll = '<path d="M7 40C3 30 5 20 12 19c6-1 7 7 2 7.500-2.500 0-3-2.500-1-3.500M40 7C30 3 20 5 19 12c-1 6 7 7 7.500 2 0-2.500-2.500-3-3.500-1M7 7l9 9"/><circle cx="7" cy="7" r="1.600"/>';
    link.setAttribute('aria-label', 'Reserve a table');
    link.innerHTML = `<svg class="tc-art" viewBox="0 0 118 88" aria-hidden="true">
        <defs><linearGradient id="tcFace" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#96213d"/><stop offset=".55" stop-color="#7a1730"/><stop offset="1" stop-color="#560d20"/></linearGradient>
          <linearGradient id="tcBack" x1="1" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4a0b1b"/><stop offset="1" stop-color="#22040c"/></linearGradient></defs>
        <path class="tc-shade" d="M1 76 22 65l9 20 83-12v4L30 88z"/>
        <path fill="url(#tcBack)" d="M22 16 9 74l21-5z"/>
        <path fill="url(#tcFace)" d="M22 16 110 3l5 69-85 14z"/>
        <path class="tc-edge" d="M22 16 110 3"/>
        <g transform="matrix(.667 -.0985 .065 .695 22 16)"><g class="tc-scroll"><g transform="scale(.76)">${scroll}</g><g transform="matrix(-.76 0 0 .76 132 0)">${scroll}</g><g transform="matrix(.76 0 0 -.76 0 100)">${scroll}</g><g transform="matrix(-.76 0 0 -.76 132 100)">${scroll}</g></g>
          <text x="66" y="53" text-anchor="middle" font-size="32">Reserve</text><text x="66" y="77" text-anchor="middle" font-size="23">a table</text></g>
      </svg>`;
  }
  /* ---------- Your order, in the header ----------
     The carry-out bag in gold, where the small bag was. It keeps the count, and says what the bag comes to. Food shows at its top
     once something is in it. The link, its count and what opens are the shared header's own. */
  function headerBag(bar) {
    const R = window.Restaurant, link = $('.bag', bar), label = $('.bag-label', link || bar);
    if (!link || !label || $('.bag-art', link)) return;
    $('.ico', link)?.remove();
    link.insertAdjacentHTML('afterbegin', `<svg class="ico bag-art" viewBox="0 0 48 56" aria-hidden="true">
        <defs><linearGradient id="bcFace" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f3d596"/><stop offset="1" stop-color="#cf9a45"/></linearGradient></defs>
        <path class="bc-handle" d="M16 20v-8a8 8 0 0 1 16 0v8"/>
        <g class="bc-food"><path fill="#fffaf0" d="M10 13h17l-1.500 14h-14z"/><path fill="#e0d3b8" d="M9 11h19v3.500H9z"/><path fill="#e7a04a" d="M27 24c-1-9 3-15 8-15s6 7 3 15z"/><path fill="#b96a22" d="M31 15.500a1.300 1.300 0 1 0 .1 0zM35 13a1.200 1.200 0 1 0 .1 0zM34 18.500a1.200 1.200 0 1 0 .1 0z"/></g>
        <path fill="url(#bcFace)" d="M6 20h36l2 34H4z"/><path fill="#a8752c" opacity=".55" d="M36 20h6l2 34h-6.500z"/><path fill="#fff" opacity=".35" d="M6 20h30l.2 3H5.800z"/>
        <path fill="#7a1730" d="M12 43h17v2H12zM13 41.500a7.500 7.500 0 0 1 15 0zM20.500 31.200a1.500 1.500 0 1 0 .1 0z"/>
      </svg>`);
    label.innerHTML = 'Your Order<small></small>';
    const paint = () => {
      const all = (R?.bag || []).filter(line => line.quantity > 0);
      link.classList.toggle('has-food', all.length > 0);
      $('small', label).textContent = all.length ? R.money(all.reduce((sum, line) => sum + line.unit * line.quantity, 0)).replace(/\.00$/, '') : '';
    };
    document.addEventListener('restaurant:bag', paint);
    paint();
  }
  /* ---------- Join the Palace ----------
     A small invitation above the left edge of the bottom bar.
     It stays available until dismissed with its close button. The options are in palace-welcome.js. */
  function splash() {
    const root = document.documentElement, R = window.Restaurant, rewards = R?.data?.rewards, KEPT = 'royal-india-final-splash';
    if (!rewards) return;
    const money = minor => R.money(minor).replace(/\.00$/, '');
    document.body.insertAdjacentHTML('beforeend', `<aside class="join" id="joinSplash" aria-labelledby="joinTitle" inert>
      <img class="join-room" src="resimages/rip/booths-skyline.webp" width="800" height="800" alt="">
      <div class="join-words"><h2 id="joinTitle">Join the Palace</h2><p>${e(rewards.name)} gives you ${money(rewards.back)} back on every ${money(rewards.spend)}.</p>
        <button type="button" class="join-go" aria-haspopup="dialog">Sign In / Join</button></div>
      <button type="button" class="join-x" aria-label="Close Join the Palace">${icon('x')}</button></aside>`);
    const card = $('#joinSplash'), account = $('#customerAccount');
    const busy = () => document.hidden || root.matches('.book-open,.menu-open,.chat-open,.rpx-open') || $('dialog[open]');
    let dismissed = false, wait;
    try { dismissed = Boolean(sessionStorage.getItem(KEPT)); } catch { /* Treated as a first visit. */ }
    const open = () => {
      clearTimeout(wait);
      if (dismissed) return;
      if (busy()) { wait = setTimeout(open, 800); return; } // after the guest has finished what is open
      card.inert = false;
      card.classList.add('is-on');
    };
    const shut = () => {
      clearTimeout(wait);
      if (card.contains(document.activeElement)) $('summary', account || document)?.focus({ preventScroll: true });
      card.classList.remove('is-on');
      card.inert = true;
      dismissed = true;
      try { sessionStorage.setItem(KEPT, '1'); } catch { /* It may come again on the next page. */ }
    };
    $('.join-x', card).addEventListener('click', shut);
    $('.join-go', card).addEventListener('click', event => {
      if ($('#welcomeDialog')) event.currentTarget.dispatchEvent(new Event('palace:join-options', { bubbles: true }));
      else if (account) account.open = true;
    });
    account?.addEventListener('toggle', () => { if (account.open && !card.classList.contains('is-on')) open(); });
    if (!dismissed) wait = setTimeout(open, 900);
  }
  /* ---------- what is already in the bag ----------
     The menu and the signature wheel say so when a dish was picked: a check and a count on the dish and on its section,
     "Add one more" in place of "Add to order", and in the menu one slim line with everything in the bag, to jump back to a dish.
     palace.js writes the labels inside the cards itself; this only adds what is missing and never changes the bag. */
  function inBag() {
    const R = window.Restaurant, stage = $('#bookStage'), wheel = $('#signature');
    if (!R?.bag || !stage) return;
    const money = minor => R.money(minor).replace(/\.00$/, '');
    const lines = () => R.bag.filter(line => line.quantity > 0);
    const kind = line => line.dishId ? 'dish' : 'set';
    const strip = document.createElement('div');
    strip.className = 'bb';
    strip.id = 'bookInBag';
    strip.setAttribute('role', 'region');
    strip.setAttribute('aria-label', 'In your order');
    $('.book-toolbar', stage)?.append(strip); // the last row of the bar, under the menu tabs
    const jump = line => {
      const go = document.createElement('button');
      go.hidden = true;
      go.setAttribute('data-open-menu', '');
      line.dishId ? go.setAttribute('data-dish', line.dishId) : go.setAttribute('data-cat', 'offers');
      document.body.append(go);
      go.click();
      go.remove();
    };
    let shown = '';
    function paintStrip() {
      const all = lines(), count = all.reduce((sum, line) => sum + line.quantity, 0), cost = all.reduce((sum, line) => sum + line.unit * line.quantity, 0);
      const key = JSON.stringify(all.map(line => [line.key, line.quantity]));
      if (key === shown) return;
      shown = key;
      strip.classList.toggle('is-empty', !count);
      strip.innerHTML = count
        ? `<span class="bb-label">${icon('check')}<b>In your order</b></span>
           <ul class="bb-items">${all.map((line, at) => `<li><button type="button" data-bb="${at}" aria-label="Go to ${e(line.name)}, ${line.quantity} in your order"><span>${e(line.name)}</span><b>× ${line.quantity}</b></button></li>`).join('')}</ul>
           <span class="bb-sum"><b>${money(cost)}</b><small>${count} ${count === 1 ? 'item' : 'items'}</small></span>
           <button type="button" class="bb-go" data-bb-review>Review order ${icon('arrow')}</button>`
        : `<span class="bb-label">${icon('bag')}<b>Your Order</b></span><span class="bb-none">Empty so far. Dishes you add show up here.</span>`;
      strip.onclick = event => {
        const item = event.target.closest('[data-bb]');
        if (item) jump(all[Number(item.dataset.bb)]);
        else if (event.target.closest('[data-bb-review]')) $('#bookBag')?.click();
      };
    }
    // A check and the number on the section that holds a chosen dish
    function paintSections() {
      const heads = $$('.mn-head h4[id^="mn-"]', stage), counts = new Map();
      for (const card of $$('.bk-dish-card', stage)) {
        const label = $('.bk-in-bag:not([hidden])', card);
        if (!label) continue;
        const head = heads.filter(h => h.compareDocumentPosition(card) & Node.DOCUMENT_POSITION_FOLLOWING).at(-1);
        if (head) counts.set(head.id.slice(3), (counts.get(head.id.slice(3)) || 0) + (parseInt(label.textContent.replace(/\D+/g, ''), 10) || 1));
      }
      $$('[data-mn-go]', stage).forEach(chip => {
        const n = counts.get(chip.dataset.mnGo);
        n ? chip.dataset.inBag !== String(n) && (chip.dataset.inBag = n) : chip.removeAttribute('data-in-bag');
      });
      // A sharing table says it on its own row, as a dish does
      $$('[data-order-feast]', stage).forEach(button => {
        const n = lines().find(line => line.feastId === button.dataset.orderFeast)?.quantity || 0, row = button.closest('.mn-dish'), words = n ? `✓ ${n} in your order` : '';
        let label = $('.bk-in-bag', row);
        if (n && !label) { label = document.createElement('span'); label.className = 'bk-in-bag'; $('.mn-name', row).append(' ', label); }
        if (label && label.textContent !== words) { label.textContent = words; label.hidden = !n; }
        const say = n ? 'Add more' : 'Add to order';
        if (/^Add/.test(button.textContent) && button.textContent !== 'Added' && button.textContent !== say) button.textContent = say;
      });
      const sets = lines().filter(line => kind(line) === 'set').reduce((sum, line) => sum + line.quantity, 0), offers = $('[data-kitchen="offers"]', stage);
      if (offers) sets ? offers.dataset.inBag !== String(sets) && (offers.dataset.inBag = sets) : offers.removeAttribute('data-in-bag');
    }
    // The signature wheel keeps saying it, after "Added" has gone
    function paintWheel() {
      if (!wheel) return;
      const counts = new Map();
      for (const line of lines()) if (line.dishId) counts.set(line.dishId, (counts.get(line.dishId) || 0) + line.quantity);
      $$('.sf-add[data-add]', wheel).forEach(button => {
        const n = counts.get(button.dataset.add) || 0, buy = button.closest('.sf-buy'), pill = $('.sf-in-bag', buy || wheel);
        if (button.classList.contains('done')) return;
        button.classList.toggle('is-added', n > 0);
        const label = $('span', button), words = n ? 'Add one more' : 'Add to order';
        if (label && label.textContent !== words) button.innerHTML = `${icon(n ? 'check' : 'plus')}<span>${words}</span>`;
        if (n && !pill) buy?.insertAdjacentHTML('beforeend', `<span class="sf-in-bag" role="status">${icon('check')}${n} in your order</span>`);
        else if (n && pill && pill.lastChild.textContent !== `${n} in your order`) pill.lastChild.textContent = `${n} in your order`;
        else if (!n) pill?.remove();
      });
    }
    let frame = 0;
    const all = () => { cancelAnimationFrame(frame); frame = requestAnimationFrame(() => { paintStrip(); paintSections(); paintWheel(); }); };
    document.addEventListener('restaurant:bag', all);
    new MutationObserver(all).observe(stage, { childList: true, subtree: true });
    if (wheel) new MutationObserver(all).observe(wheel, { childList: true, subtree: true, attributeFilter: ['class'], attributes: true });
    all();
  }

  function body() {
    menu();
    const ready = () => {
      $('.restaurant-connect')?.setAttribute('data-dock-links', '');
      if (!onHome) foot(); // once the hours and the links to reach us are there
      if (onHome) splash();
      inBag();
      tableCard();
      greeting();
      document.fonts?.ready.then(greeting);
      let wait;
      addEventListener('resize', () => { clearTimeout(wait); wait = setTimeout(greeting, 150); });
    };
    if (document.readyState === 'complete') ready(); else addEventListener('load', ready, { once: true });
  }
  /* WhatsApp stands with Call and Directions in the tray, same icon and label. The shared script repaints that list when a
     guest picks another branch, so it is added again each time. The branch's own WhatsApp number is used when there is one. */
  function whatsapp() {
    const list = $('.restaurant-connect .connect-near');
    if (!list) return setTimeout(whatsapp, 300);
    const paint = () => {
      if ($('.wa-link', list)) return;
      const R = window.Restaurant, branch = R?.branch || R?.branches?.[0];
      const url = R?.whatsappUrl?.(branch) || 'https://wa.me/17188461800?text=' + encodeURIComponent('Hello, I have a question about Royal India Palace.');
      list.insertAdjacentHTML('beforeend', `<li><a class="connect-shortcut wa-link" href="${e(url)}" target="_blank" rel="noopener noreferrer" data-rpx-pass><img class="connect-icon" src="resimages/social/whatsapp.svg" width="26" height="26" alt=""><span>WhatsApp</span></a></li>`);
    };
    paint();
    new MutationObserver(paint).observe(list, { childList: true });
  }
  addEventListener('DOMContentLoaded', whatsapp);

  /* ---------- the drink menu ----------
     Beer, wine and spirits as the Palace lists them on royalindiany.com/drink-menu (read Dec 18, 2026). They stand at the top
     of the Bar menu as a list to read: they are served at the table, so there is no order button. Chai, lassi and sodas are
     dishes of the menu and can be ordered below. A search for a drink finds them too. */
  const BAR = [
    ['Beer', 7, ['Corona', 'Taj Mahal', 'Stella Artois', 'Modelo', 'Heineken']],
    ['Wine', 8, ['Pinot Grigio', 'Chardonnay', 'Moscato', 'Rosé', 'Cabernet Sauvignon', 'Merlot']],
    ['Spirits', 12, ['Jameson', 'Tito’s', 'Grey Goose', 'Jose Cuervo', 'Jack Daniel’s']],
    ['Spirits', 15, ['Hennessy', 'Casamigos', 'Teremana', 'Black Label', 'Chivas']]
  ];
  function drinkMenu() {
    const page = $('#bookMenuPage');
    if (!page) return;
    const plain = text => text.toLowerCase().normalize('NFD').replace(/[^a-z0-9 ]/g, '');
    const list = (groups, title) => `<section class="bar-card" aria-label="${title}">
      <div class="bar-top"><h4>${title}</h4><p>Served at the Palace, to guests 21 and over</p></div>
      <div class="bar-lists">${groups.map(([name, price, drinks]) => `<div><h5>${name} <b>$${price}</b></h5><ul>${drinks.map(drink => `<li>${drink}</li>`).join('')}</ul></div>`).join('')}</div></section>`;
    const matching = query => BAR.map(([name, price, drinks]) => [name, price,
      plain(name).startsWith(query.replace(/s$/, '')) || /^(alcohol|drinks?|bar)$/.test(query) ? drinks : drinks.filter(drink => plain(drink).includes(query))])
      .filter(([, , drinks]) => drinks.length);
    const paint = () => {
      const body = $('.bk-k', page), query = plain($('#bookSearch')?.value.trim() || '');
      if (!body || $('.bar-card', body)) return;
      const link = $('.bk-link[href*="drink-menu"]', body), heading = $('.bk-heading', body);
      if (link) {
        const note = link.previousElementSibling;
        if (note?.matches('.bk-note')) note.hidden = true;
        link.hidden = true;
        link.insertAdjacentHTML('afterend', list(BAR, 'Beer, wine and spirits') + '<h4 class="bar-next">Chai, lassi and sodas</h4>');
      } else if (query.length > 2 && heading) {
        const found = matching(query), empty = $('.mn-empty', body);
        if (!found.length) return;
        heading.insertAdjacentHTML('afterend', list(found, 'From the bar'));
        if (empty) empty.hidden = true;
      }
    };
    new MutationObserver(paint).observe(page, { childList: true });
    paint();
    // Every link to the old drink menu opens this one instead
    document.addEventListener('click', event => {
      const link = event.target.closest?.('a[href*="royalindiany.com/drink-menu"]');
      if (!link || event.metaKey || event.ctrlKey) return;
      link.dataset.openMenu = '';
      link.dataset.cat = 'bar';
    }, true);
  }
  addEventListener('load', drinkMenu);
  if (!onHome) { head(); body(); }
  return { head, body };
})();
