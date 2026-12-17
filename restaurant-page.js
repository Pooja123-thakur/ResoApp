(() => {
  const R = window.Restaurant;
  const data = R.data;
  const query = new URLSearchParams(location.search);
  const current = query.get('view') || 'locations';
  const isMenu = current === 'menu';
  const main = document.querySelector('#content');
  const dialog = document.querySelector('#detailDialog');
  const header = document.querySelector('#pageHeader');
  const footer = document.querySelector('#pageFooter');
  const e = value => String(value ?? '').replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
  const href = value => {
    try {
      const url = new URL(value, location.href);
      return ['http:', 'https:', 'tel:', 'mailto:', 'file:'].includes(url.protocol) ? e(value) : '#';
    } catch { return '#'; }
  };
  const route = view => 'restaurant.html?view=' + view + (R.preview ? '&preview=1' : '');
  const homeFile = typeof window.new3 !== 'undefined' ? 'new3.html' : 'index.html';
  const home = homeFile + (R.preview ? '?preview=1' : '');
  const link = (label, url, primary = false) => url ? `<a class="rp-btn${primary ? ' rp-primary' : ''}" href="${href(url)}">${e(label)}</a>` : '';
  const image = (url, alt = '', css = '') => url ? `<img class="${css}" src="${href(url)}" alt="${e(alt)}" loading="lazy">` : '';
  const amount = value => e(R.money(value));
  const statusMarkup = branch => {
    const status = R.status(branch);
    return `<span class="rp-status" data-state="${status.state}">${e(status.label)}</span>`;
  };
  const heading = (label, title, copy = '') => `<header class="rp-lead"><span class="rp-kicker">${e(label)}</span><h1>${window.palaceScript(e(title))}</h1>${copy ? `<p>${e(copy)}</p>` : ''}</header>`;
  const empty = copy => `<p class="rp-tools">${e(copy)}</p>`;
  const options = values => values.map(value => `<option value="${e(value)}">${e(value)}</option>`).join('');
  const liveOrder = branch => link('Order online', branch?.orderUrl, true);
  const reviewMenu = () => link('Browse menu', route('menu'), true);

  function shell() {
    header.id = 'hdr';
    header.className = 'hdr';
    window.mountRestaurantHeader(header, { servicePage: current, home, links: 'full', row: 'one' });
    const drawer = document.querySelector('#drawer');
    const trigger = header.querySelector('#menuBtn');
    trigger.setAttribute('aria-haspopup', 'dialog');
    trigger.addEventListener('click', () => {
      drawer.showModal();
      trigger.setAttribute('aria-expanded', 'true');
    });
    drawer.addEventListener('click', event => {
      if (event.target === drawer) drawer.close();
    });
    drawer.addEventListener('close', () => {
      trigger.setAttribute('aria-expanded', 'false');
      if (!document.documentElement.classList.contains('book-open')) trigger.focus({ preventScroll: true });
    });
    footer.innerHTML = `<div class="rp-wrap"><nav aria-label="More about the restaurant"><a href="${route('about')}">Our story</a><a href="${route('offers')}">Offers</a><a href="${route('events')}">Events</a><a href="${route('rewards')}">Rewards</a><a href="${route('gift-cards')}">Gift Cards</a><a href="${home}#download-app">Download the app</a><a href="${home}#newsletter">Newsletter</a><a href="${route('contact')}">Contact</a><a href="${route('help')}">Help</a><a href="${route('careers')}">Careers</a><a href="${href(data.officialMenu)}">Official menu</a></nav><ul data-restaurant-social aria-label="Find us on"></ul><p>${e(R.address(R.branch))}</p></div>`;
    const theme = document.querySelector('#serviceTheme');
    const setTheme = mode => {
      document.documentElement.dataset.theme = mode;
      theme.textContent = mode === 'dark' ? 'Light mode' : 'Dark mode';
    };
    const style = { ...(R.branch?.style || data.style), ...readStyle() };
    document.documentElement.dataset.previewPalette = style.palette || 'ivory';
    setTheme(style.theme === 'dark' ? 'dark' : 'light');
    theme.addEventListener('click', () => {
      const mode = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
      try { localStorage.setItem('royal-india-ano-style', JSON.stringify({ ...readStyle(), theme: mode, daylight: true })); } catch { /* Use the current tab. */ }
      setTheme(mode);
    });
  }
  function readStyle() {
    try {
      const saved = JSON.parse(localStorage.getItem('royal-india-ano-style')) || {};
      return saved.daylight ? saved : { ...saved, theme: undefined }; // a dark choice from before the light rooms is dropped once (palace.js)
    } catch { return {}; }
  }
  new ResizeObserver(() => document.documentElement.style.setProperty('--rp-header-height', header.offsetHeight + 'px')).observe(header);

  function locationCard(branch, distance, canSelect) {
    const status = R.status(branch);
    const day = status.date;
    const weekly = R.weekday.map((name, index) => {
      const date = new Date('2000-01-02T12:00:00Z'); // A Sunday for the weekly schedule.
      date.setUTCDate(date.getUTCDate() + index);
      const list = R.intervals({ hours: branch.hours }, date.toISOString().slice(0, 10));
      return `<dt>${name}</dt><dd>${e(R.hoursLabel(list, branch.locale))}</dd>`;
    }).join('');
    const exceptions = Object.keys(branch.specialHours || {}).filter(date => !day || date >= day).sort().map(date =>
      `<dt>${e(date)}</dt><dd>${e(R.hoursLabel(R.intervals(branch, date), branch.locale))}</dd>`).join('');
    const selected = R.branchSelected && branch.id === R.branch?.id;
    return `<article class="rp-card">
      ${image(branch.image, branch.name + ' location')}<h2>${e(branch.name)}</h2><p>${e(R.address(branch))}</p>
      <p>${statusMarkup(branch)}<br>Today · ${e(status.today)}${distance == null ? '' : ' · ' + distance.toFixed(1) + ' mi away'}</p>
      <p>${(branch.services || []).map(e).join(' · ')}</p>
      ${branch.phone ? `<p><a href="tel:${e(branch.phone)}">${e(branch.phoneLabel || branch.phone)}</a></p>` : ''}
      <details><summary>Weekly and special hours</summary><dl class="rp-hours">${weekly}</dl>${exceptions ? `<dl class="rp-hours">${exceptions}</dl>` : '<p class="rp-note">Ask the restaurant about holiday hours.</p>'}</details>
      <div class="rp-actions">
        ${link('View map', R.mapUrl(branch))}${link('Directions', R.mapUrl(branch, true))}
        ${canSelect ? `<button class="rp-btn" data-select-branch="${e(branch.id)}" ${selected ? 'disabled' : ''}>${selected ? 'Selected location' : 'Select location'}</button>` : ''}
        ${liveOrder(branch)}
      </div>
    </article>`;
  }
  function locations() {
    const samples = data.sampleLocations || [];
    const focused = [...R.branches, ...samples].find(branch => branch.id === query.get('branch'));
    const hasMany = !focused && R.branches.length + samples.length > 1;
    const hasCoordinates = R.branches.some(branch => Number.isFinite(branch.latitude) && Number.isFinite(branch.longitude));
    const title = focused?.name || (hasMany ? 'Find your restaurant' : 'Visit us in ' + (R.branch?.name || data.name));
    const description = focused?.sampleHours ? '' : 'Get hours, directions, and ordering information for your location.';
    main.innerHTML = heading('Locations', title, description) +
      `<div class="rp-tools">
        ${focused ? link('View all locations', route('locations')) : ''}
        ${hasMany ? '<label>Search locations<input id="locationSearch" type="search" placeholder="City, state, ZIP, or address"></label>' : ''}
        ${!focused && hasCoordinates ? '<button class="rp-btn" id="nearby">Use my location</button>' : ''}
        ${!focused?.sampleHours ? '<button class="rp-btn" id="locationMap" aria-pressed="false">Map view</button>' : ''}
      </div><p class="rp-note" id="locationMessage" aria-live="polite"></p><div id="pageLocationList" class="rp-grid"></div>`;
    let position = null;
    let map = false;
    const search = document.querySelector('#locationSearch');
    const result = document.querySelector('#pageLocationList');
    const message = document.querySelector('#locationMessage');
    const mapButton = document.querySelector('#locationMap');
    function distance(branch) {
      if (!position || !Number.isFinite(branch.latitude) || !Number.isFinite(branch.longitude)) return null;
      const rad = n => n * Math.PI / 180;
      const a = Math.sin(rad(branch.latitude - position.latitude) / 2) ** 2 +
        Math.cos(rad(position.latitude)) * Math.cos(rad(branch.latitude)) * Math.sin(rad(branch.longitude - position.longitude) / 2) ** 2;
      return 3958.8 * 2 * Math.asin(Math.min(1, Math.sqrt(a)));
    }
    function show() {
      const words = (search?.value || '').toLowerCase().trim().split(/\s+/);
      const matchesSearch = branch => (!focused || branch.id === focused.id) && words.every(word => (branch.name + ' ' + R.address(branch)).toLowerCase().includes(word));
      const matches = R.branches.filter(matchesSearch)
        .map(branch => ({ branch, distance: distance(branch) })).sort((a,b) => (a.distance ?? Infinity) - (b.distance ?? Infinity));
      const results = matches.map(({branch, distance}) => map
        ? `<article class="rp-card"><h2>${e(branch.name)}</h2><p>${e(R.address(branch))}</p><div class="rp-actions">${link('Open on Google Maps',R.mapUrl(branch),true)}${link('Directions',R.mapUrl(branch,true))}
        <button class="rp-btn" type="button" data-load-map="${e(branch.id)}">Show map here</button>
        ${R.branches.length > 1 && branch.id !== R.branch?.id ? `<button class="rp-btn" data-select-branch="${e(branch.id)}">Select location</button>` : ''}</div></article>`
        : locationCard(branch,distance, Boolean(focused) || R.branches.length > 1));
      if (!map) results.push(...samples.filter(matchesSearch).map(branch => `<article class="rp-card">
        ${image(branch.image,'Illustrative menu photo')}<p class="rp-kicker">Demo branch</p><h2>${e(branch.name)}</h2>
        <p>${e(R.address(branch))}</p><p>${e(branch.description)}</p>
        <p><strong>Sample hours</strong><br>${e(branch.sampleHours)}</p>
        <p><strong>Example services</strong><br>${branch.services.map(e).join(' · ')}</p></article>`));
      result.innerHTML = results.join('') || empty('No locations match that search.');
    }
    mapButton?.addEventListener('click', () => {
      map = !map;
      mapButton.setAttribute('aria-pressed', String(map));
      mapButton.textContent = map ? 'List view' : 'Map view';
      message.textContent = map ? 'Map and directions are available for operating branches.' : '';
      show();
    });
    search?.addEventListener('input', show);
    document.querySelector('#nearby')?.addEventListener('click', () => {
      if (!navigator.geolocation) { message.textContent = 'Geolocation is unavailable. Search by address or ZIP.'; return; }
      navigator.geolocation.getCurrentPosition(result => { position = result.coords; message.textContent = 'Showing the closest locations first.'; show(); },
        () => { message.textContent = 'We could not access your location. Search by address or ZIP.'; }, { timeout: 7000 });
    });
    result.addEventListener('click', event => {
      const loadMap = event.target.closest('[data-load-map]');
      if (loadMap) {
        const branch = R.branches.find(item => item.id === loadMap.dataset.loadMap);
        if (!branch) return;
        const frame = document.createElement('iframe');
        frame.className = 'rp-map';
        frame.title = 'Google map for ' + branch.name;
        frame.src = R.mapEmbedUrl(branch);
        frame.referrerPolicy = 'no-referrer';
        loadMap.closest('article').append(frame);
        loadMap.disabled = true;
      }
      const button = event.target.closest('[data-select-branch]');
      if (button && R.select(button.dataset.selectBranch)) { shell(); show(); }
    });
    show();
  }

  function openDish(dish) {
    if (!dish) return;
    const category = data.categories[dish.category]?.[0] || 'Menu';
    const nutrients = Object.entries(dish.nutrition || {});
    const modifiers = dish.modifiers || [];
    dialog.dataset.style = ['left','right','center','sheet','full'].includes(data.detailStyle) ? data.detailStyle : 'sheet';
    dialog.innerHTML = `<div class="rp-actions"><button type="button" class="rp-btn" id="closeDish">Close</button><span class="rp-kicker">${e(category)}</span></div>
      <h2 id="detailTitle">${window.RestaurantMenu.title(dish)}</h2>${dish.dishPhoto ? image('resimages/' + dish.image + '.webp', dish.name, 'rp-cover') : ''}
      ${dish.description ? `<p>${e(dish.description)}</p>` : ''}
      ${R.popularity(dish) ? `<p>${e(R.popularity(dish))}</p>` : ''}
      <dl><dt><strong>Ingredients</strong></dt><dd>${dish.ingredients?.length ? e(dish.ingredients.join(', ')) : 'Full ingredients unavailable.'}</dd>
      <dt><strong>Nutrition per serving${dish.sampleNutrition ? ' (sample values)' : ''}</strong></dt><dd>${nutrients.length ? nutrients.map(([name, value]) => e(name) + ' ' + e(value)).join(' · ') : 'Nutrition information unavailable.'}</dd>
      <dt><strong>Allergens</strong></dt><dd>${window.RestaurantMenu.allergenDetails(dish)}${window.RestaurantMenu.allergenHelp(dish.name)}</dd></dl>
      ${dish.price == null ? empty('Price unavailable. Contact the restaurant for details.') : `<form class="rp-form" id="detailForm">
      ${modifiers.length ? `<fieldset><legend>Customize</legend>${modifiers.map(option => `<label class="rp-check"><input type="checkbox" name="option" value="${e(option.id)}"> ${e(option.label)} ${option.price ? '· ' + amount(option.price) : ''}</label>`).join('')}</fieldset>` : ''}
      <label>Quantity<input type="number" name="quantity" min="1" max="99" value="1" required></label>
      <button class="rp-btn rp-primary" type="submit">Add to order · <span id="detailPrice">${amount(dish.price)}</span></button>
      <p role="status" id="detailStatus"></p>${link('View order',route('bag'))}</form>`}`;
    dialog.querySelector('#closeDish').addEventListener('click', () => dialog.close());
    const form = dialog.querySelector('#detailForm');
    if (form) {
      const getSelection = () => new FormData(form).getAll('option');
      const unit = () => dish.price + modifiers.filter(option => getSelection().includes(option.id)).reduce((sum, option) => sum + option.price, 0);
      form.addEventListener('input', () => { dialog.querySelector('#detailPrice').textContent = R.money(unit() * (Number(form.elements.quantity.value) || 1)); });
      form.addEventListener('submit', event => {
        event.preventDefault();
        dialog.querySelector('#detailStatus').textContent = R.add(dish.id, Number(form.elements.quantity.value), getSelection()) ? 'Added to your order.' : 'This item could not be added.';
      });
    }
    dialog.showModal();
  }
  function menu({ showRequestedDish = true } = {}) {
    const menuItems = R.menuFor().filter(dish => !dish.sample);
    const { rail, group, mark, title, key, facts, highlights, follow, dishes, diet: dietOf, choices, narrow, active } = window.RestaurantMenu;
    const categories = [['signature', ['Signatures']], ...Object.entries(data.categories)]
      .map(([id, [name]]) => ({ id, name, all: menuItems.filter(dish => id === 'signature' ? dish.featured >= 0 : dish.category === id) }))
      .filter(category => category.all.length);
    main.className = 'sx mn-view';
    main.innerHTML = `<div class="sx-wrap">
        <header class="mn-intro"><h1>The menu</h1>
          <p>${dishes(menuItems.length)} from the Palace kitchen. Build your order here, then place it online or by phone.</p>
          ${window.RestaurantMenu.allergenHelp()}</header>
        <div class="mn-tools">
          <label>Search dishes<input type="search" id="dishSearch" autocomplete="off"></label>
          ${choices(menuItems).map(({ id, name, any, options }) => `<label>${e(name)}<select data-filter="${id}"><option value="">${e(any)}</option>${options.map(([value, label]) => `<option value="${e(value)}">${e(label)}</option>`).join('')}</select></label>`).join('')}
          ${R.branch?.menuPdf ? `<button type="button" data-take-menu aria-haspopup="dialog">Download or scan</button>` : ''}
          ${data.drinks ? `<a href="${href(data.drinks)}">Drinks menu</a>` : ''}
          ${key(['Vegetarian', 'Non-vegetarian'])}
        </div>
        <p class="rp-sr-only" id="menuCount" aria-live="polite"></p><p class="rp-sr-only" id="menuBagStatus" role="status"></p>
        <div class="mn-results mn has-rail" id="menuResults"></div>
      </div>
      <section class="combo-meals" id="menu-combos" aria-label="Combo meals"></section>`;
    window.RestaurantOffers.mountCombos(main.querySelector('#menu-combos'));
    const result = document.querySelector('#menuResults');
    const field = id => document.querySelector('#' + id);
    const rowHTML = (dish, signed) => `<li class="mn-dish">
        ${signed ? `<span class="dish-round" aria-hidden="true">${image('resimages/' + dish.image + '.webp')}</span>` : ''}
        <div class="mn-top">${signed ? '' : mark(dietOf(dish))}<h3 class="mn-name">${title(dish)}</h3><span class="mn-price">${dish.price == null ? 'Ask for price' : amount(dish.price)}</span></div>
        ${dish.description || dish.ingredients?.length ? `<p class="mn-text">${e(dish.description || dish.ingredients.join(', '))}</p>` : ''}
        <div class="mn-facts">${highlights(dish)}${facts(dish)}</div>
        <div class="mn-acts">
          <button class="${dish.price != null && dish.modifiers?.length ? 'mn-add' : 'mn-more'}" type="button" data-detail="${e(dish.id)}" aria-label="${dish.modifiers?.length ? 'Choose options for' : 'Details for'} ${e(dish.name)}">${dish.price != null && dish.modifiers?.length ? 'Choose options' : 'Details'}</button>
          ${dish.price != null && !dish.modifiers?.length ? `<button class="mn-add" type="button" data-add-menu-item="${e(dish.id)}" aria-label="Add ${e(dish.name)} to order">Add to order</button>` : ''}
        </div></li>`;
    function show() {
      const search = field('dishSearch').value.toLowerCase().trim();
      const picked = Object.fromEntries([...main.querySelectorAll('[data-filter]')].map(select => [select.dataset.filter, select.value]));
      const fits = dish => (!search || [dish.name, dish.description, data.categories[dish.category]?.[0], ...(dish.ingredients || [])].join(' ').toLowerCase().includes(search));
      const narrowed = Boolean(search || active(picked).length);
      // Signatures also sit in their own categories, so they are listed once while searching.
      const groups = categories.filter(category => !narrowed || category.id !== 'signature').map(category => {
        const items = narrow(category.all.filter(fits), picked);
        const signed = category.id === 'signature';
        return { ...category, count: items.length, css: signed ? 'mn-signed' : '', rows: items.map(dish => rowHTML(dish, signed)).join('') };
      }).filter(category => category.count);
      const total = narrow(menuItems.filter(fits), picked).length;
      field('menuCount').textContent = dishes(total);
      result.classList.toggle('has-rail', groups.length > 1);
      result.innerHTML = groups.length ? rail(groups) + `<div class="mn-groups">${groups.map(group).join('')}</div>` : '<p class="mn-empty">Nothing matches your search or filters.</p>';
    }
    main.querySelector('.mn-tools').addEventListener('input', show);
    result.addEventListener('click', event => {
      const button = event.target.closest('[data-detail],[data-add-menu-item]');
      if (!button) return;
      const dish = menuItems.find(item => item.id === (button.dataset.detail || button.dataset.addMenuItem));
      if (!dish) return;
      if (button.hasAttribute('data-detail')) { openDish(dish); return; }
      const quantity = R.quantity();
      const added = R.add(dish.id, 1) && R.quantity() > quantity;
      const total = R.quantity();
      field('menuBagStatus').textContent = added ? `${dish.name} added. Your order has ${total} ${total === 1 ? 'item' : 'items'}.` : `${dish.name} could not be added.`;
      button.textContent = added ? 'Added. Add another' : 'Add to order';
      button.classList.toggle('done', added);
      button.setAttribute('aria-label', added ? `${dish.name} added. Add another` : `Add ${dish.name} to your order`);
    });
    show();
    const reader = follow(result, { offset: () => {
      const bar = result.querySelector('.mn-rail');
      const head = getComputedStyle(header).position === 'sticky' ? header.offsetHeight : 0;
      const style = bar && getComputedStyle(bar);
      if (!style || style.borderBottomWidth === '0px') return head;
      // The photos of the row slide under the header, and the names stay.
      return Math.max(head, (parseFloat(style.top) || 0) + bar.offsetHeight);
    } });
    if (query.has('category')) requestAnimationFrame(() => reader.go(query.get('category'), { smooth: false }));
    if (showRequestedDish && query.has('dish')) openDish(menuItems.find(dish => dish.id === query.get('dish')));
  }

  function bag() {
    main.innerHTML = heading('Pickup & delivery','Your Order', 'Use this list to plan your order. It does not submit an order or transfer items to the restaurant’s checkout.') + '<div id="bagPageItems"></div>';
    window.RestaurantBag.mount(main.querySelector('#bagPageItems'));
  }

  const formField = (caption, name, type = 'text', required = false, attrs = '') =>
    `<label>${e(caption)}<input type="${type}" name="${name}" ${required ? 'required' : ''} ${attrs}></label>`;
  const inquiryNotes = label => `<label>${e(label)}<textarea maxlength="1200" name="${e(label)}"></textarea></label>`;
  function inquiry(kind) {
    if (!R.branch) return empty('Select a location first.');
    const today = R.status(R.branch).date || new Date().toISOString().slice(0,10);
    const common = `<div class="rp-cols">
      ${formField('Full name','Full name','text',true,'autocomplete="name" maxlength="100"')}
      ${formField('Phone','Phone','tel',true,'autocomplete="tel" maxlength="30"')}
      ${formField('Email','Email','email',true,'autocomplete="email" maxlength="150"')}
      ${formField('Guest count','Guest count','number',true,'min="1" max="10000"')}
      ${formField('Preferred date','Preferred date','date',true,`min="${today}"`)}
      ${formField('Preferred start time','Preferred start time','time',true)}
    </div>`;
    const contactFields = `<div class="rp-cols">
      ${formField('Full name','Full name','text',true,'autocomplete="name" maxlength="100"')}
      ${formField('Email','Email','email',true,'autocomplete="email" maxlength="150"')}
    </div>`;
    const fields = {
      Reservation: `${formField('Occasion (optional)','Occasion','text',false,'maxlength="120"')}${inquiryNotes('Accessibility and other requests')}`,
      Contact: '<label>How can we help?<textarea name="Message" maxlength="1200" required></textarea></label>'
    }[kind];
    return `<form class="rp-form" id="inquiryForm" data-kind="${e(kind)}">
      <h2>${kind === 'Reservation' ? 'Prepare a reservation request' : 'Prepare your inquiry'}</h2>
      <p class="rp-note">Location · ${e(R.branch.name)}. Review your details before contacting the restaurant.${kind !== 'Contact' ? ' Availability is confirmed directly by the restaurant.' : ''}</p>
      ${kind === 'Contact' ? contactFields : common}${fields}
      <label class="rp-check"><input type="checkbox" name="Consent" required> I agree to be contacted about this request.</label>
      <button class="rp-btn rp-primary" type="submit">Review request</button>
      <div role="status" id="formFeedback"></div>
      <div id="inquiryReview" hidden><output id="requestDetails"></output><div class="rp-actions" id="requestChoices"></div></div>
    </form>`;
  }
  function wireInquiry() {
    const form = document.querySelector('#inquiryForm');
    if (!form) return;
    const review = document.querySelector('#inquiryReview');
    const feedback = document.querySelector('#formFeedback');
    const reset = () => { review.hidden = true; feedback.textContent = ''; };
    form.addEventListener('input', reset);
    form.addEventListener('submit', event => {
      event.preventDefault();
      const kind = form.dataset.kind;
      const branch = R.branch;
      if (!branch) return;
      const details = ['Location: ' + branch.name, ...[...new FormData(form)].flatMap(([name,value]) => name === 'Consent' || !String(value).trim() ? [] : [name + ': ' + String(value).trim()])].join('\n');
      review.hidden = false;
      document.querySelector('#requestDetails').textContent = details;
      const email = kind !== 'Reservation' && branch.email ? 'mailto:' + branch.email + '?subject=' + encodeURIComponent(kind + ' request for ' + branch.name) + '&body=' + encodeURIComponent(details) : '';
      document.querySelector('#requestChoices').innerHTML = link('Open email draft',email,true) +
        link(kind === 'Reservation' ? 'Call to request a table' : 'Call the restaurant', branch.phone ? 'tel:' + branch.phone : '', !email);
      feedback.textContent = kind === 'Reservation' ? 'Your request is ready to discuss by phone. No table has been booked.'
        : 'Your request is ready to review. Nothing has been sent. Open an email draft to send it yourself.';
    });
  }

  function reservations() {
    main.innerHTML = heading('Reservations','Make time for the table','The restaurant takes reservations by phone. Prepare the details for your call.') +
      `<div class="rp-cols"><section class="rp-card">${image('resimages/rip/dining-booths.webp','Dining booths at Royal India Palace')}<h2>${e(R.branch?.name)}</h2><p>${statusMarkup(R.branch)}</p>
      ${link('Call to reserve', R.branch?.reservationUrl, true)}</section>${inquiry('Reservation')}</div>`;
    wireInquiry();
  }
  function about() {
    main.innerHTML = heading('Our story', data.name, data.description) + `<div class="rp-cols"><section class="rp-card">${image('resimages/rip/tables-mural.webp','Dining room with a mural')}<h2>Family hospitality in Queens</h2><p>${e(data.story)}</p>${reviewMenu()}</section>
    <section class="rp-card"><h2>Plan your visit</h2><p>${e(R.address(R.branch))}</p><div class="rp-actions">${link('Location details',route('locations'))}${link('Read Google reviews',data.reviewsUrl)}</div></section></div>
    ${data.chefs?.length ? `<h2>Meet our chefs</h2><div class="rp-grid">${data.chefs.map(chef=>`<article class="rp-card">${image(chef.image,chef.name)}<h3>${e(chef.name)}</h3><p>${e(chef.title)}</p><p>${e(chef.bio)}</p></article>`).join('')}</div>` : ''}`;
    const app = data.app;
    const { apple, android } = R.appLinks();
    if (apple || android) main.insertAdjacentHTML('beforeend', `<section class="rp-card"><h2>Download our app</h2>${image(app.image)}<p>${e(app.description)}</p><div class="rp-actions">${link('App Store',apple)}${link('Google Play',android)}</div></section>`);
  }
  function contact() {
    const branch = R.branch;
    const whatsapp = R.whatsappUrl(branch);
    const approved = (branch?.contacts || []).filter(item => item.public === true);
    main.innerHTML = heading('Contact', 'Talk to the restaurant') + (branch ? `<div class="rp-cols">
      ${locationCard(branch)}<section class="rp-card"><h2>How can we help?</h2>
      <div class="rp-shortcuts">${link('Call ' + (branch.phoneLabel || branch.phone),branch.phone && 'tel:' + branch.phone)}
      ${whatsapp ? `<a class="rp-btn" href="${href(whatsapp)}" target="_blank" rel="noopener noreferrer"><img class="connect-icon" src="resimages/social/whatsapp.svg" alt="" width="19" height="19">WhatsApp</a>` : '<span class="rp-btn" aria-disabled="true">WhatsApp unavailable</span>'}
      ${link('Email the restaurant',branch.email && 'mailto:' + branch.email)}
      ${approved.map(item=>link(item.label,item.number && 'tel:'+item.number)).join('')}</div>${inquiry('Contact')}</section></div>` : empty('No public contact details are configured.'));
    wireInquiry();
  }
  function help() {
    main.innerHTML = heading('Restaurant help','How can we help?','Get answers from the restaurant’s published information.') +
      `<div class="rp-cols"><section class="rp-card"><h2>Common questions</h2>
      <label>Choose a topic<select id="helpTopic">${options(['Hours','Menu and allergens','Order online','Catering','Banquets','Reservations'])}</select></label>
      <p id="helpAnswer" aria-live="polite"></p><div class="rp-actions" id="helpAction"></div></section>
      <section class="rp-card"><h2>Talk to a person</h2>${link('Contact the restaurant',route('contact'),true)}</section></div>`;
    const topic = document.querySelector('#helpTopic');
    const answers = {
      Hours: [R.status(R.branch).label,'View location','locations'],
      'Menu and allergens': ['Ask MenuAssist about ingredients and allergens listed on the menu. If you have an allergy, ask our staff to check with the chef before you order.','Browse menu','menu'],
      'Order online': ['Use the restaurant’s ordering provider to see currently available items and fulfillment.','Go to order options','bag'],
      Catering: ['Share your date, guest count and pickup or delivery preference with the catering team.','Catering','catering'],
      Banquets: ['Explore the halls and contact the venue team about capacity, packages or availability.','Banquets','banquets'],
      Reservations: ['The restaurant takes reservations by phone.','Reservation details','reservations']
    };
    function answer() {
      const [text,label,view] = answers[topic.value];
      document.querySelector('#helpAnswer').textContent = text;
      document.querySelector('#helpAction').innerHTML = link(label,route(view),true);
    }
    topic.addEventListener('change',answer);
    answer();
  }
  function careers() {
    const branches = [...R.branches].sort((a,b) => [a.state, a.city, a.name].join(' ').localeCompare([b.state, b.city, b.name].join(' ')));
    const branchesById = new Map(branches.map(branch => [branch.id, branch]));
    const jobs = (data.jobs || []).filter(job => job?.title && job.active !== false && job.enabled !== false
      && (!job.branchId || branchesById.has(job.branchId)));
    const teams = [
      { id:'kitchen', title:'Kitchen', image:'resimages/rip/dough.webp', copy:'Prepare and cook the dishes our guests come back for, from chaat to the tandoor.', match:/kitchen|culinary|chef|cook|prep/i },
      { id:'dining', title:'Dining room', image:'resimages/rip/dining-booths.webp', copy:'Welcome guests and take care of the details that make a meal feel personal.', match:/front.of.house|dining|guest|server|service|host|bartend/i },
      { id:'events', title:'Banquets & events', image:'resimages/rip/hall-gold.webp', copy:'Help set the room and serve guests at weddings, parties, and family celebrations.', match:/banquet|cater|event/i }
    ];
    const teamFor = job => teams.find(team => team.id === job.team)
      || teams.find(team => team.match.test(job.department || ''))
      || teams.find(team => team.match.test(job.title));
    function publicHiringUrl(value) {
      if (typeof value !== 'string' || !value.trim()) return '';
      try {
        const url = new URL(value, location.href);
        return ['https:', 'http:', 'mailto:'].includes(url.protocol) ? url.href : '';
      } catch { return ''; }
    }
    const portalFor = branch => publicHiringUrl(branch?.careersUrl || (branches.length === 1 ? data.careers : ''));
    const departments = [...new Set(jobs.map(job => job.department).filter(Boolean))].sort();
    const types = [...new Set(jobs.map(job => job.type).filter(Boolean))].sort();
    const showAll = branches.length !== 1 || jobs.some(job => !job.branchId);
    const geography = new Map();
    branches.forEach(branch => {
      const region = [branch.state, branch.country].filter(Boolean).join(', ') || 'Locations';
      if (!geography.has(region)) geography.set(region, []);
      geography.get(region).push(branch);
    });
    const city = branch => [branch.city, branch.state].filter(Boolean).join(', ');
    const locationOptions = (showAll ? '<option value="">All locations</option>' : '') + [...geography].map(([region, places]) =>
      `<optgroup label="${e(region)}">${places.map(branch => `<option value="${e(branch.id)}">${e([branch.name, city(branch)].filter(Boolean).join(' · '))}</option>`).join('')}</optgroup>`
    ).join('');

    main.classList.add('careers-page');
    main.innerHTML = `<section class="careers-hero" aria-labelledby="careersTitle">
      <div class="careers-hero-copy">
        <p class="rp-kicker">Careers at ${e(data.name)}</p>
        <h1 id="careersTitle">Hospitality starts <em>with you.</em></h1>
        <p>Find restaurant, kitchen, and banquet opportunities at a location that works for you.</p>
        <a class="rp-btn rp-primary careers-hero-action" href="#career-openings">Find open roles <span aria-hidden="true">↓</span></a>
      </div>
      <figure class="careers-hero-photo">
        <img src="resimages/rip/tables-mural.webp" alt="Set dining tables beneath the mural at Royal India Palace" fetchpriority="high" width="800" height="800">
        <figcaption>Richmond Hill, Queens</figcaption>
      </figure>
    </section>
    <section class="careers-openings" id="career-openings" aria-labelledby="careerSearchTitle">
      <h2 class="rp-sr-only" id="careerSearchTitle" tabindex="-1">Search open roles</h2>
      <form class="careers-search" id="careerSearch" role="search" aria-labelledby="careerSearchTitle">
        <label>Keyword<input type="search" id="jobKeyword" placeholder="Job title, team, or skill"></label>
        <label>Restaurant location<select id="jobLocation"${branches.length ? '' : ' disabled'}>${locationOptions}</select></label>
        <button type="submit" class="rp-btn rp-primary">Search jobs <span aria-hidden="true">→</span></button>
      </form>
      <div class="careers-layout">
        ${branches.length ? `<aside class="careers-locations" aria-labelledby="careerLocationsTitle">
          <h2 id="careerLocationsTitle">Restaurant locations</h2>
          <div id="careerLocations" class="careers-location-list">
            ${showAll ? '<button type="button" data-job-location=""><strong>All locations</strong></button>' : ''}
            ${branches.map(branch => `<button type="button" data-job-location="${e(branch.id)}"><strong>${e(branch.name)}</strong><span>${e(R.address(branch))}</span></button>`).join('')}
          </div>
        </aside>` : ''}
        <div class="careers-results">
          <div class="careers-results-head">
            <div><h2 id="jobResultsTitle" tabindex="-1">Open roles</h2><p id="jobSummary" role="status"></p></div>
            <button type="button" class="careers-reset" id="jobClear" hidden>Clear filters</button>
          </div>
          <div class="careers-filters">
            <label${departments.length ? '' : ' hidden'}>Department<select id="jobDepartment"><option value="">All departments</option>${options(departments)}</select></label>
            <label${types.length ? '' : ' hidden'}>Employment type<select id="jobType"><option value="">All employment types</option>${options(types)}</select></label>
            <p id="jobTeam" hidden></p>
          </div>
          <div id="jobResults"></div>
        </div>
      </div>
    </section>
    <section class="careers-teams" aria-labelledby="careerTeamsTitle">
      <h2 id="careerTeamsTitle">Explore our teams</h2>
      <div class="careers-team-grid">${teams.map(team => `<article class="careers-team">
        ${image(team.image)}<div><h3>${e(team.title)}</h3><p>${e(team.copy)}</p>
        <button type="button" class="careers-text-action" data-job-team="${team.id}">Explore ${e(team.title.toLowerCase())} roles <span aria-hidden="true">→</span></button></div>
      </article>`).join('')}</div>
    </section>
    <section class="careers-faq" aria-labelledby="careerFaqTitle">
      <h2 id="careerFaqTitle">Before you apply</h2>
      <div>
        <details><summary>How do I apply for a role?</summary><p>Choose an opening and follow its application link. If a restaurant uses a hiring site, use that location’s link to see its current listings.</p></details>
        <details><summary>Can I search more than one location?</summary><p>Use All locations, when available, to browse openings across restaurants, or choose a specific location to narrow your search.</p></details>
      </div>
    </section>`;

    const find = selector => main.querySelector(selector);
    const form = find('#careerSearch');
    const keyword = find('#jobKeyword');
    const locationField = find('#jobLocation');
    const department = find('#jobDepartment');
    const type = find('#jobType');
    const selectedTeam = find('#jobTeam');
    const summary = find('#jobSummary');
    const results = find('#jobResults');
    const resultsTitle = find('#jobResultsTitle');
    const clear = find('#jobClear');
    keyword.value = query.get('q') || '';
    if (branchesById.has(query.get('branch'))) locationField.value = query.get('branch');
    if (departments.includes(query.get('department'))) department.value = query.get('department');
    if (types.includes(query.get('type'))) type.value = query.get('type');
    let team = teams.find(entry => entry.id === query.get('team'));

    function show() {
      const branch = branchesById.get(locationField.value);
      const words = keyword.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
      const matching = jobs.filter(job => {
        const place = branchesById.get(job.branchId);
        const haystack = [job.title, job.department, job.description, job.type, place?.name, place?.city, place?.state, place?.postalCode].join(' ').toLowerCase();
        return (!branch || !job.branchId || job.branchId === branch.id) && (!team || teamFor(job) === team)
          && (!department.value || job.department === department.value) && (!type.value || job.type === type.value)
          && words.every(word => haystack.includes(word));
      });
      const filtered = Boolean(words.length || team || department.value || type.value);
      clear.hidden = !filtered;
      selectedTeam.hidden = !team;
      selectedTeam.textContent = team ? team.title : '';
      resultsTitle.textContent = branch ? 'Open roles in ' + branch.name : 'Open roles';
      main.querySelectorAll('[data-job-location]').forEach(button =>
        button.setAttribute('aria-pressed', String(button.dataset.jobLocation === locationField.value)));
      const portals = (branch ? [branch] : branches).flatMap(place => {
        const url = portalFor(place);
        return url ? [link('Hiring site · ' + place.name, url, true)] : [];
      });
      if (!branch && !portals.length && branches.length > 1 && publicHiringUrl(data.careers)) {
        portals.push(link('View official job listings', publicHiringUrl(data.careers), true));
      }
      summary.textContent = matching.length ? matching.length + (matching.length === 1 ? ' opening' : ' openings')
        : filtered ? 'No openings match these filters' : portals.length ? 'Listings are hosted on the hiring site' : 'No openings listed';
      const cards = matching.map(job => {
        const place = branchesById.get(job.branchId);
        const meta = [job.department, job.type].filter(Boolean);
        const apply = publicHiringUrl(job.url) || portalFor(place);
        return `<article class="careers-role">
          <div><p class="careers-role-location">${e(place ? [place.name, city(place)].filter(Boolean).join(' · ') : 'All locations')}</p>
          <h3>${e(job.title)}</h3>
          ${meta.length ? `<ul class="careers-role-meta">${meta.map(value => `<li>${e(value)}</li>`).join('')}</ul>` : ''}
          ${job.description ? `<p class="careers-role-description">${e(job.description)}</p>` : ''}${job.pay ? `<p class="careers-role-pay">${e(job.pay)}</p>` : ''}</div>
          ${link('Apply', apply, true)}
        </article>`;
      }).join('');
      const emptyState = `<div class="careers-hiring">
        <h3>${portals.length ? (branch ? 'Apply at ' + e(branch.name) : 'Find current listings') : 'Check back for new openings'}</h3>
        <p>${portals.length ? 'Visit the official hiring site to see current listings and apply.' : 'New postings will appear here when the restaurant lists a role.'}</p>
        ${portals.length ? `<div class="rp-actions">${portals.join('')}</div>` : ''}</div>`;
      results.innerHTML = cards || emptyState;
    }
    function refresh() {
      const url = new URL(location.href);
      const filters = { q:keyword.value.trim(), branch:locationField.value, department:department.value, type:type.value, team:team?.id };
      for (const [key, value] of Object.entries(filters)) {
        if (value) url.searchParams.set(key, value); else url.searchParams.delete(key);
      }
      history.replaceState(history.state, '', url);
      show();
    }
    form.addEventListener('submit', event => {
      event.preventDefault();
      refresh();
      resultsTitle.focus();
    });
    [locationField, department, type].forEach(field => field.addEventListener('change', refresh));
    keyword.addEventListener('search', refresh);
    clear.addEventListener('click', () => {
      keyword.value = department.value = type.value = '';
      team = undefined;
      refresh();
      keyword.focus();
    });
    main.addEventListener('click', event => {
      const locationButton = event.target.closest('[data-job-location]');
      if (locationButton) {
        locationField.value = locationButton.dataset.jobLocation;
        refresh();
      }
      const teamButton = event.target.closest('[data-job-team]');
      if (teamButton) {
        team = teams.find(entry => entry.id === teamButton.dataset.jobTeam);
        keyword.value = department.value = type.value = '';
        refresh();
        find('#career-openings').scrollIntoView();
        resultsTitle.focus({ preventScroll: true });
      }
    });
    show();
  }

  const context = { query, dialog };
  const views = Object.fromEntries(Object.entries(window.RestaurantViews || {}).map(([view, render]) => [view, () => render(main, context)]));
  const routes = { locations, menu, bag, reservations, about, contact, help, careers, ...views };
  shell();
  const render = Object.hasOwn(routes,current) ? routes[current] : () => { main.innerHTML = heading('Royal India Palace','Page not found') + link('Go to the homepage',home,true); };
  render();
  if (isMenu) {
    let branch = R.branch;
    document.addEventListener('restaurant:branch', () => {
      if (branch === R.branch) return;
      branch = R.branch;
      menu({ showRequestedDish: false });
    });
  }
  document.title = (main.querySelector('h1')?.textContent || 'Visit') + ' | ' + data.name;
})();
