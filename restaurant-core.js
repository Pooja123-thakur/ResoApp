/* Shared catalog, location, calendar and demonstration bag logic. */
(() => {
  const config = globalThis.RestaurantData;
  const prefix = 'restaurant:' + config.id + ':';
  function read(key, fallback) {
    try { return JSON.parse(localStorage.getItem(prefix + key)) ?? fallback; } catch { return fallback; }
  }
  function write(key, value) {
    try { localStorage.setItem(prefix + key, JSON.stringify(value)); } catch { /* Browser storage is optional. */ }
  }
  const draft = new URLSearchParams(location.search).get('preview') === '1' ? read('draft', null) : null;
  const data = draft ? { ...config, ...draft, id: config.id } : config;
  const branchKey = draft ? 'preview-branch' : 'branch';
  const bagKey = draft ? 'preview-bag' : 'bag';
  const branches = data.branches.filter(branch => branch.active !== false);
  const savedBranchId = read(branchKey, '');
  const savedBranch = branches.find(item => item.id === savedBranchId);
  let branch = savedBranch || branches[0];
  let branchSelected = Boolean(savedBranch);
  let bag = read(bagKey, { branchId: null, lines: [] });
  if (!Array.isArray(bag?.lines) || bag.branchId !== branch?.id) bag = { branchId: branch?.id, lines: [] };

  const emit = event => document.dispatchEvent(new CustomEvent('restaurant:' + event));
  const weekday = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  function localParts(date, timeZone) {
    const parts = new Intl.DateTimeFormat('en-CA', { timeZone, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(date);
    const values = Object.fromEntries(parts.map(part => [part.type, part.value]));
    return { date: values.year + '-' + values.month + '-' + values.day, minutes: Number(values.hour) * 60 + Number(values.minute) };
  }
  const minutes = time => {
    if (!/^([01]\d|2[0-3]):[0-5]\d$|^24:00$/.test(time || '')) return NaN;
    return Number(time.slice(0, 2)) * 60 + Number(time.slice(3));
  };
  function shiftDate(day, offset) {
    const date = new Date(day + 'T12:00:00Z');
    date.setUTCDate(date.getUTCDate() + offset);
    return date.toISOString().slice(0, 10);
  }
  const dayIndex = date => new Date(date + 'T12:00:00Z').getUTCDay();
  function intervals(service, day) {
    const source = Object.hasOwn(service.specialHours || {}, day) ? service.specialHours[day] : service.hours?.[dayIndex(day)];
    if (!Array.isArray(source)) return null;
    return source.filter(pair => Array.isArray(pair) && pair.length === 2).map(([open, close]) => [minutes(open), minutes(close)])
      .filter(([open, close]) => Number.isFinite(open) && Number.isFinite(close) && open < 1440 && open !== close)
      .map(([open, close]) => [open, close > open ? close : close + 1440]).sort((a, b) => a[0] - b[0]);
  }
  const timeLabel = (minute, locale = 'en-US') => new Intl.DateTimeFormat(locale, { hour: 'numeric', minute: '2-digit', timeZone: 'UTC' })
    .format(new Date(Date.UTC(2000, 0, 1, 0, minute % 1440)));
  const hoursLabel = (list, locale) => list == null ? 'Hours unavailable' : list.length
    ? list.map(([open, close]) => timeLabel(open, locale) + ' – ' + timeLabel(close, locale)).join(', ') : 'Closed';
  function status(location, now = new Date(), serviceName) {
    const unknown = { state: 'unknown', label: 'Hours unavailable', today: 'Hours unavailable' };
    const service = serviceName ? location?.serviceHours?.[serviceName] : location;
    if (!location?.timeZone || !service) return unknown;
    let local;
    try { local = localParts(now, location.timeZone); } catch { return unknown; }
    const today = intervals(service, local.date);
    const yesterday = Object.hasOwn(service.specialHours || {}, local.date) ? [] : intervals(service, shiftDate(local.date, -1)) || [];
    const active = [...(today || []), ...yesterday.map(([a,b]) => [a - 1440,b - 1440])]
      .filter(([a,b]) => local.minutes >= a && local.minutes < b);
    const result = { ...unknown, date: local.date, today: hoursLabel(today, location.locale) };
    if (active.length) return { ...result, state: 'open', label: 'Open now · Closes ' + timeLabel(Math.max(...active.map(([,b]) => b)), location.locale) };
    if (!today) return result;
    for (let offset = 0; offset <= 14; offset++) {
      const date = shiftDate(local.date, offset);
      const next = (intervals(service, date) || []).find(([open]) => offset || open > local.minutes);
      if (next) return { ...result, state: 'closed', label: 'Closed · Opens ' + (offset ? weekday[dayIndex(date)] : 'today') + ' at ' + timeLabel(next[0], location.locale) };
    }
    return { ...result, state: 'closed', label: 'Closed · Next opening unavailable' };
  }
  function localClock(location, now) {
    const local = location?.timeZone ? localParts(now, location.timeZone) : null;
    return local ? local.date + 'T' + String(Math.floor(local.minutes / 60)).padStart(2, '0') + ':' + String(local.minutes % 60).padStart(2, '0') : '';
  }
  const visibleAtBranch = (item, location) => item.enabled !== false && (!item.branchId || item.branchId === location?.id);
  function active(items, location, now = new Date()) {
    const clock = localClock(location, now);
    return (items || []).filter(item => visibleAtBranch(item, location)
      && (!item.start || clock && item.start <= clock) && (!item.end || clock && clock < item.end));
  }
  function upcomingOffers(items, location, now = new Date()) {
    const clock = localClock(location, now);
    if (!clock) return [];
    return (items || []).filter(item => visibleAtBranch(item, location)
      && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(item.start) && clock < item.start
      && (!item.end || item.start < item.end)).sort((a, b) => a.start.localeCompare(b.start));
  }
  function menuFor(location = branch) {
    const overrides = location?.menuOverrides || {};
    return data.dishes.map(dish => ({ ...dish, ...overrides[dish.id], id: dish.id })).filter(dish => dish.available !== false);
  }
  function combosFor(location = branch, now = new Date()) {
    const dishes = new Map(menuFor(location).map(dish => [dish.id, dish]));
    return active(data.offers, location, now).flatMap(offer => {
      if (offer.kind !== 'combo' || !Array.isArray(offer.dishIds) || offer.dishIds.length < 2) return [];
      const items = offer.dishIds.map(id => dishes.get(id));
      return items.every(Boolean) ? [{ ...offer, items }] : [];
    });
  }
  function orderingMethods(location = branch, now = new Date()) {
    if (!location || location.active === false) return {};
    const defaults = data.ordering || {};
    const local = location.ordering || {};
    const policy = { ...defaults, ...local };
    const paused = settings => settings.paused === true || Date.parse(settings.pausedUntil) > now.getTime();
    if (policy.enabled === false || paused(policy)) return {};
    return Object.fromEntries(['delivery','pickup'].flatMap(method => {
      const settings = { ...defaults[method], ...local[method] };
      const url = settings.url || location.orderUrl;
      if (settings.enabled !== true || !url || paused(settings)) return [];
      const schedule = status(location, now, method);
      if (schedule.state === 'closed' && settings.allowScheduled !== true) return [];
      return [[method, { ...settings, url, schedule }]];
    }));
  }
  function select(id) {
    const next = branches.find(item => item.id === id);
    if (!next) return false;
    if (next === branch) {
      if (!branchSelected) {
        branchSelected = true;
        write(branchKey, id);
        emit('branch');
      }
      return true;
    }
    if (bag.lines.length && !confirm('Switch locations and clear the items in your current bag?')) return false;
    branch = next;
    branchSelected = true;
    bag = { branchId: id, lines: [] };
    write(branchKey, id);
    write(bagKey, bag);
    emit('branch'); emit('bag');
    return true;
  }
  const address = location => [location?.street, location?.city, [location?.state, location?.postalCode].filter(Boolean).join(' '), location?.country].filter(Boolean).join(', ');
  function whatsappUrl(location = branch) {
    const value = String(location?.whatsapp ?? '').trim();
    if (!/^\+?[\d(). -]+$/.test(value)) return '';
    const number = value.replace(/\D/g, '');
    if (!/^[1-9]\d{6,14}$/.test(number)) return '';
    const greeting = 'Hello, I have a question about ' + location.name + '.';
    return 'https://wa.me/' + number + '?text=' + encodeURIComponent(greeting);
  }
  function appLinks() {
    const { appleUrl, androidUrl } = data.app || {};
    return {
      apple: /^https:\/\/apps\.apple\.com\//.test(appleUrl || '') ? appleUrl : '',
      android: /^https:\/\/play\.google\.com\//.test(androidUrl || '') ? androidUrl : ''
    };
  }
  function giftCardUrl(location = branch) {
    try {
      const url = new URL(location?.giftCardUrl);
      return url.protocol === 'https:' ? url.href : '';
    } catch { return ''; }
  }
  const mapUrl = (location, directions = false) => 'https://www.google.com/maps/' + (directions ? 'dir/?api=1&destination=' : 'search/?api=1&query=') + encodeURIComponent(address(location));
  const mapEmbedUrl = location => 'https://www.google.com/maps?output=embed&q=' + encodeURIComponent(address(location));
  const formatter = () => new Intl.NumberFormat(branch?.locale || 'en-US', { style: 'currency', currency: branch?.currency || 'USD' });
  const minorUnits = () => 10 ** formatter().resolvedOptions().maximumFractionDigits;
  const money = minor => minor == null ? 'Price unavailable' : formatter().format(minor / minorUnits());
  const quantity = () => bag.lines.reduce((sum, line) => sum + line.quantity, 0);
  function popularity(dish) {
    const metric = dish.popularity;
    return metric?.verified === true && Number.isInteger(metric.completedOrders) && metric.completedOrders >= 0 && metric.period
      ? new Intl.NumberFormat(branch?.locale || 'en-US').format(metric.completedOrders) + ' completed orders · ' + metric.period : '';
  }
  // A note for the whole order, kept with the bag.
  const NOTE_LENGTH = 300;
  function setNote(text) { bag.note = String(text ?? '').slice(0, NOTE_LENGTH); write(bagKey, bag); emit('note'); }
  function saveBag() { write(bagKey, bag); emit('bag'); }
  function add(dishId, quantity, optionIds = []) {
    const dish = menuFor().find(item => item.id === dishId);
    if (!branch || !dish || dish.price == null || !Number.isInteger(quantity) || quantity < 1 || quantity > 99) return false;
    const options = [...new Set(optionIds)].sort();
    const configured = (dish.modifiers || []).filter(choice => options.includes(choice.id));
    if (configured.length !== options.length) return false;
    const key = JSON.stringify([dishId, options]);
    const existing = bag.lines.find(line => line.key === key);
    if (existing) existing.quantity = Math.min(99, existing.quantity + quantity);
    else bag.lines.push({ key, dishId, name: dish.name, image: dish.image, options: configured.map(option => option.label), unit: dish.price + configured.reduce((sum, option) => sum + option.price, 0), quantity });
    saveBag();
    return true;
  }
  /* Sharing tables sold at one price. The saving is measured against the menu. */
  function feastsFor(location = branch, now = new Date()) {
    const dishes = new Map(menuFor(location).map(dish => [dish.id, dish]));
    return active(data.feasts, location, now).flatMap(feast => {
      const items = (feast.items || []).map(([id, count]) => ({ dish: dishes.get(id), count }));
      if (!items.length || items.some(item => item.dish?.price == null)) return [];
      const menuPrice = items.reduce((sum, item) => sum + item.dish.price * item.count, 0);
      return [{ ...feast, items, menuPrice, saving: Math.max(0, menuPrice - feast.price) }];
    });
  }
  function addFeast(feastId, quantity = 1) {
    const feast = feastsFor().find(item => item.id === feastId);
    if (!feast || !Number.isInteger(quantity) || quantity < 1 || quantity > 99) return false;
    const key = 'feast:' + feastId;
    const existing = bag.lines.find(line => line.key === key);
    if (existing) existing.quantity = Math.min(99, existing.quantity + quantity);
    else bag.lines.push({ key, feastId, name: feast.title, image: feast.image,
      options: feast.items.map(({ dish, count }) => (count > 1 ? count + ' × ' : '') + dish.name), unit: feast.price, quantity });
    saveBag();
    return true;
  }
  // Dishes with no meat or fish named on the menu.
  const meatless = dish => Boolean(dish.dietary?.includes('Vegetarian') || dish.ingredients?.length
    && !/chicken|lamb|goat|fish|salmon|shrimp|minced|meat|seekh|keema|wings|mixed grill|broth/i.test(dish.name + ' ' + dish.ingredients.join(' ')));
  // A round photo for a menu category, as HTML. Decorative: the category name always sits beside it.
  function categoryPhoto(id) {
    const { image, at } = data.categoryPhotos?.[id] || { image: data.categories[id]?.[1] };
    if (!image) return '';
    const origin = point => Math.max(0, Math.min(100, (point / 100 * at[2] - .5) / (at[2] - 1) * 100)).toFixed(1) + '%';
    return `<span class="dish-round" aria-hidden="true"><img src="resimages/${image}.webp" alt="" width="800" height="800" loading="lazy" decoding="async"${at ? ` style="scale:${at[2]};transform-origin:${origin(at[0])} ${origin(at[1])}"` : ''}></span>`;
  }
  function update(key, value) {
    if (!Number.isInteger(value) || value < 0 || value > 99) return;
    bag.lines = bag.lines.flatMap(line => line.key !== key ? [line] : value ? [{ ...line, quantity: value }] : []);
    saveBag();
  }
  globalThis.Restaurant = {
    data, branches, get branch() { return branch; }, get branchSelected() { return branchSelected; }, get bag() { return bag.lines; }, read, write, select, status, active, upcomingOffers,
    weekday, hoursLabel, intervals, address, whatsappUrl, appLinks, giftCardUrl, mapUrl, mapEmbedUrl, money, minorUnits, menuFor, combosFor, feastsFor, addFeast, orderingMethods, popularity, quantity, add, update, meatless, categoryPhoto,
    get note() { return typeof bag.note === 'string' ? bag.note : ''; }, setNote, NOTE_LENGTH,
    get preview() { return Boolean(draft); }
  };
})();
