/* The homepage header and its dialogs are also used on service pages. */

const restaurantIcon = id => `<svg class="ico nav-ico" aria-hidden="true"><use href="#i-${id}"/></svg>`;
const restaurantNavIcon = name => restaurantIcon('nav-' + name);
/* In main headings the Palace's name is written the way the logo writes it. Takes text that is already escaped. */
window.palaceScript = text => text.replace(/\b(?:India )?Palace\b/, '<span class="palace-script">$&</span>');

/* The site drawer groups destinations under expandable branches. */
window.restaurantSiteMenu = ({ servicePage = '' } = {}) => {
  const R = window.Restaurant;
  const at = view => servicePage === view ? ' aria-current="page"' : '';
  const page = (view, label, icon, attrs = '') => `<li><a href="restaurant.html?view=${view}"${at(view)} ${attrs}>${restaurantIcon(icon)}${label}</a></li>`;
  const pass = 'data-rpx-pass', branch = R.branch || {};
  const group = (label, icon, items) => `<details>
      <summary>${restaurantIcon(icon)}<span>${label}</span><svg class="ico site-menu-chevron" aria-hidden="true" viewBox="0 0 16 16"><path d="m3 6 5 5 5-5"/></svg></summary>
      <ul>${items}</ul></details>`;
  return `<nav class="site-menu" aria-label="Main navigation">
    <a class="site-menu-full" href="restaurant.html?view=menu"${servicePage ? at('menu') : ' data-open-menu aria-haspopup="dialog" aria-controls="bookStage" aria-expanded="false"'} ${pass}>${restaurantNavIcon('menu')}<span>Open the full menu</span>${restaurantIcon('arrow')}</a>
    <div class="site-menu-tree">
      ${group('Dine', 'nav-reservations', `
        ${page('reservations', 'Reserve a table', 'nav-reservations')}${branch.orderUrl ? `
        <li><a href="${branch.orderUrl}" data-order-link ${pass}>${restaurantIcon('delivery')}Order online</a></li>` : ''}${R.data.drinks ? `
        <li><a href="${R.data.drinks}" target="_blank" rel="noopener" ${pass}>${restaurantNavIcon('drinks')}Drink Menu</a></li>` : ''}
      `)}
      ${group('Celebrate', 'nav-celebrate', `
        ${page('celebrate', 'Build your celebration', 'nav-celebrate', pass)}
        ${page('banquets', 'Banquets &amp; Events', 'nav-banquets')}
        ${page('ballroom', 'Ballroom Packages', 'nav-ballroom', pass)}
        ${page('decor', 'Décor Packages', 'nav-decor', pass)}
        ${page('catering', 'Catering', 'nav-catering')}
        ${page('my-events', 'My Royal Events', 'nav-my-events', pass)}
      `)}
      ${group('Offers &amp; events', 'nav-offers', `
        ${page('offers', 'Offers', 'nav-offers')}
        <li><a href="${servicePage ? 'restaurant.html?view=offers#offers-combos' : '#combo-meals'}" ${pass}>${restaurantNavIcon('combos')}Combo Meals</a></li>
        ${page('events', 'Events', 'nav-events')}
        ${page('rewards', 'Rewards', 'nav-rewards')}
        ${page('gift-cards', 'Gift Cards', 'nav-gift-cards')}
      `)}
      ${group('Visit', 'pin', `
        ${page('contact', 'Contact us', 'phone')}
        ${page('locations', 'Find a location', 'pin')}
        ${page('help', 'Restaurant help', 'nav-help')}
        ${page('about', 'Our story', 'nav-story')}
        <li><a href="${branch.careersUrl || R.data.careers}" target="_blank" rel="noopener" ${pass}>${restaurantNavIcon('careers')}Careers</a></li>
      `)}
    </div>
  </nav>`;
};

