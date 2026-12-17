/* The event stores: catering, banquets, ballroom and décor. Guests see prices, choose and continue to the
   celebration builder (restaurant-event-builder.js). Prices and dates come from restaurant-event-cart.js. */
globalThis.RestaurantEventUI = (() => {
  const R = window.Restaurant, Cart = window.RestaurantEventCart, C = Cart.catalog;
  const e = value => String(value ?? '').replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
  const money = minor => R.money(minor).replace(/\.00$/, '');
  const route = (view, more = '') => 'restaurant.html?view=' + view + more + (R.preview ? '&preview=1' : '');
  const day = (value, style = { weekday: 'short', month: 'short', day: 'numeric' }) => new Intl.DateTimeFormat('en-US', { ...style, timeZone: 'UTC' }).format(new Date(value + 'T12:00:00Z'));
  const longDay = value => day(value, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });
  const arrow = '<svg class="ico" aria-hidden="true"><use href="#i-arrow"/></svg>';
  const find = (list, id) => list.find(item => item.id === id);
  const on = value => `aria-pressed="${Boolean(value)}"`;

  /* ---------- drawing: changes the page in place, so focus, photos and transitions carry on ---------- */
  function morph(from, to) {
    if (from.nodeType !== to.nodeType || from.nodeName !== to.nodeName) return from.replaceWith(to);
    if (from.nodeType === 3) { if (from.data !== to.data) from.data = to.data; return; }
    if (from.nodeType !== 1) return;
    const mine = name => name === 'open' && from.nodeName === 'DETAILS'; // the guest opens and closes these
    for (const { name } of [...from.attributes]) if (!mine(name) && !to.hasAttribute(name)) from.removeAttribute(name);
    for (const { name, value } of [...to.attributes]) if (!mine(name) && from.getAttribute(name) !== value) from.setAttribute(name, value);
    if (from.matches('input')) { from.checked = to.checked; if (from !== document.activeElement || from.type !== 'text') if (from.value !== to.value && from.type !== 'file') from.value = to.value; }
    const now = [...from.childNodes], next = [...to.childNodes];
    next.forEach((child, i) => now[i] ? morph(now[i], child) : from.append(child));
    now.slice(next.length).forEach(child => child.remove());
    if (from.matches('select') && from.value !== to.value) from.value = to.value;
  }
  function paint(box, html) {
    if (!box || box._html === html) return;
    box._html = html;
    if (!box.childNodes.length) { box.innerHTML = html; return; }
    const next = box.cloneNode(false);
    next.innerHTML = html;
    morph(box, next);
  }

  /* ---------- small parts ---------- */
  // A number with minus and plus. `key` names the value in the plan, such as guests or items.centerpiece.
  const stepper = (key, value, label, by = 1) => `<span class="ev-num"><button type="button" data-add="${e(key)}:${-by}" aria-label="Fewer: ${e(label)}"${value <= (key === 'guests' ? 1 : 0) ? ' disabled' : ''}>−</button><input type="number" inputmode="numeric" min="0" max="2000" value="${value}" data-field="${e(key)}" aria-label="${e(label)}"><button type="button" data-add="${e(key)}:${by}" aria-label="More: ${e(label)}">+</button></span>`;
  const sample = '<p class="ev-sample"><b>Preview</b> Prices, dates and payments here are samples. Nothing is booked or charged.</p>';
  const select = (field, value, options, empty) => `<select id="celebration-${field}" data-field="${field}"><option value="">${e(empty)}</option>${options.map(([id, name]) => `<option value="${e(id)}"${id === value ? ' selected' : ''}>${e(name)}</option>`).join('')}</select>`;
  function sentence(plan, { hall = true } = {}) {
    return `<h2 id="celebrationTitle">Your celebration</h2><div class="ev-ask">
      <div class="ev-ask-field"><label for="celebration-occasion">Occasion</label>${select('occasion', plan.occasion, C.occasions.map(name => [name, name]), 'Choose an occasion')}</div>
      <div class="ev-ask-field" role="group" aria-labelledby="celebrationGuests"><span id="celebrationGuests">Guest count</span>${stepper('guests', plan.guests, 'Guests', 5)}</div>
      <div class="ev-ask-field ev-when"><label for="celebration-date">Event date</label><input id="celebration-date" type="date" min="${Cart.shift(Cart.today(), 1)}" value="${e(plan.date)}" data-field="date"></div>
      ${hall ? `<div class="ev-ask-field"><label for="celebration-hall">Hall</label>${select('hall', plan.place === 'hall' ? plan.hall : '', C.halls.map(item => [item.id, item.name]), 'Any hall')}</div>` : ''}</div>`;
  }

  /* ---------- month calendar ---------- */
  const months = {}; // the month on show, for each calendar on the page
  function calendar(key, plan, hallId = '') {
    const today = Cart.today(), first = months[key] ||= (plan.date || Cart.shift(today, 1)).slice(0, 7);
    const start = first + '-01', lead = new Date(start + 'T12:00:00Z').getUTCDay(), length = new Date(Date.UTC(+first.slice(0, 4), +first.slice(5), 0)).getUTCDate();
    const bookings = Cart.bookings(), halls = hallId ? [hallId] : C.halls.filter(hall => hall.capacity >= plan.guests).map(hall => hall.id);
    const words = { midday: 'midday open', evening: 'evening open', 'midday evening': 'midday and evening open', '': 'taken' };
    const cells = Array.from({ length }, (_, i) => {
      const date = first + '-' + String(i + 1).padStart(2, '0'), past = date <= today;
      const open = past ? [] : C.slots.map(slot => slot.id).filter(id => halls.some(hall => Cart.openSlots(hall, date, bookings, Cart.editing()).includes(id)));
      const state = open.join(' ');
      return `<button type="button" class="ev-day" data-set="date:${date}" ${on(plan.date === date)} data-open="${state}" aria-label="${e(longDay(date))}, ${past ? 'past' : words[state]}"${past || !open.length ? ' disabled' : ''}>${i + 1}<i></i></button>`;
    }).join('');
    const back = first <= today.slice(0, 7);
    return `<div class="ev-cal"><header><h3 aria-live="polite">${e(day(start, { month: 'long', year: 'numeric' }))}</h3><button type="button" data-month="${key}:-1" aria-label="Previous month"${back ? ' disabled' : ''}>${arrow}</button><button type="button" data-month="${key}:1" aria-label="Next month">${arrow}</button></header>
      <div class="ev-days" style="--lead:${lead + 1}"><b aria-hidden="true">Sun</b><b aria-hidden="true">Mon</b><b aria-hidden="true">Tue</b><b aria-hidden="true">Wed</b><b aria-hidden="true">Thu</b><b aria-hidden="true">Fri</b><b aria-hidden="true">Sat</b>${cells}</div>
      <p class="ev-key"><span data-open="midday evening"><i></i>Open all day</span><span data-open="midday"><i></i>Midday only</span><span data-open="evening"><i></i>Evening only</span></p></div>`;
  }
  function slots(plan) {
    if (!plan.date) return '<p class="ev-hint">Pick a date to see its times.</p>';
    const open = Cart.openSlots(plan.hall, plan.date, undefined, Cart.editing());
    return `<div class="ev-slots" role="group" aria-label="Times on ${e(longDay(plan.date))}">${C.slots.map(slot => `<button type="button" data-set="slot:${slot.id}" ${on(plan.slot === slot.id)}${open.includes(slot.id) ? '' : ' disabled'}><b>${slot.name}</b><span>${open.includes(slot.id) ? slot.label : 'Taken'}</span></button>`).join('')}</div>`;
  }

  /* ---------- packages ---------- */
  function packageCard(pack, plan) {
    const trial = Cart.withPackage(pack.id, plan), bill = Cart.price(trial), hall = find(C.halls, trial.hall);
    const open = plan.date ? Cart.openSlots(trial.hall, plan.date).length : -1;
    return `<article class="ev-pack${pack.popular ? ' is-lead' : ''}">
      <figure><img src="${e(pack.image)}" alt="" width="800" height="1000" loading="lazy"${pack.focus ? ` style="object-position:${pack.focus}"` : ''}><figcaption><b>${money(bill.total)}</b><span>for ${plan.guests > pack.guests ? plan.guests : 'up to ' + pack.guests} guests</span></figcaption></figure>
      <h3>${e(pack.name)}</h3>
      <p class="ev-pack-line">${e(pack.line)} ${e(hall.name)}, ${pack.hours} hours.</p>
      <ul>${pack.includes.map(item => `<li>${e(item)}</li>`).join('')}</ul>
      <p class="ev-pack-today"><span>Pay today</span><b>${money(bill.deposit)}</b><small>${open < 0 ? 'Choose a date to see if it’s open' : open ? `Open on ${e(day(plan.date))}` : `Taken on ${e(day(plan.date))}. Try another date.`}</small></p>
      <button type="button" class="sx-btn${pack.popular ? ' sx-solid' : ''}" data-pack="${pack.id}">Customize &amp; Book<span class="rp-sr-only">: ${e(pack.name)}</span></button></article>`;
  }
  let set = '';
  function packages(plan) {
    const shown = find(C.packageSets, set) || C.packageSets.find(item => item.match.test(plan.occasion)) || C.packageSets[0];
    return `<div class="ev-tabs" role="group" aria-label="Kind of celebration">${C.packageSets.map(item => `<button type="button" data-packs="${item.id}" ${on(item === shown)}>${e(item.name)}</button>`).join('')}</div>
      <div class="ev-packs" style="--n:${shown.items.length}" tabindex="0" role="group" aria-label="${e(shown.name)} packages">${shown.items.map(pack => packageCard(pack, plan)).join('')}</div>`;
  }

  /* ---------- halls, with their dates ---------- */
  let hallShown = '';
  const hallNow = plan => find(C.halls, plan.place === 'hall' && plan.hall) || find(C.halls, hallShown) || C.halls.find(hall => hall.id !== 'cellar' && hall.capacity >= plan.guests) || C.halls.at(-1);
  function hallView(plan) {
    const hall = hallNow(plan), small = plan.guests > hall.capacity, bill = Cart.price(Cart.tidy({ place: 'hall', hall: hall.id, guests: plan.guests }));
    hallShown = hall.id;
    const ready = plan.hall === hall.id && plan.date && plan.slot && !small;
    return `<div class="ev-hall"><div class="ev-hall-photo">${C.halls.map(item => item.image ? `<img src="${item.image}" alt="${item === hall ? e(item.name) : ''}" width="1200" height="800" loading="lazy" class="${item === hall ? 'is-on' : ''}">` : `<p class="${item === hall ? 'is-on' : ''}"><img src="resimages/plates/crest.webp" alt="" width="720" height="494" loading="lazy"><span>${item === hall ? 'Photos to follow' : ''}</span></p>`).join('')}
        <div class="ev-hall-name"><h3>${e(hall.name)}</h3><p>${e(hall.line)}</p></div></div>
        <div class="ev-hall-tabs" role="group" aria-label="Halls">${C.halls.map(item => `<button type="button" data-hall="${item.id}" ${on(item === hall)}><b>${e(item.short)}</b><span>About ${item.capacity} guests</span><span>${money(item.rental)}</span></button>`).join('')}</div>
        <ul class="ev-ticks">${hall.features.concat(C.hallIncludes.slice(0, 3)).filter((item, i, all) => all.indexOf(item) === i).map(item => `<li>${e(item)}</li>`).join('')}</ul></div>
      <div class="ev-hall-dates">${calendar('halls', plan, hall.id)}${plan.hall === hall.id ? slots(plan) : '<p class="ev-hint">Pick a date to see its times.</p>'}
        <p class="ev-total"><span>${e(hall.name)}<small>Flat rate, up to ${C.hallHours} hours, before tax</small></span><b>${money(bill.subtotal)}</b></p>
        ${small ? `<p class="ev-warn">This hall holds about ${hall.capacity}. You’ve planned for ${plan.guests}.</p>` : ''}
        <a class="sx-btn sx-solid" href="${route('celebrate', ready ? '&step=food' : '&step=place')}" data-take-hall="${hall.id}"${small ? ' aria-disabled="true"' : ''}>Reserve This Ballroom</a></div>`;
  }

  /* ---------- bring your own food ---------- */
  let outside = 'own';
  function ownFood(plan) {
    const ways = C.food.filter(item => item.bring), way = find(ways, outside), fee = way.outside ? Cart.outsideFee(plan.guests) : 0;
    return `<div class="ev-own-plate" aria-hidden="true"><img src="${way.image}" alt="" width="960" height="960" loading="lazy"></div>
      <div class="ev-own-copy"><h2 id="ownTitle">Bring your own food</h2><p>The hall, the buffet and the cleanup are ours. The cooking can be yours.</p>
        <div class="ev-lines" role="group" aria-label="What are you bringing?">${ways.map(item => `<button type="button" data-own="${item.id}" ${on(item === way)}>${e(item.name)}</button>`).join('')}</div>
        <div class="ev-own-lists"><div><h3>You bring</h3><ul>${way.bring.map(item => `<li>${e(item)}</li>`).join('')}</ul></div><div><h3>We provide</h3><ul><li>Buffet setup and warmers</li><li>Plates, silverware, glassware</li><li>Setup and cleanup</li></ul></div></div>
        <p class="ev-total"><span>${fee ? 'Outside food access' : 'No extra charge'}<small>${fee ? `For ${plan.guests} guests, added to your hall` : 'With any hall'}</small></span><b>${fee ? money(fee) : '$0'}</b></p>
        <button type="button" class="sx-btn sx-gold" data-own-go="${way.id}">Bring Your Own Food</button></div>`;
  }

  /* ---------- open bar ---------- */
  function bars(plan) {
    const hours = Cart.hoursOf(plan);
    return `<p class="ev-for">For <span class="ev-keep">${stepper('guests', plan.guests, 'Guests', 5)} guests</span> <span class="ev-keep">over ${stepper('hours', hours, 'Hours')} hours</span></p>
      <ul class="ev-rows">${C.bars.map(bar => `<li><div><h3>${e(bar.name)}</h3><p>${e(bar.line)}</p></div><p class="ev-rate">${money(bar.rate)}<small>per guest, per hour</small></p><b>${money(bar.rate * plan.guests * hours)}</b><button type="button" class="sx-btn" data-set="bar:${bar.id}" data-toggle data-hall-only ${on(plan.bar === bar.id)}>${plan.bar === bar.id ? 'Added' : 'Add'}<span class="rp-sr-only"> the ${e(bar.name)} bar</span></button></li>`).join('')}</ul>`;
  }

  /* ---------- food ---------- */
  function menus(plan) {
    return `<div class="ev-menus">${C.menus.map(menu => `<button type="button" class="ev-menu${menu.popular ? ' is-lead' : ''}" data-set="menu:${menu.id}" data-food data-toggle ${on(plan.menu === menu.id)}><b>${e(menu.name)}</b><span class="ev-menu-price">${money(menu.price)}<small>per guest</small></span><span>${e(menu.line)}</span>
        <span class="ev-menu-list">${C.courses.map(course => `<span><i>${menu.courses[course.id]}</i> ${e(menu.courses[course.id] === 1 ? { starters: 'starter', mains: 'main', rice: 'rice dish', breads: 'bread', desserts: 'dessert' }[course.id] : course.id === 'rice' ? 'rice dishes' : course.name.toLowerCase())}</span>`).join('')}${menu.adds.map(item => `<span>${e(item)}</span>`).join('')}</span><em>${plan.menu === menu.id ? 'Chosen' : 'Choose'}</em></button>`).join('')}</div>${picker(plan)}`;
  }
  // Choosing the dishes on a per-person menu.
  function picker(plan) {
    const menu = find(C.menus, plan.menu);
    if (!menu) return '';
    const left = C.courses.reduce((sum, course) => sum + Math.max(0, menu.courses[course.id] - (plan.dishes[course.id] || []).length), 0);
    return `<div class="ev-picker"><header><h3>Choose your dishes</h3><p>${left ? `${left} still to choose. You can also decide later.` : 'Your menu is complete.'}</p>${left ? '<button type="button" class="sx-quiet" data-fill>Fill it with house favorites</button>' : ''}</header>
      ${C.courses.map((course, i) => { const most = menu.courses[course.id], chosen = plan.dishes[course.id] || [];
        return `<details name="ev-course"${i ? '' : ' open'}><summary><span>${e(course.name)}</span><small>${chosen.length} of ${most}</small><em>${e(chosen.map(id => find(R.menuFor(), id)?.name).filter(Boolean).join(', '))}</em></summary>
          <ul>${Cart.courseDishes(course).map(dish => { const has = chosen.includes(dish.id); return `<li><label><input type="checkbox" data-dish="${course.id}:${dish.id}"${has ? ' checked' : ''}${!has && chosen.length >= most ? ' disabled' : ''}><span>${e(dish.name)}</span></label></li>`; }).join('')}</ul></details>`; }).join('')}</div>`;
  }
  let trayKind = 'appetizers';
  function trays(plan) {
    const kinds = Object.keys(C.trayPrices), dishes = R.menuFor().filter(dish => !dish.sample && dish.category === trayKind), [half, full] = C.trayPrices[trayKind];
    return `<div class="ev-kinds" role="group" aria-label="Courses">${kinds.map(id => `<button type="button" data-kind="${id}" ${on(id === trayKind)}>${R.categoryPhoto(id)}<span>${e(R.data.categories[id][0])}</span></button>`).join('')}</div>
      <div class="ev-trays"><p class="ev-trays-head" aria-hidden="true"><span></span><span>Half pan<small>Serves 20–35</small><b>${money(half)}</b></span><span>Full pan<small>Serves 60+</small><b>${money(full)}</b></span></p>
        <ul>${dishes.map(dish => { const size = plan.trays[dish.id] || {}; return `<li${size.half || size.full ? ' class="is-on"' : ''}><span>${e(dish.name)}</span>${stepper(`trays.${dish.id}.half`, size.half || 0, dish.name + ', half pans')}${stepper(`trays.${dish.id}.full`, size.full || 0, dish.name + ', full pans')}</li>`; }).join('')}</ul></div>
      <p class="ev-hint">${plan.guests <= 35 ? `For ${plan.guests} guests, one half pan of each dish is a good start.` : `For ${plan.guests} guests, plan about ${Math.max(1, Math.round(plan.guests / 60))} full ${plan.guests < 90 ? 'pan' : 'pans'} of each dish.`}</p>`;
  }
  function feasts(plan) {
    return `<ul class="ev-feasts">${C.feasts.map(feast => `<li><div class="ev-disc"><img src="${feast.image}" alt="" width="720" height="720" loading="lazy"></div><h3>${e(feast.name)}</h3><p>${e(feast.line)} ${e(feast.items.join(', '))}.</p><p class="ev-rate">${money(feast.price)}<small>serves ${feast.serves}${feast.season ? ', ' + feast.season.toLowerCase() : ''}</small></p>${stepper('feasts.' + feast.id, plan.feasts[feast.id] || 0, feast.name)}</li>`).join('')}</ul>`;
  }
  const itemRow = (group, item, value, plan) => `<li class="${value ? 'is-on' : ''}"><span>${e(item.name)}<small>${e(item.note)}</small></span><b>${money(item.price)}</b>${item.unit === 'guest' || item.unit === 'one' && group === 'extras' ? `<button type="button" class="sx-btn ev-small" data-flip="${group}.${item.id}" ${on(value)}>${value ? 'Added' : 'Add'}<span class="rp-sr-only"> ${e(item.name)}</span></button>` : stepper(`${group}.${item.id}`, value, item.name)}</li>`;
  function extras(plan) {
    const where = plan.place === 'hall' ? 'hall' : 'away';
    return C.extras.map(group => { const items = Cart.extras.filter(item => item.group === group.name && (item.where === 'both' || item.where === where));
      return items.length ? `<section class="ev-items"><h3>${e(group.name)}</h3><ul>${items.map(item => itemRow('extras', item, plan.extras[item.id] || 0, plan)).join('')}</ul></section>` : ''; }).join('');
  }
  function fulfil(plan) {
    const area = Cart.deliveryOf(plan), asked = plan.zip.length === 5;
    return `<div class="ev-lines" role="group" aria-label="Pickup or delivery"><button type="button" data-set="fulfil:pickup" ${on(plan.fulfil === 'pickup')}>Pick it up</button><button type="button" data-set="fulfil:delivery" ${on(plan.fulfil === 'delivery')}>Have it delivered</button></div>
      ${plan.fulfil === 'delivery' ? `<p class="ev-zip"><label>ZIP code <input type="text" inputmode="numeric" maxlength="5" autocomplete="postal-code" placeholder="11419" value="${e(plan.zip)}" data-field="zip"></label><span role="status">${area ? `${e(area.name)}: ${money(area.price)}` : asked ? 'Outside our usual area. Please call us first.' : 'We’ll show the delivery price.'}</span></p>` : '<p class="ev-hint">Collect from 118-06 Atlantic Ave, South Richmond Hill.</p>'}`;
  }

  /* ---------- décor ---------- */
  function decorPacks(plan) {
    return `<div class="ev-packs ev-decor" style="--n:${C.decor.length}" tabindex="0" role="group" aria-label="Décor packages">${C.decor.map(item => `<article class="ev-pack${item.popular ? ' is-lead' : ''}${plan.decor === item.id ? ' is-chosen' : ''}"><figure><img src="${item.image}" alt="" width="800" height="1000" loading="lazy"${item.focus ? ` style="object-position:${item.focus}"` : ''}><figcaption><b>${money(item.price)}</b></figcaption></figure><h3>${e(item.name)}</h3><p class="ev-pack-line">${e(item.line)}</p><ul>${item.includes.map(line => `<li>${e(line)}</li>`).join('')}</ul>
      <button type="button" class="sx-btn${item.popular ? ' sx-solid' : ''}" data-set="decor:${item.id}" data-toggle ${on(plan.decor === item.id)}>${plan.decor === item.id ? 'Chosen' : 'Choose'} <span class="rp-sr-only">${e(item.name)} décor</span></button></article>`).join('')}</div>`;
  }
  const colors = plan => `<div class="ev-colors" role="group" aria-label="Colors">${C.colors.map(([name, a, b]) => `<button type="button" data-set="color:${e(name)}" data-toggle ${on(plan.color === name)}><i style="--a:${a};--b:${b}"></i><span>${e(name)}</span></button>`).join('')}</div>`;
  const decorList = plan => C.decorGroups.map(group => `<section class="ev-items"><h3>${e(group.name)}</h3><ul>${group.items.map(([id]) => itemRow('items', find(Cart.decorItems, id), plan.items[id] || 0, plan)).join('')}</ul></section>`).join('');
  const sign = plan => C.personalized.some(id => plan.items[id]) ? `<p class="ev-zip"><label>Words for your sign <input type="text" maxlength="60" placeholder="Happy birthday, Maya" value="${e(plan.sign)}" data-field="sign"></label></p>` : '';

  /* ---------- the running total, above the bottom bar ---------- */
  function bar() {
    const box = document.createElement('aside');
    box.className = 'ev-bar';
    box.setAttribute('aria-label', 'Your celebration so far');
    document.body.append(box);
    const draw = plan => {
      const bill = Cart.price(plan), show = bill.total > 0;
      paint(box, show ? `<div><p>${e([plan.occasion || 'Your celebration', plan.guests + ' guests', plan.date && day(plan.date)].filter(Boolean).join(' · '))}</p><p><b>${money(bill.total)}</b> <span>${bill.mustPayFull ? 'before tax' : money(bill.deposit) + ' today'}${bill.offer ? `, ${money(bill.offer.saving)} off included` : ''}</span></p></div><a class="sx-btn sx-gold" href="${route('celebrate', '&step=' + (Cart.issues(plan)[0]?.step || 'pay'))}">Continue</a>` : '');
      document.documentElement.classList.toggle('has-ev-bar', show);
    };
    Cart.watch(draw);
    draw(Cart.plan);
  }

  /* ---------- Royal Privilege ---------- */
  const privilege = () => `<section class="sx-gold-band ev-privilege" aria-labelledby="privilegeTitle"><div class="sx-wrap"><div><h2 id="privilegeTitle">No date yet?</h2><p>A ${e(C.privilege.name)} is ${money(C.privilege.price)}. All of it comes off your event when you book within ${C.privilege.months} months. It doesn’t hold a date.</p></div>
      <ul>${C.privilege.perks.map(item => `<li>${e(item)}</li>`).join('')}</ul><button type="button" class="sx-btn sx-solid" data-privilege>Unlock Royal Privileges</button></div></section>`;
  function askPrivilege(dialog) {
    dialog.className = 'rp-dialog ev-dialog sx';
    const owned = R.read('celebration-privilege', null);
    dialog.innerHTML = `<h2 id="detailTitle">${owned ? 'You have a Royal Privilege' : 'Royal Privilege'}</h2><p>${owned ? `Your ${money(C.privilege.price)} credit comes off the next event you book in this preview.` : `In the finished site, the secure payment page opens here for ${money(C.privilege.price)}. This is a preview, so nothing is charged.`}</p>
      <form method="dialog" class="sx-row">${owned ? '<button class="sx-btn sx-solid">Close</button>' : '<button class="sx-btn sx-solid" value="buy">Add it to my preview</button><button class="sx-btn">Not now</button>'}</form>`;
    dialog.returnValue = '';
    dialog.showModal();
    dialog.addEventListener('close', () => { if (dialog.returnValue === 'buy') { R.write('celebration-privilege', { made: Cart.today() }); location.href = route('my-events'); } }, { once: true });
  }

  /* ---------- clicks and fields, for the stores and the builder ---------- */
  // "items.centerpiece" → a change to the plan.
  function put(key, value) {
    const [field, id, size] = key.split('.'), plan = Cart.plan;
    if (!id) return { [field]: value };
    return { [field]: { ...plan[field], [id]: size ? { ...plan[field][id], [size]: value } : value } };
  }
  const read = key => key.split('.').reduce((value, part) => value?.[part], Cart.plan) || 0;
  // Food chosen before a place is for pickup. In a hall it means our kitchen cooks.
  function foodPlace(plan = Cart.plan) {
    if (!plan.place) return { place: 'away' };
    return plan.place === 'hall' && plan.food !== 'mixed' ? { food: 'house' } : {};
  }
  const isFood = key => /^(?:trays|feasts|menu)/.test(key);
  function wire(main, dialog, refresh) {
    main.addEventListener('click', event => {
      const target = event.target.closest('button,a');
      if (!target || !main.contains(target)) { const field = event.target.closest('.ev-when input'); try { field?.showPicker?.(); } catch { /* The field still takes typed dates. */ } return; }
      const data = target.dataset;
      if (data.set) {
        const at = data.set.indexOf(':'), key = data.set.slice(0, at), value = data.set.slice(at + 1), off = 'toggle' in data && Cart.plan[key] === value;
        const also = !off && 'food' in data ? foodPlace() : !off && 'hallOnly' in data ? { place: 'hall' } : {};
        if (key === 'date' && hallShown && !Cart.plan.hall) Object.assign(also, { place: 'hall', hall: hallShown });
        if (key === 'decor' && !off && !Cart.plan.place) also.place = 'hall';
        Cart.set({ ...also, [key]: off ? '' : value, ...(key === 'menu' ? { dishes: {} } : {}) });
      }
      else if (data.add) { const [key, by] = data.add.split(':'), value = Math.max(0, read(key) + Number(by)); Cart.set({ ...(isFood(key) && value ? foodPlace() : {}), ...put(key, value) }); }
      else if (data.flip) Cart.set(put(data.flip, read(data.flip) ? 0 : 1));
      else if (data.month) {
        const [key, by] = data.month.split(':'), date = new Date(months[key] + '-15T12:00:00Z');
        date.setUTCMonth(date.getUTCMonth() + Number(by));
        months[key] = date.toISOString().slice(0, 7);
        refresh();
      }
      else if (data.packs) { set = data.packs; refresh(); main.querySelector('.ev-packs')?.scrollTo?.({ left: 0 }); }
      else if (data.pack) { Cart.choosePackage(data.pack); location.href = route('celebrate', '&step=' + (Cart.plan.date && Cart.plan.slot ? 'food' : 'occasion')); }
      else if (data.hall) { hallShown = data.hall; Cart.plan.hall || Cart.plan.date ? Cart.set({ place: 'hall', hall: data.hall, ...(Cart.plan.pack ? { pack: '' } : {}) }) : refresh(); }
      else if (data.takeHall) { if (target.getAttribute('aria-disabled') === 'true') return event.preventDefault(); Cart.set({ place: 'hall', hall: data.takeHall }); }
      else if (data.own) { outside = data.own; refresh(); }
      else if (data.ownGo) { Cart.set({ place: 'hall', food: data.ownGo, pack: '' }); location.href = route('celebrate', '&step=' + (Cart.issues(Cart.plan)[0]?.step || 'decor')); }
      else if (data.kind) { trayKind = data.kind; refresh(); }
      else if ('fill' in data) Cart.set({ dishes: Cart.fillMenu(Cart.plan).dishes });
      else if ('privilege' in data) askPrivilege(dialog);
      else if ('startChat' in data) window.RestaurantChat?.open(data.startChat);
    });
    main.addEventListener('change', event => {
      const field = event.target;
      if (field.dataset.dish) {
        const [course, id] = field.dataset.dish.split(':'), chosen = Cart.plan.dishes[course] || [];
        return Cart.set({ dishes: { ...Cart.plan.dishes, [course]: field.checked ? [...chosen, id] : chosen.filter(item => item !== id) } });
      }
      const key = field.dataset.field;
      if (!key) return;
      const value = field.type === 'number' ? Math.max(0, Math.round(Number(field.value)) || 0) : field.value;
      const also = isFood(key) && value ? foodPlace() : key === 'hall' && value ? { place: 'hall' } : {};
      Cart.set({ ...also, ...put(key, value) });
      if (key === 'date' && value) { Object.keys(months).forEach(name => { months[name] = value.slice(0, 7); }); refresh(); }
      if (field.isConnected && field.type === 'number') field.value = read(key);
    });
    main.addEventListener('keydown', event => { if (event.key === 'Enter' && event.target.matches('[data-field]') && event.target.type !== 'date') event.target.blur(); });
  }
  // Parts of a page that follow the plan.
  function live(main, parts) {
    const refresh = () => Object.entries(parts).forEach(([selector, draw]) => paint(main.querySelector(selector), draw(Cart.plan)));
    Cart.watch(refresh);
    refresh();
    return refresh;
  }

  /* ---------- the four stores ---------- */
  const STORES = {
    catering: { title: 'Catering', line: 'Palace trays, feasts and full menus, priced as you choose.', photo: 'dishes-wine.webp', alt: 'A spread of Royal India Palace dishes on a table', action: 'Build Your Catering Order', to: '#order' },
    banquets: { title: 'Banquets', line: 'The hall, the food and the décor, ready to book online.', photo: 'galaxy1.webp', focus: '50% 22%', alt: 'A couple’s entrance at the Palace, with low fog across the floor', action: 'Book Your Celebration', to: '#packages' },
    ballroom: { title: 'Ballroom', line: 'Choose a hall, see its open dates and reserve it.', photo: 'hall-banquet.webp', alt: 'Round tables set beneath chandeliers for a reception', action: 'Reserve This Ballroom', label: 'Find a Date', to: '#halls' },
    decor: { title: 'Décor', line: 'A whole room or a single backdrop, in your colors.', photo: 'hall-gold.webp', alt: 'A Palace hall dressed with gold accents and set tables', action: 'Choose Your Décor', to: '#packages' }
  };
  const labels = { catering: 'Catering', banquets: 'Banquets', ballroom: 'Ballroom', decor: 'Décor' };
  const band = (id, title, line, box, more = '') => `<section class="sx-band sx-wrap" id="${id}" aria-labelledby="${id}Title"><header class="sx-head"><h2 id="${id}Title">${title}</h2><p>${line}</p></header>${more}<div data-live="${box}"></div></section>`;
  const BODY = {
    banquets: () => band('packages', 'Celebrations, ready to book', 'Each price covers the hall and everything listed. Make changes before you pay.', 'packs')
      + '<section class="sx-wall ev-own" id="own-food" aria-labelledby="ownTitle"><div class="sx-wrap" data-live="own"></div></section>' + hallsBand() + privilege(),
    ballroom: () => hallsBand() + band('bar', 'Add an open bar', 'Two hours or more, in any hall.', 'bars') + '<section class="sx-wall ev-own" id="own-food" aria-labelledby="ownTitle"><div class="sx-wrap" data-live="own"></div></section>' + privilege(),
    catering: () => `<section class="sx-band sx-wrap" id="order" aria-labelledby="waysTitle"><header class="sx-head"><h2 id="waysTitle">Four ways to order</h2><p>For pickup, delivery or a Palace hall. Mix them in one order.</p></header>
      <div class="ev-tabs" role="tablist" aria-label="Ways to order">${[['trays', 'By the tray'], ['feasts', 'Ready-made feasts'], ['menus', 'Per guest'], ['service', 'Full service']].map(([id, name], i) => `<button type="button" role="tab" id="way-${id}" aria-controls="panel-${id}" aria-selected="${!i}"${i ? ' tabindex="-1"' : ''}>${name}</button>`).join('')}</div>
      ${['trays', 'feasts', 'menus', 'service'].map((id, i) => `<div role="tabpanel" id="panel-${id}" aria-labelledby="way-${id}" tabindex="0"${i ? ' hidden' : ''} class="ev-panel"><div data-live="${id}"></div></div>`).join('')}</section>`,
    decor: () => band('packages', 'Four looks for the room', 'Every package builds on the one before it.', 'decor') + band('colors', 'Your colors', 'Used for draping, linens and balloons.', 'colors')
      + `<section class="sx-band sx-wrap" id="pieces" aria-labelledby="piecesTitle"><header class="sx-head"><h2 id="piecesTitle">Or choose piece by piece</h2><p>For a Palace hall or your own address.</p></header><div class="ev-list" data-live="pieces"></div><div data-live="sign"></div></section>
      <section class="sx-wall ev-custom" aria-labelledby="customTitle"><div class="sx-wrap"><div><h2 id="customTitle">Something nobody else has had</h2><p>Add a picture of what you have in mind. A one-off design gets its own quote before you pay.</p>
        <label class="sx-btn sx-gold">Choose a picture<input type="file" accept="image/*" class="rp-sr-only" data-inspiration></label> <button type="button" class="sx-btn" data-start-chat="decor">Ask the décor agent</button><p class="sx-fine" role="status" data-inspiration-note>Your picture stays on this device in the preview.</p></div><figure><img src="resimages/rip/buffet.webp" alt="A draped stage in red, blue and pink" width="800" height="800" loading="lazy" data-inspiration-view></figure></div></section>`
  };
  const hallsBand = () => '<section class="sx-band sx-wrap" id="halls" aria-labelledby="hallsTitle"><header class="sx-head"><h2 id="hallsTitle">Find your hall and date</h2><p>Book either hall, or both together.</p></header><div class="ev-halls" data-live="halls"></div></section>';
  const service = plan => `<div class="ev-list"><section class="ev-items"><h3>Getting it there</h3>${plan.place === 'hall' ? '<p class="ev-hint">Your event is in a Palace hall, so the food is served there.</p>' : fulfil(plan)}</section>${extras(plan)}</div>`;

  function store(view, main, { query, dialog }) {
    const text = STORES[view];
    const wanted = query.get('occasion'), hall = find(C.halls, query.get('venue'));
    if (Cart.editing()) Cart.clear(); // left a change half done: start fresh here
    const named = C.occasions.find(name => name === wanted);
    if (named && named !== Cart.plan.occasion) { Cart.set({ occasion: named }); }
    if (hall) hallShown = hall.id;
    main.className = 'sx ev';
    main.innerHTML = `${sample}<section class="sx-hero" data-service="${view}" aria-labelledby="serviceTitle"><span id="planner"></span>
        <div class="sx-hero-photo"><img src="resimages/rip/${text.photo}" alt="${e(text.alt)}" fetchpriority="high"${text.focus ? ` style="object-position:${text.focus}"` : ''}></div>
        <div class="sx-hero-copy"><h1 id="serviceTitle">${e(text.title)}</h1><p>${e(text.line)}</p><div class="sx-row"><a class="sx-btn sx-gold" href="${text.to}">${e(text.label || text.action)}</a><button type="button" class="sx-btn" data-start-chat="${view}">Ask the ${e(window.RestaurantPlanner.AGENTS[view].name)}</button></div></div>
        <nav class="sx-switch" aria-label="Event services">${Object.entries(labels).map(([id, label]) => `<a href="${route(id)}"${id === view ? ' aria-current="page"' : ''}>${label}</a>`).join('')}</nav>
        <section class="sx-invite" data-live="sentence" aria-labelledby="celebrationTitle"></section></section>${BODY[view]()}${window.RestaurantServices.more(view)}`;
    const parts = { sentence: plan => sentence(plan, { hall: view !== 'catering' }), packs: packages, own: ownFood, halls: hallView, bars, trays, feasts, menus, service, decor: decorPacks, colors, pieces: decorList, sign };
    const refresh = live(main, Object.fromEntries([...main.querySelectorAll('[data-live]')].map(box => [`[data-live="${box.dataset.live}"]`, parts[box.dataset.live]])));
    wire(main, dialog, refresh);
    tabs(main);
    main.querySelector('[data-inspiration]')?.addEventListener('change', event => {
      const file = event.target.files[0];
      if (!file?.type.startsWith('image/')) return;
      const view = main.querySelector('[data-inspiration-view]');
      if (view.src.startsWith('blob:')) URL.revokeObjectURL(view.src);
      view.src = URL.createObjectURL(file); view.alt = 'Your inspiration picture';
      main.querySelector('[data-inspiration-note]').textContent = 'Added: ' + file.name + '. It stays on this device in the preview.';
    });
    bar();
    window.RestaurantServices.gallery(view, main, dialog);
    window.RestaurantChat?.attach(view, { query });
  }
  function tabs(main) {
    const list = main.querySelector('[role="tablist"]');
    if (!list) return;
    const all = [...list.children], show = (tab, focus) => { all.forEach(item => { const is = item === tab; item.setAttribute('aria-selected', String(is)); item.tabIndex = is ? 0 : -1; document.getElementById(item.getAttribute('aria-controls')).hidden = !is; }); if (focus) tab.focus(); };
    list.addEventListener('click', event => { const tab = event.target.closest('[role="tab"]'); if (tab) show(tab); });
    list.addEventListener('keydown', event => {
      const at = all.indexOf(document.activeElement), to = { ArrowRight: at + 1, ArrowLeft: at - 1, Home: 0, End: all.length - 1 }[event.key];
      if (at < 0 || to === undefined) return;
      event.preventDefault(); show(all[(to + all.length) % all.length], true);
    });
  }

  window.RestaurantViews = { ...window.RestaurantViews, ...Object.fromEntries(Object.keys(STORES).map(view => [view, (main, context) => store(view, main, context)])) };
  return { e, money, route, day, longDay, arrow, find, on, paint, live, wire, sample, stepper, calendar, slots, menus, trays, feasts, extras, fulfil, bars, decorPacks, colors, decorList, sign, privilege, askPrivilege };
})();
