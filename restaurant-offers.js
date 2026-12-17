/* The $100 tables, rewards, gift cards and public events.
   The homepage and the offers pages both use these. Terms and prices live in restaurant-plans.js. */
(() => {
  const R = window.Restaurant, data = R.data;
  const e = value => String(value ?? '').replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
  const money = minor => R.money(minor).replace(/\.00$/, '');
  const route = view => 'restaurant.html?view=' + view + (R.preview ? '&preview=1' : '');
  const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.dataset.motion === 'off';
  const arrow = '<svg class="ico" aria-hidden="true"><use href="#i-arrow"/></svg>';
  const today = () => R.status(R.branch).date || new Date().toISOString().slice(0, 10);
  const mail = (subject, body) => R.branch?.email ? `mailto:${R.branch.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}` : '';
  const call = (label, css = 'sx-btn') => R.branch?.phone ? `<a class="${css}" href="tel:${e(R.branch.phone)}" data-rpx-pass>${e(label)}</a>` : '';

  /* ---------- combo meals: sharing tables and plate-and-drink pairs in one place ---------- */
  function mountMeals(host, { level = 2 } = {}) {
    const total = items => items.every(({ dish }) => dish.price != null) ? items.reduce((sum, { dish, count }) => sum + dish.price * count, 0) : null;
    const tables = R.feastsFor().map(feast => ({ ...feast, kind: 'feast', tab: 'feast-tab-' + feast.id, about: feast.diet, foot: 'Feeds ' + feast.serves }));
    const pairs = R.combosFor().map(combo => {
      const [name, drink] = combo.title.split(' & '), items = combo.items.map(dish => ({ dish, count: 1 }));
      return { ...combo, kind: 'combo', tab: 'combo-tab-' + combo.id, items, price: total(items), short: name, about: drink ? 'with ' + drink.toLowerCase() : '' };
    });
    const meals = [...tables, ...pairs], cheapest = Math.min(...pairs.map(pair => pair.price ?? Infinity));
    host.hidden = !meals.length;
    if (!meals.length) return;
    let index = 0, count = meals[0].serves || 1, counted = false, addTimer;
    host.classList.add('sx-meals');
    const intro = [pairs.length && (cheapest < Infinity ? `a plate with its drink from ${money(cheapest)}` : 'a plate with its drink'), tables.length && `a whole table of dishes for ${money(tables[0].price)}`].filter(Boolean).join(', or ');
    const choice = meal => `<button type="button" id="${e(meal.tab)}" aria-controls="mealBill" aria-pressed="false" data-meal="${meals.indexOf(meal)}">
            <img src="${meal.spread ? `resimages/${e(meal.spread)}-small.webp` : e(meal.image)}" alt="" width="416" height="240" loading="lazy" decoding="async">
            <b>${e(meal.short || meal.title)}</b> <span>${e(meal.about)}</span> <em>${[meal.foot, meal.price == null ? '' : money(meal.price)].filter(Boolean).join(' · ')}</em></button>`;
    const group = (title, list) => list.length ? `<div class="sx-meals-group" role="group" aria-label="${title}" style="--n:${list.length}"><h${level + 1}>${title}</h${level + 1}><div>${list.map(choice).join('')}</div></div>` : '';
    host.innerHTML = `
      <header class="sx-meals-head"><h${level}>Combo meals</h${level}><p>${e(intro[0].toUpperCase() + intro.slice(1))}.</p></header>
      <div class="sx-meals-photo"></div>
      <div class="sx-bill" id="mealBill" role="region" aria-label="Your choice">
        <div class="sx-tables-detail"></div>
        <div class="sx-count" role="group" aria-labelledby="mealCountLabel"><span id="mealCountLabel"></span>
          <button type="button" data-count="-1" aria-label="One fewer">−</button><output id="mealCount" aria-live="off"></output><button type="button" data-count="1" aria-label="One more">+</button></div>
        <div class="sx-math" role="status"></div>
        <div class="sx-tables-buy"><button type="button" class="sx-btn sx-solid" data-add-meal></button>${call('Call to order')}</div>
      </div>
      <div class="sx-meals-rail" style="--all:${meals.length}">${group('For the whole table', tables)}${group('A plate and a drink', pairs)}</div>`;
    const buttons = [...host.querySelectorAll('[data-meal]')], photo = host.querySelector('.sx-meals-photo');
    const add = host.querySelector('[data-add-meal]'), bill = host.querySelector('.sx-bill'), math = host.querySelector('.sx-math');
    const sets = meal => meal.serves ? Math.ceil(count / meal.serves) : count;
    function paintMath() {
      const meal = meals[index], n = sets(meal), sum = meal.price * n, shared = meal.kind === 'feast';
      host.querySelector('#mealCount').textContent = count;
      math.innerHTML = meal.price == null ? '<p>Ask the restaurant for the price.</p>' : `<p class="sx-bill-total"><span>${n} ${shared ? (n === 1 ? 'table' : 'tables') : n === 1 ? 'combo' : 'combos'}${meal.saving ? `<small>On the menu <s>${money(meal.menuPrice * n)}</s></small>` : ''}</span><strong>${money(sum)}</strong></p>
        ${shared ? `<p>${money(Math.round(sum / count))} a person${meal.saving ? ' · ' + money(meal.saving * n) + ' less than the menu' : ''}</p>` : ''}
        ${shared && count > 24 ? `<a href="${route('catering')}#planner" data-rpx-pass data-chat="catering">For a group this size, ask the catering agent about trays</a>` : ''}`;
      clearTimeout(addTimer);
      add.hidden = meal.price == null;
      add.textContent = 'Add ' + (n === 1 ? 'this ' + (shared ? 'table' : 'combo') : n + (shared ? ' tables' : ' combos')) + ' to order';
    }
    function paint(next) {
      const way = next < index ? -1 : 1, changed = meals[next].kind !== meals[index].kind;
      index = next;
      const meal = meals[index];
      // until someone sets a number, count the people this table feeds, or one combo
      if (changed) counted = false;
      if (!counted) count = meal.serves || 1;
      buttons.forEach((button, i) => button.setAttribute('aria-pressed', String(i === index)));
      setDown(photo, meal, way);
      bill.dataset.kind = meal.kind;
      host.querySelector('#mealCountLabel').textContent = meal.kind === 'feast' ? 'How many are eating?' : 'How many combos?';
      host.querySelector('.sx-tables-detail').innerHTML = `<h${level + 1}>${e(meal.title)}</h${level + 1}>${meal.line ? `<p class="sx-tables-line">${e(meal.line)}</p>` : ''}${dishRows(meal.items)}`;
      paintMath();
    }
    host.addEventListener('click', event => {
      const choice = event.target.closest('[data-meal]');
      if (choice) { if (Number(choice.dataset.meal) !== index) paint(Number(choice.dataset.meal)); return; }
      const step = event.target.closest('[data-count]'), meal = meals[index];
      if (step) { counted = true; count = Math.max(1, Math.min(meal.kind === 'feast' ? 60 : 20, count + Number(step.dataset.count))); return paintMath(); }
      if (!event.target.closest('[data-add-meal]')) return;
      const n = sets(meal), added = meal.kind === 'feast' ? R.addFeast(meal.id, n) : meal.items.every(({ dish }) => R.add(dish.id, n));
      add.textContent = added ? 'Added to your order' : 'Could not be added';
      clearTimeout(addTimer);
      addTimer = setTimeout(paintMath, 1800);
    });
    paint(0);
  }
  // The last spread is cleared to one side while the next is set down.
  function setDown(photo, meal, way) {
    const image = new Image(1300, 750), last = photo.lastElementChild;
    if (!last) image.loading = 'lazy';
    image.decoding = 'async';
    image.src = meal.spread ? 'resimages/' + meal.spread + '.webp' : /\.\w+$/.test(meal.image) ? meal.image : 'resimages/' + meal.image + '.webp';
    image.alt = meal.spreadAlt || '';
    image.className = meal.spread ? 'is-laid' : '';
    while (photo.children.length > 1) photo.firstElementChild.remove();
    photo.append(image);
    if (last && (calm() || !last.animate)) last.remove();
    else if (last) {
      last.alt = '';
      last.animate([{ opacity: 1 }, { opacity: 0, translate: `${way * -9}% 0`, scale: .94 }], { duration: 420, easing: 'cubic-bezier(.5,0,.9,.5)', fill: 'forwards' }).onfinish = () => last.remove();
      image.animate([{ opacity: 0, translate: `${way * 12}% 0`, rotate: `${way * 5}deg`, scale: .88 }, { opacity: 1, offset: .5 }, { translate: '0 0', rotate: '0deg', scale: 1 }], { duration: 950, easing: 'cubic-bezier(.16,1,.3,1)' });
    }
  }
  const dishRows = items => `<ul>${items.map(({ dish, count }, i) => `<li style="--i:${i}"><span>${e(dish.name)}${count > 1 ? ` <i>× ${count}</i>` : ''}</span>${dish.price == null ? '' : `<span>${money(dish.price * count)}</span>`}</li>`).join('')}</ul>`;

  /* ---------- $100 tables on their own ---------- */
  function mountTables(host, { level = 2 } = {}) {
    const feasts = R.feastsFor();
    host.hidden = !feasts.length;
    if (!feasts.length) return;
    let index = 0, guests = feasts[0].serves, counted = false;
    host.classList.add('sx-tables');
    host.innerHTML = `
      <header class="sx-tables-head"><h${level}>The ${money(feasts[0].price)} table</h${level}>
        <p>Four spreads from our menu, each at one price. Tell us how many are eating and we’ll do the math.</p></header>
      <div class="sx-tables-tabs" role="tablist" aria-label="Choose a table">${feasts.map((feast, i) => `
        <button type="button" role="tab" id="feast-tab-${e(feast.id)}" aria-controls="feastPanel" data-feast="${i}"><b>${e(feast.title)}</b><span>${e(feast.diet)} · feeds ${feast.serves}</span></button>`).join('')}</div>
      <div class="sx-tables-photo"></div>
      <div class="sx-bill" id="feastPanel" role="tabpanel">
        <div class="sx-tables-detail"></div>
        <div class="sx-count" role="group" aria-label="Number of guests"><span>How many are eating?</span>
          <button type="button" data-guests="-1" aria-label="One fewer guest">−</button><output id="feastGuests" aria-live="off"></output><button type="button" data-guests="1" aria-label="One more guest">+</button></div>
        <div class="sx-math" id="feastMath" role="status"></div>
        <div class="sx-tables-buy"><button type="button" class="sx-btn sx-solid" data-add-feast></button>${call('Call to order')}</div>
      </div>`;
    const tabs = [...host.querySelectorAll('[role="tab"]')], panel = host.querySelector('[role="tabpanel"]');
    const photo = host.querySelector('.sx-tables-photo'), detail = host.querySelector('.sx-tables-detail');
    const add = host.querySelector('[data-add-feast]'), math = host.querySelector('#feastMath');
    let addTimer;
    function paintMath() {
      const feast = feasts[index], count = Math.ceil(guests / feast.serves), total = count * feast.price;
      host.querySelector('#feastGuests').textContent = guests;
      math.innerHTML = `<p class="sx-bill-total"><span>${count} ${count === 1 ? 'table' : 'tables'}${feast.saving ? `<small>On the menu <s>${money(feast.menuPrice * count)}</s></small>` : ''}</span><strong>${money(total)}</strong></p>
        <p>${money(Math.round(total / guests))} a person${feast.saving ? ' · ' + money(feast.saving * count) + ' less than the menu' : ''}</p>
        ${guests > 24 ? `<a href="${route('catering')}#planner" data-rpx-pass data-chat="catering">For a group this size, ask the catering agent about trays</a>` : ''}`;
      clearTimeout(addTimer);
      add.textContent = 'Add ' + (count === 1 ? 'this table' : count + ' tables') + ' to order';
    }
    function paint(next, focus) {
      const way = next < index ? -1 : 1;
      index = next;
      const feast = feasts[index];
      // until someone sets a number, count the people this table feeds
      if (!counted) guests = feast.serves;
      tabs.forEach((tab, i) => { tab.setAttribute('aria-selected', String(i === index)); tab.tabIndex = i === index ? 0 : -1; });
      if (focus) tabs[index].focus();
      panel.setAttribute('aria-labelledby', tabs[index].id);
      setDown(photo, feast, way);
      detail.innerHTML = `<h${level + 1}>${e(feast.title)}</h${level + 1}><p class="sx-tables-line">${e(feast.line)}</p>${dishRows(feast.items)}`;
      paintMath();
    }
    host.addEventListener('click', event => {
      const tab = event.target.closest('[data-feast]');
      if (tab) return paint(Number(tab.dataset.feast), true);
      const step = event.target.closest('[data-guests]');
      if (step) { counted = true; guests = Math.max(1, Math.min(60, guests + Number(step.dataset.guests))); return paintMath(); }
      if (!event.target.closest('[data-add-feast]')) return;
      const added = R.addFeast(feasts[index].id, Math.ceil(guests / feasts[index].serves));
      add.textContent = added ? 'Added to your order' : 'Could not be added';
      clearTimeout(addTimer);
      addTimer = setTimeout(paintMath, 1800);
    });
    host.querySelector('[role="tablist"]').addEventListener('keydown', event => {
      const next = { ArrowRight: (index + 1) % feasts.length, ArrowLeft: (index - 1 + feasts.length) % feasts.length, Home: 0, End: feasts.length - 1 }[event.key];
      if (next === undefined) return;
      event.preventDefault();
      paint(next, true);
    });
    paint(0);
  }

  /* ---------- rewards ---------- */
  const rewardSteps = () => `<ol class="sx-steps"><li><h3>Join</h3><p>Ask the Palace to add you. Your name and phone number are all it needs.</p></li>
      <li><h3>Eat</h3><p>Give your number when you pay. Each ${money(data.rewards.spend)} you spend counts.</p></li>
      <li><h3>Save</h3><p>Take ${money(data.rewards.back)} off a later meal for every ${money(data.rewards.spend)} you’ve spent.</p></li></ol>`;
  function mountRewards(host, { level = 2, more = false, steps = false } = {}) {
    const rewards = data.rewards;
    host.hidden = !rewards;
    if (!rewards) return;
    host.classList.add('sx-rewards');
    const account = R.branch?.accountUrl || data.accountUrl;
    const join = /^https:/.test(account || '') ? `<a class="sx-btn sx-solid" href="${e(account)}" data-rpx-pass>Join ${e(rewards.name)}</a>`
      : mail('', '') ? `<a class="sx-btn sx-solid" href="${e(mail('Join ' + rewards.name, 'Hello,\n\nI’d like to join ' + rewards.name + '.\n\nName: \nPhone: '))}" data-rpx-pass>Ask to join by email</a>` : '';
    const treat = R.menuFor().find(dish => dish.id === rewards.treat && dish.price);
    host.innerHTML = `<div class="sx-rewards-copy"><h${level}>Every ${money(rewards.spend)} brings <b>${money(rewards.back)} back</b></h${level}>
        <p>${e(rewards.name)} turns what you already spend at the Palace into money off your next meal.</p>
        <div class="sx-row">${join}${more ? `<a class="sx-btn" href="${route('rewards')}" data-rpx-pass>How it works</a>` : call('Call to join')}</div></div>
      <div class="sx-rewards-worth">
        <div class="sx-rewards-card"><p>Back in a year</p><strong id="rewardYear"></strong>${treat ? '<p id="rewardTreat"></p>' : ''}</div>
        ${rewards.treatImage ? `<img src="${e(rewards.treatImage)}" alt="" width="720" height="720" loading="lazy">` : ''}
        <div class="sx-rewards-calc">
          <label for="rewardSpend">Slide to what you spend at the Palace: <b id="rewardMonth"></b> a month</label>
          <input id="rewardSpend" type="range" min="50" max="800" step="25" value="200">
        </div>
      </div>
      ${steps ? rewardSteps() : ''}`;
    const range = host.querySelector('input'), year = host.querySelector('#rewardYear');
    let shown = 0, frame = 0;
    function paint() {
      const month = Math.round(range.value / 25) * 25 * R.minorUnits();
      const target = Math.floor(month * 12 / rewards.spend) * rewards.back;
      range.style.setProperty('--fill', (Number(range.value) - range.min) / (range.max - range.min) * 100 + '%');
      host.querySelector('#rewardMonth').textContent = money(month);
      host.style.setProperty('--turn', (Number(range.value) - 200) / 20 + 'deg');
      host.style.setProperty('--serve', .95 + range.value / 6000);
      if (treat) {
        const plates = Math.floor(target / treat.price);
        host.querySelector('#rewardTreat').textContent = plates ? `That’s ${plates} ${plates === 1 ? 'plate' : 'plates'} of ${treat.name}` : 'Money off your next visit';
      }
      range.setAttribute('aria-valuetext', money(month) + ' a month, ' + money(target) + ' back in a year');
      cancelAnimationFrame(frame);
      if (calm()) { shown = target; year.textContent = money(target); return; }
      const from = shown, start = performance.now();
      const tick = now => {
        const p = Math.min(1, Math.max(0, (now - start) / 450));
        shown = Math.round((from + (target - from) * (1 - (1 - p) ** 3)) / 100) * 100;
        year.textContent = money(shown);
        if (p < 1) frame = requestAnimationFrame(tick);
      };
      frame = requestAnimationFrame(tick);
    }
    range.addEventListener('input', paint);
    // It slides up to $200 once, as it comes into view, to show that it moves. Any touch takes over.
    if (!calm() && 'IntersectionObserver' in window) {
      const from = Number(range.min), to = Number(range.value);
      let glide = 0;
      const stop = () => { cancelAnimationFrame(glide); seen.disconnect(); range.step = 25; };
      const seen = new IntersectionObserver(entries => {
        if (!entries.some(entry => entry.isIntersecting)) return;
        seen.disconnect();
        const start = performance.now();
        const move = now => {
          const p = Math.min(1, Math.max(0, (now - start) / 1300));
          range.value = from + (to - from) * (p < .5 ? 4 * p ** 3 : 1 - (2 - 2 * p) ** 3 / 2);
          if (p === 1) stop(); else glide = requestAnimationFrame(move);
          paint();
        };
        glide = requestAnimationFrame(move);
      }, { threshold: .4 });
      ['pointerdown', 'keydown'].forEach(type => range.addEventListener(type, stop, { once: true }));
      range.step = 'any';
      range.value = from;
      seen.observe(range);
    }
    paint();
  }

  /* ---------- gift cards ---------- */
  // A lined envelope that opens, with the card standing in it. Its pieces share one canvas (resimages/gift).
  const giftCrop = design => { const [zoom, at] = design.zoom || [1, '50% 50%']; return `scale:${zoom};transform-origin:${at}`; };
  function giftArtwork(design, amount, note = '') {
    const piece = (name, css) => `<img class="${css}" src="resimages/gift/${name}.webp" alt="" width="1140" height="1090" decoding="async">`;
    return `<div class="sx-gift-stage" aria-hidden="true"><div class="sx-gift-scene">
      ${piece('envelope-back', 'sx-gift-piece')}
      <div class="sx-gift-flap">${piece('flap-outside', 'sx-gift-piece')}${piece('flap-inside', 'sx-gift-piece is-inside')}</div>
      <div class="sx-gift-card">
        <img class="sx-gift-photo" src="${e(design.image)}" style="${giftCrop(design)}" alt="" decoding="async">
        <div class="sx-gift-face"><img src="resimages/plates/crest.webp" width="720" height="494" alt=""><b>${money(amount)}</b><span>Gift card</span><p>${e(note)}</p></div>
      </div>
      ${piece('envelope-pocket', 'sx-gift-piece sx-gift-pocket')}
      <img class="sx-gift-foil" src="resimages/plates/crest.webp" width="720" height="494" alt="">
    </div></div>`;
  }

  // The envelope waits sealed, opens as it comes into view, and leans toward the pointer.
  function playGift(stage) {
    stage.addEventListener('pointermove', event => {
      if (calm() || event.pointerType === 'touch') return;
      const box = stage.getBoundingClientRect(), x = (event.clientX - box.left) / box.width - .5, y = (event.clientY - box.top) / box.height - .5;
      stage.style.setProperty('--ry', (x * 13).toFixed(2) + 'deg');
      stage.style.setProperty('--rx', (-y * 10).toFixed(2) + 'deg');
      stage.style.setProperty('--shine', (50 - x * 90).toFixed(1) + '%');
    });
    stage.addEventListener('pointerleave', () => ['--ry', '--rx', '--shine'].forEach(name => stage.style.removeProperty(name)));
    if (calm() || !('IntersectionObserver' in window)) return;
    const pictures = [...stage.querySelectorAll('img')];
    const observer = new IntersectionObserver(async entries => {
      if (!entries.some(entry => entry.isIntersecting)) return;
      observer.disconnect();
      // every piece is ready before it moves; a slow picture never holds it for long
      await Promise.race([Promise.all(pictures.map(picture => picture.decode?.().catch(() => {}))), new Promise(done => setTimeout(done, 1500))]);
      stage.classList.add('is-revealed');
    }, { threshold: .45 });
    stage.classList.add('is-awaiting-reveal');
    observer.observe(stage);
  }

  function mountGiftPreview(host) {
    const { designs, amounts } = data.giftCards;
    host.innerHTML = giftArtwork(designs[0], amounts[1] ?? amounts[0], 'Dinner’s on me');
    playGift(host.firstElementChild);
  }

  function mountGiftCards(host) {
    const cards = data.giftCards;
    let amount = cards.amounts[1] ?? cards.amounts[0], design = cards.designs[0];
    const checkout = R.giftCardUrl();
    host.classList.add('sx-gift');
    host.innerHTML = `${giftArtwork(design, amount)}
      <div class="sx-gift-make"><h1 id="giftTitle">Give them a night at the <span class="palace-script">Palace</span></h1>
        <fieldset><legend>Amount</legend><div class="sx-row">${cards.amounts.map(value => `<label class="sx-pill"><input type="radio" name="giftAmount" value="${value}"${value === amount ? ' checked' : ''}><span>${money(value)}</span></label>`).join('')}</div></fieldset>
        <fieldset><legend>Picture</legend><div class="sx-row">${cards.designs.map((item, i) => `<label class="sx-swatch"><input type="radio" name="giftDesign" value="${e(item.id)}"${i ? '' : ' checked'}><span><img src="${e(item.image)}" alt="${e(item.name)}" loading="lazy"></span></label>`).join('')}</div></fieldset>
        <label class="sx-gift-note">Your note<input type="text" maxlength="60" placeholder="Dinner’s on me" autocomplete="off"></label>
        <div class="sx-row">${checkout ? `<a class="sx-btn sx-solid" href="${e(checkout)}" data-rpx-pass>Buy a gift card</a>` : '<a class="sx-btn sx-solid" data-gift-mail>Request this card</a>' + call('Call about gift cards')}</div>
        <p class="sx-fine">${checkout ? 'You’ll choose and pay on the Palace’s official checkout.' : 'This opens an email to the Palace. The team confirms the card and takes payment.'}</p></div>`;
    const note = host.querySelector('.sx-gift-note input'), face = host.querySelector('.sx-gift-face'), photo = host.querySelector('.sx-gift-photo');
    const request = host.querySelector('[data-gift-mail]'), stage = host.querySelector('.sx-gift-stage'), card = host.querySelector('.sx-gift-card');
    let shown = design, change = 0;
    // A new picture goes in the old way: the card slips into the envelope and comes back out changed.
    async function changePicture() {
      const turn = ++change, next = design, dress = () => { photo.src = next.image; photo.style.cssText = giftCrop(next); };
      if (calm()) { dress(); return; }
      card.classList.add('is-moved', 'is-tucked');
      const ready = new Image(); ready.src = next.image;
      await Promise.all([new Promise(done => setTimeout(done, 430)), Promise.race([ready.decode?.().catch(() => {}), new Promise(done => setTimeout(done, 1500))])]);
      if (turn !== change) return;
      dress();
      card.classList.remove('is-tucked');
    }
    function paint() {
      face.querySelector('b').textContent = money(amount);
      face.querySelector('p').textContent = note.value || note.placeholder;
      if (shown !== design) { shown = design; changePicture(); }
      const url = request && mail(money(amount) + ' gift card request', `Hello,\n\nI’d like a ${money(amount)} gift card.\nPicture: ${design.name}\nNote: ${note.value || '(none)'}\n\nName: \nPhone: `);
      if (url) request.href = url; else if (request) request.href = route('contact');
    }
    host.addEventListener('input', event => {
      if (event.target.name === 'giftAmount') amount = Number(event.target.value);
      if (event.target.name === 'giftDesign') design = cards.designs.find(item => item.id === event.target.value);
      paint();
    });
    paint();
    playGift(stage);
  }

  /* ---------- pages ---------- */
  const dateText = (day, options) => new Intl.DateTimeFormat('en-US', { timeZone: 'UTC', ...options }).format(new Date(day + 'T12:00:00Z'));
  const upcoming = () => (data.events || []).filter(event => event.enabled !== false && event.date >= today() && (!event.branchId || event.branchId === R.branch?.id))
    .sort((a, b) => a.date.localeCompare(b.date));

  /* ---------- combo meals: panels that open up ---------- */
  function mountCombos(host, { level = 2 } = {}) {
    const combos = R.combosFor();
    host.hidden = !combos.length;
    if (!combos.length) return;
    host.classList.add('sx-combos');
    const total = combo => combo.items.every(dish => dish.price != null) ? combo.items.reduce((sum, dish) => sum + dish.price, 0) : null;
    host.innerHTML = `<header class="sx-wrap sx-head"><h${level}>Combo meals</h${level}><p>A plate with the drink that suits it. One tap puts both in your order, at menu prices.</p></header>
      <ol class="sx-combo-row">${combos.map((combo, i) => { const price = total(combo); return `<li class="sx-combo" data-combo="${i}"><img src="${e(combo.image)}" alt="" loading="lazy" width="800" height="800">
        <div class="sx-combo-copy">${price == null ? '' : `<p class="sx-combo-price">${money(price)}</p>`}<h${level + 1}><button type="button" aria-expanded="false">${e(combo.title)}</button></h${level + 1}>
          <div class="sx-combo-more"><div><ul>${combo.items.map(dish => `<li><span>${e(dish.name)}</span>${dish.price == null ? '' : `<span>${money(dish.price)}</span>`}</li>`).join('')}</ul>
            ${price == null ? call('Ask for the price', 'sx-btn sx-gold') : `<button type="button" class="sx-btn sx-gold" data-add-combo="${i}">Add ${combo.items.length === 2 ? 'both' : 'all ' + combo.items.length} to order</button>`}</div></div></div></li>`; }).join('')}</ol>`;
    const panels = [...host.querySelectorAll('.sx-combo')];
    function select(panel) {
      panels.forEach(item => {
        item.classList.toggle('is-on', item === panel);
        item.querySelector('h3 button,h2 button').setAttribute('aria-expanded', String(item === panel));
      });
    }
    panels.forEach(panel => {
      panel.addEventListener('pointerenter', event => { if (event.pointerType === 'mouse') select(panel); });
      panel.addEventListener('focusin', () => select(panel));
      panel.addEventListener('click', () => select(panel));
    });
    host.addEventListener('click', event => {
      const button = event.target.closest('[data-add-combo]');
      if (!button || button.disabled) return;
      const label = button.textContent;
      button.textContent = combos[button.dataset.addCombo].items.every(dish => R.add(dish.id, 1)) ? 'Added to your order' : 'Could not be added';
      button.disabled = true;
      setTimeout(() => { button.textContent = label; button.disabled = false; }, 1600);
    });
    select(panels[0]);
  }
  function offersPage(main) {
    main.className = 'sx';
    const offers = R.active(data.offers, R.branch).filter(offer => offer.kind !== 'combo');
    main.innerHTML = `<section class="sx-wall sx-page-top" id="offers-combos" aria-label="Combo meals"><div class="sx-wrap"><div id="hundredTables"></div></div></section>
      ${offers.length ? `<section class="sx-wrap sx-band" aria-labelledby="nowTitle"><header class="sx-head"><h2 id="nowTitle">On now</h2></header><div class="sx-now">${offers.map(offer => {
        const url = offer.url || (offer.kind === 'limited' ? route('catering') + '#planner' : R.branch?.orderUrl || route('menu'));
        return `<a href="${e(url)}"><img src="${e(offer.image)}" alt="" loading="lazy"><span><b>${e(offer.title)}</b><small>${e(offer.description)}</small><em>${e(offer.cta || 'See details')} ${arrow}</em></span></a>`;
      }).join('')}</div></section>` : ''}
      <section class="sx-gold-band" aria-label="${e(data.rewards?.name || 'Rewards')}"><div class="sx-wrap" id="rewardsBlock"></div></section>`;
    mountMeals(main.querySelector('#hundredTables'), { level: 1 });
    mountRewards(main.querySelector('#rewardsBlock'), { more: true });
  }
  function eventsPage(main) {
    main.className = 'sx sx-events';
    const currentDate = today();
    const events = upcoming().filter(event => {
      const date = new Date(event.date + 'T12:00:00Z');
      return !Number.isNaN(date.valueOf()) && date.toISOString().slice(0, 10) === event.date;
    });
    const byDate = new Map();
    events.forEach((event, index) => {
      if (!byDate.has(event.date)) byDate.set(event.date, []);
      byDate.get(event.date).push(index);
    });
    const firstMonth = currentDate.slice(0, 7);
    const lastMonth = events.at(-1)?.date.slice(0, 7) || firstMonth;
    let month = events[0]?.date.slice(0, 7) || firstMonth;
    const iso = date => date.toISOString().slice(0, 10);
    const monthStart = () => new Date(`${month}-01T12:00:00Z`);
    const fullDate = date => dateText(date, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });
    const themes = { christmas: '•', 'new-year': '✦', 'mardi-gras': '▪', valentines: '♥' };
    const chevron = direction => `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="${direction < 0 ? 'm15 6-6 6 6 6' : 'm9 6 6 6-6 6'}"/></svg>`;
    main.innerHTML = `<section class="sx-wrap sx-calendar-page" aria-labelledby="eventsTitle">
      <header class="sx-calendar-intro"><h1 id="eventsTitle">Events at the <span class="palace-script">Palace</span></h1></header>
      <div class="sx-calendar-layout">
        <section class="sx-calendar" aria-labelledby="eventsMonth">
            <div class="sx-calendar-top"><button type="button" data-events-month="-1" aria-label="Previous month" aria-controls="eventsGrid">${chevron(-1)}</button>
              <h2 id="eventsMonth" aria-live="polite" tabindex="-1"></h2><button type="button" data-events-month="1" aria-label="Next month" aria-controls="eventsGrid">${chevron(1)}</button></div>
            <table id="eventsGrid" aria-labelledby="eventsMonth"><thead><tr>${['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'].map(day => `<th scope="col" abbr="${day}">${day.slice(0, 3)}</th>`).join('')}</tr></thead><tbody></tbody></table>
        </section>
        <section class="sx-event-feature" aria-label="Selected event" aria-live="polite"></section>
        <ul class="sx-calendar-agenda" aria-label="Events this month"></ul>
      </div></section>
      <section class="sx-wall"><div class="sx-wrap sx-host"><div><h2>Hosting your own event?</h2><p>Choose a hall, food and décor for your celebration.</p></div><a class="sx-btn sx-gold" href="${route('celebrate')}">Book your celebration ${arrow}</a></div></section>`;
    const monthTitle = main.querySelector('#eventsMonth');
    const previous = main.querySelector('[data-events-month="-1"]');
    const next = main.querySelector('[data-events-month="1"]');
    const grid = main.querySelector('#eventsGrid tbody');
    const agenda = main.querySelector('.sx-calendar-agenda');
    const feature = main.querySelector('.sx-event-feature');

    function selectEvent(index) {
      const event = events[index];
      grid.querySelectorAll('[data-event-index]').forEach(button => {
        button.setAttribute('aria-pressed', String(button.dataset.eventDate === event?.date));
      });
      agenda.querySelectorAll('[data-event-index]').forEach(button => {
        button.setAttribute('aria-pressed', String(Number(button.dataset.eventIndex) === index));
      });
      if (feature.dataset.eventIndex === String(index)) return;
      feature.dataset.eventIndex = index;
      feature.dataset.festival = event && Object.hasOwn(themes, event.theme) ? event.theme : '';
      if (!event) {
        feature.innerHTML = `<div class="sx-event-empty"><h2>${events.length ? 'No events this month' : 'No upcoming events'}</h2><p>${events.length ? 'Browse other months for scheduled events.' : 'New dates appear here as they’re announced.'}</p></div>`;
        return;
      }
      const theme = feature.dataset.festival;
      const effect = theme ? `<div class="sx-event-effect" aria-hidden="true">${Array.from({ length: 12 }, (_, i) => `<span style="--x:${7 + (i * 29) % 86}%;--y:${9 + (i * 17) % 72}%;--delay:${i % 6 * 85}ms;--size:${8 + (i * 7) % 13}px">${themes[theme]}</span>`).join('')}</div>` : '';
      feature.innerHTML = `<div class="sx-event-image"><img src="${e(event.image || 'resimages/rip/dining-booths.webp')}" alt="" width="800" height="800" decoding="async">${effect}</div>
        <div class="sx-event-copy"><time datetime="${e(event.date)}">${e(fullDate(event.date))}</time><h2>${e(event.title)}</h2>
        ${event.description ? `<p>${e(event.description)}</p>` : ''}
        <div class="sx-row">${event.url ? `<a class="sx-btn sx-gold" href="${e(event.url)}">Event details ${arrow}</a>` : ''}<a class="sx-btn" href="${route('reservations')}">Reserve a table</a></div></div>`;
    }

    function showMonth() {
      const start = monthStart();
      monthTitle.textContent = dateText(`${month}-01`, { month: 'long', year: 'numeric' });
      previous.disabled = month <= firstMonth;
      next.disabled = month >= lastMonth;
      const days = Array.from({ length: 42 }, (_, i) => {
        const day = new Date(start);
        day.setUTCDate(1 + i - start.getUTCDay());
        const date = iso(day);
        if (!date.startsWith(month)) return `<td class="is-outside"><span aria-hidden="true">${day.getUTCDate()}</span></td>`;
        const indices = byDate.get(date);
        const current = date === currentDate ? ' aria-current="date"' : '';
        return `<td>${indices ? `<button type="button" data-event-index="${indices[0]}" data-event-date="${date}"${current} aria-label="${e(`${fullDate(date)}, ${indices.map(index => events[index].title).join(', ')}`)}">${day.getUTCDate()}</button>` : `<time datetime="${date}"${current}>${day.getUTCDate()}</time>`}</td>`;
      });
      grid.innerHTML = Array.from({ length: 6 }, (_, week) => `<tr>${days.slice(week * 7, week * 7 + 7).join('')}</tr>`).join('');
      const indices = events.flatMap((event, index) => event.date.startsWith(month) ? [index] : []);
      agenda.hidden = !indices.length;
      agenda.innerHTML = indices.map(index => {
        const event = events[index];
        return `<li><button type="button" data-event-index="${index}"><time datetime="${e(event.date)}">${e(dateText(event.date, { month: 'short', day: 'numeric' }))}</time><span>${e(event.title)}</span>${chevron(1)}</button></li>`;
      }).join('');
      selectEvent(indices[0] ?? -1);
    }
    main.querySelector('.sx-calendar-layout').addEventListener('click', event => {
      const target = event.target.closest('button');
      if (!target) return;
      if (target.hasAttribute('data-event-index')) {
        selectEvent(Number(target.dataset.eventIndex));
        if (matchMedia('(max-width: 740px)').matches) {
          const { top, bottom } = feature.getBoundingClientRect();
          if (top < 0 || bottom > innerHeight) feature.scrollIntoView({ block: 'start', behavior: calm() ? 'instant' : 'smooth' });
        }
      }
      if (target.hasAttribute('data-events-month')) {
        const date = monthStart();
        date.setUTCMonth(date.getUTCMonth() + Number(target.dataset.eventsMonth));
        const requested = iso(date).slice(0, 7);
        if (requested < firstMonth || requested > lastMonth) return;
        month = requested;
        showMonth();
        if (target.disabled) monthTitle.focus({ preventScroll: true });
      }
    });
    showMonth();
  }
  function rewardsPage(main) {
    main.className = 'sx';
    main.innerHTML = `<section class="sx-gold-band"><div class="sx-wrap" id="rewardsBlock"></div></section>
      <section class="sx-wrap sx-band" aria-labelledby="howTitle"><h2 id="howTitle" class="sx-title">How it works</h2>
        ${rewardSteps()}
        <div class="sx-row"><a class="sx-btn" href="${route('offers')}">See the ${money(data.feasts[0].price)} tables</a><a class="sx-btn" href="${route('gift-cards')}">Give a gift card</a></div></section>`;
    mountRewards(main.querySelector('#rewardsBlock'), { level: 1 });
  }
  function giftCardsPage(main) {
    main.className = 'sx';
    main.innerHTML = '<section class="sx-wrap sx-page-top" id="giftBlock" aria-labelledby="giftTitle"></section>';
    mountGiftCards(main.querySelector('#giftBlock'));
  }

  window.RestaurantOffers = { mountMeals, mountTables, mountCombos, mountRewards, mountGiftCards, mountGiftPreview };
  window.RestaurantViews = { ...window.RestaurantViews, offers: offersPage, events: eventsPage, rewards: rewardsPage, 'gift-cards': giftCardsPage };
})();
