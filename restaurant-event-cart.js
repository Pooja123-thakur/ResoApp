/* The celebration a guest is putting together: one plan shared by every event screen.
   Everything that decides a price, a date or a conflict is here, with no page code, so a server can take it over later.
   The plan and the preview bookings are kept on this device only. */
globalThis.RestaurantEventCart = (() => {
  const C = globalThis.RestaurantEventCatalog, R = globalThis.Restaurant;
  const byId = (list, id) => list.find(item => item.id === id);
  const packages = C.packageSets.flatMap(set => set.items.map(item => ({ ...item, set: set.id, occasion: set.occasion })));
  const decorItems = C.decorGroups.flatMap(group => group.items.map(([id, name, price, note, deposit = 0]) => ({ id, name, price, note, deposit })));
  const extras = C.extras.flatMap(group => group.items.map(([id, name, price, note, where, unit]) => ({ id, name, price, note, where, unit, group: group.name })));
  const count = value => Math.max(0, Math.min(999, Math.round(Number(value)) || 0));
  const blank = () => ({ occasion: '', date: '', slot: '', time: '', guests: 30, hours: 4, place: '', hall: '', layout: 'Round tables', food: '', menu: '', dishes: {}, trays: {}, feasts: {},
    fulfil: 'pickup', zip: '', decor: '', items: {}, color: '', sign: '', extras: {}, bar: '', pack: '', pay: 'deposit' });
  const object = value => value && typeof value === 'object' && !Array.isArray(value) ? value : {};
  // Plans come from storage and from shared links, so every field is checked before it is used.
  function tidy(raw) {
    const from = object(raw), plan = blank(), text = (key, max = 40) => typeof from[key] === 'string' ? from[key].slice(0, max) : plan[key];
    const known = (key, ids) => ids.includes(from[key]) ? from[key] : plan[key];
    const amounts = (key, ids) => Object.fromEntries(Object.entries(object(from[key])).filter(([id, n]) => ids.includes(id) && count(n)).map(([id, n]) => [id, count(n)]));
    Object.assign(plan, {
      occasion: known('occasion', C.occasions), slot: known('slot', C.slots.map(slot => slot.id)), place: known('place', ['hall', 'away']), hall: known('hall', C.halls.map(hall => hall.id)),
      layout: known('layout', C.layouts), food: known('food', C.food.map(item => item.id)), menu: known('menu', C.menus.map(item => item.id)), decor: known('decor', C.decor.map(item => item.id)),
      fulfil: known('fulfil', ['pickup', 'delivery']), color: known('color', C.colors.map(([name]) => name)), bar: known('bar', C.bars.map(item => item.id)), pack: known('pack', packages.map(item => item.id)),
      pay: known('pay', ['deposit', 'full']), sign: text('sign', 60), zip: text('zip', 5).replace(/\D/g, ''),
      date: /^\d{4}-\d{2}-\d{2}$/.test(from.date) && !Number.isNaN(Date.parse(from.date)) ? from.date : '', time: /^([01]\d|2[0-3]):[0-5]\d$/.test(from.time) ? from.time : '',
      guests: Math.max(1, Math.min(2000, count(from.guests) || plan.guests)), hours: Math.max(2, Math.min(C.hallHours, count(from.hours) || plan.hours)),
      items: amounts('items', decorItems.map(item => item.id)), extras: amounts('extras', extras.map(item => item.id)), feasts: amounts('feasts', C.feasts.map(item => item.id)),
      dishes: Object.fromEntries(C.courses.map(({ id }) => [id, [...new Set(Array.isArray(object(from.dishes)[id]) ? from.dishes[id] : [])].filter(dish => typeof dish === 'string').slice(0, 12)])),
      trays: Object.fromEntries(Object.entries(object(from.trays)).filter(([id]) => dish(id)).map(([id, size]) => [id, { half: count(object(size).half), full: count(object(size).full) }]).filter(([, size]) => size.half || size.full))
    });
    return plan;
  }
  const dish = id => R.menuFor().find(item => item.id === id && !item.sample && C.trayPrices[item.category]);
  const hallOf = plan => plan.place === 'hall' ? byId(C.halls, plan.hall) : undefined;
  const packOf = plan => plan.place === 'hall' ? byId(packages, plan.pack) : undefined;
  const outsideFee = guests => (C.outsideFee.find(([most]) => guests <= most) || C.outsideFee.at(-1))[1];
  function deliveryOf(plan) {
    if (plan.place === 'hall' || plan.fulfil !== 'delivery') return null;
    return C.delivery.find(area => area.zips.some(zip => plan.zip.length === 5 && plan.zip.startsWith(zip))) || null;
  }
  const hoursOf = plan => Math.max(packOf(plan)?.hours || 0, plan.hours);

  /* ---------- price ---------- */
  function price(plan) {
    const hall = hallOf(plan), pack = packOf(plan), food = byId(C.food, plan.food), guests = plan.guests, lines = [];
    const add = (group, label, amount, note = '') => lines.push({ group, label, amount, note });
    const included = (group, label) => add(group, label, 0, 'Included');
    const house = plan.food === 'house' || plan.food === 'mixed' || plan.place !== 'hall';
    if (pack) {
      add('Package', pack.name, pack.price, `Up to ${pack.guests} guests, ${pack.hours} hours`);
      if (guests > pack.guests) add('Package', `${guests - pack.guests} more guests`, (guests - pack.guests) * pack.perGuest, `${R.money(pack.perGuest)} each`);
    }
    if (hall) {
      const base = pack ? byId(C.halls, pack.hall) : null;
      if (!base) add('Hall', hall.name, hall.rental, `Flat rate, up to ${C.hallHours} hours`);
      else if (hall.rental > base.rental) add('Hall', 'Move to ' + hall.name, hall.rental - base.rental, `Instead of ${base.name}`);
      else included('Hall', hall.name);
    }
    // Food
    if (house && plan.menu) {
      const menu = byId(C.menus, plan.menu), base = pack?.menu && byId(C.menus, pack.menu);
      const people = Math.max(guests, C.menuMinimum), each = Math.max(0, menu.price - (base?.price || 0));
      if (base && !each) included('Food', menu.name + ' menu');
      else add('Food', base ? `Upgrade to the ${menu.name} menu` : menu.name + ' menu', each * people, `${R.money(each)} × ${people} guests${people > guests ? ' (minimum)' : ''}`);
    }
    if (house) {
      Object.entries(plan.trays).forEach(([id, size]) => ['half', 'full'].forEach((key, i) => {
        if (size[key]) add('Food', `${dish(id).name}, ${C.traySizes[key].name.toLowerCase()}`, C.trayPrices[dish(id).category][i] * size[key], size[key] > 1 ? `${size[key]} trays` : '');
      }));
      Object.entries(plan.feasts).forEach(([id, n]) => { const feast = byId(C.feasts, id); add('Food', feast.name, feast.price * n, `Serves ${feast.serves * n}`); });
    }
    if (hall && food?.outside) {
      const covered = pack && (pack.food === 'own' || pack.food === 'caterer');
      if (covered) included('Outside food', 'Your own food');
      else add('Outside food', food.id === 'caterer' ? 'Outside caterer access' : 'Outside food access', outsideFee(guests), `Up to ${C.outsideFee.find(([most]) => guests <= most)?.[0] || 400} guests`);
    }
    const area = deliveryOf(plan);
    if (area) add('Delivery', area.name, area.price, plan.zip);
    // Décor
    if (plan.decor || pack?.decor) {
      const base = byId(C.decor, pack?.decor), chosen = byId(C.decor, plan.decor) || base, more = chosen.price - (base?.price || 0);
      if (base && more <= 0) included('Décor', base.name + ' décor');
      else add('Décor', base ? `Upgrade to ${chosen.name} décor` : chosen.name + ' décor', more);
    }
    const counted = (group, list, chosen, given = {}) => list.forEach(item => {
      const extra = Math.max(0, (chosen[item.id] || 0) - (given[item.id] || 0));
      if (given[item.id]) included(group, (given[item.id] > 1 ? given[item.id] + ' × ' : '') + item.name);
      if (!extra || item.where === 'hall' && !hall || item.where === 'away' && hall) return;
      const times = item.unit === 'hour' ? hoursOf(plan) : item.unit === 'guest' ? guests : 1;
      const how = item.unit === 'hour' ? `${extra} × ${times} hours` : item.unit === 'guest' ? `${guests} guests` : extra > 1 ? `${extra} × ${R.money(item.price)}` : '';
      add(group, (given[item.id] ? 'Extra ' : '') + item.name, item.price * extra * times, how);
    });
    counted('Décor', decorItems, plan.items, pack?.items);
    counted('Extras', extras, plan.extras, pack?.extras);
    if (hall && plan.bar) { const bar = byId(C.bars, plan.bar), hours = hoursOf(plan); add('Bar', bar.name + ' bar', bar.rate * guests * hours, `${guests} guests × ${hours} hours`); }

    const sum = test => lines.filter(test).reduce((total, line) => total + line.amount, 0);
    const subtotal = sum(() => true), foodTotal = sum(line => line.group === 'Food'), decorTotal = sum(line => line.group === 'Décor');
    const has = { hall: Boolean(hall), food: foodTotal > 0, decor: decorTotal > 0, outside: Boolean(hall && food?.outside) };
    const offers = pack ? [] : C.offers.filter(offer => offer.needs.every(key => has[key]) && !offer.without?.some(key => has[key]) && subtotal >= (offer.minimum || 0))
      .map(offer => ({ ...offer, saving: Math.min(offer.cap || Infinity, offer.amount || Math.round((offer.of === 'food' ? foodTotal : subtotal) * offer.percent / 100)) })).sort((a, b) => b.saving - a.saving);
    const offer = offers[0] || null, total = Math.max(0, subtotal - (offer?.saving || 0));
    const deposit = !hall ? total : pack ? Math.min(total, pack.deposit) : Math.round(total * C.payment.hallPercent / 100);
    const rentals = decorItems.reduce((all, item) => all + item.deposit * (plan.items[item.id] || 0), 0);
    const today = plan.pay === 'full' ? total : deposit;
    return { lines, subtotal, offer, total, deposit, today, balance: total - today, has, security: (hall ? C.payment.security : 0) + rentals, gifts: C.gifts.filter(gift => gift.needs.every(key => has[key])).map(gift => gift.text), mustPayFull: !hall };
  }

  /* ---------- dates: a made-up calendar, the same on every visit ---------- */
  const dayOf = date => { const day = new Date(date); day.setHours(12); return `${day.getFullYear()}-${String(day.getMonth() + 1).padStart(2, '0')}-${String(day.getDate()).padStart(2, '0')}`; };
  const today = () => R.status(R.branch).date || dayOf(new Date());
  function shift(day, days) { const date = new Date(day + 'T12:00:00Z'); date.setUTCDate(date.getUTCDate() + days); return date.toISOString().slice(0, 10); }
  const taken = (room, day, slot) => {
    let hash = 7;
    for (const letter of room + day + slot) hash = (hash * 31 + letter.charCodeAt(0)) % 9973;
    const weekday = new Date(day + 'T12:00:00Z').getUTCDay();
    return hash % 100 < (weekday === 6 ? 58 : weekday % 7 === 0 || weekday === 5 ? 36 : 12);
  };
  // A hall is free when every room it uses is free, so both halls together and each hall alone can never be booked over each other.
  function openSlots(hallId, day, bookings = bookingList(), ignore = '') {
    const hall = byId(C.halls, hallId);
    if (!hall || !day || day <= today()) return [];
    return C.slots.filter(({ id }) => hall.rooms.every(room => !taken(room, day, id) && !bookings.some(item => item.ref !== ignore && item.status === 'confirmed' && item.plan.place === 'hall' && item.plan.date === day && item.plan.slot === id
      && byId(C.halls, item.plan.hall)?.rooms.includes(room)))).map(slot => slot.id);
  }

  /* ---------- what still stops a booking. `step` is where to fix it ---------- */
  function issues(plan, { ignore } = {}) {
    const list = [], need = (step, text) => list.push({ step, text }), hall = hallOf(plan), bill = price(plan);
    if (!plan.occasion) need('occasion', 'Choose your occasion');
    if (!plan.date) need('occasion', 'Choose a date');
    else if (plan.date <= today()) need('occasion', 'Choose a date that’s still to come');
    if (!plan.place) need('place', 'Choose where it takes place');
    if (plan.place === 'hall') {
      if (!hall) need('place', 'Choose a hall');
      else if (plan.guests > hall.capacity) need('place', `${hall.name} holds about ${hall.capacity}. Choose a larger hall.`);
      else if (plan.date > today()) {
        if (!plan.slot) need('place', 'Choose midday or evening');
        else if (!openSlots(plan.hall, plan.date, bookingList(), ignore).includes(plan.slot)) need('place', 'That time was just taken. Choose another.');
      }
      if (!plan.food) need('food', 'Tell us about the food');
      if ((plan.food === 'house' || plan.food === 'mixed') && !bill.has.food && !packOf(plan)?.menu) need('food', 'Choose a menu or some trays');
    } else if (plan.place === 'away') {
      if (!plan.time) need('place', 'Choose a time');
      if (plan.fulfil === 'delivery' && !deliveryOf(plan)) need('place', plan.zip.length === 5 ? 'We’d need to check delivery to ' + plan.zip + '. Choose pickup, or call us.' : 'Enter the delivery ZIP code');
      if (!bill.total) need('food', 'Add some food or décor');
    }
    return list;
  }

  /* ---------- the dishes on a per-person menu ---------- */
  const courseDishes = course => R.menuFor().filter(item => !item.sample && course.from.includes(item.category));
  function fillMenu(plan) {
    const menu = byId(C.menus, plan.menu);
    if (!menu) return plan;
    const dishes = Object.fromEntries(C.courses.map(course => {
      const open = courseDishes(course).map(item => item.id), chosen = (plan.dishes[course.id] || []).filter(id => open.includes(id));
      return [course.id, [...new Set([...chosen, ...course.favorites, ...open])].filter(id => open.includes(id)).slice(0, menu.courses[course.id])];
    }));
    return { ...plan, dishes };
  }

  /* ---------- plan, bookings and sharing ---------- */
  let plan = tidy(R.read('celebration', null));
  if (plan.date && plan.date <= today()) plan.date = plan.slot = '';
  const listeners = new Set();
  function settle(next) {
    if (next.pack && next.place === 'hall' && !next.hall) next.hall = packOf(next).hall;
    const hall = hallOf(next);
    if (hall && next.date && next.slot && !openSlots(next.hall, next.date, bookingList(), editing()).includes(next.slot)) next.slot = '';
    return next;
  }
  function set(changes) {
    plan = settle(tidy({ ...plan, ...changes }));
    R.write('celebration', plan);
    listeners.forEach(listen => listen(plan));
    return plan;
  }
  // The plan as it would be with a package in it. Guests, date and a matching occasion are kept.
  function withPackage(id, from = plan) {
    const pack = byId(packages, id);
    if (!pack) return from;
    const match = byId(C.packageSets, pack.set).match;
    const roomy = from.guests > byId(C.halls, pack.hall).capacity ? C.halls.find(hall => hall.capacity >= from.guests)?.id : '';
    return tidy({ ...from, pack: id, place: 'hall', hall: roomy || pack.hall, food: pack.food, menu: pack.menu || '', dishes: {}, decor: pack.decor || '', items: { ...pack.items }, extras: { ...pack.extras }, hours: pack.hours, trays: {}, feasts: {}, bar: '',
      occasion: match.test(from.occasion) ? from.occasion : pack.occasion });
  }
  const choosePackage = id => set(withPackage(id));
  // What a guest told a chat agent, as changes to the plan.
  function fromChat(chat) {
    const picks = object(chat?.picks), changes = {};
    const occasion = { 'Family gathering': 'Family reunion' }[chat?.occasion] || chat?.occasion, hall = C.halls.find(item => item.name === chat?.hall);
    const kin = { Birthday: /birthday|sweet/i, Engagement: /engage|mehndi/i, 'Corporate event': /corporate|fundrais/i }[occasion];
    if (C.occasions.includes(occasion) && !kin?.test(plan.occasion)) changes.occasion = occasion;
    if (chat?.guests) changes.guests = chat.guests;
    if (chat?.date) changes.date = chat.date;
    if (chat?.hours) changes.hours = chat.hours;
    if (hall) Object.assign(changes, { place: 'hall', hall: hall.id });
    if (picks.banquets) Object.assign(changes, { place: 'hall', food: picks.banquets === 'own' ? 'own' : 'house' }, picks.banquets === 'own' ? {} : { menu: plan.menu || 'classic' }, picks.banquets === 'complete' ? { decor: plan.decor || 'royal' } : {});
    if (byId(C.bars, picks.ballroom)) Object.assign(changes, { place: 'hall', bar: picks.ballroom });
    if (byId(C.menus, picks.catering)) Object.assign(changes, { menu: picks.catering, place: changes.place || plan.place || 'away' }, (changes.place || plan.place) === 'hall' ? { food: 'house' } : {});
    if (byId(C.decor, picks.decor)) changes.decor = picks.decor;
    if (chat?.fulfil && (changes.place || plan.place) !== 'hall') changes.fulfil = chat.fulfil.toLowerCase();
    if (chat?.zip) changes.zip = chat.zip;
    return changes;
  }
  const bookingList = () => { const list = R.read('celebration-bookings', []); return Array.isArray(list) ? list.filter(item => item?.ref && item.plan).map(item => ({ ...item, plan: tidy(item.plan) })) : []; };
  const saveBookings = list => R.write('celebration-bookings', list);
  const editing = () => R.read('celebration-editing', '') || '';
  const code = () => 'RIP-' + Array.from({ length: 5 }, () => 'ACDEFGHJKMNPQRTUVWXY3479'[Math.floor(Math.random() * 24)]).join('');
  function book() { // a preview booking: nothing is sent or charged
    const bill = price(plan), booking = { ref: code(), status: 'confirmed', plan, total: bill.total, paid: bill.today, made: today() };
    saveBookings([booking, ...bookingList()]);
    plan = blank(); R.write('celebration', plan);
    return booking;
  }
  function update(ref, change) {
    const list = bookingList().map(item => item.ref === ref ? { ...item, ...change } : item);
    saveBookings(list);
    return list.find(item => item.ref === ref);
  }
  const refundUntil = booking => shift(booking.plan.date, -(hallOf(booking.plan) ? C.payment.refundDays : C.payment.refundDaysNoHall));
  const balanceDue = booking => { const day = shift(booking.plan.date, -C.payment.balanceDays); return day > today() ? day : today(); };
  const changed = value => { const empty = blank(); return Object.fromEntries(Object.entries(value).filter(([key, item]) => JSON.stringify(item) !== JSON.stringify(empty[key]))); };
  const pack = value => encodeURIComponent(JSON.stringify(changed(value)));
  function unpack(text) { try { return tidy(JSON.parse(decodeURIComponent(text))); } catch { return null; } }

  return { catalog: C, packages, decorItems, extras, get plan() { return plan; }, set, clear() { plan = blank(); R.write('celebration', plan); R.write('celebration-editing', ''); listeners.forEach(listen => listen(plan)); },
    watch(listen) { listeners.add(listen); }, withPackage, choosePackage, fromChat, price, issues, openSlots, outsideFee, deliveryOf, hallOf, packOf, hoursOf, courseDishes, fillMenu, trayDish: dish, tidy, today, shift,
    book, bookings: bookingList, update, refundUntil, balanceDue, editing, edit(ref) { R.write('celebration-editing', ref); }, pack, unpack };
})();