window.mountRestaurantHeader = (header, { servicePage = '', home = '#top', links = 'standard', row = '' } = {}) => {
  // links: 'full' lists offers, events, rewards and gift cards separately.
  // row: 'one' sets location, hours, ordering, sign in, bag and reservation beside the logo, with no bar above.
  const full = links === 'full', one = full && row === 'one';
  const at = view => servicePage === view ? ' aria-current="page"' : '';
  const perks = [...(one ? [] : [['events', 'Events']]), ['rewards', 'Rewards'], ['gift-cards', 'Gift Cards']];
  const icon = restaurantNavIcon;
  const navLabel = (view, label) => `${icon(view)}<span>${label}</span>`;
  const perkLinks = perks.map(([view, label]) => `<a href="restaurant.html?view=${view}"${at(view)}>${navLabel(view, label)}</a>`).join('');
  const account = `<details class="hdr-account" id="customerAccount">
        <summary class="hdr-signin"><svg class="ico" aria-hidden="true"><use href="#i-user"/></svg><span class="signin-label" id="customerAccountLabel">Sign In / Join</span></summary>
        <div class="account-menu" id="customerAccountMenu"></div>
      </details>`;
  const homeLabel = document.body.classList.contains('n3')
    ? `<span class="hdr-home-label">${icon('home')}<span>Home</span></span>` : '';
  const logo = `<a class="logo" href="${home}" aria-label="Royal India Palace home"${servicePage ? '' : ' aria-current="page"'}>
    <img class="brand-mark header-mark" src="resimages/rip/logo.webp" width="1400" height="1008" alt="">${homeLabel}</a>`;
  // Pages with the new menu carry the Palace's carry-out bag. The older previews keep the plain one.
  const carryOut = document.querySelector('link[href^="palace-menu.css"]') ? 'i-takeout' : 'i-bag';
  const bag = '<a class="bag" href="restaurant.html?view=bag" data-bag-link data-rpx-pass aria-label="Review your order" aria-haspopup="dialog" aria-controls="bagDrawer"><svg class="ico" aria-hidden="true"><use href="#' + carryOut + '"/></svg><span class="bag-label">Your Order</span><i id="bagCount">0</i></a>';
  const menuLink = servicePage
    ? `<a href="${servicePage === 'menu' ? 'restaurant.html?view=menu' : home + '#menu-book'}"${at('menu')}>${navLabel('menu', 'Explore Menu')}</a>`
    : `<button type="button" data-open-menu aria-haspopup="dialog" aria-controls="bookStage" aria-expanded="false">${navLabel('menu', 'Explore Menu')}</button>`;
  const signatures = `<a href="${servicePage ? home : ''}#signature" id="signatureNav" data-rpx-pass>${navLabel('signatures', 'Signatures')}</a>`;
  const catering = `<a href="restaurant.html?view=catering"${at('catering')}>${navLabel('catering', 'Catering')}</a>`;
  const floatingReserve = one && document.body.classList.contains('n3');
  const reservationPage = document.documentElement.classList.contains('final') ? 'final-pages.html' : 'new3-pages.html';
  const reservationUrl = floatingReserve ? reservationPage + '?view=reservations' + (window.Restaurant.preview ? '&amp;preview=1' : '') : 'restaurant.html?view=reservations';
  const reserve = `<a class="${floatingReserve ? 'table-card' : 'hdr-reserve'}" href="${reservationUrl}"${at('reservations')}${floatingReserve ? ' data-rpx-pass' : ''}>${icon('reservations')}<span>Reserve a table</span></a>`;
  const offersLink = `<a href="restaurant.html?view=offers" class="hdr-offers"${at('offers')}${servicePage ? '' : ' data-home-offers'}>${navLabel('offers', 'Offers')}</a>`;
  const eventsLink = `<a href="restaurant.html?view=events"${at('events')}>${navLabel('events', 'Events')}</a>`;
  const fullNav = `<nav class="platform-nav" aria-label="Explore the restaurant">
      <div class="nav-half">${signatures}${catering}<a href="restaurant.html?view=banquets"${at('banquets')}>${navLabel('banquets', 'Banquets')}</a></div>
      <div class="nav-half">
        <details class="hdr-offer-group">
          <summary>${navLabel('offers', 'Offers &amp; Events')}<svg class="ico hdr-offer-chevron" viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg></summary>
          <div class="hdr-offer-links">${offersLink}${eventsLink}</div>
        </details>${perkLinks}
      </div>
    </nav>`;
  const status = '<span class="rp-status" id="utilityBranchStatus"><strong>Hours unavailable</strong> <span></span></span>';
  const burger = `<button class="burger" id="menuBtn" type="button" aria-label="Open menu" aria-expanded="false" aria-controls="drawer"><span class="burger-icon" aria-hidden="true"></span><span class="burger-label">Menu</span>${one ? '' : '<svg class="ico hdr-inline-icon" aria-hidden="true" viewBox="0 0 16 16"><path d="m3 6 5 5 5-5"/></svg>'}</button>`;
  const order = `<button type="button" class="hdr-order" id="orderOnline" aria-label="Order online" aria-haspopup="dialog" aria-controls="orderDialog"><svg class="ico" aria-hidden="true"><use href="#i-${one ? 'delivery' : 'bag'}"/></svg><span>Order<span class="hdr-order-more"> online</span></span></button>`;
  const layoutChoice = `<details class="hdr-layout-picker">
          <summary aria-label="Choose header design" title="Choose header design"><svg class="ico" aria-hidden="true"><use href="#i-header-layout"/></svg><span>${one ? 'Header layout' : 'Layout'}</span></summary>
          <div class="hdr-layout-options" role="group" aria-label="Header design">
            <button type="button" data-header-choice="classic"><span class="hdr-layout-thumbnail" aria-hidden="true"><i></i><i></i></span><span>Classic centered</span></button>
            <button type="button" data-header-choice="inline"><span class="hdr-layout-thumbnail" aria-hidden="true"><i></i><i></i></span><span>Left-aligned</span></button>
          </div>
        </details>`;
  header.dataset.links = links;
  if (one) header.dataset.row = row;
  header.innerHTML = `
  <p class="platform-announcement" id="branchAnnouncement" hidden></p>
  ${one ? `<div class="hdr-in">
    <div class="hdr-l">
      ${burger}
      <button type="button" class="hdr-loc" id="locationNav" aria-haspopup="dialog" aria-controls="locationPanel" aria-expanded="false"><svg class="ico" aria-hidden="true"><use href="#i-pin"/></svg><span>Our location</span></button>
      ${status}
    </div>
    ${logo}
    ${fullNav}
    <div class="hdr-r">${order}${account}${bag}${floatingReserve ? '' : reserve}</div>
  </div>` : `<div class="utility-bar">
    <div class="utility-inner">
      <div class="utility-branch">
        <button type="button" class="hdr-loc" id="locationNav" aria-haspopup="dialog" aria-controls="locationPanel" aria-expanded="false"><svg class="ico" aria-hidden="true"><use href="#i-pin"/></svg><span class="utility-location">Find us</span><svg class="ico utility-chevron" aria-hidden="true" viewBox="0 0 16 16"><path d="m3 6 5 5 5-5"/></svg></button>
        ${status}
      </div>
      <nav class="utility-actions" aria-label="Ordering and header layout">
        ${order}
        ${full ? account : ''}
        ${layoutChoice}
      </nav>
    </div>
  </div>
  <div class="hdr-linear">
    <div class="hdr-linear-start"></div>
    <div class="hdr-linear-actions"></div>
  </div>
  <div class="hdr-in">
    ${burger}
    ${logo}
    ${full ? fullNav : ''}
    <div class="hdr-r">
      ${full ? reserve : account}
      ${bag}
    </div>
  </div>`}
  ${full ? '' : `<nav class="platform-nav" aria-label="Explore the restaurant">
    ${menuLink}
    ${signatures}
    ${catering}
    <a href="restaurant.html?view=offers" class="hdr-offers"${at('offers')}${servicePage ? '' : ' data-home-offers'}>${icon('offers')}<span>Events &amp; offers</span></a>
    ${reserve}
  </nav>`}`;
  header.insertAdjacentHTML('afterend', `
<dialog class="loc-panel" id="locationPanel" aria-labelledby="locationTitle">
  <div class="loc-shell">
    <header class="loc-dialog-head">
      <div><h2 id="locationTitle">Our locations</h2><p class="loc-lead">Find a Royal India Palace near you</p></div>
      <form method="dialog"><button class="loc-close" type="submit" aria-label="Close locations" autofocus><svg class="ico" aria-hidden="true"><use href="#i-x"/></svg></button></form>
    </header>
    <div class="loc-content" id="locationContent">
      <div class="loc-chooser">
        <ul class="loc-list" id="locationList" aria-label="Choose a branch to preview"></ul>
        <a class="loc-all" href="restaurant.html?view=locations">View all locations <svg class="ico" aria-hidden="true"><use href="#i-arrow"/></svg></a>
      </div>
      <div class="loc-preview" id="locationPreview" role="region" aria-label="Branch details" tabindex="-1"></div>
    </div>
  </div>
</dialog>
<dialog class="rp-dialog order-dialog" id="orderDialog" aria-labelledby="orderTitle" aria-describedby="orderDescription">
  <div class="order-dialog-inner">
    <button type="button" class="order-close" data-close-order aria-label="Close ordering" autofocus><svg class="ico" aria-hidden="true"><use href="#i-x"/></svg></button>
    <h2 id="orderTitle">How would you like to order?</h2>
    <p id="orderDescription">Choose your preferred ordering method.</p>
    <form id="orderForm">
      <fieldset class="order-methods"><legend class="sr-only">Ordering method</legend><div id="orderMethods"></div></fieldset>
      <div id="orderDetails"></div>
      <p id="orderNotice" class="order-note" aria-live="polite"></p>
      <button class="rp-btn rp-primary order-continue" id="orderContinue" type="submit" disabled>Continue</button>
    </form>
  </div>
</dialog>
<dialog class="rp-dialog order-dialog" id="trackingDialog" aria-labelledby="trackingTitle">
  <div class="order-dialog-inner">
    <button type="button" class="order-close" data-close-order aria-label="Close account information" autofocus><svg class="ico" aria-hidden="true"><use href="#i-x"/></svg></button>
    <h2 id="trackingTitle">Track Order</h2>
    <p id="trackingDescription"></p>
    <div class="rp-actions" id="trackingActions"></div>
  </div>
</dialog>${servicePage ? `
<dialog class="loc-panel site-menu-dialog" id="drawer" aria-label="Site menu">
  <div class="site-menu-top">${document.body.classList.contains('n3')
    ? '<img class="brand-mark header-mark" src="resimages/rip/logo.webp" width="1400" height="1008" alt="Royal India Palace">'
    : '<span>Royal India Palace</span>'}
    <form method="dialog"><button class="site-menu-close" type="submit" aria-label="Close menu" autofocus><svg class="ico" aria-hidden="true"><use href="#i-x"/></svg></button></form>
  </div>
  ${restaurantSiteMenu({ servicePage })}
  <div class="site-menu-foot"><a href="tel:${window.Restaurant.branch?.phone || ''}">${window.Restaurant.branch?.phoneLabel || ''}</a><button id="serviceTheme" type="button">Theme</button></div>
</dialog>` : ''}`);
  const offerGroup = header.querySelector('.hdr-offer-group');
  if (offerGroup) {
    const summary = offerGroup.querySelector('summary');
    document.addEventListener('click', event => {
      if (!offerGroup.contains(event.target) || event.target.closest('.hdr-offer-links a')) offerGroup.open = false;
    });
    offerGroup.addEventListener('keydown', event => {
      if (event.key !== 'Escape' || !offerGroup.open) return;
      event.stopPropagation();
      offerGroup.open = false;
      summary.focus();
    });
  }
  if (floatingReserve) header.insertAdjacentHTML('afterend', reserve);
  header.insertAdjacentHTML('beforebegin', `
<svg width="0" height="0" style="position:absolute" aria-hidden="true">
  <filter id="wordmark-contrast" color-interpolation-filters="sRGB">
    <feComponentTransfer>
      <feFuncR type="linear" slope="1.38" intercept="-.28"/>
      <feFuncG type="linear" slope="1.38" intercept="-.28"/>
      <feFuncB type="linear" slope="1.38" intercept="-.28"/>
    </feComponentTransfer>
  </filter>
  <filter id="brand-ink" color-interpolation-filters="sRGB">
    <feColorMatrix type="luminanceToAlpha" result="logo-alpha"/>
    <feFlood style="flood-color:var(--logo-gold)"/>
    <feComposite in2="logo-alpha" operator="in"/>
  </filter>
  <filter id="header-gold" color-interpolation-filters="sRGB">
    <feColorMatrix type="luminanceToAlpha" result="header-logo-alpha"/>
    <feFlood flood-color="#f4d18a"/>
    <feComposite in2="header-logo-alpha" operator="in"/>
  </filter>
  <linearGradient id="crown-light" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffcf5e" stop-opacity=".62"/><stop offset="1" stop-color="#ffcf5e" stop-opacity="0"/></linearGradient>
  <symbol id="i-crown" viewBox="0 0 48 40"><path fill="currentColor" fill-rule="evenodd" d="M8.6 28.6C7.8 22.8 6 17.4 3.6 13C6 16.8 8.6 19.2 11.6 19.8C13 16.4 13.3 12.2 13 8C14.2 12.6 16 16.6 19 18C21.6 14.6 23.4 10 24 4.6C24.6 10 26.4 14.6 29 18C32 16.6 33.8 12.6 35 8C34.7 12.2 35 16.4 36.4 19.8C39.4 19.2 42 16.8 44.4 13C42 17.4 40.2 22.8 39.4 28.6Q24 32.6 8.6 28.6ZM15.2 22.4L16.9 25L15.2 27.6L13.5 25ZM32.8 22.4L34.5 25L32.8 27.6L31.1 25ZM8.9 30.9Q24 34.9 39.1 30.9L38.6 35.8Q24 39.8 9.4 35.8ZM13.45 34.3a0.95 0.95 0 1 0 1.9 0a0.95 0.95 0 1 0 -1.9 0zM18.25 35.1a0.95 0.95 0 1 0 1.9 0a0.95 0.95 0 1 0 -1.9 0zM23.05 35.4a0.95 0.95 0 1 0 1.9 0a0.95 0.95 0 1 0 -1.9 0zM27.85 35.1a0.95 0.95 0 1 0 1.9 0a0.95 0.95 0 1 0 -1.9 0zM32.65 34.3a0.95 0.95 0 1 0 1.9 0a0.95 0.95 0 1 0 -1.9 0z"/><path fill="currentColor" d="M1.8 11.8a1.8 1.8 0 1 0 3.6 0a1.8 1.8 0 1 0 -3.6 0zM11.1 6.6a1.9 1.9 0 1 0 3.8 0a1.9 1.9 0 1 0 -3.8 0zM21.6 3.2a2.4 2.4 0 1 0 4.8 0a2.4 2.4 0 1 0 -4.8 0zM33.1 6.6a1.9 1.9 0 1 0 3.8 0a1.9 1.9 0 1 0 -3.8 0zM42.6 11.8a1.8 1.8 0 1 0 3.6 0a1.8 1.8 0 1 0 -3.6 0z"/><path fill="url(#crown-light)" fill-rule="evenodd" d="M8.6 28.6C7.8 22.8 6 17.4 3.6 13C6 16.8 8.6 19.2 11.6 19.8C13 16.4 13.3 12.2 13 8C14.2 12.6 16 16.6 19 18C21.6 14.6 23.4 10 24 4.6C24.6 10 26.4 14.6 29 18C32 16.6 33.8 12.6 35 8C34.7 12.2 35 16.4 36.4 19.8C39.4 19.2 42 16.8 44.4 13C42 17.4 40.2 22.8 39.4 28.6Q24 32.6 8.6 28.6ZM15.2 22.4L16.9 25L15.2 27.6L13.5 25ZM32.8 22.4L34.5 25L32.8 27.6L31.1 25ZM8.9 30.9Q24 34.9 39.1 30.9L38.6 35.8Q24 39.8 9.4 35.8ZM13.45 34.3a0.95 0.95 0 1 0 1.9 0a0.95 0.95 0 1 0 -1.9 0zM18.25 35.1a0.95 0.95 0 1 0 1.9 0a0.95 0.95 0 1 0 -1.9 0zM23.05 35.4a0.95 0.95 0 1 0 1.9 0a0.95 0.95 0 1 0 -1.9 0zM27.85 35.1a0.95 0.95 0 1 0 1.9 0a0.95 0.95 0 1 0 -1.9 0zM32.65 34.3a0.95 0.95 0 1 0 1.9 0a0.95 0.95 0 1 0 -1.9 0z"/><path fill="url(#crown-light)" d="M1.8 11.8a1.8 1.8 0 1 0 3.6 0a1.8 1.8 0 1 0 -3.6 0zM11.1 6.6a1.9 1.9 0 1 0 3.8 0a1.9 1.9 0 1 0 -3.8 0zM21.6 3.2a2.4 2.4 0 1 0 4.8 0a2.4 2.4 0 1 0 -4.8 0zM33.1 6.6a1.9 1.9 0 1 0 3.8 0a1.9 1.9 0 1 0 -3.8 0zM42.6 11.8a1.8 1.8 0 1 0 3.6 0a1.8 1.8 0 1 0 -3.6 0z"/><path fill="#a8143f" d="M24 18.6L27 23.4L24 28.2L21 23.4Z"/></symbol>
  <symbol id="i-takeout" viewBox="0 0 24 24"><path d="M5.100 8.300 6.500 7l1.400 1.300L9.250 7l1.400 1.300L12 7l1.400 1.300L14.750 7l1.400 1.300L17.500 7l1.400 1.300-.9 13.200H6z"/><path d="M9 5.900V5a3 3 0 0 1 6 0v.9"/><path d="M8.500 17.300h7M9.300 15.500a2.700 2.700 0 0 1 5.400 0zM12 12.800v-.9"/></symbol>
  <symbol id="i-chili" viewBox="0 0 16 16"><path fill="#c8321f" d="M2.600 13.300c4.600.3 7.700-1.700 8.500-6.200.2-1.400 3.600-1.500 3.700.1.300 5.300-5.200 9.200-12 7.200-.7-.2-.7-1.100-.2-1.100z"/><path fill="none" stroke="#3d7a4e" stroke-width="1.500" stroke-linecap="round" d="M12.900 5.500c0-1.700.5-2.900 1.700-3.600"/></symbol>
  <symbol id="i-alert" viewBox="0 0 24 24"><path d="M12 4 3 19.500h18zM12 10v4.600M12 17v.1"/></symbol>
  <symbol id="i-bag" viewBox="0 0 24 24"><path d="M5.2 8.5h13.6l-1 11.5H6.2z"/><path d="M9 8.5V7a3 3 0 0 1 6 0v1.5"/></symbol>
  <symbol id="i-arrow" viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6"/></symbol>
  <symbol id="i-check" viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></symbol>
  <symbol id="i-x" viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></symbol>
  <symbol id="i-pin" viewBox="0 0 24 24"><path d="M12 21s7-6.2 7-11.2A7 7 0 1 0 5 9.8C5 14.8 12 21 12 21z"/><circle cx="12" cy="9.8" r="2.2"/></symbol>
  <symbol id="i-clock" viewBox="0 0 24 24"><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/></symbol>
  <symbol id="i-phone" viewBox="0 0 24 24"><path d="M8.2 4.8h2.4l1.2 3-1.6 1a12 12 0 0 0 5 5l1-1.6 3 1.2v2.4A1.8 1.8 0 0 1 17.4 18 14 14 0 0 1 6 6.6a1.8 1.8 0 0 1 2.2-1.8z"/></symbol>
  <symbol id="i-email" viewBox="0 0 24 24"><rect x="3" y="5.5" width="18" height="13" rx="2"/><path d="m4 7 8 6 8-6"/></symbol>
  <symbol id="i-user" viewBox="0 0 24 24"><circle cx="12" cy="7.5" r="3.5"/><path d="M5 20v-1.5a5.5 5.5 0 0 1 5.5-5.5h3a5.5 5.5 0 0 1 5.5 5.5V20"/></symbol>
  <symbol id="i-delivery" viewBox="0 0 24 24"><circle cx="5.5" cy="17.5" r="2.5"/><circle cx="19" cy="17.5" r="2.5"/><path d="M8 17.5h5.5l3-6-1.5-6h3M16.5 11.5h2l2 3.5M3 15l2-4h5l1 6.5M3.5 7H9v4H3.5z"/></symbol>
  <symbol id="i-header-layout" viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 10h18m-12 0v9"/></symbol>
  <symbol id="i-nav-menu" viewBox="0 0 24 24"><path d="M12 6a7 7 0 0 0-9-1v14a7 7 0 0 1 9 1 7 7 0 0 1 9-1V5a7 7 0 0 0-9 1v14M6 9l3 1m-3 3 3 1m6-4 3-1m-3 5 3-1"/></symbol>
  <symbol id="i-nav-home" viewBox="0 0 24 24"><path d="M3 11.5 12 4l9 7.5M5.5 10v9.5h13V10M10 19.5V15h4v4.5"/></symbol>
  <symbol id="i-nav-signatures" viewBox="0 0 24 24"><path d="m12 3 2.7 5.5 6.1.9-4.4 4.3 1 6.1-5.4-2.9-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/></symbol>
  <symbol id="i-nav-catering" viewBox="0 0 24 24"><path d="M3 17h18M5 17v-2a7 7 0 0 1 14 0v2M12 8V5m-1.5 0h3M5 21h14"/></symbol>
  <symbol id="i-nav-banquets" viewBox="0 0 24 24"><path d="m4 4 7 2-1.5 5a3.6 3.6 0 0 1-7-2zm16 0-7 2 1.5 5a3.6 3.6 0 0 0 7-2zM6 13.5l-2 6m-2-.6 4 1.2m12-6.6 2 6m-2 .6 4-1.2"/></symbol>
  <symbol id="i-nav-offers" viewBox="0 0 24 24"><path d="M3 4h8l10 10-7 7L3 10z"/><circle cx="7.5" cy="8" r="1"/></symbol>
  <symbol id="i-nav-events" viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4m10-4v4M3 10h18m-14 5h2m3 0h2m3 0h1m-11 3h2m3 0h2"/></symbol>
  <symbol id="i-nav-rewards" viewBox="0 0 24 24"><circle cx="12" cy="9" r="5.5"/><path d="m8.5 13.3-2 7 5.5-2.6 5.5 2.6-2-7M10 9l1.2 1.2L14 7.5"/></symbol>
  <symbol id="i-nav-gift-cards" viewBox="0 0 24 24"><rect x="3" y="7" width="18" height="13" rx="2"/><path d="M3 12h18M12 7v13m0-13H9a2 2 0 1 1 2-2c0 1 1 2 1 2Zm0 0h3a2 2 0 1 0-2-2c0 1-1 2-1 2Z"/></symbol>
  <symbol id="i-nav-reservations" viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4m10-4v4M3 10h18m-12 6 2 2 4-4"/></symbol>
  <symbol id="i-nav-celebrate" viewBox="0 0 24 24"><path d="M3 20.5h18M5 20.5V13h14v7.5M5 16.2c1.2 1.3 2.3 1.3 3.5 0 1.2 1.3 2.3 1.3 3.5 0 1.2 1.3 2.3 1.3 3.5 0 1.2 1.3 2.3 1.3 3.5 0M12 13V9m0-2.2c-1.5-1.3-.6-2.5 0-3.8.6 1.3 1.5 2.5 0 3.8Z"/></symbol>
  <symbol id="i-nav-ballroom" viewBox="0 0 24 24"><path d="M12 3v17.5M10 20.5h4M2.8 10.5h4m10.4 0h4M4.8 10.5c0 4.2 3 6 7.2 6s7.2-1.8 7.2-6M4.8 7.8V6m14.4 1.8V6"/></symbol>
  <symbol id="i-nav-decor" viewBox="0 0 24 24"><path d="M12 13c-3.3 0-5-2-5-5V4l2.7 2L12 3l2.3 3L17 4v4c0 3-1.7 5-5 5Zm0 0v8c-.5-2.8-2.5-4.2-5.5-4.2M12 21c.5-2.8 2.5-4.2 5.5-4.200"/></symbol>
  <symbol id="i-nav-my-events" viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4m10-4v4M3 10h18m-9 2.2 1 2 2.2.3-1.6 1.5.4 2.2-2-1-2 1 .4-2.2-1.6-1.5 2.2-.3z"/></symbol>
  <symbol id="i-nav-combos" viewBox="0 0 24 24"><circle cx="8.5" cy="14" r="6.5"/><circle cx="8.5" cy="14" r="3"/><path d="M17 7h5l-.8 13.5h-3.4zM17.3 11h4.4M19.5 7l1-4"/></symbol>
  <symbol id="i-nav-drinks" viewBox="0 0 24 24"><path d="M4 4h16l-8 9zM6.7 7h10.6M12 13v7.5M8 20.5h8"/></symbol>
  <symbol id="i-nav-help" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M9.3 9.5a2.7 2.7 0 1 1 4 2.4c-.9.5-1.3 1-1.3 1.9m0 2.9v.2"/></symbol>
  <symbol id="i-nav-story" viewBox="0 0 24 24"><path d="m4.8 15.5-1.8-8.5 5 3.5 4-5.5 4 5.5 5-3.5-1.8 8.5zM5 19h14"/></symbol>
  <symbol id="i-nav-careers" viewBox="0 0 24 24"><rect x="3" y="7.5" width="18" height="12.5" rx="2"/><path d="M9 7.5V6a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v1.5M3 12.5h18m-9-1v2"/></symbol>
</svg>`);

  const storageKey = 'royal-india-header-layout';
  let picker = header.querySelector('.hdr-layout-picker');
  if (one) {
    // The header keeps its space for guests. Its layout choice sits at the foot of the site menu.
    const slot = document.createElement('template');
    slot.innerHTML = layoutChoice;
    picker = slot.content.firstElementChild;
    const settle = () => document.querySelector('#drawer .site-menu-foot')?.append(picker);
    if (document.querySelector('#drawer')) settle(); else document.addEventListener('DOMContentLoaded', settle, { once: true });
  }
  const trigger = picker.querySelector('summary');
  const buttons = [...picker.querySelectorAll('[data-header-choice]')];
  const start = header.querySelector('.hdr-linear-start');
  const actions = header.querySelector('.hdr-linear-actions');
  const positions = one ? [] : [
    ['.logo', start], ['#menuBtn', start], ['.utility-branch', actions],
    ['#customerAccount', actions], ...(full ? [] : [['.hdr-offers', actions]]),
    ['#orderOnline', actions], ...(full ? [['.hdr-reserve', actions]] : []), ['.bag', actions], ['.hdr-layout-picker', actions]
  ].map(([selector, target]) => {
    const element = header.querySelector(selector);
    const original = document.createComment(selector);
    element.before(original);
    return { element, original, target };
  });
  function setLayout(value) {
    const layout = value === 'inline' ? 'inline' : 'classic';
    // One row only moves the logo, so it needs a name of its own and none of the older layout's rules.
    const key = one ? 'align' : 'layout';
    if (header.dataset[key] === layout) return;
    for (const { element, original, target } of positions) {
      if (layout === 'inline') target.append(element);
      else original.after(element);
    }
    header.dataset[key] = layout;
    buttons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.headerChoice === layout)));
  }
  let saved;
  try { saved = localStorage.getItem(storageKey); } catch { /* The layout can still change for this page. */ }
  setLayout(saved);
  picker.addEventListener('click', event => {
    const button = event.target.closest('[data-header-choice]');
    if (!button) return;
    picker.open = false;
    setLayout(button.dataset.headerChoice);
    try { localStorage.setItem(storageKey, button.dataset.headerChoice); } catch { /* Keep the current selection in this page. */ }
    trigger.focus({ preventScroll: true });
  });
  picker.addEventListener('keydown', event => {
    if (event.key !== 'Escape' || !picker.open) return;
    event.stopPropagation();
    picker.open = false;
    trigger.focus({ preventScroll: true });
  });
  document.addEventListener('click', event => {
    if (picker.open && !picker.contains(event.target)) picker.open = false;
  });
};
