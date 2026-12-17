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
  function wholeFooter() {
    const R = window.Restaurant || {}, branch = R.branch || {}, data = R.data || {};
    const away = 'target="_blank" rel="noopener" data-rpx-pass', hours = [...($('#utilityBranchStatus')?.children || [])].at(-1)?.textContent.trim();
    const page = (view, words) => `<li><a href="restaurant.html?view=${view}" data-rpx-pass>${words}</a></li>`, spot = (id, words) => `<li><a href="index.html#${id}" data-rpx-pass>${words}</a></li>`;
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
        <section class="fo-letters"><h2>Letters from the kitchen</h2><p>News of menus, special offers, and events.</p><a class="fo-way" href="index.html#newsletter" data-rpx-pass>Sign up for the newsletter ${icon('arrow')}</a></section>
      </div>
      <div class="fo-close"><span>© 2026 Royal India Palace</span>
        <section aria-label="Find us on"><ul>${$$('.restaurant-connect .connect-social-option a').map(link => `<li><a href="${e(link.href)}" ${away}>${e(link.getAttribute('aria-label') || link.textContent.trim())}</a></li>`).join('')}</ul></section>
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
  /* ---------- Join the Palace ----------
     A small splash at the bottom right when the homepage opens: the logo first, then the dining room and the invitation.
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
  function body() {
    menu();
    const ready = () => {
      $('.restaurant-connect')?.setAttribute('data-dock-links', '');
      if (!onHome) foot(); // once the hours and the links to reach us are there
      if (onHome) splash();
      greeting();
      document.fonts?.ready.then(greeting);
      let wait;
      addEventListener('resize', () => { clearTimeout(wait); wait = setTimeout(greeting, 150); });
    };
    if (document.readyState === 'complete') ready(); else addEventListener('load', ready, { once: true });
  }
  if (!onHome) { head(); body(); }
  return { head, body };
})();
