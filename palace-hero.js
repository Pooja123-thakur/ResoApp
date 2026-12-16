/* The opening of the homepage: a paper panel slides across the stage and swaps the photograph, so the picture
   is on the right for one offer and on the left for the next. The headline sits on the edge of the paper and
   changes colour where the photograph begins. Every offer is listed underneath.

   What appears, and in what order, is heroOffers in restaurant-plans.js. Prices, savings, dates and rates
   are read from the menu, events and plans, so this file holds no figures of its own.
   Offers switched on in restaurant-data.js appear where heroOffers says 'limited'. Give one a short
   `figure`, such as '20% off', to lead with it, a `headline` of two lines to choose the words, and a
   `detailImage` for the small picture. If it has an end, its last day is shown. */
window.PalaceHero = (() => {
  const R = window.Restaurant, data = R.data, root = document.documentElement;
  const stage = document.querySelector('#offerStage'), rail = document.querySelector('#offerRail');
  const railShell = rail?.parentElement;
  const pause = document.querySelector('#offerPause'), status = document.querySelector('#offerStatus');
  const e = value => String(value ?? '').replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
  const money = minor => R.money(minor).replace(/\.00$/, '');
  const route = view => 'restaurant.html?view=' + view + (R.preview ? '&preview=1' : '');
  const photoUrl = value => typeof value === 'string' && /^(?:resimages\/|https:\/\/)/.test(value) ? value : '';
  const monthDay = day => new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' }).format(day);
  const moving = () => !matchMedia('(prefers-reduced-motion: reduce)').matches && root.dataset.motion !== 'off';
  const arrow = '<svg class="ico" aria-hidden="true"><use href="#i-arrow"/></svg>';
  const WALLS = ['#5a0b23', '#0d4448', '#74200f', '#1d2757', '#573708', '#3d1233'];

  const main = (label, href, attrs = 'data-rpx-pass') => `<a class="btn btn-solid" href="${e(href)}" ${attrs}>${e(label)}${arrow}</a>`;
  const more = (label, href, attrs = 'data-rpx-pass') => `<a class="offer-action" href="${e(href)}" ${attrs}>${e(label)}</a>`;

  /* Each builder returns a slide, or nothing when the restaurant has nothing to show for it.
     lines: the headline, in two lines. copy: the sentence under it. title and note: the card. */
  function tableSlide(id, branch, { wall, detail, lines }) {
    const table = (R.feastsFor?.(branch) || []).find(item => item.id === id);
    if (!table) return null;
    return { key: id, wall, figure: money(table.price), title: table.title, lines: lines(table.serves, money(table.price)), copy: table.line,
      unit: 'for ' + table.serves, note: table.saving ? `<s>${money(table.menuPrice)}</s> on the menu. You save ${money(table.saving)}.` : `Feeds ${e(table.serves)}.`,
      image: 'resimages/' + table.image + '.webp', detail,
      action: `<button type="button" class="btn btn-solid" data-hero-feast="${e(id)}">Add to bag</button>` + more('See what’s in it', '#hundredTables', `data-rpx-pass data-hero-table="${e(id)}"`) };
  }
  const builders = {
    'tandoor-table': ({ branch }) => tableSlide('tandoor-table', branch, { wall: '#74200f', detail: 'resimages/rip/sample-garlic-naan.webp', lines: (serves, price) => [`Dinner for ${serves}, ${price}`, 'from the tandoor'] }),
    'garden-table': ({ branch }) => tableSlide('garden-table', branch, { wall: '#0d4448', detail: 'resimages/rip/samosa.webp', lines: (serves, price) => ['A vegetarian feast', `for ${serves}, ${price}`] }),
    'chaat-table': ({ branch }) => tableSlide('chaat-table', branch, { wall: '#573708', detail: 'resimages/rip/aloo-tikki.webp', lines: (serves, price) => [`Street food for ${serves},`, `${price} for the table`] }),
    'indo-chinese-table': ({ branch }) => tableSlide('indo-chinese-table', branch, { wall: '#3d1233', detail: 'resimages/rip/tables-mural.webp', lines: (serves, price) => ['Indo-Chinese night', `for ${serves}, ${price}`] }),
    event({ events, today }) {
      const next = events[0];
      if (!next) return null;
      const day = new Date(next.date + 'T12:00:00Z');
      const days = Math.round((day - new Date(today + 'T12:00:00Z')) / 864e5);
      if (days > 45) return null;
      const full = options => new Intl.DateTimeFormat('en-US', { ...options, timeZone: 'UTC' }).format(day);
      return { key: 'event-' + next.date, wall: '#5a0b23', figure: monthDay(day), short: next.title, title: days === 0 ? 'Today' : days === 1 ? 'Tomorrow' : `In ${days} days`,
        lines: [next.title + ' at the Palace,', full({ month: 'long', day: 'numeric' })], copy: 'Gather everyone at one table. We’ll take care of dinner.',
        note: `${e(full({ weekday: 'long', month: 'long', day: 'numeric' }))}. Tables are booked by phone.`, image: next.image, detail: 'resimages/rip/dining-booths.webp',
        action: main('Reserve a table', route('reservations')) + more('All upcoming events', route('events')) };
    },
    rewards() {
      const plan = data.rewards;
      if (!plan) return null;
      return { key: 'rewards', wall: '#573708', figure: `${money(plan.back)} back per ${money(plan.spend)}`, short: 'Rewards', title: plan.name,
        lines: [`${money(plan.back)} back`, `on every ${money(plan.spend)}`], copy: 'Money off your next meal, for what you already spend at the Palace.',
        note: `Spend ${money(plan.spend * 2)} and you have ${money(plan.back * 2)} to use.`, image: 'resimages/rip/sample-butter-chicken.webp', detail: 'resimages/rip/sample-garlic-naan.webp',
        action: main('See how it adds up', route('rewards')) };
    },
    banquets({ branch }) {
      const venues = (data.venues || []).filter(venue => venue.rental && (!venue.branchId || venue.branchId === branch?.id));
      if (!venues.length) return null;
      const lowest = money(Math.min(...venues.map(venue => venue.rental))), largest = Math.max(...venues.map(venue => venue.capacity || 0));
      return { key: 'banquets', wall: '#1d2757', figure: `From ${lowest}`, short: 'Banquet halls', title: 'Your date, your hall',
        lines: [`A hall for up to ${largest},`, `from ${lowest}`], copy: 'Choose the hall, the food and the décor, and see the price as you go.',
        note: 'Bring your own food, or let the Palace cook.', image: 'resimages/rip/galaxy1.webp', focus: '50% 22%', detail: 'resimages/rip/hall-gold.webp',
        action: main('Book your celebration', route('celebrate')) };
    },
    'gift-cards'() {
      const amounts = data.giftCards?.amounts;
      if (!amounts?.length) return null;
      const sums = amounts.map(money);
      return { key: 'gift-cards', wall: '#3d1233', figure: `From ${money(Math.min(...amounts))}`, short: 'Gift cards', title: 'Palace gift cards',
        lines: ['A night at the Palace,', `gift cards from ${money(Math.min(...amounts))}`], copy: 'Pick an amount and a picture, then add a note.',
        note: sums.length > 1 ? `Choose ${sums.slice(0, -1).join(', ')} or ${sums.at(-1)}.` : '', image: 'resimages/rip/tables-mural.webp', detail: 'resimages/rip/dishes-wine.webp',
        action: main('Make a gift card', route('gift-cards'), 'aria-haspopup="dialog" aria-controls="giftPopup" data-gift-popup data-rpx-pass') };
    },
    combos({ combos }) {
      const priced = combos.filter(combo => combo.items.every(dish => dish.price != null))
        .map(combo => ({ ...combo, total: combo.items.reduce((sum, dish) => sum + dish.price, 0) })).sort((a, b) => a.total - b.total);
      if (!priced.length) return null;
      return { key: 'combos', wall: '#0d4448', figure: `From ${money(priced[0].total)}`, short: 'Food and drink pairings', title: priced[0].title,
        lines: ['A plate and a drink,', `from ${money(priced[0].total)}`], copy: `Choose from ${combos.length} pairings on the menu.`,
        note: `${money(priced[0].total)} for both.`, image: priced.find(combo => combo !== priced[0])?.image || priced[0].image, detail: priced[0].image,
        action: main('See the pairings', route('menu') + '#menu-combos', 'data-open-menu data-cat="offers" aria-haspopup="dialog" data-rpx-pass') };
    }
  };
  // Breaks a title into two lines of similar length.
  function twoLines(title) {
    const words = String(title).split(/\s+/);
    let best = [title], gap = Infinity;
    for (let i = 1; i < words.length; i++) {
      const pair = [words.slice(0, i).join(' '), words.slice(i).join(' ')], now = Math.abs(pair[0].length - pair[1].length);
      if (now < gap) { best = pair; gap = now; }
    }
    return best;
  }
  function campaignSlide(offer, index) {
    const url = photoUrl(offer.url) || /^(?:restaurant\.html\?|#|tel:|mailto:)/.test(offer.url || '') ? offer.url : route('offers');
    // `end` is the moment the offer stops, so midnight means the day before is its last
    const last = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(offer.end || '') ? monthDay(new Date(new Date(offer.end + 'Z') - 6e4)) : '';
    const lines = Array.isArray(offer.headline) && offer.headline.length ? offer.headline.slice(0, 2) : offer.figure ? [offer.figure, offer.title] : twoLines(offer.title);
    return { key: offer.id || offer.title, wall: WALLS[(index + 5) % WALLS.length], figure: offer.figure || last, short: offer.title, lines, copy: offer.description,
      title: offer.kind === 'limited' ? 'Limited-time offer' : 'Featured offer', note: last ? `Available through ${e(last)}.` : '', image: offer.image, detail: offer.detailImage,
      action: main(offer.cta || 'See the offer', url) };
  }

  let slides = [], index = 0, print = '', stopped = false, photoLeft = false, bagTimer;
  const hero = stage?.closest('.hero');

  /* index.html dresses these slides with palace-candle.css, which always has a line under the headline.
     The other layouts in palace-heroes.js also use the offer's name and price on their own, and the second picture large. */
  const looks = Boolean(hero?.hasAttribute('data-look')), trying = Boolean(hero?.hasAttribute('data-look-picker'));
  const firstSentence = text => /^.*?[.!?](?=\s|$)/.exec(text || '')?.[0] || '';
  function parts(slide) {
    const [, before = '', big = slide.figure || '', after = ''] = /^(From )?(\$[\d,.]+|\d+%)(.*)$/.exec(slide.figure || '') || [];
    const unit = after.trim() || slide.unit || '';
    return `${big ? `<p class="hs-figure" aria-hidden="true" style="--m:${big.length}">${before ? `<small>${e(before.trim())}</small>` : ''}<b>${e(big)}</b>${unit ? `<small>${e(unit)}</small>` : ''}</p>` : ''}
      <p class="hs-name" aria-hidden="true">${e(slide.short || slide.title)}</p>
      <div class="hs-second"><img src="${e(slide.detail)}" alt="" loading="lazy" decoding="async"></div>`;
  }

  // Set twice: in ink on the paper, then in light letters that show only over the photograph.
  // Where the page writes the name as the logo does, the headlines do too.
  const named = document.querySelector('#house .palace-script') ? window.palaceScript : text => text;
  const words = slide => `${slide.lines.map((line, i) => `<span class="hs-line" style="--l:${i}"><span>${named(e(line))}</span></span>`).join(' ')}`;
  function paint(facts) {
    if (!stage) return;
    const order = data.heroOffers || ['limited', ...Object.keys(builders)];
    const next = order.flatMap(id => id === 'limited' ? (facts.campaigns || []).map(campaignSlide) : builders[id]?.(facts) || [])
      .map(slide => ({ ...slide, image: photoUrl(slide.image) || facts.fallbackPhoto }))
      .map(slide => ({ ...slide, detail: photoUrl(slide.detail) || slide.image }));
    const fingerprint = JSON.stringify(next);
    if (fingerprint === print) return;
    print = fingerprint;
    const current = slides[index]?.key;
    slides = next;
    index = Math.max(0, slides.findIndex(slide => slide.key === current));
    stage.innerHTML = slides.map((slide, i) => {
      const focus = slide.focus ? ` style="object-position:${slide.focus}"` : '';
      return `<article class="hs" style="--wall-now:${slide.wall};--i:${i};--n:${Math.max(...slide.lines.map(line => line.length))}" role="group" aria-label="Offer ${i + 1} of ${slides.length}" inert>
      <div class="hs-words"><h2>${words(slide)}</h2>${slide.copy ? `<p>${e(slide.copy)}</p>` : ''}</div>
      <div class="hs-photo"><img src="${e(slide.image)}" alt="" width="800" height="800"${focus}${i ? '' : ' fetchpriority="high"'} decoding="async"></div>
      <div class="hs-lit" aria-hidden="true"><div class="hs-words is-lit"><div class="hs-h">${words(slide)}</div>${slide.copy ? `<p>${e(slide.copy)}</p>` : ''}</div></div>
      <div class="hs-card">
        <span class="hs-thumb"><img src="${e(slide.detail)}" alt="" width="800" height="800"${looks ? ' loading="lazy"' : ''} decoding="async"></span>
        <div class="hs-about"><h3>${e(slide.title)}</h3>${slide.note ? `<p>${slide.note}</p>` : looks && slide.copy ? `<p class="is-spare">${e(firstSentence(slide.copy))}</p>` : ''}<div class="hs-actions">${slide.action}</div></div>
      </div>${trying ? parts(slide) : ''}
    </article>`;
    }).join('');
    rail.innerHTML = slides.map((slide, i) => `<li style="--i:${i}"><button type="button" data-hero-go="${i}" aria-controls="offerStage"><img src="${e(slide.image)}" alt="" width="52" height="52"${slide.focus ? ` style="object-position:${slide.focus}"` : ''}>
      <span><strong>${e(slide.short || slide.title)}</strong>${slide.figure ? `<small>${e(slide.figure)}</small>` : ''}</span><i class="hs-time" aria-hidden="true"></i></button></li>`).join('');
    hero.style.setProperty('--count', slides.length);
    railShell.hidden = slides.length < 2;
    show(index);
  }
  function show(to, announce) {
    if (!slides.length) return;
    const from = index;
    index = (to + slides.length) % slides.length;
    if (from !== index) photoLeft = !photoLeft;
    stage.children[index].classList.toggle('is-left', photoLeft);
    hero.classList.toggle('is-left', photoLeft);
    hero.style.setProperty('--wall-now', slides[index].wall);
    [...stage.children].forEach((slide, i) => {
      slide.classList.toggle('is-out', i === from && from !== index);
      slide.classList.toggle('is-on', i === index);
      if (looks) {
        // How far this offer is from the one on show, going the short way round
        const half = Math.floor(slides.length / 2);
        slide.style.setProperty('--d', (i - index + half + slides.length) % slides.length - half);
        slide.classList.toggle('is-before', slides.length > 2 && i === (index - 1 + slides.length) % slides.length);
        slide.classList.toggle('is-after', slides.length > 1 && i === (index + 1) % slides.length);
      }
      slide.inert = i !== index;
    });
    [...rail.children].forEach((item, i) => {
      const button = item.firstElementChild;
      if (i === index) button.setAttribute('aria-current', 'true'); else button.removeAttribute('aria-current');
    });
    // Only scroll the rail when the selected card is outside its visible area.
    const item = rail.children[index];
    if (rail.scrollWidth > rail.clientWidth) {
      const bounds = rail.getBoundingClientRect();
      const card = item.getBoundingClientRect();
      if (card.left < bounds.left || card.right > bounds.right) {
        rail.scrollBy({ left: card.left - bounds.left, behavior: moving() ? 'smooth' : 'auto' });
      }
    }
    if (announce) status.textContent = [...slides[index].lines, slides[index].title].join(' ');
  }
  function setStopped(value) {
    stopped = value;
    railShell.classList.toggle('is-stopped', stopped);
    pause.setAttribute('aria-label', stopped ? 'Play the offers' : 'Pause the offers');
  }

  if (stage) {
    // The line that fills under the current offer is also the timer, so the two can never disagree.
    rail.addEventListener('animationend', event => { if (event.animationName === 'hero-time' && moving()) show(index + 1); });
    rail.addEventListener('click', event => {
      const button = event.target.closest('[data-hero-go]');
      if (button) show(Number(button.dataset.heroGo), true);
    });
    rail.addEventListener('keydown', event => {
      const step = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
      if (!step) return;
      event.preventDefault();
      show(index + step, true);
      rail.children[index].firstElementChild.focus({ preventScroll: true });
    });
    railShell.querySelectorAll('[data-offer-step]').forEach(button => {
      button.addEventListener('click', () => show(index + Number(button.dataset.offerStep), true));
    });
    pause.addEventListener('click', () => setStopped(!stopped));
    if (data.autoRotateHero === false) { setStopped(true); pause.hidden = true; }
    stage.addEventListener('click', event => {
      const table = event.target.closest('[data-hero-table]');
      if (table) document.getElementById('feast-tab-' + table.dataset.heroTable)?.click();
      const add = event.target.closest('[data-hero-feast]');
      if (!add) return;
      add.textContent = R.addFeast(add.dataset.heroFeast, 1) ? 'Added to your bag' : 'Could not be added';
      status.textContent = add.textContent;
      clearTimeout(bagTimer);
      bagTimer = setTimeout(() => stage.querySelectorAll('[data-hero-feast]').forEach(button => { button.textContent = 'Add to bag'; }), 2000);
    });
    let startX = 0, startY = 0;
    stage.addEventListener('touchstart', event => { ({ clientX: startX, clientY: startY } = event.changedTouches[0]); }, { passive: true });
    stage.addEventListener('touchend', event => {
      const x = event.changedTouches[0].clientX - startX, y = event.changedTouches[0].clientY - startY;
      if (Math.abs(x) > 48 && Math.abs(x) > Math.abs(y) * 1.6) show(index + (x < 0 ? 1 : -1), true);
    }, { passive: true });
    new IntersectionObserver(([entry]) => railShell.classList.toggle('is-away', !entry.isIntersecting)).observe(stage);
  }
  return { paint, step: by => show(index + by, true) };
})();
