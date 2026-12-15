/* The celebration builder, the preview checkout and My Royal Events.
   Opened as restaurant.html?view=celebrate and ?view=my-events. Nothing here sends or charges anything. */
(() => {
  const R = window.Restaurant, Cart = window.RestaurantEventCart, C = Cart.catalog, UI = window.RestaurantEventUI;
  const { e, money, route, day, longDay, arrow, find, on, paint, stepper } = UI;
  const STEPS = [['occasion', 'Occasion'], ['place', 'Place'], ['food', 'Food'], ['decor', 'Décor'], ['extras', 'Extras'], ['pay', 'Review & pay']];
  const timeLabel = time => new Intl.DateTimeFormat('en-US', { hour: 'numeric', minute: '2-digit', timeZone: 'UTC' }).format(new Date('2000-01-01T' + time + ':00Z'));
  const when = plan => plan.place === 'away' ? plan.time && timeLabel(plan.time) : find(C.slots, plan.slot)?.label;
  const where = plan => plan.place === 'hall' ? find(C.halls, plan.hall)?.name : plan.place === 'away' ? plan.fulfil === 'delivery' ? 'Delivered' + (plan.zip ? ' to ' + plan.zip : '') : 'Pickup' : '';
  const credit = () => R.read('celebration-privilege', null) && !R.read('celebration-privilege', null).used ? C.privilege.price : 0;

  function bill(plan, { compact = false } = {}) {
    const due = Cart.price(plan), groups = [...new Set(due.lines.map(line => line.group))];
    return `${groups.map(group => `<section><h4>${e(group)}</h4><ul>${due.lines.filter(line => line.group === group).map(line => `<li><span>${e(line.label)}${line.note && line.note !== 'Included' ? `<small>${e(line.note)}</small>` : ''}</span><b>${line.amount ? money(line.amount) : line.note === 'Included' ? 'Included' : '$0'}</b></li>`).join('')}</ul></section>`).join('')}
      ${due.offer || due.gifts.length ? `<section class="ev-saving"><h4>Offers</h4><ul>${due.offer ? `<li><span>${e(due.offer.name)}<small>${e(due.offer.line)}</small></span><b>−${money(due.offer.saving)}</b></li>` : ''}${due.gifts.map(text => `<li><span>${e(text)}</span><b>Free</b></li>`).join('')}</ul></section>` : ''}
      ${compact ? '' : `<section><ul><li><span>Taxes<small>Added once the restaurant confirms the rate</small></span><b>Not shown</b></li></ul></section>`}`;
  }

  /* ---------- the steps ---------- */
  const step = {
    occasion: plan => `<div class="ev-lines ev-occasions" role="group" aria-label="Occasion">${C.occasions.map(name => `<button type="button" data-set="occasion:${e(name)}" ${on(plan.occasion === name)}>${e(name)}</button>`).join('')}</div>
      <div class="ev-two"><section><h3>How many guests?</h3><p class="ev-guests">${stepper('guests', plan.guests, 'Guests', 5)}</p><p class="ev-hint">${plan.guests > 400 ? 'Our largest setup holds about 400. Please call us for a bigger event.' : 'A close guess is fine. You can change it later.'}</p></section>
      <section><h3>Which day?</h3>${UI.calendar('builder', plan, plan.place === 'hall' ? plan.hall : '')}</section></div>`,
    place: plan => `<div class="ev-lines" role="group" aria-label="Where is it?"><button type="button" data-set="place:hall" ${on(plan.place === 'hall')}>In a Palace hall</button><button type="button" data-set="place:away" ${on(plan.place === 'away')}>Somewhere else</button></div>
      ${plan.place === 'hall' ? `<ul class="ev-pick-halls">${C.halls.map(hall => { const small = plan.guests > hall.capacity, free = plan.date ? Cart.openSlots(hall.id, plan.date, undefined, Cart.editing()) : null, pack = Cart.packOf(plan), base = pack && find(C.halls, pack.hall);
          const cost = !base ? money(hall.rental) : hall.rental > base.rental ? '+' + money(hall.rental - base.rental) : 'Included';
          return `<li><button type="button" data-set="hall:${hall.id}" ${on(plan.hall === hall.id)}${small ? ' disabled' : ''}>${hall.image ? `<img src="${hall.image}" alt="" width="320" height="200" loading="lazy">` : '<span class="ev-crest"><img src="resimages/plates/crest.webp" alt="" width="720" height="494" loading="lazy"></span>'}
            <span><b>${e(hall.name)}</b><small>${small ? `Holds about ${hall.capacity}` : e(hall.line)}</small></span><span><b>${cost}</b><small>${small ? 'Too small' : free ? free.length ? free.length > 1 ? 'Open all day' : find(C.slots, free[0]).name + ' open' : 'Taken that day' : `About ${hall.capacity} guests`}</small></span></button></li>`; }).join('')}</ul>
        ${plan.hall ? `<div class="ev-two"><section><h3>What time?</h3>${UI.slots(plan)}${plan.date ? '' : '<a class="ev-link" href="#" data-go="occasion">Choose a date first</a>'}</section>
          <section><h3>How should we set the room?</h3><div class="ev-lines ev-lines-small" role="group" aria-label="Room layout">${C.layouts.map(name => `<button type="button" data-set="layout:${e(name)}" ${on(plan.layout === name)}>${e(name)}</button>`).join('')}</div></section></div>
          <p class="ev-inc"><b>Every hall includes</b> ${e(C.hallIncludes.join(', ').toLowerCase())}.</p>` : ''}`
      : plan.place === 'away' ? `<div class="ev-two"><section><h3>How does it get there?</h3>${UI.fulfil(plan)}</section><section><h3>What time?</h3><p class="ev-zip"><label>Ready by <input type="time" min="11:30" max="23:00" value="${e(plan.time)}" data-field="time"></label></p></section></div>` : '<p class="ev-hint">We can host you, or bring the Palace to you.</p>'}`,
    food: plan => {
      const hall = plan.place === 'hall', cooks = !hall || plan.food === 'house' || plan.food === 'mixed', choice = find(C.food, plan.food), pack = Cart.packOf(plan);
      const fee = item => !item.outside ? item.id === 'house' ? pack?.menu ? 'Included' : 'From ' + money(C.menus[0].price) + ' a guest' : 'No charge' : pack?.food === 'own' ? 'Included' : '+' + money(Cart.outsideFee(plan.guests));
      return `${hall ? `<ul class="ev-foods">${C.food.map(item => `<li><button type="button" data-set="food:${item.id}" ${on(plan.food === item.id)}><img src="${item.image}" alt="" width="480" height="480" loading="lazy"><b>${e(item.name)}</b><small>${e(item.line)}</small><em>${fee(item)}</em></button></li>`).join('')}</ul>` : ''}
        ${choice?.bring && hall ? `<p class="ev-inc"><b>You bring</b> ${e(choice.bring.join(', ').toLowerCase())}. <b>We provide</b> the buffet, warmers, plates and cleanup.</p>` : ''}
        ${cooks ? `<h3 class="ev-sub">${hall ? 'Choose a menu' : 'A menu per guest'}</h3>${UI.menus(plan)}
        <details class="ev-more"${Object.keys(plan.trays).length || !hall && !plan.menu ? ' open' : ''}><summary>Order by the tray</summary><div>${UI.trays(plan)}</div></details>
        <details class="ev-more"${Object.keys(plan.feasts).length ? ' open' : ''}><summary>Add a ready-made feast</summary><div>${UI.feasts(plan)}</div></details>` : ''}`;
    },
    decor: plan => `${plan.place === 'hall' ? '<p class="ev-lead">Bringing your own decorator? Skip this step. They’re welcome in every hall.</p>' : '<p class="ev-lead">We set up at your address. Skip this step if you only need food.</p>'}${UI.decorPacks(plan)}
      <h3 class="ev-sub">Your colors</h3>${UI.colors(plan)}<details class="ev-more"${Object.keys(plan.items).length ? ' open' : ''}><summary>Add single pieces</summary><div><div class="ev-list">${UI.decorList(plan)}</div>${UI.sign(plan)}</div></details>`,
    extras: plan => `<div class="ev-list">${UI.extras(plan)}</div>${plan.place === 'hall' ? `<h3 class="ev-sub">Open bar</h3>${UI.bars(plan)}` : ''}`,
    pay: plan => {
      const left = Cart.issues(plan, { ignore: Cart.editing() }), due = Cart.price(plan), old = editing(), minus = old ? 0 : Math.min(credit(), due.today);
      const rows = [['occasion', 'Occasion', [plan.occasion, plan.guests + ' guests', plan.date && longDay(plan.date)]], ['place', 'Place', [where(plan), when(plan), plan.place === 'hall' && plan.layout]],
        ['food', 'Food', [plan.place === 'hall' && find(C.food, plan.food)?.name, plan.menu && find(C.menus, plan.menu).name + ' menu', Object.values(plan.dishes).flat().length && Object.values(plan.dishes).flat().length + ' dishes chosen', Object.keys(plan.trays).length && Object.keys(plan.trays).length + ' dishes by the tray', ...Object.keys(plan.feasts).map(id => find(C.feasts, id).name)]],
        ['decor', 'Décor', [plan.decor && find(C.decor, plan.decor).name, plan.color, Object.keys(plan.items).length && Object.keys(plan.items).length + ' pieces', plan.sign && `“${plan.sign}”`]], ['extras', 'Extras', [...Object.keys(plan.extras).map(id => find(Cart.extras, id).name), plan.bar && find(C.bars, plan.bar).name + ' bar']]];
      return `<dl class="ev-recap">${rows.map(([id, label, values]) => `<div><dt>${label}</dt><dd>${e(values.filter(Boolean).join(', ') || 'None')}</dd><dd><button type="button" class="sx-quiet" data-go="${id}">Change<span class="rp-sr-only"> ${label.toLowerCase()}</span></button></dd></div>`).join('')}</dl>
        ${left.length ? `<div class="ev-left"><h3>Almost there</h3><ul>${left.map(item => `<li><button type="button" data-go="${item.step}">${e(item.text)} ${arrow}</button></li>`).join('')}</ul></div>` : old ? change(old, due) : `
        <h3 class="ev-sub">How would you like to pay?</h3>
        <div class="ev-pays" role="group" aria-label="Payment">${due.mustPayFull ? '' : `<button type="button" data-set="pay:deposit" ${on(plan.pay === 'deposit')}><b>Reserve with a deposit</b><span>${money(due.deposit)} today</span><small>${money(due.total - due.deposit)} due ${e(day(Cart.balanceDue({ plan }), { month: 'long', day: 'numeric' }))}</small></button>`}
          <button type="button" data-set="pay:full" ${on(plan.pay === 'full' || due.mustPayFull)}><b>Pay in full</b><span>${money(due.total)} today</span><small>Nothing more to pay later</small></button></div>
        <ul class="ev-terms"><li><b>Confirmed right away.</b> Your date is held as soon as you pay.</li>
          <li><b>${Cart.refundUntil({ plan }) > Cart.today() ? `Full refund until ${e(day(Cart.refundUntil({ plan }), { month: 'long', day: 'numeric' }))}.` : 'No refund this close to the date.'}</b> After that, move it to a new date within 12 months.</li>
          <li><b>Your deposit counts.</b> It comes off the final bill.</li>${due.security ? `<li><b>${money(due.security)} security deposit.</b> Paid with the balance and returned after the event.</li>` : ''}</ul>
        ${minus ? `<p class="ev-credit">Your Royal Privilege takes <b>${money(minus)}</b> off today’s payment.</p>` : ''}
        <label class="ev-agree"><input type="checkbox" data-agree> <span>I’ve read the booking, refund and cancellation terms.</span></label>
        <button type="button" class="sx-btn sx-solid ev-pay" data-pay>Pay &amp; Reserve ${money(Math.max(0, due.today - minus))}</button><p class="ev-warn" role="alert" data-agree-note hidden>Please accept the terms first.</p>`}`;
    }
  };
  const heads = { occasion: ['What are we celebrating?'], place: ['Where will it be?'], food: ['What’s on the table?'], decor: ['How should it look?'], extras: ['Anything else?'], pay: ['Ready to celebrate?'] };
  const editing = () => Cart.bookings().find(item => item.ref === Cart.editing());
  function change(old, due) {
    const more = due.total - old.total;
    return `<div class="ev-left"><h3>${more > 0 ? `${money(more)} more` : more < 0 ? `${money(-more)} less` : 'The price stays the same'}</h3><p>You’ve paid ${money(old.paid)} of ${money(old.total)}. The new total is ${money(due.total)}${more < 0 && old.paid > due.total ? `, so ${money(old.paid - due.total)} goes back to you` : ', and the difference goes on your balance'}.</p>
      <button type="button" class="sx-btn sx-solid" data-save>Save the changes</button> <button type="button" class="sx-btn" data-drop>Keep it as it was</button></div>`;
  }

  function celebrate(main, { query, dialog }) {
    const shared = location.hash.startsWith('#plan=') && Cart.unpack(location.hash.slice(6));
    if (shared) { Cart.set({ ...Cart.tidy(null), ...shared }); history.replaceState(history.state, '', location.pathname + location.search); }
    if (!query.has('step') && Cart.editing()) R.write('celebration-editing', '');
    const wanted = C.occasions.find(name => name === query.get('occasion'));
    if (wanted) Cart.set({ occasion: wanted });
    if (query.get('package')) Cart.choosePackage(query.get('package'));
    let now = STEPS.some(([id]) => id === query.get('step')) ? query.get('step') : 'occasion';
    main.className = 'sx ev ev-builder';
    main.innerHTML = `${UI.sample}<div class="sx-wrap ev-build"><header class="ev-top"><h1>Build your celebration</h1><nav data-live="steps" aria-label="Steps"></nav></header>
      <div class="ev-main"><h2 id="stepTitle" tabindex="-1"></h2><div class="ev-step"></div><footer class="ev-foot"></footer></div>
      <aside class="ev-sum" aria-labelledby="sumTitle"><details open><summary><span id="sumTitle">Your celebration</span><b></b></summary><div class="ev-sum-in"></div></details></aside></div>`;
    const box = selector => main.querySelector(selector);
    const at = () => STEPS.findIndex(([id]) => id === now);
    if (matchMedia('(max-width:1000px)').matches) box('.ev-sum details').open = false;
    function refresh() {
      const plan = Cart.plan, due = Cart.price(plan), left = Cart.issues(plan, { ignore: Cart.editing() });
      paint(box('[data-live="steps"]'), `<ol>${STEPS.map(([id, name], i) => `<li><button type="button" data-go="${id}"${id === now ? ' aria-current="step"' : ''} class="${left.some(item => item.step === id) ? '' : i < at() ? 'is-done' : ''}">${e(name)}</button></li>`).join('')}</ol>`);
      box('#stepTitle').textContent = heads[now][0];
      paint(box('.ev-step'), step[now](plan));
      const todo = left.filter(item => item.step === now);
      paint(box('.ev-foot'), `${at() ? `<button type="button" class="sx-btn" data-go="${STEPS[at() - 1][0]}">Back</button>` : `<a class="sx-btn" href="${route('banquets')}">See packages</a>`}${now === 'pay' ? '' : `<p role="status">${todo.length ? e(todo[0].text) : ''}</p><button type="button" class="sx-btn sx-solid" data-go="${STEPS[at() + 1][0]}">${e(STEPS[at() + 1][1])} ${arrow}</button>`}`);
      box('.ev-sum summary b').textContent = money(due.total);
      const pack = Cart.packOf(plan);
      paint(box('.ev-sum-in'), `<p class="ev-sum-who">${e([plan.occasion, plan.guests + ' guests', plan.date && day(plan.date), when(plan), where(plan)].filter(Boolean).join(' · '))}</p>
        ${due.lines.length ? `<div class="ev-bill">${bill(plan, { compact: true })}</div>` : '<p class="ev-hint">Your price builds here as you choose.</p>'}
        ${due.total ? `<dl class="ev-dues"><div><dt>Total <small>before tax</small></dt><dd>${money(due.total)}</dd></div><div class="is-today"><dt>Pay today</dt><dd>${money(due.today)}</dd></div>${due.balance ? `<div><dt>Later</dt><dd>${money(due.balance)}</dd></div>` : ''}${due.security ? `<div><dt>Returned after <small>security deposit</small></dt><dd>${money(due.security)}</dd></div>` : ''}</dl>` : ''}
        <p class="ev-sum-do">${pack ? `<button type="button" class="sx-quiet" data-unpack>Start from scratch instead</button>` : ''}<button type="button" class="sx-quiet" data-share>Share this plan</button><button type="button" class="sx-quiet" data-clear>Clear</button></p><p class="ev-hint" role="status" data-share-note></p>`);
    }
    function go(next, { push = true } = {}) {
      now = next;
      const url = new URL(location.href);
      url.searchParams.set('step', now);
      if (push) history.pushState({ step: now }, '', url);
      const part = box('.ev-step');
      part._html = ''; part.replaceChildren();
      part.classList.remove('is-in'); void part.offsetWidth; part.classList.add('is-in');
      refresh();
      scrollTo({ top: 0, behavior: 'instant' });
      box('#stepTitle').focus({ preventScroll: true });
    }
    addEventListener('popstate', () => { const id = new URLSearchParams(location.search).get('step') || 'occasion'; if (STEPS.some(([item]) => item === id)) go(id, { push: false }); });
    UI.wire(main, dialog, refresh);
    Cart.watch(refresh);
    refresh();
    main.addEventListener('click', event => {
      const target = event.target.closest('button,a');
      if (!target) return;
      const data = target.dataset;
      if (data.go) { event.preventDefault(); go(data.go); }
      else if ('unpack' in data) { const plan = Cart.plan; Cart.clear(); Cart.set({ occasion: plan.occasion, guests: plan.guests, date: plan.date, slot: plan.slot, place: plan.place, hall: plan.hall }); go('food'); }
      else if ('clear' in data) { if (confirm('Clear this plan and start again?')) { Cart.clear(); go('occasion'); } }
      else if ('share' in data) share();
      else if ('save' in data) {
        const old = editing(), due = Cart.price(Cart.plan), paid = Math.min(old.paid, due.total);
        Cart.update(old.ref, { plan: Cart.plan, total: due.total, paid });
        Cart.clear();
        location.href = route('my-events', '&booking=' + old.ref);
      }
      else if ('drop' in data) { const ref = Cart.editing(); Cart.clear(); location.href = route('my-events', '&booking=' + ref); }
      else if ('pay' in data) {
        const agreed = box('[data-agree]').checked;
        box('[data-agree-note]').hidden = agreed;
        if (agreed) pay(); else box('[data-agree]').focus();
      }
    });
    async function share() {
      const url = location.href.split('#')[0].replace(/step=[^&]*/, 'step=pay') + '#plan=' + Cart.pack(Cart.plan), note = box('[data-share-note]');
      try {
        if (navigator.share && matchMedia('(pointer:coarse)').matches) await navigator.share({ title: 'Our celebration at Royal India Palace', url });
        else { await navigator.clipboard.writeText(url); note.textContent = 'Link copied. Anyone who opens it sees this plan.'; }
      } catch (error) { if (error?.name !== 'AbortError') prompt('Copy this link to share your plan:', url); }
    }
    function pay() {
      const due = Cart.price(Cart.plan), minus = Math.min(credit(), due.today);
      dialog.className = 'rp-dialog ev-dialog sx';
      dialog.innerHTML = `<h2 id="detailTitle">${money(due.today - minus)} today</h2><p>In the finished site, the restaurant’s secure payment page opens here. This is a preview, so no card is needed and nothing is charged.</p><form method="dialog" class="sx-row"><button class="sx-btn sx-solid" value="done">Finish the preview booking</button><button class="sx-btn">Go back</button></form>`;
      dialog.returnValue = '';
      dialog.showModal();
      dialog.addEventListener('close', () => {
        if (dialog.returnValue !== 'done') return;
        if (minus) R.write('celebration-privilege', { ...R.read('celebration-privilege', {}), used: Cart.today() });
        location.href = route('my-events', '&booking=' + Cart.book().ref + '&new=1');
      }, { once: true });
    }
  }

  /* ---------- My Royal Events ---------- */
  function myEvents(main, { query, dialog }) {
    main.className = 'sx ev ev-mine';
    let shown = query.get('booking'), fresh = query.get('new') === '1';
    const plans = { guests: 0 };
    function draw() {
      const list = Cart.bookings(), booking = list.find(item => item.ref === shown) || list[0], owned = R.read('celebration-privilege', null);
      const ticket = owned ? `<p class="ev-ticket"><b>${e(C.privilege.name)}</b> ${owned.used ? 'Credit used' : `${money(C.privilege.price)} credit, ready for your next event`}</p>` : '';
      if (!booking) return `${UI.sample}<section class="sx-wall ev-mine-top"><div class="sx-wrap"><div><h1>My Royal Events</h1><p>Your bookings, payments and changes, all in one place.</p>${ticket}<div class="sx-row"><a class="sx-btn sx-gold" href="${route('celebrate')}">Book Your Celebration</a><button type="button" class="sx-btn" data-example>See an example</button></div></div></div></section>`;
      const { plan } = booking, due = Cart.price(plan), hall = Cart.hallOf(plan), away = Math.round((Date.parse(plan.date) - Date.parse(Cart.today())) / 864e5), gone = booking.status === 'cancelled', owed = Math.max(0, booking.total - booking.paid), until = Cart.refundUntil(booking);
      const guests = plans.guests || plan.guests, next = guests === plan.guests ? null : Cart.price({ ...plan, guests }), room = hall && guests > hall.capacity;
      const photo = Cart.packOf(plan)?.image || hall?.image || 'resimages/rip/dishes-wine.webp';
      const stops = [['Booked', booking.made, true], ...(plan.menu || Object.keys(plan.trays).length ? [['Final menu and guest count', Cart.shift(plan.date, -14), away < 14]] : []), ['Balance due', Cart.balanceDue(booking), !owed], ...(hall ? [['Doors open for setup', plan.date, false]] : []), ['Celebrate', plan.date, away <= 0]];
      return `${UI.sample}<section class="sx-wall ev-mine-top${gone ? ' is-gone' : ''}"><div class="sx-wrap"><div><h1>${fresh && !gone ? 'You’re booked.' : e(plan.occasion || 'Your event')}</h1>
          <p class="ev-mine-when">${e(longDay(plan.date))}<br>${e([when(plan), where(plan)].filter(Boolean).join(', '))}</p><p class="ev-mine-ref"><b>${gone ? 'Cancelled' : 'Confirmed'}</b> Preview booking ${e(booking.ref)}</p>${ticket}</div>
          ${gone ? '' : `<p class="ev-count"><b>${away}</b><span>${away === 1 ? 'day' : 'days'} to go</span></p>`}</div><img src="${photo}" alt="" width="1200" height="800"></section>
        ${list.length > 1 ? `<nav class="sx-wrap ev-tabs ev-mine-list" aria-label="Your bookings">${list.map(item => `<button type="button" data-booking="${item.ref}" ${on(item === booking)}>${e(item.plan.occasion || 'Event')}, ${e(day(item.plan.date, { month: 'short', day: 'numeric' }))}</button>`).join('')}</nav>` : ''}
        ${gone ? `<section class="sx-band sx-wrap"><h2 class="ev-h2">This event is cancelled</h2><p>${booking.refund ? `${money(booking.refund)} goes back to the card you used.` : 'Your payment can move to a new date within 12 months.'}</p></section>` : `
        <section class="sx-band sx-wrap ev-mine-grid"><div><h2 class="ev-h2">What happens next</h2><ol class="ev-path">${stops.map(([name, date, done]) => `<li class="${done ? 'is-done' : ''}"><b>${name}</b><span>${e(day(date, { month: 'long', day: 'numeric' }))}</span></li>`).join('')}</ol></div>
          <div><h2 class="ev-h2">Payments</h2><dl class="ev-dues"><div><dt>Total <small>before tax</small></dt><dd>${money(booking.total)}</dd></div><div><dt>Paid</dt><dd>${money(booking.paid)}</dd></div><div class="is-today"><dt>${owed ? `Due ${e(day(Cart.balanceDue(booking), { month: 'long', day: 'numeric' }))}` : 'Balance'}</dt><dd>${owed ? money(owed) : 'Paid'}</dd></div>${due.security ? `<div><dt>Security deposit <small>returned after the event</small></dt><dd>${money(due.security)}</dd></div>` : ''}</dl>
            <div class="sx-row">${owed ? `<button type="button" class="sx-btn sx-solid" data-balance>Pay ${money(owed)}</button>` : ''}<button type="button" class="sx-btn" data-print>Print receipt</button></div></div></section>
        <section class="sx-band sx-wrap ev-mine-grid"><div><h2 class="ev-h2">Your booking</h2><div class="ev-bill">${bill(plan)}</div></div>
          <div><h2 class="ev-h2">Make a change</h2><div class="ev-change"><p>Guests ${stepper('count', guests, 'Guests', 5)}</p>${room ? `<p class="ev-warn">${e(hall.name)} holds about ${hall.capacity}.</p>` : next ? `<p>New total <b>${money(next.total)}</b>, ${next.total === booking.total ? 'the same as now' : next.total > booking.total ? money(next.total - booking.total) + ' more' : money(booking.total - next.total) + ' less'}.</p><div class="sx-row"><button type="button" class="sx-btn sx-solid" data-accept>Accept the change</button><button type="button" class="sx-btn" data-keep>Keep ${plan.guests}</button></div>` : ''}</div>
            <ul class="ev-acts">${[['food', 'Change the menu'], ['decor', 'Upgrade the décor'], ['extras', 'Add staff, music or a bar'], ['occasion', 'Move to another date']].map(([id, label]) => `<li><button type="button" data-edit="${id}">${label} ${arrow}</button></li>`).join('')}<li><a href="tel:${e(R.branch?.phone || '')}" data-rpx-pass>Plan a visit: ${e(R.branch?.phoneLabel || 'call the Palace')} ${arrow}</a></li><li><button type="button" data-cancel>Cancel this event ${arrow}</button></li></ul>
            <p class="ev-hint">${until > Cart.today() ? `Full refund until ${e(longDay(until))}.` : 'The refund date has passed. You can still move the event.'}</p></div></section>`}
        <section class="sx-band sx-wrap ev-again"><a class="sx-btn" href="${route('celebrate')}">Plan another celebration</a></section>`;
    }
    const refresh = () => paint(main, draw());
    refresh();
    const current = () => Cart.bookings().find(item => item.ref === shown) || Cart.bookings()[0];
    main.addEventListener('click', event => {
      const target = event.target.closest('button');
      if (!target) return;
      const data = target.dataset, booking = current();
      if (data.booking) { shown = data.booking; fresh = false; plans.guests = 0; }
      else if ('example' in data) {
        const before = Cart.plan;
        Cart.choosePackage('maharaja-birthday');
        let date = Cart.shift(Cart.today(), 52);
        while (!Cart.openSlots('cellar', date).includes('evening')) date = Cart.shift(date, 1);
        Cart.set(Cart.fillMenu({ ...Cart.plan, occasion: 'Birthday', guests: 30, date, slot: 'evening', hall: 'cellar', color: 'Wine and gold' }));
        shown = Cart.book().ref; Cart.set(before);
      }
      else if (data.add) plans.guests = Math.max(1, (plans.guests || booking.plan.guests) + Number(data.add.split(':')[1]));
      else if ('keep' in data) plans.guests = 0;
      else if ('accept' in data) { const plan = { ...booking.plan, guests: plans.guests }, total = Cart.price(plan).total; Cart.update(booking.ref, { plan, total, paid: Math.min(booking.paid, total) }); plans.guests = 0; }
      else if ('balance' in data) return ask(`${money(booking.total - booking.paid)} balance`, 'In the finished site, the restaurant’s secure payment page opens here. Nothing is charged in this preview.', 'Mark it paid', () => Cart.update(booking.ref, { paid: booking.total }));
      else if ('cancel' in data) {
        const refund = Cart.refundUntil(booking) > Cart.today() ? booking.paid : 0;
        return ask('Cancel this event?', refund ? `You’d get ${money(refund)} back, and the date opens up for someone else.` : 'The refund date has passed. Your payment can move to a new date within 12 months.', 'Cancel the event', () => Cart.update(booking.ref, { status: 'cancelled', refund }), 'Keep it');
      }
      else if (data.edit) { Cart.edit(booking.ref); Cart.set(booking.plan); location.href = route('celebrate', '&step=' + data.edit); return; }
      else if ('print' in data) return print();
      else return;
      refresh();
    });
    main.addEventListener('change', event => { if (event.target.dataset.field === 'count') { plans.guests = Math.max(1, Math.min(2000, Math.round(Number(event.target.value)) || current().plan.guests)); refresh(); } });
    function ask(title, text, yes, done, no = 'Go back') {
      dialog.className = 'rp-dialog ev-dialog sx';
      dialog.innerHTML = `<h2 id="detailTitle">${e(title)}</h2><p>${e(text)}</p><form method="dialog" class="sx-row"><button class="sx-btn sx-solid" value="yes">${e(yes)}</button><button class="sx-btn">${e(no)}</button></form>`;
      dialog.returnValue = '';
      dialog.showModal();
      dialog.addEventListener('close', () => { if (dialog.returnValue === 'yes') { done(); refresh(); } }, { once: true });
    }
  }

  window.RestaurantViews = { ...window.RestaurantViews, celebrate, 'my-events': myEvents };
})();
