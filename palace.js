/* Homepage: colour and type preferences, menu overlay, plate wheel, room cards and gallery. */
(() => {
  const palettes = {
    durbar: 'Marble & Pomegranate',
    ivory: 'Ivory & Burgundy',
    emerald: 'Emerald & Champagne',
    navy: 'Navy & Antique Gold',
    clay: 'Terracotta & Sand',
    plum: 'Plum & Rose',
    saffron: 'Saffron & Espresso',
    teal: 'Teal & Copper',
    slate: 'Slate & Pearl',
    olive: 'Olive & Brass',
    ruby: 'Ruby & Blush'
  };
  const featuredPalettes = ['durbar', 'ivory', 'emerald', 'navy'];
  /* Ten combinations for the switcher at the top: five royal, five light. */
  const headerPalettes = [
    ['durbar', 'Pomegranate', 'Marble and pomegranate', '#f5f2ec', '#8c1436', '#ecc069'],
    ['ivory', 'Burgundy', 'Ivory and burgundy', '#fbf5e9', '#753347', '#dcc08b'],
    ['navy', 'Royal Navy', 'Navy and antique gold', '#f5f3eb', '#293e61', '#ccb278'],
    ['emerald', 'Emerald', 'Emerald and champagne', '#f4f3e8', '#255541', '#d2b875'],
    ['plum', 'Plum', 'Plum and rose', '#fbf4f4', '#603957', '#e6bbcc'],
    ['saffron', 'Saffron', 'Saffron and cream', '#fff6df', '#81530a', '#eac570'],
    ['ruby', 'Blush', 'Ruby and blush', '#fff3ef', '#873749', '#edb9b1'],
    ['teal', 'Jade', 'Jade and copper', '#eff6f4', '#26545a', '#dfb29e'],
    ['slate', 'Pearl', 'Pearl and slate', '#f2f5f7', '#415266', '#c6d1df'],
    ['olive', 'Brass', 'Parchment and brass', '#f7f5e8', '#4a5731', '#d9c38a']
  ];
  const headings = {
    'Marcellus': '',
    'Cormorant Garamond': 'Cormorant+Garamond:ital,wght@0,400..700;1,400..700',
    'Playfair Display': 'Playfair+Display:ital,wght@0,400..700;1,400..700',
    'Fraunces': 'Fraunces:ital,wght@0,400..700;1,400..700',
    'DM Serif Display': 'DM+Serif+Display:ital@0;1',
    'Source Serif 4': 'Source+Serif+4:ital,wght@0,400..700;1,400..700'
  };
  const bodies = {
    'Mukta': '',
    'Manrope': 'Manrope:wght@400..700',
    'DM Sans': 'DM+Sans:wght@400..700',
    'Source Sans 3': 'Source+Sans+3:wght@400..700',
    'Inter': 'Inter:wght@400..700',
    'Work Sans': 'Work+Sans:wght@400..700'
  };
  const configuredStyle = window.Restaurant.branch?.style || window.Restaurant.data.style || {};
  const defaults = {
    palette: Object.hasOwn(palettes, configuredStyle.palette) ? configuredStyle.palette : 'durbar',
    heading: Object.hasOwn(headings, configuredStyle.heading) ? configuredStyle.heading : 'Marcellus',
    body: Object.hasOwn(bodies, configuredStyle.body) ? configuredStyle.body : 'Mukta'
  };
  const storageKey = 'royal-india-ano-style';
  const root = document.documentElement;
  const themeOptions = document.querySelector('#themeOptions');
  const morePalettes = document.querySelector('#styleMore');
  const preview = document.querySelector('#stylePreview');
  if (!preview || !document.querySelector('#hdr') || !document.querySelector('#themeOptions') || !document.querySelector('#styleReset')) return;
  const summary = preview.querySelector('summary');
  const featuredSwatches = document.querySelector('#stylePalettes');
  const otherSwatches = document.querySelector('#styleMorePalettes');
  const heading = document.querySelector('#styleHeading');
  const body = document.querySelector('#styleBody');
  const paletteLabel = document.querySelector('#currentPalette');
  const themeColor = document.querySelector('meta[name="theme-color"]');
  const loadedFonts = new Set();
  let saved;
  try { saved = JSON.parse(localStorage.getItem(storageKey)); } catch { /* Preview still works without storage. */ }
  // Choices saved for the earlier homepage design keep their light or dark mode only.
  const DESIGN = 'palace';
  const migrate = Boolean(saved && saved.design !== DESIGN);
  if (migrate) saved = { theme: saved.theme };
  // The site moved to its light rooms on Dec 16, 2026. A dark choice saved before that is dropped once; choosing Dark again is kept.
  const daylight = Boolean(document.querySelector('link[href^="palace-light.css"]'));
  const reopen = Boolean(saved && daylight && !saved.daylight);
  if (reopen) saved = { ...saved, theme: 'light' };
  const state = {
    design: DESIGN,
    daylight: daylight || Boolean(saved?.daylight),
    theme: (saved?.theme || configuredStyle.theme) === 'dark' ? 'dark' : 'light',
    palette: Object.hasOwn(palettes, saved?.palette) ? saved.palette : defaults.palette,
    heading: Object.hasOwn(headings, saved?.heading) ? saved.heading : defaults.heading,
    body: Object.hasOwn(bodies, saved?.body) ? saved.body : defaults.body
  };
  for (const [id, name] of Object.entries(palettes)) {
    const swatches = featuredPalettes.includes(id) ? featuredSwatches : otherSwatches;
    const modes = ['Light', 'Dark'].map(mode => `<span>${mode}<span class="palette-strip" data-theme="${mode.toLowerCase()}" data-preview-palette="${id}"><i></i><i></i><i></i><i></i></span></span>`).join('');
    swatches.insertAdjacentHTML('beforeend', `<label class="style-palette">
      <input class="sr-only" type="radio" name="preview-palette" value="${id}">
      <span><span class="style-palette-name">${name}</span><span class="style-pair" aria-hidden="true">${modes}</span></span>
    </label>`);
  }
  morePalettes.open = !featuredPalettes.includes(state.palette);
  const header = document.querySelector('#hdr');
  header.insertAdjacentHTML('afterbegin', `<div class="palette-bar" role="group" aria-label="Color combinations">
    <span class="palette-bar-label">Colors</span>
    <div class="palette-bar-list">${headerPalettes.map(([id, name, title, paper, accent, gold]) => `<button type="button" data-palette="${id}" title="${title}" aria-pressed="false">
      <span class="palette-swatch" aria-hidden="true"><i style="background:${paper}"></i><i style="background:${accent}"></i><i style="background:${gold}"></i></span>
      <span>${name}</span>
    </button>`).join('')}</div>
  </div>`);
  const paletteBar = header.querySelector('.palette-bar');
  for (const name of Object.keys(headings)) heading.add(new Option(name));
  for (const name of Object.keys(bodies)) body.add(new Option(name));

  function applyFont(name, family, prop, fallback) {
    if (family && !loadedFonts.has(family)) {
      const link = document.createElement('link');
      link.rel = 'stylesheet';
      link.href = 'https://fonts.googleapis.com/css2?family=' + family + '&display=swap';
      document.head.append(link);
      loadedFonts.add(family);
    }
    if (family) root.style.setProperty(prop, JSON.stringify(name) + ', ' + fallback);
    else root.style.removeProperty(prop);
  }
  function applyStyle() {
    const dark = state.theme === 'dark';
    const name = palettes[state.palette];
    root.dataset.theme = state.theme;
    root.dataset.previewPalette = state.palette;
    applyFont(state.heading, headings[state.heading], '--f-d', 'Georgia, serif');
    applyFont(state.body, bodies[state.body], '--f-b', 'system-ui, sans-serif');
    paletteLabel.textContent = `${name} · ${dark ? 'Dark' : 'Light'}`;
    themeColor.content = getComputedStyle(root).getPropertyValue('--bg').trim();
    themeOptions.querySelector('input[value="' + state.theme + '"]').checked = true;
    preview.querySelector('input[name="preview-palette"][value="' + state.palette + '"]').checked = true;
    paletteBar.querySelectorAll('[data-palette]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.palette === state.palette)));
    heading.value = state.heading;
    body.value = state.body;
  }
  function saveStyle() {
    applyStyle();
    try { localStorage.setItem(storageKey, JSON.stringify(state)); } catch { /* The current tab retains the preview. */ }
  }
  themeOptions.addEventListener('change', e => {
    state.theme = e.target.value;
    saveStyle();
  });
  paletteBar.addEventListener('click', e => {
    const button = e.target.closest('[data-palette]');
    if (!button) return;
    state.palette = button.dataset.palette;
    saveStyle();
  });
  preview.addEventListener('change', e => {
    if (e.target === heading) state.heading = heading.value;
    else if (e.target === body) state.body = body.value;
    else state.palette = e.target.value;
    saveStyle();
  });
  document.querySelector('#styleReset').addEventListener('click', () => {
    Object.assign(state, defaults);
    saveStyle();
  });
  document.addEventListener('click', e => {
    if (!preview.contains(e.target)) preview.open = false;
  });
  document.addEventListener('keydown', e => {
    if (e.key !== 'Escape' || !preview.open) return;
    preview.open = false;
    summary.focus({ preventScroll: true });
    e.stopPropagation();
  });
  if (migrate || reopen) saveStyle(); else applyStyle();
  themeOptions.hidden = false;
  preview.hidden = false;
})();

(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const root = document.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const motionOn = () => !reduce && root.dataset.motion !== 'off';
  const ico = id => `<svg class="ico"><use href="#${id}"/></svg>`;
  const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const money = n => window.Restaurant.money(n);

  const restaurant = window.Restaurant;
  const menuItems = restaurant.menuFor();
  const KITCHENS = Object.entries(restaurant.data.categories)
    .map(([id, [name, img]]) => ({ id, name, img, cuisine: 'Royal India Palace',
      line: 'Browse ' + name.toLowerCase() + ' on the Palace menu.',
      sig: menuItems.find(dish => dish.category === id)?.name }));
  const toBookDish = dish => ({
    ...dish, k: dish.category, img: dish.dishPhoto ? dish.image : dish.samplePhoto || dish.image,
    hasDishPhoto: Boolean(dish.dishPhoto || dish.samplePhoto),
    desc: dish.description, cat: restaurant.data.categories[dish.category][0],
    diet: dish.dietary?.join(', ') || '', spice: 'None', includes: dish.ingredients || [], nut: dish.nutrition
  });
  let DISHES = menuItems.map(toBookDish);
  const SECTIONS = [
    { id: 'signature', wall: '#5a0b23', dish: 'Tandoori chicken with onions and lemon on Palace china', tab: 'Signatures', name: 'Signature Dishes', cuisine: 'House Specials',
      line: 'Plates the Palace is known for, from tandoori chicken to chaat.',
      img: 'rip/tandoori-chicken', sig: 'Tandoori Chicken', match: d => d.featured >= 0 },
    { id: 'regular', wall: '#0d4448', dish: 'Butter chicken in a brass-handled karahi with garlic naan', tab: 'Regular', name: 'Regular Menu', cuisine: 'The Dining Room',
      line: 'Indian and Indo-Chinese dishes, from chaat and curries to breads and desserts.',
      img: 'rip/dishes-wine', sig: 'Butter Chicken', match: d => d.k !== 'bar' && !d.sample, group: true },
    { id: 'kids', wall: '#573708', dish: 'Two samosas with green chutney on Palace china', tab: 'Kids', name: 'Kids Menu', cuisine: 'Family Dining',
      line: 'Kids’ portions are not listed on the published menu. Ask the restaurant when you order.',
      img: 'rip/chole', sig: '', match: () => false,
      empty: 'Kids’ portions are not listed on the published menu. Call (718) 846-1800 to ask about smaller plates.' },
    { id: 'bar', wall: '#1d2757', dish: 'Two glasses of mango lassi', tab: 'Bar', name: 'Bar Menu', cuisine: 'Drinks',
      line: 'Masala chai, lassi, and a selection of beer, wine, and spirits.',
      img: 'rip/dining-booths', sig: 'Masala Chai', match: d => d.k === 'bar', drinksNote: true },
    { id: 'platters', wall: '#3d1233', dish: 'Mixed grill on a copper platter', tab: 'Platters', name: 'Platters', cuisine: 'To Share',
      line: 'Sharing dishes from the tandoor, prepared for the table.',
      img: 'rip/tandoori-chicken', sig: 'Mixed Grill', match: d => d.id === 'mixed-grill' },
    { id: 'offers', wall: '#74200f', dish: 'Samosa chaat with a glass of mango lassi', tab: 'Combos & Offers', name: 'Combos & Offers', cuisine: 'The Palace',
      line: 'Explore plate-and-drink pairings and seasonal specials.',
      img: 'rip/tandoori-chicken', sig: 'House signatures', match: d => d.featured >= 0, offers: true },
    { id: 'daypart', wall: '#123f2f', dish: 'Chole bhature on Palace china', tab: 'Sunrise to Supper', name: 'Sunrise to Supper', cuisine: 'Breakfast, Lunch & Dinner',
      line: 'One table, three moods: pick breakfast, lunch or dinner.',
      img: 'rip/tables-mural', sig: 'Punjabi Chole Bhature' }
  ];
  const MEALS = [
    { id: 'breakfast', name: 'Breakfast', plate: 'menu-daypart', line: 'Parathas, eggs and chai' },
    { id: 'lunch', name: 'Lunch', plate: 'menu-regular', line: 'Chaat, curries and biryani' },
    { id: 'dinner', name: 'Dinner', plate: 'menu-platters', line: 'Thalis, tandoor and naan' }
  ];
  const QUOTES = [
    ['The food was delicious', 'BreakingR · Google'],
    ['The butter Chicken is amazing!', 'Y. David · Google'],
    ['The food was amazing and inexpensive!', 'Mya G · Google']
  ];
  const galleryPlane = $('.gal-plane');
  if (galleryPlane && $('#galDishes')) {
    galleryPlane.innerHTML = SECTIONS.map((section, i) => `<li><button type="button" class="gal-tile${i === 0 ? ' is-on' : ''}" data-open-menu data-cat="${esc(section.id)}" aria-current="${i === 0}">
      <span class="gal-name">${esc(section.name)}</span>
      <span class="gal-cuis">${esc(section.cuisine)}</span>
    </button></li>`).join('');
    $('#galDishes').innerHTML = SECTIONS.map((section, i) => `<img class="gal-dish${i === 0 ? ' is-on' : ''}" src="resimages/plates/menu-${esc(section.id)}.webp" alt="${esc(section.dish)}" width="960" height="960" loading="lazy" decoding="async">`).join('');
  }

  /* header + drawer */
  const hdr = $('#hdr');
  const menuBtn = $('#menuBtn'), closeBtn = $('#closeBtn'), scrim = $('#scrim');
  const setMenu = open => {
    if (!menuBtn || !closeBtn) return;
    root.classList.toggle('menu-open', open);
    menuBtn.setAttribute('aria-expanded', String(open));
    if (open) closeBtn.focus();
  };
  if (menuBtn && closeBtn && scrim) {
    menuBtn.addEventListener('click', () => setMenu(true));
    closeBtn.addEventListener('click', () => setMenu(false));
    scrim.addEventListener('click', () => setMenu(false));
    $$('#drawer nav a').forEach(a => a.addEventListener('click', () => setMenu(false)));
  }
  const mBtn = $('#motionBtn');
  if (mBtn && reduce) { root.dataset.motion = 'off'; mBtn.setAttribute('aria-checked', 'false'); }
  mBtn?.addEventListener('click', () => { const on = root.dataset.motion === 'off'; root.dataset.motion = on ? 'on' : 'off'; mBtn.setAttribute('aria-checked', on); onScroll(); });

  /* Restaurant book menu */
  const stage = $('#bookStage'), book = $('#book'), bookMenuPage = $('#bookMenuPage'), bookDishPage = $('#bookDishPage'), info = $('#bkInfo'), sheen = $('.book-sheen');
  const bookPrev = $('#bookPrev'), bookNext = $('#bookNext'), bookKitchens = $('#bookKitchens');
  const coverDish = $('#bookCoverDish'), coverLogo = $('.book-cover-logo');
  const bookSearch = $('#bookSearch'), bookChoices = $('#bookChoices'), bookShow = $('#bookShow'), bookFilterCount = $('#bookFilterCount'), bookClear = $('#bookClear');
  const bookFilterToggle = $('#bookFilterToggle'), bookFilterFields = $('#bookFilterFields');
  const bookClose = $('#bookClose'), resultStatus = $('#bookResultStatus');
  const bagStatus = $('#bookBagStatus');
  const bookTriggers = $$('[aria-controls="bookStage"]');
  let menuFocus = null, detailsTrigger = null, spread = 0, busy = false, cur = null, infoMin = false;
  let turnFrame = 0, turnTimer = 0, detailsTimer = 0, hideBookTimer = 0, bookClosing = false;
  let spreadJob = 0;
  let photoSlides = [], photoPaused = false, photoTimer;
  const bookBag = $('#bookBag'), bagCounts = [$('#bagCount'), $('#bookBagCount')];
  if (restaurant.preview) bookBag.href += '&preview=1';
  function paintBookBag() {
    const quantity = restaurant.quantity();
    bagCounts[1].textContent = quantity;
    bookBag.classList.toggle('has-items', quantity > 0);
    bookBag.setAttribute('aria-label', `Review your order, ${quantity} ${quantity === 1 ? 'item' : 'items'}`);
    const counts = new Map();
    for (const line of restaurant.bag) {
      if (line.dishId) counts.set(line.dishId, (counts.get(line.dishId) || 0) + line.quantity);
    }
    $$('[data-book-bag-qty]', stage).forEach(label => {
      const count = counts.get(label.dataset.bookBagQty);
      label.hidden = !count;
      label.textContent = count ? `✓ ${count} in your order` : '';
    });
    $$('[data-book-add-label]', stage).forEach(label => {
      const button = label.closest('button');
      const count = counts.get(button.dataset.rowOrder || button.dataset.addDish);
      const action = button.hasAttribute('data-book-options') ? 'Choose options' : count ? 'Add more' : 'Add to order';
      label.textContent = action;
      if (button.dataset.bookDishName) button.setAttribute('aria-label', `${action}: ${button.dataset.bookDishName}`);
    });
  }
  paintBookBag();
  document.addEventListener('restaurant:bag', paintBookBag);
  const bumpBag = () => bagCounts.forEach(count => { count.classList.remove('bump'); void count.offsetWidth; count.classList.add('bump'); });
  const mob = matchMedia('(max-width: 760px)');
  const kitchenById = id => KITCHENS.find(k => k.id === id) || KITCHENS[0];
  const sectionById = id => SECTIONS.find(s => s.id === id) || SECTIONS[1];
  // The meal on show in Sunrise to Supper. It starts with the one that suits the time at the restaurant.
  let meal = '', picked = {};
  function mealNow() {
    let hour = 13;
    try { hour = Number(new Intl.DateTimeFormat('en-US', { timeZone: restaurant.branch?.timeZone, hour: 'numeric', hourCycle: 'h23' }).format(new Date())); } catch { /* Lunch is a fair guess. */ }
    return hour >= 5 && hour < 11 ? 'breakfast' : hour >= 11 && hour < 16 ? 'lunch' : 'dinner';
  }
  const mealName = () => MEALS.find(item => item.id === meal).name;
  function mealSection(section) {
    const plan = restaurant.data.dayPlan;
    const stop = plan?.branchId === restaurant.branch?.id && Array.isArray(plan?.stops)
      ? plan.stops.find(item => item?.id === meal) : undefined;
    const label = mealName();
    const groups = Array.isArray(stop?.groups) ? stop.groups : [];
    const groupByDish = new Map(groups.flatMap(group => group.dishIds.map(id => [id, group.id])));
    const dishes = new Set(Array.isArray(stop?.dishes) ? stop.dishes : []);
    return {
      ...section,
      name: stop?.title || label + ' menu',
      cuisine: section.name,
      img: typeof stop?.image === 'string' && /^[\w-]+$/.test(stop.image) ? 'rip/' + stop.image : section.img,
      line: stop?.copy || '',
      empty: 'No ' + label.toLowerCase() + ' dishes are currently listed for this location.',
      group: true,
      categories: groups.length ? groups : KITCHENS,
      groupByDish,
      offerIds: Array.isArray(stop?.offerIds) ? stop.offerIds : [stop?.combo].filter(Boolean),
      match: dish => groups.length ? groupByDish.has(dish.id) : dishes.has(dish.id)
    };
  }
  const categoryOf = (section, dish) => section.groupByDish?.get(dish.id) || dish.k;
  const dishById = id => DISHES.find(d => d.id === id);
  const pagesOf = () => SECTIONS.map(s => s.id);
  const dishTitle = window.RestaurantMenu.title;
  const dietLabel = window.RestaurantMenu.diet;
  const nutritionEntries = dish => Object.entries(dish.nut || {}).filter(([, value]) => value != null && value !== '');
  // The homepage's own menu: categories in a row, the list on the left and the dish on the right. The older previews keep theirs.
  const laid = Boolean(window.RestaurantOrder);
  const rowHTML = dish => {
    const diet = dietLabel(dish);
    const heat = window.RestaurantMenu.heat(dish);
    const nutrients = ['Calories', 'Protein', 'Carbs', 'Fat'].filter(label => dish.nut?.[label] != null && dish.nut[label] !== '');
    const facts = window.RestaurantMenu.facts(dish);
    const tags = [
      diet && `<span>${window.RestaurantMenu.mark(diet)}<span aria-hidden="true">${diet === 'Vegetarian' ? 'Veg' : 'Non-veg'}</span></span>`,
      heat && (laid ? `<span><span class="bk-chili" aria-hidden="true">${'<svg><use href="#i-chili"/></svg>'.repeat(dish.heat)}</span>${esc(heat)}<span class="sr-only"> heat</span></span>`
        : `<span><span aria-hidden="true">🌶</span> ${esc(heat)} heat</span>`),
      dish.featured >= 0 && `<span class="bk-card-signature"><svg class="ico" aria-hidden="true"><use href="#i-crown"/></svg>Signature</span>`
    ].filter(Boolean).join('');
    return `<li class="bk-dish-card">
      ${dish.img ? `<figure class="bk-card-photo"><img src="resimages/${esc(dish.img)}.webp" alt="" width="300" height="200" loading="lazy" decoding="async">
        ${dish.hasDishPhoto && !dish.samplePhoto ? '' : '<figcaption>Illustrative photo</figcaption>'}</figure>` : ''}
      <div class="bk-card-copy">
        ${tags ? `<div class="bk-card-tags">${tags}</div>` : ''}
        <button class="mn-name bk-row" type="button" data-dish="${esc(dish.id)}" aria-label="See ${esc(dish.name)}${dish.featured >= 0 ? ', signature dish' : ''}" aria-pressed="false">${esc(dish.name)}</button>
        <span class="bk-in-bag" data-book-bag-qty="${esc(dish.id)}" hidden></span>
        ${dish.desc || dish.includes.length ? `<p class="bk-card-description">${esc(dish.desc || dish.includes.join(', '))}</p>` : ''}
        ${facts ? `<div class="bk-card-notes">${dish.allergenNote || dish.allergens?.length || dish.menuAllergens?.length
          ? `<span class="bk-card-warning" aria-hidden="true">${laid ? ico('i-alert') : '⚠\uFE0E'}</span>` : ''}${facts}</div>` : ''}
        ${nutrients.length ? `<dl class="bk-card-nutrition">${nutrients.map(label => `<div><dt>${label}</dt><dd>${esc(dish.nut[label])}${label === 'Calories' && /^\d+(?:[.,]\d+)?$/.test(dish.nut[label]) ? ' kcal' : ''}</dd></div>`).join('')}</dl>
          ${dish.sampleNutrition && !laid ? `<small class="bk-card-sample">Sample nutrition${heat ? ' and heat' : ''} per serving</small>` : ''}` : ''}
      </div>
      <div class="bk-card-actions">
        <span class="mn-price">${dish.price == null ? 'Ask for price' : money(dish.price)}</span>
        ${dish.price == null ? '' : `<button class="mn-add bk-add" type="button" data-row-order="${esc(dish.id)}"
          data-book-dish-name="${esc(dish.name)}"${dish.modifiers?.length ? ' data-book-options' : ''}>
          <svg class="ico" aria-hidden="true"><use href="#i-bag"/></svg><span data-book-add-label>Add to order</span></button>`}
        <button class="mn-more" type="button" data-row-details="${esc(dish.id)}" aria-controls="bkInfo" aria-expanded="false" aria-label="Details for ${esc(dish.name)}">View details <span aria-hidden="true">›</span></button>
      </div>
    </li>`;
  };
  const searchQuery = () => bookSearch.value.trim().toLowerCase();
  const filtersOn = () => window.RestaurantMenu.active(picked).length;
  bookChoices.innerHTML = window.RestaurantMenu.choices(DISHES).map(({ id, name, any, options }) => `<fieldset><legend>${esc(name)}</legend>${[['', any], ...options].map(([value, label], i) =>
    `<label><input type="radio" name="filter-${id}" value="${esc(value)}"${i ? '' : ' checked'}><span>${esc(label)}</span></label>`).join('')}</fieldset>`).join('');
  function resetFilters() {
    bookSearch.value = '';
    picked = {};
    $$('input[value=""]', bookChoices).forEach(input => { input.checked = true; });
  }
  function filterItems(section) {
    const query = searchQuery(), count = filtersOn();
    const candidates = query && section.id !== 'daypart' ? DISHES : DISHES.filter(section.match);
    const items = window.RestaurantMenu.narrow(candidates.filter(dish =>
      !query || [dish.name, dish.desc, dish.cat, ...dish.includes].join(' ').toLowerCase().includes(query)), picked);
    bookClear.disabled = !query && !count && !picked.sort;
    bookFilterCount.hidden = !count;
    bookFilterCount.textContent = count || '';
    bookFilterToggle.setAttribute('aria-label', count ? `Filters, ${count} on` : 'Filters');
    bookShow.textContent = items.length ? `Show ${window.RestaurantMenu.dishes(items.length)}` : 'No dishes match';
    return items;
  }
  let SEL = {};
  const selFor = dish => SEL[dish.id] ||= { qty: 1, pick: [new Set()] };
  const groupsFor = dish => dish.modifiers?.length ? [{ n: 'Options', many: true, o: dish.modifiers.map(item => [item.label, item.price]) }] : [];
  const choicesFor = dish => groupsFor(dish).length ? [...selFor(dish).pick[0]].map(index => dish.modifiers[index].id) : [];
  const totalFor = dish => (dish.price + (dish.modifiers || []).filter(item => choicesFor(dish).includes(item.id))
    .reduce((sum, item) => sum + item.price, 0)) * selFor(dish).qty;

  const mealsHTML = () => `<div class="bk-meals" role="group" aria-label="Choose a meal">${MEALS.map(item => `<button type="button" data-meal="${item.id}" aria-pressed="${item.id === meal}">
      <img src="resimages/plates/${item.plate}.webp" alt="" width="960" height="960" decoding="async"><span><b>${item.name}</b><small>${item.line}</small></span></button>`).join('')}</div>`;
  const listPage = (section, items) => {
    const searching = Boolean(searchQuery());
    const daily = section.id === 'daypart';
    const line = searching ? (daily ? 'Matching dishes for ' + meal + '.' : 'Matching dishes from across the Palace menu.') : section.line;
    const unfiltered = !searching && !filtersOn();
    const offerList = (title, rows) => rows.length ? `<section class="bk-offers"><h4>${esc(title)}</h4><ul class="mn-list">${rows.map(([name, price, copy, order]) =>
      `<li class="mn-dish"><div class="mn-top"><span class="mn-name">${esc(name)}</span>${price == null ? '' : `<span class="mn-price">${esc(money(price))}</span>`}</div><p class="mn-text">${esc(copy)}</p>${order && price != null && window.RestaurantOrder ? `<div class="mn-acts"><button class="mn-add bk-add" type="button" ${order[0]}="${esc(order[1])}" aria-label="Add to order: ${esc(name)}">Add to order</button></div>` : ''}</li>`).join('')}</ul></section>` : '';
    const together = items => items.every(dish => dish.price != null) ? items.reduce((sum, dish) => sum + dish.price, 0) : null;
    const combos = unfiltered && (section.offers || section.offerIds?.length)
      ? restaurant.combosFor().filter(combo => section.offers || section.offerIds.includes(combo.id)) : [];
    const extras = !unfiltered ? '' : (section.offers ? offerList('Sharing tables', restaurant.feastsFor().map(feast => [feast.title, feast.price,
        `Feeds ${feast.serves}. ${feast.items.map(({ dish, count }) => (count > 1 ? count + ' × ' : '') + dish.name).join(', ')}`, ['data-order-feast', feast.id]])) : '')
      + offerList(daily ? mealName() + ' combos' : 'Plate and drink combos', combos.map(combo => [combo.title, together(combo.items), combo.items.map(dish => dish.name).join(', '), ['data-order-combo', combo.id]]))
      + (section.offers ? offerList('On now', restaurant.active(restaurant.data.offers, restaurant.branch).filter(offer => offer.kind !== 'combo').map(offer => [offer.title, null, offer.description])) : '');
    const drinks = section.drinksNote && !searching && restaurant.data.drinks
      ? `<p class="bk-note">Beer, wine, and spirits are also available. Ask your server or see the official drinks menu.</p><a class="bk-link" href="${esc(restaurant.data.drinks)}" target="_blank" rel="noopener" data-rpx-pass>Official drinks menu <svg class="ico"><use href="#i-arrow"/></svg></a>`
      : '';
    const groups = (section.group || searching ? section.categories || KITCHENS : [{ id: 'all', name: section.offers ? 'House signatures' : section.name }]).map(category => {
      const rows = category.id === 'all' ? items : items.filter(dish => categoryOf(section, dish) === category.id);
      return { ...category, count: rows.length, rows: rows.map(rowHTML).join(''), photo: restaurant.categoryPhoto(category.id) ? category.id : rows[0]?.k };
    }).filter(group => group.count);
    const { rail, group } = window.RestaurantMenu;
    // Said once under each list, instead of on every dish.
    const foot = rows => laid && rows.some(dish => dish.sampleNutrition) ? `<p class="bk-foot"><span>Sample nutrition${rows.some(dish => dish.sampleNutrition && window.RestaurantMenu.heat(dish)) ? ' and heat' : ''} per serving. Please confirm allergens with staff before ordering.</span></p>` : '';
    const inGroup = id => id === 'all' ? items : items.filter(dish => categoryOf(section, dish) === id);
    const single = groups.length === 1 && groups[0].id === 'all';
    const filtering = searching || filtersOn() > 0;
    const body = !items.length ? `<p class="mn-empty">${esc(filtering ? 'Nothing matches your search or filters.' : section.empty || 'No dishes are listed in this menu.')}</p>`
      : single && !section.offers ? `<ul class="mn-list bk-list">${groups[0].rows}</ul>${foot(items)}`
        : `<div class="mn${groups.length > 1 ? ' has-rail' : ''}">${rail(groups)}<div class="mn-groups">${groups.map(item => group({ ...item, level: 4, css: 'bk-list', foot: foot(inGroup(item.id)) })).join('')}</div></div>`;
    // All, Veg or Non-veg, beside the heading. It is the Diet filter, one tap away, and the key to the marks.
    const here = DISHES.filter(searching && !daily ? () => true : section.match);
    const split = laid && (picked.diet || ['Vegetarian', 'Non-vegetarian'].every(diet => here.some(dish => dietLabel(dish) === diet)));
    const chosen = window.RestaurantMenu.active(picked).filter(({ id }) => !split || id !== 'diet');
    const dietSwitch = `<div class="bk-diet" role="group" aria-label="Show">${[['', 'All'], ['veg', 'Veg', 'Vegetarian'], ['nonveg', 'Non-veg', 'Non-vegetarian']].map(([value, label, full]) =>
      `<button type="button" data-diet="${value}" aria-pressed="${value === (picked.diet || '')}"${full ? ` aria-label="${full}"><i class="mn-mark is-${value === 'veg' ? 'veg' : 'meat'}" aria-hidden="true"></i>` : '>'}${label}</button>`).join('')}</div>`;
    return `<div class="bk-k">
      ${daily ? mealsHTML() : ''}
      <header class="bk-heading">
        <div><h3>${esc(searching ? 'Search results' : section.name)}</h3>
          ${line && items.length ? `<p class="bk-line">${esc(line)}</p>` : ''}</div>
        ${split ? dietSwitch : items.some(dish => dietLabel(dish)) ? window.RestaurantMenu.key(['Vegetarian', 'Non-vegetarian']) : ''}
      </header>
      ${chosen.length ? `<p class="bk-picked"><span>Showing</span>${chosen.map(({ id, label }) => `<button type="button" data-unpick="${id}" aria-label="Remove filter: ${esc(label)}">${esc(label)} <span aria-hidden="true">×</span></button>`).join('')}</p>` : ''}
      ${extras}${drinks}${body}
    </div>`;
  };
  const photoPage = (img, k, d) => `<figure class="bk-shot">
      <div class="bk-imgs"><img class="on" src="resimages/${esc(img)}.webp" alt="${d?.hasDishPhoto ? esc(d.name) : ''}"></div>
      <figcaption>
        <p class="eyebrow">${esc(k.name)}</p>
        <h3 id="bkCapName">${d ? dishTitle(d) : esc(k.name)}</h3>
        <p id="bkCapMeta">${d ? money(d.price) + ' · ' + esc(d.cat) : esc(k.cuisine)}</p>
        <p class="bk-photo-note" hidden>Illustrative menu photo</p>
        <div class="bk-photo-controls" role="group" aria-label="Dish photo slideshow" hidden>
          <button type="button" data-book-photo-step="-1" aria-label="Previous dish photo"><svg class="ico" aria-hidden="true" viewBox="0 0 24 24"><path d="m15 5-7 7 7 7"/></svg></button>
          <span class="bk-photo-position" aria-hidden="true"></span>
          <button type="button" data-book-photo-step="1" aria-label="Next dish photo"><svg class="ico" aria-hidden="true" viewBox="0 0 24 24"><path d="m9 5 7 7-7 7"/></svg></button>
          <button type="button" data-photo-rotation aria-label="Pause dish slideshow">Pause</button>
        </div>
        ${d ? '<button class="bi-show" type="button" data-info-show>Dish details</button>' : ''}
      </figcaption>
    </figure>`;
  // Where the calories come from, as one bar.
  function energyBar(nut) {
    const parts = [['Protein', 4], ['Carbs', 4], ['Fat', 9]].map(([label, kcal]) => [label, (parseFloat(nut?.[label]) || 0) * kcal]);
    const total = parts.reduce((sum, [, kcal]) => sum + kcal, 0);
    return total ? `<p class="bi-energy" role="img" aria-label="Calories from ${parts.map(([label, kcal]) => `${label.toLowerCase()} ${Math.round(kcal / total * 100)}%`).join(', ')}">${parts.map(([label, kcal]) => `<i class="is-${label.toLowerCase()}" style="flex-grow:${Math.round(kcal)}"></i>`).join('')}</p>` : '';
  }
  // The dish card: the photo, name and price first, then nutrition, ingredients and allergens. The buy row stays at the foot.
  const infoHTML = d => {
    const st = selFor(d), groups = groupsFor(d); let n = 0;
    const a = css => `class="bi-anim${css ? ' ' + css : ''}" style="--k:${n++}"`;
    const nutrients = nutritionEntries(d), main = nutrients.slice(0, 4), more = nutrients.slice(4);
    const heat = window.RestaurantMenu.heat(d), diet = d.diet || dietLabel(d);
    const tags = [diet && window.RestaurantMenu.mark(diet).replace(/<span class="rp-sr-only">.*?<\/span>/, '') + esc(diet), heat && esc(heat) + ' heat', d.sample && 'Sample dish'].filter(Boolean);
    return `<button class="bi-x" type="button" data-info-hide aria-label="Close dish details">${ico('i-x')}</button>
      <div class="bi-scroll">
        <header ${a('bi-hero')}><img src="resimages/${esc(d.img)}.webp" alt="" width="300" height="300">${laid && d.img && !(d.hasDishPhoto && !d.samplePhoto) ? '<small class="bi-ill">Illustrative photo</small>' : ''}
          <div><p class="eyebrow">${esc(d.cat)}</p><h3>${dishTitle(d)}</h3><b class="bi-price">${money(d.price)}</b><span class="bk-in-bag" data-book-bag-qty="${esc(d.id)}" hidden></span></div></header>
        <div ${a()}>${d.desc ? `<p class="bi-desc">${esc(d.desc)}</p>` : ''}
          ${tags.length ? `<p class="bi-tags">${tags.map(tag => `<span>${tag}</span>`).join('')}</p>` : ''}</div>
        <section ${a('bi-sec')}><h4 class="bi-h">Nutrition <small>per serving${d.sampleNutrition ? ', sample values' : ''}</small></h4>
          ${nutrients.length ? `<div class="bi-nut">${main.map(([label, value]) => `<div class="is-${esc(label.toLowerCase())}"><b>${esc(value)}</b><span>${esc(label)}</span></div>`).join('')}</div>${laid ? '' : energyBar(d.nut)}
            ${more.length ? `<p class="bi-more">${more.map(([label, value]) => `${esc(label)} <b>${esc(value)}</b>`).join('<i></i>')}</p>` : ''}` : '<p class="bi-desc">Ask the restaurant for nutrition values.</p>'}</section>
        <section ${a('bi-sec')}><h4 class="bi-h">Made with</h4><p class="bi-desc">${d.includes.length ? esc(d.includes.join(', ')) : 'Ask the restaurant for ingredients'}.</p></section>
        ${groups.map((g, gi) => `<div ${a('bi-sec')} role="group" aria-label="${esc(g.n)}"><p class="bi-h">${esc(g.n)} <small>${g.many ? 'choose any' : 'choose one'}</small></p>
          <div class="bi-opts">${g.o.map(([on, op], oi) => `<button class="bi-opt" type="button" data-g="${gi}" data-o="${oi}" aria-pressed="${g.many ? st.pick[gi].has(oi) : st.pick[gi] === oi}">${esc(on)}${op ? `<em>+${money(op)}</em>` : ''}</button>`).join('')}</div></div>`).join('')}
        <section ${a('bi-sec')}><h4 class="bi-h">Allergens</h4>
          ${window.RestaurantMenu.allergenDetails(d)}${window.RestaurantMenu.allergenHelp(d.name)}</section>
        ${window.RestaurantOrder ? `<section ${a('bi-sec')}><h4 class="bi-h">Ask MenuAssist</h4><p class="bi-ask">${[['Does it have nuts?', `Does ${d.name} have nuts?`], ['How spicy is it?', `How spicy is ${d.name}?`], ['Is it healthy?', `Is ${d.name} healthy?`], ['What goes with it?', `What goes with ${d.name}?`]].map(([label, ask]) => `<button type="button" data-order-ask="${esc(ask)}">${esc(label)}</button>`).join('')}</p></section>` : ''}
      </div>
      ${d.price == null ? '' : `<div class="bi-buy">
        <div class="bi-qty"><button type="button" data-q="-1" aria-label="One fewer">−</button><span id="biQty">${st.qty}</span><button type="button" data-q="1" aria-label="One more">+</button></div>
        <button class="bi-add" type="button" data-add-dish="${d.id}"><span data-book-add-label>Add to order</span> · <b id="biTot">${money(totalFor(d))}</b></button>
      </div>`}`;
  };
  const endPage = () => `<div class="bk-end">
      <p class="eyebrow">Tonight’s house</p>
      <span class="book-scroll" aria-hidden="true"></span>
      <h3>Good food,<br><em>one table.</em></h3>
      <p>If you have an allergy, please ask our staff to check with the chef before you order.</p>
      <button class="btn btn-solid" type="button" data-close-book data-book-reserve aria-haspopup="dialog" style="justify-content:center">Reserve a table</button>
    </div>`;
  const endPhoto = () => `<figure class="bk-shot bk-shot-room"><div class="bk-imgs"><img class="on" src="resimages/rip/tables-mural.webp" alt="The dining room"></div>
      <figcaption><p class="eyebrow">Royal India Palace</p><h3>The table is set.</h3><p>Richmond Hill, Queens</p></figcaption></figure>`;

  // On a wide screen the details stay open beside the list. A phone still opens them as a sheet.
  const wideBook = () => matchMedia('(min-width:761px)').matches;
  function showInfo(on) {
    info.classList.toggle('is-off', !on);
    info.classList.toggle('is-open', on);
    info.inert = !on;
    if (!on) detailsTrigger = null;
    $$('[data-row-details]', bookMenuPage).forEach(button => {
      button.setAttribute('aria-expanded', String(on && button.dataset.rowDetails === cur));
    });
  }
  function openDishDetails(dishId, trigger) {
    infoMin = false;
    photoPaused = true;
    setDish(dishId, { animate: wideBook() && dishId !== cur, open: true });
    detailsTrigger = trigger;
    if (!wideBook()) $('[data-info-hide]', info)?.focus({ preventScroll: true }); // the sheet covers the list, the side page does not
  }
  function closeDishDetails() {
    const trigger = detailsTrigger?.isConnected ? detailsTrigger
      : $$('[data-row-details]', bookMenuPage).find(button => button.dataset.rowDetails === cur);
    infoMin = true;
    showInfo(false);
    (trigger || bookClose).focus({ preventScroll: true });
  }
  function fillInfo(d, animate) {
    const put = () => {
      if (cur !== d.id) return;
      info.innerHTML = infoHTML(d); info.scrollTop = 0;
      paintBookBag();
      info.classList.remove('bi-in');
      if (animate && motionOn()) { void info.offsetWidth; info.classList.add('bi-in'); }
    };
    if (animate && motionOn() && !info.classList.contains('is-off')) {
      info.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 140, easing: 'ease-out' }).onfinish = put;
    } else put();
  }
  function paintPhotoControls() {
    const controls = $('.bk-photo-controls', bookDishPage);
    if (!controls) return;
    controls.hidden = photoSlides.length < 2;
    const index = photoSlides.findIndex(dish => dish.id === cur);
    $('.bk-photo-position', controls).textContent = index < 0 ? `${photoSlides.length} photos` : `${index + 1} / ${photoSlides.length}`;
    const button = $('[data-photo-rotation]', controls);
    button.textContent = photoPaused ? 'Play' : 'Pause';
    button.setAttribute('aria-label', photoPaused ? 'Play dish slideshow' : 'Pause dish slideshow');
  }
  function stepDishPhoto(step, announce = false) {
    if (photoSlides.length < 2) return;
    const index = photoSlides.findIndex(dish => dish.id === cur);
    const next = index < 0 ? (step < 0 ? photoSlides.length - 1 : 0)
      : (index + step + photoSlides.length) % photoSlides.length;
    const dish = photoSlides[next];
    setDish(dish.id, { animate: false });
    if (announce) resultStatus.textContent = `Dish photo ${next + 1} of ${photoSlides.length}. ${dish.name}.`;
  }
  function scheduleDishPhotos() {
    clearTimeout(photoTimer);
    if (photoPaused || reduce || photoSlides.length < 2) return;
    photoTimer = setTimeout(() => {
      const hovering = book.matches(':hover') && !$('[data-photo-rotation]', bookDishPage)?.matches(':hover');
      const focused = book.contains(document.activeElement) && !document.activeElement.matches('[data-photo-rotation]');
      if (motionOn() && !document.hidden && !busy && stage.classList.contains('ready') && !hovering && !focused &&
          !root.classList.contains('menu-open') && !document.querySelector('dialog[open]') && info.classList.contains('is-off')) {
        stepDishPhoto(1);
      }
      scheduleDishPhotos();
    }, 6500);
  }
  function setDish(id, { animate = true, open = false } = {}) {
    const d = dishById(id); if (!d) return;
    cur = id;
    $$('.bk-row', bookMenuPage).forEach(row => {
      const on = row.dataset.dish === id;
      row.closest('.bk-dish-card').classList.toggle('is-on', on);
      row.setAttribute('aria-pressed', on);
    });
    // crossfade the photo
    const box = $('.bk-imgs', bookDishPage);
    if (box) {
      const src = `resimages/${d.img}.webp`;
      if (box.lastElementChild?.getAttribute('src') !== src) {
        const old = $$('img', box), im = new Image();
        im.src = src; im.alt = d.hasDishPhoto ? d.name : '';
        box.appendChild(im);
        const go = () => requestAnimationFrame(() => {
          if (!box.isConnected || im !== box.lastElementChild) { im.remove(); return; }
          im.classList.add('on');
          old.forEach(o => o.classList.remove('on'));
          setTimeout(() => old.forEach(o => o.remove()), motionOn() ? 800 : 0);
        });
        im.decode ? im.decode().then(go, () => im.remove()) : go();
      }
      $('#bkCapName').innerHTML = dishTitle(d); $('#bkCapMeta').textContent = `${money(d.price)} · ${d.cat}`;
      $('.bk-photo-note', bookDishPage).hidden = d.dishPhoto;
    }
    paintPhotoControls();
    fillInfo(d, animate);
    info.toggleAttribute('data-chosen', open); // the guest picked it, so MenuAssist may speak of it
    showInfo(wideBook() || open && !infoMin);
  }
  bookKitchens.innerHTML = SECTIONS.map(section =>
    `<button type="button" id="book-tab-${section.id}" role="tab" aria-controls="bookMenuPage" data-kitchen="${section.id}" aria-label="${esc(section.name)}">${esc(section.tab)}</button>`
  ).join('');
  const kitchenTabs = $$('[role="tab"]', bookKitchens);
  function syncKitchenBar(i) {
    kitchenTabs.forEach((tab, index) => {
      const selected = i === index;
      tab.setAttribute('aria-selected', String(selected));
      tab.tabIndex = selected ? 0 : -1;
    });
    bookMenuPage.setAttribute('aria-labelledby', kitchenTabs[i].id);
    const n = pagesOf().length;
    bookPrev.disabled = i <= 0; bookNext.disabled = i >= n - 1;
    if (!stage.hidden) $('[aria-selected="true"]', bookKitchens)?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  }
  const menuReader = window.RestaurantMenu.follow(bookMenuPage, { scroller: bookMenuPage, offset: () => {
    const rail = $('.mn-rail', bookMenuPage), style = rail && getComputedStyle(rail);
    // Once the list moves, only the names of the row stay in view.
    return style && style.borderBottomWidth !== '0px' ? rail.offsetHeight + (parseFloat(style.top) || 0) : 0;
  } });
  // Opens the page at a category, or at one dish.
  function placeMenu(category, dishId, smooth = false) {
    const row = dishId && $$('.bk-row', bookMenuPage).find(item => item.dataset.dish === dishId);
    if (row) menuReader.to(row.closest('.bk-dish-card'), { smooth, gap: 28 });
    else if (category) menuReader.go(category, { smooth });
    menuReader.mark();
  }
  function paintSpread(i, dishId, category = '', showDetails = Boolean(dishId), keepPlace = false) {
    let section = sectionById(pagesOf()[i]);
    if (section.id === 'daypart') {
      meal ||= mealNow();
      section = mealSection(section);
    }
    const items = filterItems(section);
    photoSlides = items.filter(dish => dish.hasDishPhoto);
    const d = (dishId && items.find(item => item.id === dishId)) || items[0];
    bookMenuPage.className = 'book-page'; bookDishPage.className = 'book-page is-photo';
    bookMenuPage.innerHTML = listPage(section, items);
    paintBookBag();
    bookDishPage.innerHTML = d ? photoPage(d.img, section, d) : photoPage(section.img, section, null);
    bookMenuPage.scrollTop = 0;
    if (!keepPlace) placeMenu(category, dishId);
    if (d) setDish(d.id, { animate: false, open: showDetails && d.id === dishId });
    else { cur = null; showInfo(false); }
    $$('.bk-list', bookMenuPage).forEach(list => requestAnimationFrame(() => list.classList.add('is-in')));
    syncKitchenBar(i);
    scheduleDishPhotos();
    resultStatus.textContent = `${items.length} ${items.length === 1 ? 'item' : 'items'} found`;
  }
  function waitAnim(el, keyframes, opts) {
    return new Promise(resolve => {
      const a = el.animate(keyframes, opts);
      a.finished.then(resolve, resolve);
    });
  }
  // turning a page: the old spread slides away, a sheen passes, the new one slides in from the side you went
  async function goSpread(i, dishId, category = '') {
    const n = pagesOf().length;
    i = Math.max(0, Math.min(n - 1, i));
    if (busy) return;
    if (i === spread) {
      if (dishId || searchQuery() || filtersOn()) {
        resetFilters();
        paintSpread(i, dishId, category);
      } else if (category) placeMenu(category, '', true);
      return;
    }
    if (dishId) resetFilters();
    const dir = i > spread ? 1 : -1;
    spread = i;
    if (!motionOn()) { paintSpread(i, dishId, category); return; }
    busy = true;
    const job = ++spreadJob;
    const ez = 'cubic-bezier(.22,1,.36,1)';
    sheen.animate([{ opacity: 0, transform: `translateX(${-dir * 55}%)` }, { opacity: .85, offset: .45 }, { opacity: 0, transform: `translateX(${dir * 55}%)` }], { duration: 780, easing: ez });
    await Promise.all([bookMenuPage, bookDishPage, info].map(el => waitAnim(el, [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: `translateX(${-dir * 18}px) scale(.995)` }], { duration: 240, easing: 'ease-in', fill: 'forwards' })));
    if (job !== spreadJob) return;
    paintSpread(i, dishId, category);
    [bookMenuPage, bookDishPage, info].forEach(el => el.getAnimations().forEach(a => a.cancel()));
    await Promise.all([bookMenuPage, bookDishPage, ...(wideBook() ? [info] : [])].map(el => waitAnim(el, [{ opacity: 0, transform: `translateX(${dir * 22}px) scale(.995)` }, { opacity: 1, transform: 'none' }], { duration: 560, easing: ez })));
    if (job === spreadJob) busy = false;
  }
  function resolveOpen(cat, dishId) {
    const dish = dishId && dishById(dishId);
    if (dish) {
      if (dish.sample) { meal = dish.meal; return ['daypart']; }
      if (dish.k === 'bar') return ['bar'];
      if (dish.id === 'mixed-grill') return ['platters'];
      if (dish.featured >= 0) return ['signature'];
      return ['regular', dish.k];
    }
    if (MEALS.some(item => item.id === cat)) { meal = cat; return ['daypart']; }
    if (SECTIONS.some(section => section.id === cat)) return [cat];
    return ['regular', KITCHENS.some(kitchen => kitchen.id === cat) ? cat : ''];
  }
  // The menu takes the whole screen. Only the chat button stays with it (has-chat).
  function setBookContext(open) {
    root.classList.toggle('book-open', open);
    root.classList.toggle('has-chat', open);
    [hdr, $('#mainContent'), $('#content'), $('.rp-page #rooms'), $('#contact'), $('#pageFooter'), $('.rp-skip'), $('.restaurant-connect')]
      .forEach(element => { if (element) element.inert = open; });
    bookTriggers.forEach(trigger => trigger.setAttribute('aria-expanded', String(open)));
  }
  // The menu counts as a page in the browser's history, so a phone's own Back gesture closes it instead of leaving the site.
  let fromLink = false; // opened by a link on another page, which is then already one step back
  const inHistory = () => Boolean(history.state?.palaceMenu);
  addEventListener('popstate', () => {
    const open = root.classList.contains('book-open');
    if (inHistory()) { if (!open) openMenuPop(); }
    else if (open) closeMenuPop();
  });
  function goBack() {
    if (info.classList.contains('is-open') && !wideBook()) closeDishDetails();
    else if (fromLink && history.length > 1 && document.referrer.startsWith(location.origin + '/')) history.back();
    else closeMenuPop();
  }
  function openMenuPop(cat, dishId, trigger, filters, query) {
    const before = meal, [target, category = ''] = resolveOpen(cat, dishId);
    if (root.classList.contains('book-open')) {
      if (dishId) infoMin = false;
      if (meal !== before && pagesOf()[spread] === 'daypart' && target === 'daypart' && !dishId) applyMenuView();
      else if (cat || dishId) goSpread(pagesOf().indexOf(target), dishId, category);
      return;
    }
    menuFocus = trigger?.closest('#drawer') ? $('#menuBtn') : document.activeElement;
    trigger?.closest('dialog#drawer[open]')?.close();
    setMenu(false);
    clearTimeout(hideBookTimer);
    infoMin = false;
    if (filters || query) {
      resetFilters();
      bookSearch.value = query || '';
      for (const input of $$('input[type="radio"]', bookChoices)) {
        const id = input.name.slice('filter-'.length);
        if (filters?.[id] === input.value) { input.checked = true; picked[id] = input.value; }
      }
    }
    spread = Math.max(0, pagesOf().indexOf(target));
    paintSpread(spread, dishId, category);
    if (!wideBook()) showInfo(false);
    coverDish.src = $('.bk-imgs img.on', bookDishPage)?.src || '';
    stage.hidden = false;
    placeMenu(category, dishId);
    setBookContext(true);
    if (!fromLink && !inHistory()) try { history.pushState({ palaceMenu: true }, ''); } catch { /* Framed page: Back leaves it as usual. */ }
    turnFrame = requestAnimationFrame(() => {
      stage.classList.add('is-on');
      const focusDeadline = performance.now() + 900;
      const focusClose = () => {
        if (bookClosing || stage.contains(document.activeElement) ||
            document.querySelector('dialog[open], .rpx.is-open') || root.classList.contains('menu-open')) return;
        bookClose.focus({ preventScroll: true });
        if (document.activeElement !== bookClose && performance.now() < focusDeadline) turnFrame = requestAnimationFrame(focusClose);
      };
      const openCover = () => {
        book.classList.add('is-open');
        stage.classList.add('ready');
        $('[aria-selected="true"]', bookKitchens)?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
        if (dishId) detailsTimer = setTimeout(() => {
          if (cur === dishId && !infoMin) showInfo(true);
        }, motionOn() ? 1050 : 0);
      };
      if (motionOn()) turnTimer = setTimeout(openCover, 550); else openCover();
      turnFrame = requestAnimationFrame(focusClose);
    });
  }
  // Browse requests open the book. Order instructions and questions stay with MenuAssist.
  window.RestaurantMenu.browseRequest = text => {
    if (root.classList.contains('book-open')) return false;
    const words = text.trim().toLowerCase().replace(/[.!?]+$/, '');
    let category, dishId, filters, query;
    if (/^(?:(?:show (?:me )?|(?:let me )?see |browse )?(?:(?:all |the )?(?:combos|sharing tables|meal deals)|(?:dinner|lunch|food|a meal) for (?:\d{1,3}|two|three|four|five|six|seven|eight|nine|ten))|help me choose (?:dinner|lunch))$/.test(words)) category = 'offers';
    else if (/^(?:(?:open|show|browse|explore) (?:me |the )?)?(?:full |regular )?menu$/.test(words)) category = 'regular';
    else if (/^(?:what are you known for|(?:show (?:me )?)?(?:house )?signatures)$/.test(words)) category = 'signature';
    else {
      const choice = /^(?:something |show (?:me )?)?(vegetarian|mild)(?: dishes)?(?: under \$(10|15|20))?$/.exec(words);
      if (choice) {
        category = 'regular';
        filters = choice[1] === 'vegetarian' ? { diet: 'veg' } : { heat: '1' };
        if (choice[2]) filters.price = choice[2];
      } else {
        const name = /^(?:(?:show (?:me )?|find |browse )(?:the )?)?(.+)$/.exec(words)?.[1];
        category = KITCHENS.find(kitchen => kitchen.name.toLowerCase() === name)?.id;
        if (!category && /^(?:show |find |browse )/.test(words)) {
          dishId = DISHES.find(dish => dish.name.toLowerCase() === name)?.id;
          if (!dishId && DISHES.some(dish => dish.name.toLowerCase().includes(name))) {
            category = 'regular';
            query = name;
          }
        }
      }
    }
    if (!category && !dishId) return false;
    window.RestaurantChat?.close();
    openMenuPop(category, dishId, null, filters, query);
    return true;
  };
  function closeMenuPop(reserve = false) {
    if (!root.classList.contains('book-open') || bookClosing) return;
    bookClosing = true;
    fromLink = false;
    if (inHistory()) history.back();
    cancelAnimationFrame(turnFrame);
    clearTimeout(turnTimer);
    clearTimeout(detailsTimer);
    clearTimeout(photoTimer);
    photoPaused = false;
    spreadJob++;
    busy = false;
    [bookMenuPage, bookDishPage, info, sheen].forEach(el => el.getAnimations().forEach(a => a.cancel()));
    coverDish.src = $('.bk-imgs img:last-child', bookDishPage)?.src || '';
    showInfo(false);
    book.classList.remove('is-open');
    stage.classList.remove('ready');
    meal = '';
    resetFilters();
    setBookFilters(false);
    const finish = () => {
      stage.classList.remove('is-on');
      setBookContext(false);
      bookClosing = false;
      if (!motionOn()) stage.hidden = true;
      else hideBookTimer = setTimeout(() => { stage.hidden = true; }, 560);
      if (menuFocus?.isConnected) menuFocus.focus({ preventScroll: true });
      if (reserve) window.RoyalPanel?.open('reserve');
    };
    if (motionOn()) turnTimer = setTimeout(finish, 520); else finish();
  }
  function applyMenuView() {
    if (bookClosing || !root.classList.contains('book-open')) return;
    if (busy) {
      spreadJob++;
      [bookMenuPage, bookDishPage, info, sheen].forEach(el => el.getAnimations().forEach(animation => animation.cancel()));
      busy = false;
    }
    paintSpread(spread, cur, '', info.classList.contains('is-open') && info.hasAttribute('data-chosen'), true);
  }
  document.addEventListener('restaurant:branch', () => {
    DISHES = restaurant.menuFor().map(toBookDish);
    SEL = {};
    applyMenuView();
  });
  bookPrev.addEventListener('click', () => goSpread(spread - 1));
  bookNext.addEventListener('click', () => goSpread(spread + 1));
  bookKitchens.addEventListener('click', e => {
    const b = e.target.closest('[data-kitchen]');
    if (!b) return;
    goSpread(pagesOf().indexOf(b.dataset.kitchen));
  });
  bookKitchens.addEventListener('keydown', event => {
    const last = kitchenTabs.length - 1;
    const index = { ArrowLeft: spread === 0 ? last : spread - 1, ArrowRight: spread === last ? 0 : spread + 1, Home: 0, End: last }[event.key];
    if (index === undefined) return;
    event.preventDefault();
    if (busy) return;
    kitchenTabs[index].focus();
    goSpread(index);
  });
  bookSearch.addEventListener('input', applyMenuView);
  bookChoices.addEventListener('change', event => {
    const { name, value } = event.target;
    picked[name.replace('filter-', '')] = value;
    applyMenuView();
  });
  function pickMeal(id) {
    if (id === meal) return;
    meal = id;
    cur = null;
    applyMenuView();
    $(`[data-meal="${id}"]`, bookMenuPage)?.focus({ preventScroll: true });
  }
  function setBookFilters(expanded) {
    bookFilterFields.classList.toggle('is-open', expanded);
    bookFilterFields.inert = !expanded;
    bookFilterToggle.setAttribute('aria-expanded', String(expanded));
  }
  bookFilterToggle.addEventListener('click', () => {
    setBookFilters(bookFilterToggle.getAttribute('aria-expanded') !== 'true');
  });
  bookClear.addEventListener('click', () => {
    resetFilters();
    applyMenuView();
    bookShow.focus();
  });
  bookShow.addEventListener('click', () => { setBookFilters(false); bookFilterToggle.focus({ preventScroll: true }); });
  stage.addEventListener('click', e => {
    if (bookFilterFields.classList.contains('is-open') && !e.target.closest('#bookFilterFields,#bookFilterToggle,.book-search')) setBookFilters(false);
    const mealButton = e.target.closest('[data-meal]');
    if (mealButton) { pickMeal(mealButton.dataset.meal); return; }
    const diet = e.target.closest('[data-diet]');
    if (diet) {
      const { diet: value } = diet.dataset, radio = $$('input[name="filter-diet"]', bookChoices).find(input => input.value === value);
      if (radio) radio.checked = true;
      picked.diet = value;
      applyMenuView();
      $(`[data-diet="${value}"]`, bookMenuPage)?.focus({ preventScroll: true });
      return;
    }
    const unpick = e.target.closest('[data-unpick]');
    if (unpick) {
      const [radio] = $$(`input[name="filter-${unpick.dataset.unpick}"]`, bookChoices);
      radio.checked = true;
      delete picked[unpick.dataset.unpick];
      applyMenuView();
      ($('[data-unpick]', bookMenuPage) || bookFilterToggle).focus({ preventScroll: true });
      return;
    }
    const closer = e.target.closest('[data-close-book]');
    if (closer) { closeMenuPop(closer.hasAttribute('data-book-reserve')); return; }
    if (e.target.closest('[data-book-back]')) { goBack(); return; }
    const photoStep = e.target.closest('[data-book-photo-step]');
    if (photoStep) { stepDishPhoto(Number(photoStep.dataset.bookPhotoStep), true); scheduleDishPhotos(); return; }
    if (e.target.closest('.bk-photo-controls [data-photo-rotation]')) {
      photoPaused = !photoPaused;
      paintPhotoControls();
      scheduleDishPhotos();
      return;
    }
    // Beside the list, a click anywhere on a dish shows it on the right.
    const pick = e.target.closest('.bk-row[data-dish]')
      || (wideBook() && !e.target.closest('button,a') && !String(getSelection()) && $('.bk-row', e.target.closest('.bk-dish-card') || info));
    if (pick) {
      openDishDetails(pick.dataset.dish, pick);
      return;
    }
    const details = e.target.closest('[data-row-details]');
    if (details) {
      openDishDetails(details.dataset.rowDetails, details);
      return;
    }
    const order = e.target.closest('[data-row-order]');
    if (order) {
      const dish = dishById(order.dataset.rowOrder);
      if (!dish || dish.price == null) return;
      if (dish.modifiers?.length) {
        openDishDetails(dish.id, order);
        return;
      }
      if (!restaurant.add(dish.id, 1)) {
        bagStatus.textContent = `${dish.name} could not be added to the bag.`;
        return;
      }
      bagStatus.textContent = `${dish.name} added to your order. ${restaurant.quantity()} items in your order.`;
      bumpBag();
      if (wideBook() && dish.id !== cur) openDishDetails(dish.id, order);
      return;
    }
    if (e.target.closest('[data-info-hide]')) { closeDishDetails(); return; }
    const photoDetails = e.target.closest('[data-info-show]');
    if (photoDetails && cur) { openDishDetails(cur, photoDetails); return; }
    const d = cur && dishById(cur); if (!d) return;
    const opt = e.target.closest('.bi-opt');
    if (opt) {
      const st = selFor(d), g = +opt.dataset.g, o = +opt.dataset.o, grp = groupsFor(d)[g];
      if (grp.many) { st.pick[g].has(o) ? st.pick[g].delete(o) : st.pick[g].add(o); opt.setAttribute('aria-pressed', st.pick[g].has(o)); }
      else { st.pick[g] = o; $$(`.bi-opt[data-g="${g}"]`, info).forEach(b => b.setAttribute('aria-pressed', +b.dataset.o === o)); }
      $('#biTot').textContent = money(totalFor(d));
      return;
    }
    const q = e.target.closest('[data-q]');
    if (q) { const st = selFor(d); st.qty = Math.max(1, Math.min(20, st.qty + +q.dataset.q)); $('#biQty').textContent = st.qty; $('#biTot').textContent = money(totalFor(d)); return; }
    const add = e.target.closest('[data-add-dish]');
    if (add) {
      if (!restaurant.add(d.id, selFor(d).qty, choicesFor(d))) return;
      bumpBag();
      bagStatus.textContent = `${d.name} added to your order. ${restaurant.quantity()} items in your order.`;
    }
  });
  // Pointing at a dish with its own photo shows it in the photo pane.
  let previewTimer = 0;
  bookMenuPage.addEventListener('pointerover', event => {
    clearTimeout(previewTimer);
    if (event.pointerType !== 'mouse' || busy || info.classList.contains('is-open')) return;
    const id = $('.bk-row', event.target.closest('.bk-dish-card') || bookDishPage)?.dataset.dish;
    if (!id || id === cur || !dishById(id)?.hasDishPhoto) return;
    previewTimer = setTimeout(() => {
      if (busy || info.classList.contains('is-open') || bookClosing) return;
      photoPaused = true;
      setDish(id, { animate: false });
    }, 140);
  });
  let swipeX = 0, swipeY = 0;
  book.addEventListener('pointerdown', e => { swipeX = e.clientX; swipeY = e.clientY; });
  book.addEventListener('pointerup', e => {
    if (e.target.closest('button,a,.bk-info')) return;
    const dx = e.clientX - swipeX, dy = e.clientY - swipeY;
    if (Math.abs(dx) < 60 || Math.abs(dx) < Math.abs(dy)) return;
    goSpread(spread + (dx < 0 ? 1 : -1));
  });
  document.addEventListener('click', e => {
    const btn = e.target.closest('[data-open-menu]');
    if (!btn || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    openMenuPop(btn.dataset.cat || null, btn.dataset.dish || null, btn);
  });
  document.addEventListener('keydown', e => {
    const btn = e.target.closest && e.target.closest('[data-open-menu][role="button"]');
    if (btn && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); btn.click(); }
  });
  addEventListener('keydown', e => {
    if (e.defaultPrevented || document.querySelector('dialog[open]') || root.classList.contains('rpx-open')) return;
    if (root.classList.contains('book-open') && !root.classList.contains('menu-open')) {
      if (!stage.contains(e.target) && e.key !== 'Escape') return;
      if (e.key === 'Escape') {
        if (bookFilterFields.classList.contains('is-open')) { setBookFilters(false); bookFilterToggle.focus({ preventScroll: true }); }
        else if (info.classList.contains('is-open') && !wideBook()) closeDishDetails();
        else closeMenuPop();
      }
      if (e.target.closest && e.target.closest('.bk-info, .book-search, input, textarea, select')) return;
      if (e.key === 'ArrowRight') goSpread(spread + 1);
      if (e.key === 'ArrowLeft') goSpread(spread - 1);
      return;
    }
    if (e.key !== 'Escape') return;
    if (root.classList.contains('menu-open')) {
      setMenu(false);
      $('#menuBtn').focus({ preventScroll: true });
    }
  });
  mob.addEventListener('change', () => {
    if (root.classList.contains('book-open') && cur) showInfo(wideBook());
  });
  document.addEventListener('DOMContentLoaded', () => {
    fromLink = location.hash === '#menu-book' && !inHistory();
    if (!fromLink && !inHistory()) return;
    const trigger = hdr?.querySelector('[data-open-menu]');
    if (!trigger) return;
    trigger.focus({ preventScroll: true });
    trigger.click();
  }, { once: true });

  /* signature track */
  const sigSec = $('#signature'), track = $('#sigTrack'), sigFeat = $('#sigFeat'), sigRail = $('#sigRail');
  let SIG = [], sigI = -1, sigManual = 0, sigPinned = () => false, setSig = () => {};
  if (sigSec && track && sigFeat && sigRail && $('#sigTot') && $('#signatureNav') && $('.sig-stage') && $('[data-sig-step="-1"]')) {
  SIG = DISHES.filter(d => d.featured >= 0).sort((a,b) => a.featured - b.featured);
  if (!SIG.length) sigSec.hidden = true;
  // Dishes lifted from their photos so they can sit on the Palace china. Any other featured dish shows its photo in the well.
  const PLATED = { 'tandoori-chicken': 'tandoori-chicken', 'punjabi-chole-bhature': 'chole-bhature', 'vegetable-samosa-2': 'samosa', 'pani-puri': 'pani-puri', 'aloo-tikki': 'aloo-tikki' };
  const served = d => PLATED[d.id] ? `class="is-served" src="resimages/plates/${PLATED[d.id]}.webp"` : `src="resimages/${d.img}.webp"`;
  const pad2 = n => String(n).padStart(2, '0');
  track.innerHTML = SIG.map((d, i) => `<article class="plate" aria-roledescription="slide" aria-label="${i + 1} of ${SIG.length}: ${esc(d.name)}"><div class="plate-disc" data-open-menu data-dish="${d.id}" role="button" tabindex="-1" aria-label="See ${esc(d.name)} in the menu"><img ${served(d)} alt="${esc(d.name)}" loading="lazy" width="800" height="800"></div></article>`).join('');
  sigRail.innerHTML = SIG.map((d, i) => `<li><button type="button" data-sig-go="${i}" aria-label="${esc(d.name)}" aria-current="false"><img ${served(d)} alt="" loading="lazy" width="80" height="80"></button></li>`).join('');
  $('#sigTot').textContent = pad2(SIG.length);
  function featHTML(d, i) {
    const k = kitchenById(d.k), veg = /veg/i.test(d.diet) && !/non/i.test(d.diet);
    const tags = [d.diet ? `<li class="${veg ? 'v' : ''}">${esc(d.diet)}</li>` : '', `<li>${esc(d.cat)}</li>`];
    const popularity = restaurant.popularity(d);
    if (popularity) tags.push(`<li>${esc(popularity)}</li>`);
    if (d.spice && d.spice !== 'None') tags.push(`<li class="${/hot|medium/i.test(d.spice) ? 'h' : ''}">${esc(d.spice)} spice</li>`);
    return `<p class="sf-k sf-a" style="--k:0"><b>${pad2(i + 1)}</b><i></i>${esc(k.name)} · ${esc(k.cuisine)}</p>
      <h3 class="sf-name sf-a" style="--k:1">${dishTitle(d)}</h3>
      <p class="sf-desc sf-a" style="--k:2">${esc(d.desc)}</p>
      <ul class="sf-tags sf-a" style="--k:3" aria-label="About this dish">${tags.join('')}</ul>
      <div class="sf-buy sf-a" style="--k:4"><span class="sf-price">${money(d.price)}</span><button ${d.price == null ? 'hidden' : ''} class="btn btn-solid sf-add" type="button" data-add="${d.id}" aria-label="Add ${esc(d.name)} to order">${ico('i-plus')}<span>Add to order</span></button><button class="sf-more" type="button" data-open-menu data-dish="${d.id}">Inclusions &amp; options</button></div>`;
  }
  setSig = function (i) {
    if (i === sigI) return;
    sigI = i; const d = SIG[i];
    sigFeat.innerHTML = featHTML(d, i);
    if (motionOn()) { sigFeat.classList.remove('swap'); void sigFeat.offsetWidth; sigFeat.classList.add('swap'); }
    $('#sigNo').textContent = pad2(i + 1);
    $$('button', sigRail).forEach((b, j) => b.setAttribute('aria-current', j === i));
    $$('.plate', track).forEach((p, j) => { p.classList.toggle('is-on', j === i); p.firstElementChild.tabIndex = j === i ? 0 : -1; });
    $('[data-sig-step="-1"]').disabled = i === 0; $('[data-sig-step="1"]').disabled = i === SIG.length - 1;
  }
  // On large screens the page scroll turns the thali. Elsewhere the buttons and swipes do.
  const pinQuery = matchMedia('(min-width:901px) and (min-height:640px)');
  sigPinned = () => pinQuery.matches && motionOn();
  const sigGo = i => {
    i = Math.max(0, Math.min(SIG.length - 1, i));
    sigManual = i;
    if (!sigPinned()) { onScroll(); return; }
    const y = sigSec.offsetTop + (i / Math.max(1, SIG.length - 1)) * (sigSec.offsetHeight - innerHeight) + 2;
    scrollTo({ top: y, behavior: 'smooth' });
  };
  $('#signatureNav').addEventListener('click', event => {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || sigSec.hidden) return;
    event.preventDefault();
    if (event.detail === 0) {
      const heading = $('#sigTitle');
      heading.tabIndex = -1;
      heading.focus({ preventScroll:true });
    }
    sigGo(0);
    if (!sigPinned()) scrollTo({ top: sigSec.offsetTop - hdr.offsetHeight + 8, behavior: motionOn() ? 'smooth' : 'auto' });
    history.replaceState(null, '', '#signature');
  });
  sigSec.addEventListener('click', e => {
    const waiting = e.target.closest('.plate:not(.is-on)');
    if (waiting) { e.preventDefault(); return sigGo([...track.children].indexOf(waiting)); }
    const go = e.target.closest('[data-sig-go]'); if (go) return sigGo(+go.dataset.sigGo);
    const st = e.target.closest('[data-sig-step]'); if (st) return sigGo(sigI + +st.dataset.sigStep);
    const b = e.target.closest('[data-add]'); if (!b) return;
    if (!restaurant.add(b.dataset.add, 1)) return;
    b.classList.add('done'); b.innerHTML = `${ico('i-check')}<span>Added</span>`;
    setTimeout(() => { b.classList.remove('done'); b.innerHTML = `${ico('i-plus')}<span>Add to order</span>`; }, 1400);
  });
  sigSec.addEventListener('keydown', e => {
    if (!e.target.closest('.sig-nav,.sig-stage')) return;
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); sigGo(sigI + (e.key === 'ArrowRight' ? 1 : -1)); }
  });

  let sigStart = null;
  const sigStageEl = $('.sig-stage');
  sigStageEl.addEventListener('pointerdown', e => { sigStart = [e.clientX, e.clientY]; });
  sigStageEl.addEventListener('pointerup', e => {
    if (!sigStart || sigPinned()) return;
    const dx = e.clientX - sigStart[0], dy = e.clientY - sigStart[1];
    sigStart = null;
    if (Math.abs(dx) > 44 && Math.abs(dx) > Math.abs(dy)) {
      const swallow = click => { click.preventDefault(); click.stopPropagation(); };
      sigSec.addEventListener('click', swallow, { capture: true, once: true });
      setTimeout(() => sigSec.removeEventListener('click', swallow, true), 60);
      sigGo(sigI + (dx < 0 ? 1 : -1));
    }
  });
  }

  /* quotes */
  // index.html writes its reviews in the page (palace-reviews.css)
  if ($('#qStage')) $('#qStage').innerHTML = QUOTES.map(([quote, guest]) => `<figure class="q"><div class="stars" role="img" aria-label="5 stars">★★★★★</div><blockquote>“${esc(quote)}”</blockquote><figcaption>${esc(guest)}</figcaption></figure>`).join('');

  addEventListener('load', () => {
    if (location.hash === '#reserve') window.RoyalPanel?.open('reserve');
  });

  /* offers, from restaurant-plans.js */
  // One combo section where the page has one. new.html and new2.html keep the tables and the combos apart.
  const hundredTables = $('#hundredTables'), comboMeals = $('#combo-meals');
  if (comboMeals?.querySelector('#hundredTables')) window.RestaurantOffers.mountMeals(hundredTables);
  else if (hundredTables || comboMeals) {
    if (hundredTables) window.RestaurantOffers.mountTables(hundredTables);
    if (comboMeals) window.RestaurantOffers.mountCombos(comboMeals);
  }
  if ($('#homeRewards')) window.RestaurantOffers.mountRewards($('#homeRewards'), { more: true, steps: true });
  if ($('#homeDeposit')) $('#homeDeposit').textContent = 'They share one plan, so you only say it once.';

  /* reveals + counters */
  if (motionOn()) root.classList.add('reveals');
  const contact = $('#contact');
  if (contact) new IntersectionObserver(([entry]) => {
    root.classList.toggle('footer-in-view', entry.isIntersecting);
  }).observe(contact);
  const io = new IntersectionObserver(es => es.forEach(en => {
    if (!en.isIntersecting) return; const t = en.target; t.classList.add('in'); io.unobserve(t);
    $$('[data-count]', t).concat(t.matches('[data-count]') ? [t] : []).forEach(countUp);
    const b = t.querySelector('[data-count]'); if (b) countUp(b);
  }), { threshold: .08, rootMargin: '0px 0px -4% 0px' });
  $$('[data-rv]').forEach(el => io.observe(el));
  function countUp(el) {
    if (el.dataset.done) return; el.dataset.done = 1;
    const to = +el.dataset.count, dec = +(el.dataset.dec || 0), t0 = performance.now(), dur = motionOn() ? 1900 : 0;
    const step = t => { const p = dur ? Math.min(1, (t - t0) / dur) : 1, v = to * (1 - Math.pow(1 - p, 3)); el.textContent = v.toFixed(dec); if (p < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  }

  /* The set table: choosing a menu turns the ring and serves the next dish. It also turns by itself while in view. */
  (() => {
    const stage = $('#galStage'), table = $('#galFeature'), card = $('#galCard'), plane = galleryPlane;
    if (!plane || !stage || !table || !card || !$('#gallery')) return;
    const tiles = $$('.gal-tile', plane), dishes = $$('.gal-dish', table);
    if (!tiles.length) { $('#gallery').hidden = true; return; }
    const DUR = 6000; let cur = 0, turns = 0, timer = 0, swap = 0, held = false, seen = false;
    const gallery = $('#gallery');
    gallery.style.setProperty('--gal-dur', DUR + 'ms');
    gallery.style.setProperty('--menu-wall', SECTIONS[0].wall);
    function fill(section) {
      $('#galCuisine').textContent = section.cuisine; $('#galName').textContent = section.name;
      $('#galLine').textContent = section.line; $('#galSig').textContent = section.sig || '';
      $('#galSigWrap').hidden = !section.sig;
      card.classList.remove('is-swap');
    }
    function show(i, dir) {
      i = (i + tiles.length) % tiles.length;
      if (i === cur) return;
      const from = cur, section = SECTIONS[i]; cur = i;
      dir = dir || (i > from ? 1 : -1); turns += dir;
      tiles.forEach((tile, n) => { tile.classList.toggle('is-on', n === i); tile.setAttribute('aria-current', n === i); });
      dishes.forEach((dish, n) => { dish.classList.toggle('is-on', n === i); dish.classList.toggle('is-out', n === from); });
      gallery.style.setProperty('--menu-wall', section.wall);
      table.style.setProperty('--turns', turns); table.style.setProperty('--dir', dir);
      table.dataset.cat = $('#galOpen').dataset.cat = section.id;
      card.setAttribute('aria-live', held ? 'polite' : 'off');
      clearTimeout(swap); card.classList.add('is-swap');
      swap = setTimeout(() => fill(section), motionOn() ? 240 : 0);
      // on small screens the names are one sliding row: keep the chosen one in sight
      if (plane.scrollWidth > plane.clientWidth + 4 && plane.scrollTo) plane.scrollTo({ left: tiles[i].offsetLeft - (plane.clientWidth - tiles[i].offsetWidth) / 2, behavior: motionOn() ? 'smooth' : 'auto' });
      if (!held) loop();
    }
    function loop() {
      clearTimeout(timer); gallery.classList.remove('is-auto');
      if (held || !seen || !motionOn() || tiles.length < 2) return;
      void gallery.offsetWidth; gallery.classList.add('is-auto');
      timer = setTimeout(() => show(cur + 1, 1), DUR);
    }
    const hold = on => { held = on; if (on) { clearTimeout(timer); gallery.classList.remove('is-auto'); } else loop(); };
    // A mouse previews on hover and opens on click. A finger previews on the first tap and opens on the second.
    let preview = false;
    tiles.forEach((tile, i) => {
      tile.addEventListener('pointerdown', e => { preview = e.pointerType === 'touch' && i !== cur; });
      tile.addEventListener('pointerenter', e => { if (e.pointerType !== 'touch') show(i); });
      tile.addEventListener('focus', () => show(i));
      tile.addEventListener('click', e => { if (!preview) return; preview = false; e.preventDefault(); show(i); });
    });
    let start = null, swiped = false;
    table.addEventListener('pointerdown', e => { start = [e.clientX, e.clientY]; swiped = false; });
    table.addEventListener('pointerup', e => {
      if (!start) return;
      const dx = e.clientX - start[0], dy = e.clientY - start[1]; start = null;
      if (Math.abs(dx) < 44 || Math.abs(dx) < Math.abs(dy)) return;
      swiped = true; show(cur + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1);
    });
    table.addEventListener('click', e => { if (swiped) { swiped = false; e.preventDefault(); } });
    stage.addEventListener('pointerenter', e => { if (e.pointerType !== 'touch') hold(true); });
    stage.addEventListener('pointerleave', e => { if (e.pointerType !== 'touch') hold(false); });
    stage.addEventListener('focusin', () => hold(true));
    stage.addEventListener('focusout', e => { if (!stage.contains(e.relatedTarget)) hold(false); });
    new IntersectionObserver(([en]) => { seen = en.isIntersecting; loop(); }, { threshold: .35 }).observe(stage);
  })();

  /* Experiences: each room card slides over the last, which settles back slightly */
  const chambers = $$('.chamber'), deck = $('#stack');
  const stacked = matchMedia('(min-width:901px) and (min-height:620px)');
  const cardStep = () => chambers[0].offsetHeight + (parseFloat(getComputedStyle(deck).rowGap) || 0);
  const roomTop = room => deck.getBoundingClientRect().top + scrollY + chambers.indexOf(room) * cardStep() - parseFloat(getComputedStyle(room).top || 0);
  // Positions are measured when the layout changes, never while scrolling, so a scroll only moves things.
  const place = { deckTop: 0, deckBottom: 0, step: 1, stick: 0, sigTop: 0, sigRun: 1, view: 1 }, shade = [];
  function measure() {
    if (!deck) return;
    const box = deck.getBoundingClientRect();
    place.view = innerHeight; place.deckTop = box.top + scrollY; place.deckBottom = box.bottom + scrollY;
    place.step = chambers.length ? cardStep() : 1; place.stick = chambers.length ? parseFloat(getComputedStyle(chambers[0]).top) || 0 : 0;
    place.sigTop = sigSec ? sigSec.offsetTop : 0; place.sigRun = sigSec ? Math.max(1, sigSec.offsetHeight - innerHeight) : 1; place.rim = thali ? thali.offsetWidth * .36 : 0;
  }
  function paintChambers(y) {
    if (!stacked.matches || y > place.deckBottom + place.view || y + place.view * 2 < place.deckTop) return;
    const passed = place.stick - (place.deckTop - y);
    chambers.forEach((room, index) => {
      const covered = index === chambers.length - 1 ? 0 : Math.round(clamp(passed / place.step - index) * 1000) / 1000;
      if (shade[index] === covered) return;
      shade[index] = covered; room.style.setProperty('--covered', covered);
    });
  }

  /* Plate wheel: five dishes ride the rim and the chosen one comes forward */
  const sig = sigSec, prog = $('#sigProg'), plates = () => [...(track ? track.children : [])], thali = $('#thali');
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const wide = matchMedia('(min-width:901px)');
  const sizeSig = () => {
    if (!sig) return;
    const pinned = sigPinned();
    sig.classList.toggle('is-pinned', pinned);
    sig.style.height = pinned ? (innerHeight + (SIG.length - 1) * Math.max(innerHeight * .5, 340)) + 'px' : '';
  };
  const setHdrH = () => {
    root.style.setProperty('--hdr-h', hdr.offsetHeight + 'px');
    root.style.setProperty('--util-h', ($('.utility-bar', hdr)?.offsetHeight || 0) + 'px');
    root.style.setProperty('--exp-bar', ($('.exp-bar')?.offsetHeight || 0) + 'px');
  };
  // each plate gets a short rest before the next one turns in
  const dwell = f => { const n = Math.floor(f), r = f - n, t = clamp((r - .22) / .56); return n + t * t * (3 - 2 * t); };
  function renderSig(sp) {
    if (!sig || !prog || !SIG.length || sig.hidden) return;
    const N = SIG.length, f = dwell(sp * (N - 1)), step = Math.PI * 2 / N;
    prog.style.setProperty('--p', sp.toFixed(4));
    const rim = place.rim;
    plates().forEach((plate, j) => {
      const o = ((j - f + N / 2) % N + N) % N - N / 2, near = Math.min(1, Math.abs(o)), angle = o * step;
      const [x, y] = wide.matches ? [-rim * Math.cos(angle), rim * Math.sin(angle)] : [rim * Math.sin(angle), rim * Math.cos(angle)];
      plate.style.transform = `translate3d(${x.toFixed(2)}px,${y.toFixed(2)}px,0) scale(${(1 - near * .52).toFixed(4)})`;
      const z = 20 - Math.round(near * 10);
      if (plate.depth !== z) plate.style.zIndex = plate.depth = z;
      plate.firstElementChild.firstElementChild.style.rotate = (o * -14).toFixed(2) + 'deg';
    });
    setSig(Math.max(0, Math.min(N - 1, Math.round(f))));
  }
  let signatureTarget = 0, signatureProgress = -1, raf = 0, last = 0;
  function frameLoop(now) {
    raf = 0;
    const dt = Math.min(64, now - (last || now - 16.7)); last = now;
    readScroll();
    const k = motionOn() ? 1 - Math.pow(1 - .12, dt / 16.7) : 1;
    const distance = signatureTarget - signatureProgress;
    const moving = signatureProgress >= 0 && Math.abs(distance) > .0004;
    signatureProgress = moving ? signatureProgress + distance * k : signatureTarget;
    renderSig(signatureProgress);
    if (moving) raf = requestAnimationFrame(frameLoop); else last = 0;
  }
  const kick = () => { if (!raf) raf = requestAnimationFrame(frameLoop); };
  // One reading for each frame drawn, however many scroll events arrive
  const onScroll = kick, phone = matchMedia('(max-width:700px)'), flags = {};
  const flag = (el, name, on) => { if (flags[name] !== on) { flags[name] = on; el.classList.toggle(name, on); } };
  let lastY = scrollY, turnY = scrollY;
  function readScroll() {
    const y = scrollY;
    flag(hdr, 'stuck', y > 40);
    flag(root, 'at-top', y < place.view * .6);
    // On a phone the header steps aside on the way down and comes back on the way up
    if (y !== lastY && (y > lastY) !== (lastY > turnY)) turnY = lastY;
    if (!phone.matches || y < 160 || hdr.contains(document.activeElement)) flag(hdr, 'is-away', false);
    else if (y - turnY > 24) flag(hdr, 'is-away', true);
    else if (turnY - y > 24) flag(hdr, 'is-away', false);
    lastY = y;
    if (sig) {
      const pinned = sigPinned();
      if (pinned !== sig.classList.contains('is-pinned')) { sizeSig(); measure(); }
      signatureTarget = pinned ? clamp((y - place.sigTop) / place.sigRun) : sigManual / Math.max(1, SIG.length - 1);
      if (pinned) sigManual = Math.round(signatureTarget * (SIG.length - 1));
    }
    paintChambers(y);
    markExperience();
  }
  let expCurrent = '';
  function markExperience() {
    const bar = $('.exp-bar');
    if (!bar || !chambers.length) return;
    const barEdge = bar.getBoundingClientRect().bottom + 8;
    const line = stacked.matches ? Math.max(barEdge, place.stick + 2) : barEdge;
    let current = chambers[0];
    for (const room of chambers) if (room.getBoundingClientRect().top <= line) current = room;
    if (current.id === expCurrent) return;
    expCurrent = current.id;
    for (const link of $$('a', bar)) {
      const on = link.hash === '#' + current.id;
      if (on) link.setAttribute('aria-current', 'true');
      else link.removeAttribute('aria-current');
      if (!on) continue;
      const list = link.closest('ul');
      if (list && list.scrollWidth > list.clientWidth + 1) list.scrollTo({ left: link.offsetLeft - (list.clientWidth - link.offsetWidth) / 2, behavior: motionOn() ? 'smooth' : 'auto' });
    }
  }
  const refresh = () => { setHdrH(); sizeSig(); measure(); readScroll(); kick(); };
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', refresh);
  new ResizeObserver(() => { setHdrH(); measure(); kick(); }).observe(hdr);
  // Photographs and tabs change the height of the page above a section, so its place is taken again
  new ResizeObserver(() => { measure(); kick(); }).observe(document.body);
  refresh();
  addEventListener('load', refresh);

  /* In-page links allow for the fixed header. */
  document.addEventListener('click', event => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const link = event.target.closest('a[href^="#"]');
    const id = link?.hash.slice(1), target = id && document.getElementById(id);
    if (!target) return;
    event.preventDefault();
    const box = target.getBoundingClientRect();
    const room = target.matches('.chamber') && stacked.matches;
    const barH = !room && target.closest('.exp-rooms') ? ($('.exp-bar')?.offsetHeight || 0) : 0;
    const top = id === 'top' ? 0 : room ? roomTop(target) : box.top + scrollY - hdr.offsetHeight - barH;
    if (event.detail === 0) {
      if (target.tabIndex < 0) target.tabIndex = -1;
      target.focus({ preventScroll: true });
    }
    scrollTo({ top, behavior: motionOn() ? 'smooth' : 'instant' });
    history.replaceState(null, '', link.hash);
  });
})();
