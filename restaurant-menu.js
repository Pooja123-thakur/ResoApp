/* Menu categories, shared by the homepage menu book and the menu page: a list of categories that follows
   the reader, and dishes set like a printed menu. */
(() => {
  const R = window.Restaurant;
  const e = value => String(value ?? '').replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
  const dishes = count => count + (count === 1 ? ' dish' : ' dishes');

  // groups: [{ id, name, count }]
  const rail = groups => groups.length < 2 ? '' : `<nav class="mn-rail" aria-label="Menu categories"><ul>${groups.map((group, i) =>
    `<li><button type="button" data-mn-go="${e(group.id)}"${i ? '' : ' aria-current="true"'}>${R.categoryPhoto(group.photo || group.id) || ''}<span>${e(group.name)}</span><small aria-label="${e(dishes(group.count))}">${group.count}</small></button></li>`).join('')}</ul></nav>`;

  const group = ({ id, name, count, rows, photo = id, level = 2, css = '', foot = '' }) => `<section class="mn-group" data-mn-group="${e(id)}" aria-labelledby="mn-${e(id)}">
      <header class="mn-head">${R.categoryPhoto(photo)}<h${level} id="mn-${e(id)}" tabindex="-1">${e(name)}</h${level}><span>${dishes(count)}</span></header>
      <ul class="mn-list ${css}">${rows}</ul>${foot}
    </section>`;

  // A shape and a colour before each name, so a list can be scanned. The key says what they mean.
  const mark = diet => `<span class="mn-mark${!diet ? '' : /^non/i.test(diet) ? ' is-meat' : ' is-veg'}"${diet ? ` title="${e(diet)}"` : ''}>${diet ? `<span class="rp-sr-only">${e(diet)}</span>` : ''}</span>`;
  // A signature dish wears the crown on the first letter of its name. Nothing else on the site does.
  const title = dish => {
    if (!(dish?.featured >= 0)) return e(dish.name);
    const [first, ...rest] = dish.name;
    return `<span class="crowned" title="Signature dish"><svg class="dish-crown" aria-hidden="true"><use href="#i-crown"/></svg>${e(first)}</span>${e(rest.join(''))}<span class="rp-sr-only">, signature dish</span>`;
  };
  const key = diets => `<p class="mn-key" aria-hidden="true">${diets.map(diet => `<span>${mark(diet).replace(/<span class="rp-sr-only">.*?<\/span>/, '')}${e(diet)}</span>`).join('')}</p>`;

  // What else each dish says about itself, in one quiet line.
  const facts = (dish, diet = '') => [
    dish.sample ? '<b class="mn-sample">Sample dish</b>' : '',
    diet ? `<span class="mn-diet${/^non/i.test(diet) ? '' : ' is-veg'}">${e(diet)}</span>` : '',
    dish.allergens?.length ? `<span>Contains ${e(dish.allergens.join(', '))}</span>`
      : dish.menuAllergens?.length ? `<span>Listed ingredients indicate ${e(dish.menuAllergens.join(', '))}</span>` : '',
    dish.allergenNote ? `<span>${e(dish.allergenNote)}</span>` : ''
  ].filter(Boolean).join('');

  const allergenDetails = dish => {
    const listed = dish.allergens?.length ? `Contains ${dish.allergens.join(', ')}.`
      : dish.menuAllergens?.length ? `Listed ingredients indicate ${dish.menuAllergens.join(', ')}.` : '';
    return [listed, dish.allergenNote].filter(Boolean).map(note => `<p class="mn-allergen-note">${e(note)}</p>`).join('');
  };
  const allergenHelp = (dish = '') => `<div class="mn-allergen-help">
    <p>MenuAssist can help with ingredients and allergens listed on the menu. If you have an allergy, please ask our staff to check with the chef about ingredients, shared fryers, and cooking surfaces before you order.</p>
    <button type="button" data-menu-assist="${e(dish)}" aria-haspopup="dialog" aria-controls="chatPanel">Ask MenuAssist</button>
  </div>`;

  // True when the menu names no meat, fish or egg.
  function vegetarian(dish) {
    const name = (dish.name || '').toLowerCase(), kind = dish.category;
    const diets = (dish.dietary || []).map(tag => tag.toLowerCase());
    if (diets.includes('non-vegetarian')) return false;
    if (diets.includes('vegetarian') || diets.includes('vegan')) return true;
    if (['veg', 'chaat', 'desserts', 'bar'].includes(kind)) return true;
    if (/keema/.test(name)) return false;
    if (/soy chaap/.test(name)) return true;
    if (/chicken|lamb|goat|fish|shrimp|salmon|wings|seekh|mixed grill/.test(name) && !/^veg\b/.test(name)) return false;
    if (['breads', 'appetizers', 'soups'].includes(kind)) return true;
    return /^veg\b|paneer|mushroom|vegetable/.test(name) || !['biryani', 'indochinese', 'curries', 'tandoor'].includes(kind);
  }
  const diet = dish => dish.category === 'bar' ? '' : vegetarian(dish) ? 'Vegetarian' : 'Non-vegetarian';
  const heat = dish => ['', 'Mild', 'Medium', 'Hot'][dish.heat] || '';

  /* ---------- Filters, shared by the menu book and the menu page ----------
     Each one has a first choice that means "no filter". A choice that fits no dish on the menu is left out,
     so heat and nutrition disappear when the menu has no such values. */
  const amount = (dish, label) => parseFloat(String(dish.nutrition?.[label] ?? '').replace(/,/g, ''));
  const highlights = dish => {
    const spice = heat(dish);
    const nutrition = [['Protein', 'g protein'], ['Calories', 'cal'], ['Carbs', 'g carbs']].flatMap(([key, unit]) => {
      const value = amount(dish, key);
      return Number.isFinite(value) && value >= 0 ? [`${value} ${unit}`] : [];
    });
    const labels = [
      diet(dish), spice && `${spice} heat`, ...nutrition,
      dish.featured >= 0 && 'House signature', dish.category === 'tandoor' && 'Cooked in the tandoor',
      dish.category === 'desserts' && 'Dessert'
    ].filter(Boolean);
    if (!labels.length) return '';
    return `<div class="mn-highlights">${labels.map(label => `<span>${e(label)}</span>`).join('')}${dish.sampleNutrition && nutrition.length ? `<small>Sample nutrition${spice ? ' &amp; heat' : ''}</small>` : ''}</div>`;
  };
  const under = limit => dish => dish.price != null && dish.price < limit * R.minorUnits();
  const last = value => Number.isFinite(value) ? value : Infinity;
  const FILTERS = [
    ['diet', 'Diet', 'Everything', [['veg', 'Vegetarian', vegetarian], ['nonveg', 'Non-vegetarian', dish => !vegetarian(dish)]]],
    ['heat', 'Heat', 'Any heat', [1, 2, 3].map(level => [String(level), heat({ heat: level }), dish => dish.heat === level])],
    ['price', 'Price', 'Any price', [10, 15, 20].map(limit => [String(limit), 'Under $' + limit, under(limit)])],
    ['nutrition', 'Nutrition', 'No preference', [['light', 'Under 350 calories', dish => amount(dish, 'Calories') < 350], ['protein', '30 g protein or more', dish => amount(dish, 'Protein') >= 30], ['carbs', 'Under 20 g carbs', dish => amount(dish, 'Carbs') < 20]]],
    ['kitchen', 'From the kitchen', 'All dishes', [['house', 'House signatures', dish => dish.featured >= 0], ['tandoor', 'Cooked in the tandoor', dish => dish.category === 'tandoor'], ['sweet', 'Something sweet', dish => dish.category === 'desserts']]]
  ];
  const SORTS = [
    ['price', 'Lowest price', (a, b) => last(a.price ?? Infinity) - last(b.price ?? Infinity)],
    ['calories', 'Fewest calories', (a, b) => last(amount(a, 'Calories')) - last(amount(b, 'Calories'))],
    ['protein', 'Most protein', (a, b) => last(-amount(a, 'Protein')) - last(-amount(b, 'Protein'))]
  ];
  const choices = dishes => [
    ...FILTERS.map(([id, name, any, options]) => ({ id, name, any, options: options.filter(([, , fits]) => dishes.some(fits)) })),
    { id: 'sort', name: 'Sort each list by', any: 'Menu order', options: SORTS.filter(([id]) => id === 'price' || dishes.some(dish => Number.isFinite(amount(dish, 'Calories')))) }
  ].filter(choice => choice.options.length);
  // picked: { diet: 'veg', sort: 'price' }
  function narrow(dishes, picked) {
    const tests = FILTERS.flatMap(([id, , , options]) => options.filter(([value]) => value === picked[id]).map(([, , fits]) => fits));
    const order = SORTS.find(([id]) => id === picked.sort)?.[2], found = dishes.filter(dish => tests.every(fits => fits(dish)));
    return order ? found.sort(order) : found;
  }
  const active = picked => FILTERS.flatMap(([id, , , options]) => options.filter(([value]) => value === picked[id]).map(([, label]) => ({ id, label })));

  // Highlights the category being read. scroller: the element that scrolls, or null for the page.
  function follow(root, { scroller = null, offset = () => 0 } = {}) {
    let frame = 0;
    const all = selector => [...root.querySelectorAll(selector)];
    const top = element => element.getBoundingClientRect().top - (scroller ? scroller.getBoundingClientRect().top : 0);
    const strip = () => {
      const list = root.querySelector('.mn-rail ul');
      return list && list.scrollWidth > list.clientWidth + 1 ? list : null;
    };
    function mark() {
      frame = 0;
      if (!root.isConnected) return;
      const groups = all('[data-mn-group]');
      if (!groups.length) return;
      const box = scroller || document.documentElement;
      const atEnd = box.scrollTop > 0 && box.scrollTop + box.clientHeight >= box.scrollHeight - 2;
      const now = atEnd && scroller ? groups.at(-1) : groups.filter(item => top(item) <= offset() + 90).at(-1) || groups[0];
      for (const button of all('[data-mn-go]')) {
        const on = button.dataset.mnGo === now.dataset.mnGroup;
        if (on === button.hasAttribute('aria-current')) continue;
        button.toggleAttribute('aria-current', on);
        if (!on) continue;
        button.setAttribute('aria-current', 'true');
        const list = strip();
        if (list) list.scrollTo({ left: button.offsetLeft - (list.clientWidth - button.offsetWidth) / 2, behavior: 'smooth' });
      }
    }
    function to(element, { smooth = true, gap = 12 } = {}) {
      if (!element) return false;
      const calm = document.documentElement.dataset.motion === 'off' || matchMedia('(prefers-reduced-motion: reduce)').matches;
      (scroller || window).scrollBy({ top: top(element) - offset() - gap, behavior: smooth && !calm ? 'smooth' : 'auto' });
      return true;
    }
    const go = (id, options) => to(all('[data-mn-group]').find(item => item.dataset.mnGroup === id), options);
    (scroller || window).addEventListener('scroll', () => { frame ||= requestAnimationFrame(mark); }, { passive: true });
    root.addEventListener('click', event => {
      const button = event.target.closest('[data-mn-go]');
      if (!button) return;
      go(button.dataset.mnGo);
      document.getElementById('mn-' + button.dataset.mnGo)?.focus({ preventScroll: true });
    });
    return { go, to, mark };
  }
  window.RestaurantMenu = { rail, group, mark, title, key, facts, highlights, allergenDetails, allergenHelp, follow, dishes, vegetarian, diet, heat, choices, narrow, active };
})();
