/* MenuAssist, the agent that takes an order.

   It reads what the guest types or taps, fills the same bag the pages use, and asks only for what is still
   missing: the heat, how many are eating, allergies, pickup or delivery, the address, the time, a name and a
   phone number. Questions about allergens, nutrition, portions, delivery or the restaurant can come at any
   point. It answers, then returns to the step it was on.

   General questions go to the Palace host (restaurant-concierge.js), so both give the same answers.
   This is a preview: no order is sent and nothing is charged. The last step hands the guest to the Palace's
   ordering page or phone.

   This file has no page code, so it can be tested on its own. restaurant-chat.js draws the conversation.

   create() returns { open(looking), reply(text), picked(change), viewing(id), order, summary() }.
   Answers look like the host's, plus: `then` (the next question), `bill` (show the order) and `ticket` (the finished order). */
(() => {
  const R = globalThis.Restaurant;
  const KEY = 'palace-order';
  const COUNT = '\\d{1,2}|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|a dozen|dozen|a couple|an?';
  const WORDS = { a: 1, an: 1, one: 1, two: 2, 'a couple': 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12, dozen: 12, 'a dozen': 12 };
  const toNumber = word => Number(word) || WORDS[word] || 0;
  const DAYS = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
  const MAINS = ['curries', 'veg', 'tandoor', 'biryani', 'indochinese'];

  /* What the guest may be avoiding. `listed` matches the menu's own allergen notes. `ask` matches dishes that
     are often made with it, where the menu says nothing, so the guest is told to check. */
  const ALLERGENS = [
    { id: 'nuts', says: /\b(?:tree )?nuts?\b|\bcashews?\b|\balmonds?\b|\bpistachios?\b|\bwalnuts?\b/, listed: /cashew|almond|pistachio|walnut|\bnuts\b/i, ask: /korma|kofta|makhani|butter chicken|tikka masala|thali|chutney|halwa|kheer/i },
    { id: 'peanuts', says: /\bpeanuts?\b|\bgroundnuts?\b/, listed: /peanut/i, ask: /chutney|sev\b|noodles|indo-chinese|\bnuts\b|poha/i },
    { id: 'dairy', says: /\bdairy\b|\bmilk\b|\blactose\b|\bcheese\b/, listed: /milk/i, ask: /butter|cream|yogurt|milk|paneer|cheese|ghee|lassi|chai|naan|kulcha|paratha|bhature|tikka|tandoori|kebab|biryani|korma|kheer|lentils/i },
    { id: 'gluten', says: /\bgluten\b|\bwheat\b|\bc(?:o)?eliac\b/, listed: /wheat/i, ask: /naan|roti|paratha|kulcha|puri|samosa|bhature|wafers|noodles|bread|sev\b|soy|batter|pakora|indo-chinese|seasoning|patty|tikki|bhalla|gulab|kebab|kofta|wings|fry/i },
    { id: 'egg', says: /\beggs?\b/, listed: /egg/i, ask: /naan|batter|noodles|fried rice|kebab|wings/i },
    { id: 'shellfish', says: /\bshell ?fish\b|\bshrimps?\b(?= allerg)|\bcrustaceans?\b/, listed: /shellfish/i, ask: /shrimp|indo-chinese/i },
    { id: 'fish', says: /\bfish\b(?= allerg)|\ballerg\w* to (?:\w+ (?:and|or) )?fish\b|\bno fish\b/, listed: /\bfish\b/i, ask: /fish|salmon/i },
    { id: 'soy', says: /\bsoya?\b/, listed: /soy/i, ask: /soy|indo-chinese|noodles/i },
    { id: 'sesame', says: /\bsesame\b/, listed: /sesame/i, ask: /naan|chutney|indo-chinese|seed/i },
    { id: 'mustard', says: /\bmustard\b/, listed: /mustard/i, ask: /mustard|amritsari|dosa|sambar/i }
  ];
  const HEATS = { mild: 'Mild', medium: 'Medium', hot: 'Hot', chef: 'As the chef makes it' };
  const heatIn = text => /\bas (?:the chef|it comes|usual)|chef makes|\bregular\b|\bnormal\b|chef's choice|any(?:thing)? is fine|don't mind/.test(text) ? 'chef'
    : /\b(?:mild|(?:not|don't|nothing|never)\b.{0,18}\b(?:spicy|hot)|less (?:spicy|hot)|no spice|no chil[il]i?e?s?|low spice|kid.?friendly)\b/.test(text) ? 'mild' : /\bmedium\b/.test(text) ? 'medium'
    : /\b(?:extra (?:spicy|hot)|very (?:spicy|hot)|spicy|spicier|hot|hotter|indian hot|fiery)\b/.test(text) ? 'hot' : '';
  const NUTRIENTS = [
    ['Calories', /\bcalorie|\bkcal\b|\bcal\b|\blight(?:er|est)?\b|\bhealthy\b|\bhealthi|\bdiet\b|low.?cal/, 'cal', 1], ['Protein', /\bprotein/, 'g protein', -1], ['Carbs', /\bcarb|\bketo\b|\bdiabet/, 'g carbs', 1],
    ['Fat', /\bfat\b|low.?fat/, 'g fat', 1], ['Fiber', /\bfib(?:er|re)\b/, 'g fiber', -1], ['Sodium', /\bsodium\b|\bsalt(?:y)?\b(?! lassi)/, 'mg sodium', 1]
  ];

  function create() {
    const data = R.data, Planner = globalThis.RestaurantPlanner, host = globalThis.RestaurantConcierge.create();
    const { plain, list, dishesIn, peopleIn, budgetIn, isVeg, short, money, courses } = host.reads;
    const branch = () => R.branch;
    const phone = () => branch()?.phoneLabel || branch()?.phone || 'the restaurant';
    const callLink = label => branch()?.phone ? [{ label: label || 'Call ' + phone(), url: 'tel:' + branch().phone }] : [];
    const orderUrl = () => R.orderingMethods(branch())[state.method]?.url || branch()?.orderUrl;
    const today = () => R.status(branch()).date || new Date().toISOString().slice(0, 10);
    const now = () => { const [h, m] = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: branch()?.timeZone }).format(new Date()).split(':'); return h % 24 * 60 + Number(m); };
    const clock = minutes => new Intl.DateTimeFormat('en-US', { hour: 'numeric', minute: '2-digit', timeZone: 'UTC' }).format(new Date(Date.UTC(2000, 0, 1, 0, minutes))).replace(':00', '');
    const dayName = day => day === today() ? 'today' : day === Planner.addDays(today(), 1) ? 'tomorrow'
      : new Intl.DateTimeFormat('en-US', { weekday: 'long', month: 'short', day: 'numeric', timeZone: 'UTC' }).format(new Date(day + 'T12:00:00Z'));
    const dishOf = id => R.menuFor().find(dish => dish.id === id);
    const feastOf = id => R.feastsFor().find(feast => feast.id === id);
    const comboOf = id => R.combosFor().find(combo => combo.id === id);
    const lineName = line => line.dishId && dishOf(line.dishId) ? short(dishOf(line.dishId)) : line.name;
    const times = (n, name) => (n > 1 ? n + ' × ' : '') + name;
    const cap = text => text[0].toUpperCase() + text.slice(1);
    const total = () => R.bag.reduce((sum, line) => sum + line.unit * line.quantity, 0);
    const hasTable = () => R.bag.some(line => line.feastId);
    const allMeatless = () => R.bag.length > 0 && R.bag.every(line => line.feastId ? feastOf(line.feastId)?.diet === 'Vegetarian' : R.meatless(dishOf(line.dishId) || {}) || dishOf(line.dishId)?.category === 'bar');

    /* ---------- the order ----------
       Dishes stay in the shared bag. Everything else is kept for this visit only. */
    const blank = () => ({ heat: {}, notes: {}, done: false, people: 0, enough: false, allergies: null, other: '', method: '', street: '', zip: '', when: null, day: '', name: '', phone: '', placed: false });
    let state = blank(), step = '', subject = null, offer = null, relay = false, greeted = false;
    try { state = { ...state, ...JSON.parse(sessionStorage.getItem(KEY)) }; } catch { /* Private browsing: start fresh. */ }
    if (state.when?.date && state.when.date < today()) state.when = null;
    const save = () => { try { sessionStorage.setItem(KEY, JSON.stringify(state)); } catch { /* Kept in this tab only. */ } };
    function tidy() {
      const keys = new Set(R.bag.map(line => line.key));
      [state.heat, state.notes].forEach(map => Object.keys(map).forEach(key => { if (!keys.has(key)) delete map[key]; }));
      if (!keys.size) { state.done = false; state.enough = false; state.placed = false; }
      save();
    }

    const wantsHeat = line => line.feastId || (MAINS.includes(dishOf(line.dishId)?.category) && dishOf(line.dishId).heat !== 0);
    const unset = () => R.bag.filter(line => wantsHeat(line) && !state.heat[line.key]);
    const category = line => dishOf(line.dishId)?.category;
    const has = kind => R.bag.some(line => line.feastId ? feastOf(line.feastId)?.items.some(item => item.dish.category === kind) : category(line) === kind);
    // About one main dish a person, with starters counting as half.
    const portions = () => R.bag.reduce((sum, line) => sum + line.quantity * (line.feastId ? feastOf(line.feastId)?.serves || 4 : MAINS.includes(category(line)) ? 1 : ['appetizers', 'chaat'].includes(category(line)) ? .5 : 0), 0);

    const ideas = () => [...(has('curries') || has('veg') || has('tandoor') ? has('breads') ? [] : ['Add garlic naan'] : []), ...(has('bar') ? [] : ['Add a drink']), ...(has('desserts') ? [] : ['Add a dessert'])].slice(0, 2);
    const methods = () => Object.keys(R.orderingMethods(branch()));

    // The next thing to ask. Only what is still missing.
    function next() {
      const ask = (id, text, asks = [], more = {}) => { step = id; return { text, asks, ...more }; };
      if (!R.bag.length) return ask('dishes', 'What would you like to eat?', ['Help me choose dinner', 'Show all combos', 'What are you known for?', 'Something vegetarian']);
      if (state.placed) return { ticket: true, asks: ['Change something', 'Start a new order'] };
      const hot = unset();
      if (hot.length) return ask('heat', `How spicy would you like ${hot.length === 1 ? 'the ' + lineName(hot[0]) : hot.length === 2 ? `the ${list(hot.map(lineName))}` : `your ${hot.length} main dishes`}?`, Object.values(HEATS));
      if (!state.done) return ask('more', 'What else would you like?', [...ideas(), 'That’s everything']);
      if (!state.people) return ask('people', 'How many are eating? I’ll check there’s enough.', ['Just me', '2 people', '4 people', '6 people']);
      if (!state.allergies) return ask('allergies', 'Any allergies I should check for?', ['No allergies', 'Nuts', 'Dairy', 'Gluten', 'Shellfish']);
      if (!state.method) return ask('method', 'How would you like it?', [...(methods().includes('pickup') ? ['Pickup'] : []), ...(methods().includes('delivery') ? ['Delivery'] : []), 'Eat at the Palace']);
      if (state.method === 'delivery' && !state.street) return ask('street', state.zip ? `What’s the street address in ${state.zip}?` : 'Where should it go? Include the apartment and ZIP code.', ['Pick it up instead']);
      if (state.method === 'delivery' && !state.zip) return ask('zip', 'And the ZIP code?');
      if (!state.when) return ask('when', state.method === 'dine-in' ? 'When are you coming in?' : `When would you like ${state.method === 'pickup' ? 'to pick it up' : 'it delivered'}?`, timeChips());
      if (state.when.date && state.when.minutes == null) return ask('when', `What time ${dayName(state.when.date)}?`, ['6 PM', '7 PM', '8 PM']);
      if (!state.name) return ask('name', 'What name should the order be under?');
      if (!state.phone) return ask('phone', `Thanks, ${state.name.split(' ')[0]}. What phone number can the Palace reach you on?`);
      return ask('review', 'Here’s your whole order. Does it look right?', ['Change something'], { bill: true });
    }
    // Answers, then goes back to the question that was open.
    let heard = '';
    function go(text = '', more = {}) {
      tidy();
      const { asks = [], ...rest } = more, question = next();
      if (question.asks.length > 1) question.asks = question.asks.filter(ask => plain(ask) !== plain(heard)); // not the one just tapped
      return { text, ...rest, then: question.text, bill: question.bill, ticket: question.ticket, asks: [...new Set([...asks, ...question.asks])] };
    }
    const say = (text, more = {}) => { tidy(); return { text, ...more }; };

    /* ---------- time ---------- */
    const intervals = day => R.intervals(branch(), day);
    const openNow = () => R.status(branch()).state === 'open';
    function timeChips() {
      const open = (intervals(today()) || []).find(([, to]) => to > now() + 30), chips = openNow() ? ['As soon as possible'] : [];
      if (open) {
        const first = Math.max(Math.ceil((now() + 45) / 60) * 60, Math.ceil(open[0] / 30) * 30);
        for (const slot of [first, first + 60, first + 120].slice(0, 3 - chips.length)) if (slot < open[1]) chips.push(clock(slot));
      }
      return [...chips, 'Tomorrow'];
    }
    function whenIn(text, raw, waiting) {
      if (/\basap\b|as soon as|right (?:now|away)|\bright now\b/.test(text) || waiting && /\bnow\b/.test(text)) return { asap: true };
      const wait = text.match(/\bin (?:about )?(half an|an|\d{1,3}|one|two|three) ?(hours?|hrs?|minutes?|mins?)\b/);
      if (wait) {
        const count = wait[1] === 'half an' ? .5 : toNumber(wait[1]), at = Math.ceil((now() + count * (/^h/.test(wait[2]) ? 60 : 1)) / 5) * 5;
        return { date: at >= 1440 ? Planner.addDays(today(), 1) : today(), minutes: at % 1440 };
      }
      const found = Planner.understand(raw.replace(/\b\d{5}\b/g, ' '), { today: today() }), result = {};
      const named = DAYS.findIndex(day => new RegExp('\\b' + day + '\\b').test(text));
      if (found.date) result.date = found.date;
      else if (named >= 0) result.date = Planner.addDays(today(), (named - new Date(today() + 'T12:00:00Z').getUTCDay() + 7) % 7);
      else if (/\btonight\b|\btoday\b/.test(text)) result.date = today();
      if (found.time) result.minutes = Number(found.time.slice(0, 2)) * 60 + Number(found.time.slice(3));
      else {
        const bare = text.match(waiting ? /\b(1[0-2]|[1-9])(?::([0-5]\d))?\b/ : /\b(?:at|by|around)\s+(1[0-2]|[1-9])(?::([0-5]\d))?\b(?! ?(?:people|guests|%|-))/);
        if (bare && (waiting || /pick|deliver|ready|tonight|tomorrow|today/.test(text))) { const hour = Number(bare[1]) % 12; result.minutes = (hour === 11 ? 11 : hour + 12) * 60 + Number(bare[2] || 0); }
      }
      return result.date || result.minutes != null ? result : null;
    }
    // Returns a problem to tell the guest about, or ''.
    function setWhen(want) {
      if (want.asap) {
        if (!openNow()) return `The Palace is closed right now. ${R.status(branch()).label.replace('Closed · ', 'It ').replace('Opens', 'opens')}.`;
        state.when = { asap: true };
        return '';
      }
      const date = want.date || state.when?.date || (state.day >= today() ? state.day : '') || (want.minutes > now() + 10 ? today() : Planner.addDays(today(), 1)), minutes = want.minutes ?? (want.date ? null : state.when?.minutes);
      if (date < today()) return 'That day has passed.';
      const open = intervals(date);
      if (open && !open.length) return `The Palace is closed ${dayName(date)}.`;
      if (minutes != null) {
        if (date === today() && minutes <= now()) return `${clock(minutes)} has already passed today.`;
        if (open && !open.some(([from, to]) => minutes >= from && minutes < to)) return `The Palace isn’t open at ${clock(minutes)}. The hours ${dayName(date)} are ${R.hoursLabel(open, branch().locale)}.`;
      }
      state.when = { date, minutes: minutes ?? null };
      state.day = date; // kept when only the hour changes
      return '';
    }
    const whenLabel = () => !state.when ? '' : state.when.asap ? 'As soon as possible' : cap(dayName(state.when.date)) + (state.when.minutes == null ? '' : ' at ' + clock(state.when.minutes));

    /* ---------- allergens ---------- */
    const wordsOf = dish => dish.name + ' ' + (dish.ingredients || []).join(' ');
    function carries(dish, allergen) {
      const listed = [...(dish.allergens || []), ...(dish.menuAllergens || []), dish.allergenNote || '', ...(dish.ingredients || [])].join(', ');
      const own = allergen.id === 'fish' ? (dish.menuAllergens || []).some(item => item === 'fish') : allergen.listed.test(listed.replace(/Ask about[^.]*\./g, ''));
      return own ? 'listed' : allergen.ask.test(wordsOf(dish) + ' ' + (dish.allergenNote || '')) || dish.category === 'breads' && allergen.id === 'gluten' ? 'ask' : '';
    }
    const allergensIn = text => ALLERGENS.filter(item => item.says.test(text) && !(item.id === 'nuts' && /peanut/.test(text) && !/\b(?:tree )?nuts?\b|cashew|almond|pistachio/.test(text.replace(/peanuts?/g, ''))));
    const allergenOf = id => ALLERGENS.find(item => item.id === id);
    const inBag = () => [...new Map(R.bag.flatMap(line => line.feastId ? (feastOf(line.feastId)?.items || []).map(item => item.dish) : [dishOf(line.dishId)]).filter(Boolean).map(dish => [dish.id, dish])).values()];
    const CONFIRM = 'Please also tell the Palace directly, because the kitchen is shared.';
    function checkBag(wanted, dishes = inBag()) {
      const sentences = [], swaps = [];
      wanted.forEach(item => {
        const listed = dishes.filter(dish => carries(dish, item) === 'listed'), ask = dishes.filter(dish => carries(dish, item) === 'ask');
        if (listed.length) {
          sentences.push(`The menu lists ${item.id} in ${list(listed.map(short))}.`);
          listed.forEach(dish => { const swap = swapFor(dish, wanted); if (swap && R.bag.some(line => line.dishId === dish.id)) swaps.push(`Swap ${short(dish)} for ${short(swap)}`); });
        }
        if (ask.length) sentences.push(`${list(ask.map(short))} may contain ${item.id}, so ask the kitchen about ${ask.length > 1 ? 'those' : 'it'}.`);
        if (!listed.length && !ask.length) sentences.push(`The menu doesn’t list ${item.id} in what you’ve chosen.`);
      });
      return { text: sentences.join(' '), asks: swaps.slice(0, 2), found: wanted.some(item => dishes.some(dish => carries(dish, item))) };
    }
    function swapFor(dish, wanted) {
      const meat = !R.meatless(dish);
      const kind = /chicken|lamb|goat|fish|shrimp|paneer|salmon/i.exec(wordsOf(dish))?.[0];
      const options = R.menuFor().filter(other => !other.sample && other.price != null && other.category === dish.category && other.id !== dish.id && R.meatless(other) === !meat && !wanted.some(item => carries(other, item)) && !R.bag.some(line => line.dishId === other.id));
      return options.sort((a, b) => Number(new RegExp(kind || '^$', 'i').test(wordsOf(b))) - Number(new RegExp(kind || '^$', 'i').test(wordsOf(a))) || Math.abs(a.price - dish.price) - Math.abs(b.price - dish.price))[0];
    }
    function dishAllergens(dish, wanted) {
      const sentences = wanted.map(item => ({ listed: `The menu lists ${item.id} in ${short(dish)}.`, ask: `The menu doesn’t list ${item.id} in ${short(dish)}, but dishes like it are often made with it. Check with the kitchen first.`, '': `The menu doesn’t list ${item.id} in ${short(dish)}.` }[carries(dish, item)]));
      return sentences.join(' ') + ' ' + CONFIRM;
    }
    // Dishes where the menu gives no sign of these allergens.
    const clear = (wanted, test = () => true) => R.menuFor().filter(dish => !dish.sample && dish.price != null && dish.ingredients?.length && test(dish) && !wanted.some(item => carries(dish, item)));

    /* ---------- nutrition ---------- */
    const amount = (dish, name) => parseFloat(String(dish?.nutrition?.[name] ?? '').replace(/,/g, '')) || 0;
    const SAMPLE = 'These are sample figures for now, so ask the Palace if it matters to your health.';
    const each = (dish, name, unit) => `${short(dish)} has ${amount(dish, name)} ${unit}`;
    function orderNutrition() {
      const sum = name => R.bag.reduce((all, line) => all + line.quantity * (line.feastId ? (feastOf(line.feastId)?.items || []).reduce((part, { dish, count }) => part + count * amount(dish, name), 0) : amount(dishOf(line.dishId), name)), 0);
      const calories = sum('Calories'), people = state.people;
      if (!calories) return null;
      return `Your order comes to about ${calories.toLocaleString('en-US')} calories, with ${Math.round(sum('Protein'))} g of protein, ${Math.round(sum('Carbs'))} g of carbs and ${Math.round(sum('Fat'))} g of fat.${people > 1 ? ` Shared by ${people}, that’s about ${Math.round(calories / people).toLocaleString('en-US')} calories each.` : ''} ${SAMPLE}`;
    }
    function bestFor(text) {
      const found = NUTRIENTS.find(([, test]) => test.test(text));
      if (!found) return null;
      const limit = text.match(/\b(under|below|less than|over|above|at least|more than)\s+(\d{2,4})\b(.*)/), over = /over|above|least|more/.test(limit?.[1] || '');
      const limited = limit && (NUTRIENTS.find(([, test]) => test.test(limit[3])) || found);
      // "High protein under 400 calories" sorts by protein and caps the calories.
      const [name, , unit, direction] = limited && NUTRIENTS.find(item => item !== limited && item[1].test(text)) || found;
      const low = /\blow|\bless\b(?! than)|\bleast\b|\blight|\bfewe|keto|diabet/.test(text), high = /\bhigh|\bmost\b|\bmore\b(?! than)|\brich\b|\bplenty/.test(text);
      const order = high ? -1 : low ? 1 : direction, avoid = [...(state.allergies || []), ...allergensIn(text).map(item => item.id)].map(allergenOf);
      const fits = R.menuFor().filter(dish => !dish.sample && dish.price != null && amount(dish, 'Calories') && MAINS.includes(dish.category) && (!isVeg(text) || R.meatless(dish)) && !avoid.some(item => carries(dish, item))
        && (!limit || (over ? amount(dish, limited[0]) >= Number(limit[2]) : amount(dish, limited[0]) <= Number(limit[2]))));
      if (!fits.length) return go('Nothing on the menu fits that. Try a different number.');
      const top = fits.sort((a, b) => order * (amount(a, name) - amount(b, name))).slice(0, 3);
      subject = { type: 'several', dishes: top.map(dish => ({ id: dish.id, n: 1 })) };
      const names = top.map(dish => `${short(dish)} (${amount(dish, name)} ${unit.split(' ')[0]})`).join(', ');
      return go(`${order < 0 ? 'Highest' : 'Lowest'} in ${name.toLowerCase()}${limit ? `, ${limit[1]} ${limit[2]} ${limited[0] === 'Calories' ? 'calories' : limited[2].replace(/^m?g /, unit => unit.trim() + ' of ')}` : ''}: ${names}. ${SAMPLE}`, { dishes: top.map(dish => ({ id: dish.id, n: 1 })) });
    }

    /* ---------- changing the bag ---------- */
    const snapshot = () => new Map(R.bag.map(line => [line.key, { ...line }]));
    function difference(before) {
      const change = { dishes: [], feasts: [] };
      R.bag.forEach(line => {
        const more = line.quantity - (before.get(line.key)?.quantity || 0);
        if (more > 0) line.feastId ? change.feasts.push({ id: line.feastId, n: more, key: line.key }) : change.dishes.push({ id: line.dishId, n: more, key: line.key });
      });
      return change;
    }
    const comboMatch = dishes => R.combosFor().find(combo => combo.items.length === dishes.length && combo.items.every(item => dishes.some(dish => dish.id === item.id && dish.n === dishes[0].n)));
    function nameOf({ dishes, feasts }) {
      const combo = dishes.length > 1 && comboMatch(dishes);
      return list([...feasts.map(item => (item.n > 1 ? '' : 'the ') + times(item.n, feastOf(item.id)?.title || 'sharing table')), ...(combo ? [`${times(dishes[0].n, combo.title)}`] : dishes.map(item => times(item.n, short(dishOf(item.id)))))]);
    }
    // Something went into the bag, from this chat or from the page.
    function picked(change, lead = '') {
      const { dishes = [], feasts = [] } = change;
      if (!dishes.length && !feasts.length) return null;
      state.placed = false;
      state.enough = false;
      offer = null;
      subject = feasts.length ? { type: 'feast', id: feasts.at(-1).id } : { type: 'dish', id: dishes[0].id };
      const names = cap(nameOf(change)), many = dishes.length + feasts.length > 1 || (dishes[0] || feasts[0]).n > 1 || /(?:chops|fries|noodles|drinks|wings)$/i.test(names);
      const parts = [`${names} ${many ? 'are' : 'is'} in your order, ${money(total())} so far.`];
      const table = feasts.length === 1 && feastOf(feasts[0].id);
      if (table) parts.push(`${feasts[0].n > 1 ? 'They feed' : 'It feeds'} ${table.serves * feasts[0].n}.`);
      let asks = [];
      if (state.allergies?.length) {
        const added = [...dishes.map(item => dishOf(item.id)), ...feasts.flatMap(item => feastOf(item.id)?.items.map(part => part.dish) || [])].filter(Boolean);
        const check = checkBag(state.allergies.map(allergenOf).filter(item => added.some(dish => carries(dish, item))), added);
        if (check.found) { parts.push(check.text); asks = check.asks; }
      }
      return go([lead, ...parts].filter(Boolean).join(' '), { asks });
    }
    function put(items, feasts = []) {
      const before = snapshot(), refused = items.filter(item => !R.add(item.id, item.n));
      feasts.forEach(item => R.addFeast(item.id, item.n));
      const said = picked(difference(before)), gone = refused.length ? `${list(refused.map(item => short(dishOf(item.id))))} has no listed price, so please ask the Palace about it.` : '';
      if (!said) return go(gone || 'I couldn’t add that one.', { links: gone ? callLink() : undefined });
      return gone ? { ...said, text: said.text + ' ' + gone } : said;
    }
    // Lines the message is about: named dishes, a named table, "everything", or the last thing talked about.
    function linesIn(text, fallback = true) {
      const named = dishesIn(text).map(item => item.dish.id), table = feastIn(text);
      const found = R.bag.filter(line => named.includes(line.dishId) || table && line.feastId === table.id);
      if (found.length || named.length || table) return found;
      if (/\b(?:everything|all (?:of )?(?:it|them|dishes)|whole order|them all|both)\b/.test(text)) return [...R.bag];
      if (!fallback) return [];
      const last = R.bag.find(line => subject && (line.dishId || line.feastId) === subject.id);
      return last ? [last] : R.bag.slice(-1);
    }
    const feastIn = text => R.feastsFor().find(feast => { const name = plain(feast.title).trim(); return text.includes(name) || text.includes(name.replace('-', ' ')) || text.includes(name.replace(' table', ' feast')); });
    function comboIn(text) {
      const exact = R.combosFor().find(combo => text.includes(plain(combo.title).trim()));
      if (exact || !/\bcombo\b|\bmeal deal\b/.test(text)) return exact;
      const ids = dishesIn(text).map(item => item.dish.id);
      return ids.length ? R.combosFor().find(combo => ids.every(id => combo.dishIds.includes(id))) : undefined;
    }
    const countIn = text => { const match = text.match(new RegExp(`\\b(${COUNT})\\b`)); return match ? toNumber(match[1]) : 0; };

    /* ---------- reading details ---------- */
    const methodIn = text => /\bdeliver(?:y|ed)?\b(?! (?:fee|charge|cost|time|area|minimum))|bring it to (?:me|us)|send it to/.test(text) ? 'delivery' : /\bpick(?:ed|ing)?.?(?:it )?.?up\b|\btake ?-?(?:out|away)\b|\bcollect\b|\bto go\b|\bcarry ?-?out\b/.test(text) ? 'pickup'
      : /\b(?:dine|dining).?in\b|\beat(?:ing)? (?:in|here|there|at the palace)\b|at the restaurant/.test(text) ? 'dine-in' : '';
    const streetIn = raw => raw.match(/\b\d{1,5}(?:-\d{1,4})?\s+(?:[A-Za-z0-9.'-]+\s+){0,5}(?:st(?:reet)?|ave(?:nue)?|rd|road|blvd|boulevard|dr(?:ive)?|ln|lane|pl(?:ace)?|ct|court|pkwy|parkway|ter(?:race)?|way|hwy|turnpike|tpke)\b\.?(?:[ ,]+(?:apt|apartment|unit|suite|ste|fl|floor|#)\.?\s*[\w-]+)?/i)?.[0];
    function setStreet(raw) {
      const zip = raw.match(/\b(\d{5})(?:-\d{4})?\s*$/) || raw.match(/[, ](\d{5})\b(?!\s+[A-Za-z])/);
      if (zip) state.zip = zip[1];
      state.street = raw.replace(zip?.[0] || '\u0000', ' ').replace(/^\s*(?:please )?(?:deliver(?:y)? (?:it )?(?:to)?|send it to|my address is|the address is|address is|address:?|it's|its|to)\s+/i, '').replace(/\s+/g, ' ').replace(/[ ,]+$/, '').trim().slice(0, 120);
    }
    const phoneIn = raw => { const digits = (raw.match(/(?:\+?1[\s.-]?)?\(?\d{3}\)?[\s.-]?\d{3}[\s.-]?\d{4}\b/)?.[0] || '').replace(/\D/g, '').replace(/^1(?=\d{10})/, ''); return digits.length === 10 ? `(${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6)}` : ''; };
    const nameIn = raw => raw.match(/\b(?:my name is|name is|name's|under the name|under|call me|this is)\s+([\p{L}][\p{L}.'-]*(?:\s+[\p{L}][\p{L}.'-]*){0,2})/iu)?.[1];
    // Details offered along with something else, such as "for pickup at 7 pm". Returns what it wrote down.
    function absorb(text, raw) {
      const noted = [], method = methodIn(text), street = streetIn(raw), reach = phoneIn(raw);
      if (street && !/\byour\b/.test(text)) {
        const after = raw.slice(raw.indexOf(street) + street.length), town = after.match(/^[ ,]*([A-Za-z][A-Za-z ]{2,30}?)[ ,]+(?:NY[ ,]+)?(\d{5})\b/);
        state.method = 'delivery';
        state.street = [street.replace(/[ ,]+$/, ''), town?.[1]].filter(Boolean).join(', ');
        state.zip = town?.[2] || after.match(/\b\d{5}\b/)?.[0] || '';
        noted.push(`delivery to ${state.street}${state.zip ? ', ' + state.zip : ''}`); }
      else if (method && (method === 'dine-in' || methods().includes(method))) { if (method !== state.method) noted.push({ pickup: 'pickup', delivery: 'delivery', 'dine-in': 'eating at the Palace' }[method]); state.method = method; }
      const when = whenIn(text, raw.replace(street || '\u0000', ' '), false);
      if (when) { const problem = setWhen(when); if (problem) return { noted, problem }; noted.push(whenLabel().toLowerCase().replace(/\b([ap])m\b/g, (_, letter) => letter.toUpperCase() + 'M')); }
      const people = peopleIn(text);
      if (people && people <= 24) { state.people = people; state.enough = false; }
      if (reach) { state.phone = reach; noted.push(reach); }
      const called = /\b(?:name|call me|under)\b/.test(text) && nameIn(raw);
      if (called) { state.name = called.replace(/\s+(?:and|for|at|please)$/i, ''); noted.push('the name ' + state.name); }
      return { noted, people };
    }

    /* ---------- portions ---------- */
    function enough() {
      const people = state.people, short_ = people - portions();
      if (state.enough || portions() >= people * .7) { state.enough = true; return null; }
      const avoid = (state.allergies || []).map(allergenOf), course = courses[allMeatless() ? 'veg' : 'any'];
      const ids = course.main.filter(id => dishOf(id)?.price != null && !R.bag.some(line => line.dishId === id) && !avoid.some(item => carries(dishOf(id), item) === 'listed'));
      const add = ids.slice(0, Math.min(Math.ceil(short_), 4)).map(id => ({ id, n: 1 }));
      state.enough = true; // offered once
      if (!add.length) return null;
      offer = { dishes: add };
      step = 'offer';
      return say(`For ${people}, plan on about one main dish each, and you have ${portions() ? `enough for about ${Math.max(1, Math.round(portions()))}` : 'no mains yet'}. I’d add ${add.length === 1 ? 'this' : 'these'} to share.`,
        { dishes: add, total: add.reduce((sum, item) => sum + dishOf(item.id).price, 0), asks: ['It’s enough for us', 'I’ll choose myself'] });
    }

    /* ---------- questions about ordering ---------- */
    const QUESTIONS = [
      [/\bdelivery (?:fee|charge|cost)|\bhow much (?:is|for|to) (?:the )?deliver|\bfree delivery\b|\bminimum\b|\bservice (?:fee|charge)/, () => 'Delivery fees and minimums aren’t listed here. The ordering page shows them before you pay.'],
      [/\bhow (?:long|soon|quick|fast)\b|\bwhen will (?:it|my)|\bready in\b|\bdelivery time\b|\bwait time\b|\btake long\b/, () => 'The Palace doesn’t list a time here. It confirms one when you place the order, and it can tell you on the phone.'],
      [/\bdo you (?:deliver|delivery)\b|\bdeliver(?:y)? (?:to|area|zone|near)\b|\bhow far\b/, () => methods().includes('delivery') ? 'Yes, the Palace delivers. The ordering page checks your exact address.' : 'Delivery is paused right now. You can pick it up instead.'],
      [/\b(?:pay|payment|credit|debit|card|cash|apple pay|venmo)\b(?!.*\bgift\b)/, () => 'You pay on the Palace’s ordering page, or at the restaurant when you order by phone. I don’t take any payment here.'],
      [/\btax\b|\btip\b|\bgratuity\b/, () => `The ${money(total())} is before tax and tip. Both are added when you pay.`],
      [/\b(?:utensils?|cutlery|napkins?|plates and|forks?|spoons?)\b/, () => 'I can’t promise those here. Ask when the Palace confirms your order.'],
      [/\b(?:reheat|keep (?:well|warm)|freeze|leftovers?|travel well)\b/, () => 'Curries, dal and biryani keep their heat best. Chaat is crispest when you eat it right away, so ask for the chutney on the side.'],
      [/\breal person\b|\bhuman\b|\bspeak to\b|\btalk to\b|\bcall (?:you|the)\b/, () => `You can reach the Palace at ${phone()}. Your order will still be here.`, () => callLink()]
    ];

    const help = () => go('I can add or change dishes, check allergens and nutrition, suggest enough food for your group, and set up pickup or delivery. Ask me anything along the way.');
    const changeMenu = () => say('What would you like to change?', { asks: ['The dishes', ...(state.method === 'delivery' ? ['The address'] : []), 'Pickup or delivery', 'The time', 'Name and phone', 'Allergies', 'Special notes'] });
    function restart(clear) {
      if (!clear) { step = 'clear'; return say('Clear your order and start again?', { asks: ['Yes, empty it', 'Keep my order'] }); }
      const { name, phone: number } = state;
      state = { ...blank(), name, phone: number };
      [...R.bag].forEach(line => R.update(line.key, 0));
      R.setNote('');
      subject = null;
      return go('Your order is empty.');
    }
    function place() {
      next();
      if (step !== 'review' && !state.placed) return go('Just a little more before it’s ready.');
      state.placed = true;
      save();
      const byPhone = state.method === 'dine-in' || hasTable();
      return { text: `Your order is written up, ${state.name.split(' ')[0]}. One last step: ${byPhone ? `call the Palace and read it out${hasTable() ? ', because sharing tables are ordered by phone' : ' to book your table'}.` : 'enter it on the Palace’s ordering page, or read it out by phone.'}`, ticket: true, asks: ['Change something', 'Start a new order'] };
    }

    /* ---------- understanding a message ---------- */
    const CHANGE = /\b(?:change|edit|update|different|wrong|fix|switch|correct|new)\b/;

    function think(raw) {
      const text = plain(raw), tidyText = text.replace(/[.,!]+ ?$/, ' ').trim(), named = dishesIn(text), open = step;
      const question = /\?/.test(raw) || /^(?:what|how|do|does|is|are|can|could|which|when|where|why|will|who|tell me|show me|any)\b/.test(tidyText);
      const yes = /^(?:yes|yeah|yep|yup|sure|ok(?:ay)?|yes please|please do|go ahead|looks (?:good|right|great)|perfect|correct|that's right|right)(?: .{0,18})?$/.test(tidyText);
      const no = /^(?:no|nope|nah|none|nothing|not really|no thanks?(?: you)?|i'm good|we're good|no allergies|nothing else|no,? that's (?:all|it))$/.test(tidyText);
      const finish = /\bthat's (?:all|it|everything)\b|\bfinish\b|\bcheck ?-?out\b|\bplace (?:my |the |an )?order\b|\bready to order\b|\bproceed\b|\bi'm done\b|\bcomplete (?:my |the )?order\b|\bconfirm\b/.test(text) || /^(?:done|all done|that is all|all set)$/.test(tidyText);
      const wantsIt = /\b(?:add|i'?ll (?:have|take|get|do)|we'?ll (?:have|take|get)|i(?:'d| would) (?:like|love)|we(?:'d| would) like|i want|we want|give me|get me|get us|can (?:i|we) (?:get|have|order)|could (?:i|we) (?:get|have)|may i have|let's (?:get|have|do)|order|put|bring|i need|we need)\b/.test(text);
      const curious = /\b(?:know|about|contain\w*|allerg\w*|does|is it|what|what's|how|why|calorie\w*|nutrition|protein|carbs?|compare|difference|versus|vs|better|or)\b/.test(text);
      relay = relay && !finish && !named.length;

      if (/^(?:hi|hello|hey|namaste|good (?:morning|afternoon|evening))\b.{0,12}$/.test(tidyText)) return go('Hello! I’m MenuAssist, and I’ll take your order.');
      if (/^(?:i (?:want|would like|'d like|need) to (?:place an )?order|(?:can|help) (?:you )?(?:me )?(?:take my |to )?order|order|place an order|start an order)(?: .{0,14})?$/.test(tidyText) && !named.length) {
        if (!R.bag.length) return go('Happy to take your order. Name the dishes, or tell me how many are eating.');
        return go(`You have ${R.quantity() === 1 ? 'one item' : R.quantity() + ' items'} in your order, ${money(total())}.`);
      }
      if (/\bwhat can you do\b|\bwho are you\b|^(?:i need |i want )?(?:some )?help(?: me)?$|\bare you (?:a )?(?:real|human|robot|bot|ai)\b/.test(tidyText)) return help();

      /* a note for the whole order */
      const told = raw.trim().match(/^(?:(?:please|can you|could you|and|also)\s+)*(?:(?:add|leave|put|write|include|make)\s+)?(?:a |an |my |the |this |some )?(?:(?:special|order|delivery|kitchen|short)\s+)?(?:notes?|instructions?)(?:\s+(?:for|to|on) (?:the |my )?(?:kitchen|order|driver|restaurant|palace|chef))?\s*(?:[:,-]|that says|saying|to say)\s*(\S.*)$/i);
      if (told || open === 'note' && !finish && !/\ballerg/.test(text) && !/^(?:never mind|cancel|no note|skip(?: it)?)$/.test(tidyText) && !no) {
        R.setNote((told ? told[1] : raw).trim());
        state.placed = false;
        return go(`Your note is on the order. ${/\ballerg/.test(text) ? 'A note isn’t enough for an allergy, so please tell the staff too.' : 'I can’t promise the kitchen can do it, so ask when you call or check out.'}`);
      }
      if (open === 'note') { step = ''; if (!finish && !/\ballerg/.test(text)) return go('No note, then.'); }
      if (/^(?:remove|delete|clear|no)(?: the| my)?(?: special)? notes?$/.test(tidyText)) { R.setNote(''); state.placed = false; return go('The note is off.'); }
      if (/^(?:(?:i (?:want|would like|need|'d like) to |can i |could i )?(?:add|leave|change|edit|make|write|put)\s+)?(?:a |an |my |the |some )?(?:special |order )?(?:notes?|instructions?)(?: please| for (?:the |my )?(?:kitchen|order|driver))?\??$/.test(text.trim())) {
        if (!R.bag.length) return go('Happy to add a note once there’s something in your order.');
        step = 'note';
        return say(`${R.note ? `Your note says “${R.note}”. ` : ''}What should the note say?`, { asks: ['Extra napkins and cutlery', 'Sauce on the side', 'No note'] });
      }

      /* the order itself */
      if (open === 'clear') { if (yes || /empty it/.test(text)) return restart(true); if (no || /keep/.test(text)) return go('Kept just as it was.'); }
      if (/\b(?:start over|start a new order|new order|empty (?:my |the )?(?:bag|cart)|clear (?:my |the )?(?:bag|cart|order|everything)|cancel (?:my |the |this )?order|remove everything)\b/.test(text)) return R.bag.length ? restart(state.placed && /new order/.test(text)) : go('Your order is already empty.');
      if (/\b(?:what's|what is|show|see|review|read|check)\b.{0,14}\b(?:my|the|whole)\b.{0,8}\b(?:order|bag|cart)\b|^\W*my (?:order|bag|cart)\W*$|\b(?:my|the|order) total\b|^\s*total\b|\bhow much (?:is it|do i owe|so far|is (?:my|the) (?:order|total))\b.{0,10}$/.test(text) && !named.length && !(subject && /how much is it/.test(text))) {
        return R.bag.length ? { ...go(`You have ${list(R.bag.map(line => times(line.quantity, lineName(line))))}. That’s ${money(total())} before tax.`), bill: true } : go('Your order is empty so far.');
      }

      /* allergies and allergens */
      const wanted = allergensIn(text);
      const allergic = /\ballerg(?:ic|y|ies)\b|\bintoleran|\bceliac\b|\bcoeliac\b|\bcan't (?:eat|have)\b|\bcannot (?:eat|have)\b|\bavoid\b/.test(text);
      const inOrder = /\b(?:my|the|whole|our) (?:order|bag|cart|meal)\b|\banything (?:i|we)(?:'ve| have)?\b|\bthese dishes\b/.test(text) || open === 'review' && !named.length && /\b(?:it|this|that)\b/.test(text);
      if (wanted.length && (allergic && !named.length && !(question && !inOrder && !/\b(?:i'm|i am|we|my|someone|son|daughter|wife|husband|kid|child)\b/.test(text)) || !question && !named.length && (open === 'allergies' || tidyText.split(' ').length < 5 && !/\b(?:free|something|show|options?)\b/.test(text)) || /^(?:no|without) \w+(?: please)?$/.test(tidyText) || inOrder && question)) {
        if (question && inOrder && !allergic) { const check = checkBag(wanted); return go(R.bag.length ? `${check.text} ${CONFIRM}` : 'Your order is empty so far.', { asks: check.asks }); }
        state.allergies = [...new Set([...(state.allergies || []), ...wanted.map(item => item.id)])];
        if (!R.bag.length) return go(`Noted: no ${list(wanted.map(item => item.id), 'or')}. I’ll check every dish you pick.`, { dishes: clear(wanted, dish => MAINS.includes(dish.category)).slice(0, 3).map(dish => ({ id: dish.id, n: 1 })) });
        const check = checkBag(wanted);
        return go(`${check.text} I’ve written “no ${list(wanted.map(item => item.id), 'or')}” on your order. ${CONFIRM}`, { asks: check.asks });
      }
      if (wanted.length && (question || allergic || /\bfree\b|\bwithout\b|\bno\b|contain/.test(text))) {
        const seeking = /\b(?:which|dishes|anything|something|options?|what can i|show|list|recommend|suggest|-free|free)\b/.test(text) && !named.length && !/\b(?:it|this|that)\b/.test(text);
        const dish = named[0]?.dish || !seeking && subject?.type === 'dish' && dishOf(subject.id);
        if (dish) { subject = { type: 'dish', id: dish.id }; return go(dishAllergens(dish, wanted), { dishes: named.length ? [{ id: dish.id, n: 1 }] : undefined }); }
        const found = clear(wanted, item => MAINS.includes(item.category) && (!isVeg(text) || R.meatless(item)));
        if (!found.length) return go('I can’t find a main dish that’s clear of that on the menu. Please ask the kitchen.', { links: callLink('Ask the kitchen') });
        const seen = new Set(), varied = [...found.filter(item => !seen.has(item.category) && seen.add(item.category)), ...found];
        return go(`These mains don’t list ${list(wanted.map(item => item.id), 'or')}. ${CONFIRM}`, { dishes: [...new Set(varied)].slice(0, 4).map(item => ({ id: item.id, n: 1 })) });
      }
      if (/\ballerg/.test(text) && !wanted.length) {
        if (no || /\bno (?:known )?allerg|\bnone\b|\bwithout allerg/.test(text)) { state.allergies = []; state.other = ''; return go('No allergies, good.'); }
        const dish = named[0]?.dish || /\b(?:it|this|that)\b/.test(text) && subject?.type === 'dish' && dishOf(subject.id);
        if (dish) return fromHost(`what’s in ${short(dish)}`);
        step = 'allergies'; state.allergies = null;
        return say('Which allergies should I check for? You can name more than one.', { asks: ['Nuts', 'Dairy', 'Gluten', 'Shellfish', 'Egg', 'No allergies'] });
      }

      if (question && /\b(?:ok(?:ay)?|safe|fine|suitable)\b/.test(text) && (named.length || subject?.type === 'dish' && /\b(?:it|this|that)\b/.test(text))) {
        const dish = named[0]?.dish || dishOf(subject.id);
        subject = { type: 'dish', id: dish.id };
        return state.allergies?.length ? go(dishAllergens(dish, state.allergies.map(allergenOf))) : fromHost(`what’s in ${short(dish)}`);
      }

      /* nutrition */
      if (NUTRIENTS.some(([, test]) => test.test(text)) && !(wantsIt && named.length) && !/\b(?:no|less|extra|without) salt\b/.test(text) || /\bnutrition|\bnutrient|\bmacros\b/.test(text)) {
        if (named.length > 1) return compare(named.map(item => item.dish));
        if (named.length || (/\b(?:it|this|that)\b/.test(text) || tidyText.split(' ').length < 3 && !/low|high|light|rich/.test(text)) && subject?.type === 'dish' && !inOrder) { const dish = named[0]?.dish || dishOf(subject.id); subject = { type: 'dish', id: dish.id }; return factsOf(dish, text); }
        if (inOrder || R.bag.length && /\btotal\b|\bso far\b|\ball of\b|\beach person\b|\bper person\b/.test(text)) return go(orderNutrition() || 'Pick a dish first, and I’ll add it up.');
        const best = /\bnutrition|\bnutrient|\bmacros\b/.test(text) && !NUTRIENTS.some(([, test]) => test.test(text)) ? null : bestFor(text);
        return best || go(R.bag.length ? orderNutrition() : 'Name a dish and I’ll give you its calories, protein, carbs and fat. I can also find lighter or high-protein dishes.', { asks: R.bag.length ? [] : ['High protein', 'Low calorie', 'Low carb'] });
      }
      if (named.length > 1 && /\b(?:or|vs|versus|compare|difference|better|between)\b/.test(text) && !/\badd\b/.test(text)) return compare(named.map(item => item.dish));

      if (open === 'viewing' && yes) return put([{ id: subject.id, n: 1 }]);
      if (open === 'viewing' && no) return go('No problem.');

      /* a meal that was suggested */
      if (offer && /\badd (?:it |them )?(?:all|these|those|them|both|it)\b|^add$/.test(text) || open === 'offer' && yes) { const add = offer; offer = null; return put(add.dishes); }
      if (open === 'offer' && (no || /enough|fine|as it is/.test(text))) { offer = null; return go('Then we’ll keep it as it is.'); }
      if (open === 'offer' && /choose myself/.test(text)) { offer = null; state.done = false; return go('Of course. Add whatever you like, then tell me that’s everything.'); }

      /* swaps, removals, amounts and notes */
      const swap = text.match(/\b(?:swap|replace|switch|change|exchange)\b(.+?)\b(?:for|with|to|by)\b(.+)/), from = swap && dishesIn(' ' + swap[1] + ' ')[0]?.dish, to = swap && dishesIn(' ' + swap[2] + ' ')[0]?.dish;
      if (from && to) {
        const line = R.bag.find(item => item.dishId === from.id);
        if (!line) return go(`${short(from)} isn’t in your order.`);
        const count = line.quantity, kept = state.heat[line.key], before = snapshot();
        R.update(line.key, 0);
        R.add(to.id, count);
        before.delete(line.key);
        const added = R.bag.find(item => item.dishId === to.id);
        if (kept && added) state.heat[added.key] = kept;
        return picked(difference(before), `Swapped out the ${short(from)}.`);
      }
      if (/\b(?:remove|delete|take (?:off|out|away)|drop|get rid of|scratch|cancel)\b/.test(text) || named.length && /\b(?:don't want|do not want|no more)\b/.test(text)) {
        if (!R.bag.length) return go('Your order is empty so far.');
        const lines = linesIn(text);
        if (!lines.length) return go('That isn’t in your order.');
        const some = text.match(new RegExp(`\\b(?:remove|delete|take off|take out|take away|drop|cancel)\\s+(${COUNT})\\b`)), gone = some ? toNumber(some[1]) : 0;
        const names = lines.map(line => gone && gone < line.quantity ? `${gone} ${lineName(line)}` : lineName(line));
        lines.forEach(line => R.update(line.key, gone ? Math.max(0, line.quantity - gone) : 0));
        state.placed = false;
        return go(`Took off ${list(names)}.${R.bag.length ? ` You’re at ${money(total())}.` : ''}`);
      }
      const heat = heatIn(text);
      if (heat && R.bag.length && named.every(item => R.bag.some(line => line.dishId === item.dish.id)) && !/\b(?:something|anything|dishes|options?|which|drinks?)\b/.test(text) && !(question && !/^(?:can|could|make)/.test(tidyText)) && !(wantsIt && named.length)) {
        const parts = text.split(/,|\band\b|\bbut\b/).map(part => ({ heat: heatIn(part), lines: linesIn(part, false) })).filter(part => part.heat && part.lines.length);
        const targets = parts.length ? parts : [{ heat, lines: open === 'heat' && !named.length ? unset() : linesIn(text).filter(wantsHeat).concat(named.length ? [] : R.bag.filter(wantsHeat).slice(-1)).slice(0, /everything|all|both/.test(text) ? 99 : 1) }];
        if (targets.some(part => part.lines.length)) {
          targets.forEach(part => part.lines.forEach(line => { state.heat[line.key] = part.heat; }));
          state.placed = false;
          return go(targets.length > 1 || named.length ? `Noted: ${targets.map(part => `${list(part.lines.map(lineName))} ${part.heat === 'chef' ? 'the way the chef makes it' : part.heat}`).join(', ')}.` : heat === 'chef' ? 'The chef’s way it is.' : `${HEATS[heat]} it is. I’ll note that for the kitchen.`);
        }
      }
      const request = text.match(/\b(?:no|without|hold the|extra|less|light(?: on)?|more|add)\s+(?:\w+\s+){0,2}?(?:onions?|garlic(?! naan)|ginger|cilantro|coriander|butter(?! chicken| naan)|cream|sauce|gravy|chutney|salt|oil|ghee|chil[il]i?e?s?|tomato(?:es)?|peppers?|ice|sugar|lemon|lime(?! soda))\b(?:\s+(?:and|or)\s+(?:onions?|garlic|ginger|cilantro|butter|cream|ice|sugar))?|\b\w+ on the side\b|\bwell done\b|\bcut (?:in|into) \w+/);
      if (request && R.bag.length && (!question || /^(?:can|could) (?:you|i|we)/.test(tidyText)) && !(wantsIt && named.length) && !/\b(?:something|anything|dishes)\b/.test(text)) {
        const lines = linesIn(text), note = request[0].trim().replace(/^add /, 'extra ').replace(/^(?:without|hold the) /, 'no ');
        if (lines.length) {
          lines.forEach(line => { state.notes[line.key] = [...new Set([...(state.notes[line.key] || []), note])].slice(-4); });
          state.placed = false;
          return go(`I’ll ask the kitchen for ${note} on the ${list(lines.map(lineName))}.`);
        }
      }

      if (/\b(?:don't|do not|nothing|not)\b.{0,18}\b(?:spicy|hot)\b/.test(text) && !named.length) return fromHost('something mild');

      /* combos and sharing tables */
      const combo = comboIn(text), table = feastIn(text), count = countIn(text) || 1;
      if (combo && !curious && !question || combo && wantsIt && !/\b(?:what|how|about)\b/.test(text)) return put(combo.items.map(item => ({ id: item.id, n: count })));
      if (table && (wantsIt && !/\b(?:what|how|about)\b/.test(text) || tidyText.replace(/^(?:the|an?|\w+) /, '').length <= plain(table.title).trim().length + 2 && !question)) return put([], [{ id: table.id, n: count }]);

      /* amounts of what's already there */
      const another = text.match(new RegExp(`\\b(${COUNT})\\s+(?:more|extra)\\b|\\banother\\b`));
      if (another && R.bag.length && (!named.length || linesIn(text, false).length) && !question) { const lines = linesIn(text); lines.forEach(line => R.update(line.key, Math.min(99, line.quantity + (toNumber(another[1]) || 1)))); state.enough = false; state.placed = false; return go(`That’s ${list(lines.map(line => times(R.bag.find(item => item.key === line.key).quantity, lineName(line))))} now. You’re at ${money(total())}.`); }
      const set = text.match(new RegExp(`\\b(?:make|change|set|update)\\b.*?\\b(${COUNT.replace('|an?', '')})\\b(?!\\s*(?::|[ap]\\.?m|people|persons?|guests?))`));
      if (set && R.bag.length && !/\b(?:time|address|zip|phone|delivery|pickup)\b/.test(text) && open !== 'when' && (named.length || /\b(?:it|that|them|quantity)\b/.test(text))) {
        const lines = linesIn(text), value = toNumber(text.match(new RegExp(`\\bto (${COUNT})\\b`))?.[1] || set[1]);
        if (lines.length && value) { lines.forEach(line => R.update(line.key, value)); state.enough = false; state.placed = false; return go(`${list(lines.map(line => times(value, lineName(line))))} it is. You’re at ${money(total())}.`); }
      }

      /* adding dishes */
      if (named.length && (wantsIt && !curious || !question && !curious && !/\b(?:don't|not|hate|never|like the|similar|goes|instead of)\b/.test(text) || wantsIt && /^(?:can|could|may) (?:i|we)/.test(tidyText))) {
        const before = snapshot(), details = absorb(text, raw);
        // "Butter chicken mild, vindaloo hot" may name dishes that are already in the bag.
        named.filter(item => wantsIt || !heat || !before.has(JSON.stringify([item.dish.id, []]))).forEach(item => R.add(item.dish.id, item.n));
        const change = difference(before);
        const heats = text.split(/,|\band\b|\bbut\b/).map(part => ({ heat: heatIn(part), lines: linesIn(part, false) }));
        R.bag.forEach(line => {
          const own = heats.find(part => part.heat && part.lines.includes(line))?.heat || change.dishes.some(item => item.key === line.key) && heats.filter(part => part.heat).length === 1 && heat;
          if (own && wantsHeat(line)) state.heat[line.key] = own;
        });
        if (finish) state.done = true;
        const said = picked(change);
        if (!said) return go(`${short(named[0].dish)} has no listed price, so please ask the Palace about it.`, { links: callLink() });
        if (details.problem) said.text += ' ' + details.problem;
        else if (details.noted.length) said.text += ` I’ve noted ${list(details.noted)}.`;
        if (request) {
          const { key } = change.dishes.at(-1), note = request[0].trim().replace(/^add /, 'extra ').replace(/^(?:without|hold the) /, 'no ');
          state.notes[key] = [...new Set([...(state.notes[key] || []), note])].slice(-4);
          said.text += ` I’ll ask the kitchen for ${note}.`;
        }
        return said;
      }
      if (/\b(?:add|have|take|want|get|order|put)\b.*\b(?:it|this|that|one|them)\b|^(?:yes )?(?:please )?add(?: \w+)?$/.test(tidyText) && !/\bdrink|\bdessert|\bsweet|\bbread|\bstarter|\bdeliver|\bpick/.test(text) && !question && tidyText.split(' ').length < 9) {
        const n = countIn(text.replace(/\bone\b(?! of)/, ' ')) || 1;
        if (relay) { relay = false; return fromHost(raw); }
        if (subject?.type === 'several') { const { dishes, combos, feasts } = subject; return say('Which one shall I add?', { dishes, combos, feasts }); }
        if (subject?.type === 'dish') return put([{ id: subject.id, n }]);
        if (subject?.type === 'feast') return put([], [{ id: subject.id, n }]);
        if (subject?.type === 'combo') return put(comboOf(subject.id).items.map(item => ({ id: item.id, n })));
        return fromHost(raw);
      }

      /* which restaurant, and changing a detail */
      if (/\b(?:change|switch|different|other|another|nearest|closest|which|more)\b.{0,16}\b(?:locations?|restaurants?|branch(?:es)?|stores?)\b|\bhow many locations\b|\bnear me\b/.test(text)) return locations(text);
      const switchTo = R.branches.length > 1 && R.branches.find(item => text.includes(plain(item.name).trim()));
      if (switchTo && /\b(?:order from|switch|use|from)\b/.test(text)) return R.select(switchTo.id) ? go(`You’re ordering from ${switchTo.name} now.`) : go('Kept your location and order as they were.');
      if (/^(?:change something|change (?:my |the )?order|something'?s wrong|edit)$/.test(tidyText)) { state.placed = false; return changeMenu(); }
      const fixing = CHANGE.test(text) || /^(?:the )?(?:dishes|items|address|time|name and phone|name|phone|allergies|pickup or delivery)$/.test(tidyText);
      if (fixing && !question && !streetIn(raw)) {
        const reset = (fields, lead) => { Object.assign(state, fields); state.placed = false; return go(lead); };
        if (/\b(?:address|street|zip|apartment)\b/.test(text)) return reset({ method: 'delivery', street: '', zip: '' }, 'No problem.');
        if (/\bpickup or delivery\b/.test(text)) return reset({ method: '' }, 'Sure.');
        if (/\btime\b|\bday\b|\bdate\b/.test(text)) { const when = whenIn(text, raw, false); if (when) { state.placed = false; const problem = setWhen(when); return go(problem || `Changed to ${whenLabel().toLowerCase().replace(/([ap])m/, (_, l) => l.toUpperCase() + 'M')}.`); } return reset({ when: null }, 'Sure.'); }
        if (/\bname and phone\b/.test(text)) return reset({ name: '', phone: '' }, 'Sure.');
        if (/\bphone\b|\bnumber\b/.test(text)) return reset({ phone: phoneIn(raw) }, phoneIn(raw) ? 'Updated.' : 'Sure.');
        if (/\bname\b/.test(text)) return reset({ name: nameIn(raw) || '' }, nameIn(raw) ? 'Updated.' : 'Sure.');
        if (/\ballerg/.test(text)) return reset({ allergies: null }, 'Sure.');
        if (/\bdishes\b|\bitems\b|\bfood\b/.test(text)) return reset({ done: false }, 'Of course. Tell me what to add, take off or change.');
        if (/\bpeople\b/.test(text) && !peopleIn(text)) return reset({ people: 0 }, 'Sure.');
      }

      /* answers to the open question */
      if (finish && !R.bag.length) return go('Your order is empty so far, so let’s start there.');
      if (open === 'more' && (no || finish) || finish && R.bag.length && open !== 'review') {
        state.done = true;
        if (state.placed) return go();
        absorb(text, raw);
        const lead = open === 'more' ? 'Lovely.' : 'Almost there.';
        return state.people ? enough() || go(lead) : go(lead);
      }
      if (open === 'review' && (yes || finish)) return place();
      if (open === 'people' && !question) {
        const people = peopleIn(text) || countIn(text);
        if (people > 24) return say(`For ${people}, trays work better than single plates. The catering agent can size them for you.`, { services: ['catering'], asks: ['It’s for fewer people'] });
        if (people) { state.people = people; state.enough = false; return enough() || go(people === 1 ? 'Just you. That’s plenty.' : `That’s a good amount for ${people}.`); }
        step = 'people';
        if (no || /fewer|not sure|skip|don't know/.test(text)) { if (/fewer/.test(text)) return go('Good.'); state.people = Math.max(1, Math.round(portions())); state.enough = true; return go('That’s fine.'); }
      }
      if (open === 'allergies' && (no || yes)) { if (no) { state.allergies = []; state.other = ''; return go('Good, nothing to avoid.'); } return say('Which ones? You can name more than one.', { asks: ['Nuts', 'Dairy', 'Gluten', 'Shellfish', 'Egg'] }); }
      if (open === 'allergies' && !question && tidyText.length < 40 && !methodIn(text) && !wantsIt && !whenIn(text, raw, false) && !phoneIn(raw) && !peopleIn(text)) { state.allergies = []; state.other = raw.trim().slice(0, 60); return go(`I can’t check that against the menu, so I’ve written “${raw.trim().slice(0, 60)}” on your order. ${CONFIRM}`, { links: callLink('Ask the kitchen') }); }
      if (open === 'street' && !question && !methodIn(text.replace(/deliver\w*/g, '')) && /\d/.test(text)) {
        if (/^\d{5}$/.test(tidyText)) { state.zip = tidyText; return go(`Got it, ${tidyText}.`); }
        setStreet(raw.trim());
        return go(`Delivering to ${state.street}${state.zip ? ', ' + state.zip : ''}. The ordering page confirms the address is in range.`);
      }
      if (open === 'street' && !question && !methodIn(text)) return go('I need a house number and street for the driver.');
      if (open === 'zip' && /\b\d{5}\b/.test(text)) { state.zip = text.match(/\b\d{5}\b/)[0]; return go('Thanks.'); }
      if (open === 'zip' && !question && !methodIn(text)) return go('A ZIP code has five digits.');
      if (open === 'when' && !question) { const when = whenIn(text, raw, true); if (when) { const problem = setWhen(when); return go(problem || `${whenLabel()}. Noted.`); } }
      if (open === 'phone' && !question) { const number = phoneIn(raw); if (number) { state.phone = number; return go('Thank you.'); } if (/\d{4}/.test(raw)) return go('That doesn’t look like a full US number. It needs ten digits.'); }
      if (open === 'name' && !question && !named.length && !methodIn(text) && !finish) {
        const called = (nameIn(raw) || raw.replace(/^\s*(?:it's|it’s|its|i'm|i’m|i am|for)\s+/i, '')).trim().replace(/[.,!]+$/, '');
        if (/^[\p{L}][\p{L} .'’-]{0,39}$/u.test(called) && called.split(/\s+/).length <= 4) { state.name = called.replace(/(^|\s)\p{Ll}/gu, letter => letter.toUpperCase()); return go(); }
      }

      if (/^(?:thanks?|thank you|thx|great|cool|ok(?:ay)?)\b.{0,14}$/.test(tidyText)) return go('You’re welcome.');

      /* a table at the restaurant is the host's to arrange */
      if (/\b(?:book|reserv\w*)\b/.test(text)) return fromHost(raw);

      /* details given out of turn, such as "deliver it at 8 pm" or "what about tomorrow at 7?" */
      if ((!question || /^(?:(?:what|how) about|(?:can|could) (?:i|we|you|it))\b/.test(tidyText)) && !isVeg(text) && !budgetIn(text) && !NUTRIENTS.some(([, test]) => test.test(text))) {
        const details = absorb(text, raw);
        if (details.problem) return go(details.problem);
        if (details.people && R.bag.length && !/\b(?:dinner|lunch|meal|food)\b/.test(text)) details.noted.push(details.people === 1 ? 'one person' : details.people + ' people');
        if (details.noted.length) { state.placed = false; return go(`Noted: ${list(details.noted)}.`); }
      }

      /* questions about this order */
      for (const [test, answer, links] of QUESTIONS) if (test.test(text)) return go(answer(text), { links: links?.() });
      if (question && /\bspic(?:y|e)\b|\bhot\b|\bheat\b|\bmild\b/.test(text) && (named.length || /\b(?:it|this|that)\b/.test(text) && subject?.type === 'dish')) {
        const dish = named[0]?.dish || dishOf(subject.id);
        subject = { type: 'dish', id: dish.id };
        return go(`${short(dish)} ${['has no heat to speak of', 'is on the mild side', 'has a medium heat', 'is one of the hotter dishes'][dish.heat ?? 2]}. I can ask the kitchen to make it milder or hotter.`, { dishes: [{ id: dish.id, n: 1 }] });
      }
      if (/\b(?:enough|portions?|serving size|how big|how many (?:people )?(?:does|do|will|can|would))\b|\bfeeds?\b.*\?|\bhow much (?:food|should)/.test(text)) {
        const people = peopleIn(text);
        if (people) { state.people = people; state.enough = false; }
        if (R.bag.length && state.people) return enough() || go(`Yes, that’s enough for ${state.people}. I plan on about one main dish each, shared, with rice or bread.`);
        return go('The menu doesn’t give portion sizes. I plan on about one main dish each, shared, with bread or rice for everyone.');
      }
      if (yes && !relay && R.bag.length) return go('Good.');
      return fromHost(raw);
    }

    function factsOf(dish, text) {
      const facts = dish.nutrition;
      if (!facts) return go(`Nutrition isn’t listed for ${short(dish)}.`);
      const one = /\bnutrition|\bnutrient|\bmacros\b/.test(text) ? null : NUTRIENTS.find(([, test]) => test.test(text));
      const rest = `${amount(dish, 'Protein')} g protein, ${amount(dish, 'Carbs')} g carbs, ${amount(dish, 'Fat')} g fat, ${amount(dish, 'Fiber')} g fiber and ${amount(dish, 'Sodium')} mg sodium`;
      return go(`${one && one[0] !== 'Calories' ? `${each(dish, one[0], one[2])}, in ${amount(dish, 'Calories')} calories.` : `One serving of ${short(dish)} has ${amount(dish, 'Calories')} calories: ${rest}.`} ${SAMPLE}`, { dishes: R.bag.some(line => line.dishId === dish.id) ? undefined : [{ id: dish.id, n: 1 }] });
    }
    function compare(dishes) {
      const two = dishes.slice(0, 3), heats = ['no heat', 'mild', 'medium heat', 'hot'];
      subject = { type: 'dish', id: two[0].id };
      return go(two.map(dish => `${short(dish)} is ${dish.price == null ? 'priced on request' : money(dish.price)}${dish.heat == null ? '' : ', ' + heats[dish.heat]}${dish.ingredients?.length ? ', with ' + list(dish.ingredients.map(item => item.toLowerCase())) : ''}${dish.nutrition ? ` and about ${amount(dish, 'Calories')} calories` : ''}.`).join(' '), { dishes: two.map(dish => ({ id: dish.id, n: 1 })) });
    }
    function locations() {
      const here = `${branch().street}, ${branch().city}`;
      if (R.branches.length > 1) return say(`You’re ordering from ${branch().name}. Where would you like to order from?`, { asks: R.branches.map(item => 'Order from ' + item.name) });
      return go(`There’s one Royal India Palace, at ${here}, so your order comes from there.${state.method === 'delivery' && state.street ? ` It’s going to ${state.street}.` : ''}`, { asks: state.method === 'delivery' ? ['Change the address', 'Pick it up instead'] : state.done ? ['Deliver it instead'] : [] });
    }

    // Everything else is the host's to answer. Then back to the order.
    function fromHost(raw) {
      const before = snapshot();
      if (subject && subject.type !== 'several') host.look('menu-dish', subject);
      const people = peopleIn(plain(raw)), said = host.reply(raw);
      if (people && people <= 24) state.people = people;
      const change = difference(before);
      if (change.dishes.length || change.feasts.length) { relay = false; return picked(change); }
      if (said.handOver || said.unknown) return said.unknown ? { ...go(said.text, { links: said.links }), unknown: true } : said;
      const results = (said.dishes || []).length + (said.combos || []).length + (said.feasts || []).length;
      if (results > 1 && said.total == null) subject = { type: 'several', dishes: said.dishes, combos: said.combos, feasts: said.feasts };
      else if (said.dishes?.length === 1) subject = { type: 'dish', id: said.dishes[0].id };
      else if (said.combos?.length === 1) subject = { type: 'combo', id: said.combos[0] };
      else if (said.feasts?.length === 1 && said.total == null) subject = { type: 'feast', id: said.feasts[0].id };
      const links = said.links?.filter(link => !/Review my order|Order online/.test(link.label));
      const text = said.text.replace(/ ?(?:Want help choosing first|Shall we fill it)\?/, '').replace(/ The menu doesn’t rate heat[^.]*\./, ' I’ll note how hot you want it for the kitchen.');
      relay = /\?\s*$/.test(text) || said.total != null;
      const asks = (said.asks || []).filter(ask => !/What’s in my order|Reserve a table|Add a d/.test(ask) && !(R.bag.length && /^Dinner for/.test(ask)) && !(results > 1 && /goes with it/.test(ask)));
      if (relay || !R.bag.length && asks.length) return say(text, { ...said, text, links, asks: asks.slice(0, 4) });
      const { text: spoken, ...rest } = said;
      return go(text, { ...rest, links, asks: asks.slice(0, 2) });
    }

    function reply(raw) {
      // "Dinner for 4", then "4 people" or "something different": the host is still working that out.
      if (relay) {
        const text = plain(raw);
        if (/^\s*(?:just me|\d{1,3}(?: people)?|something different|another idea|choose dish by dish|vegetarian instead|with meat instead|keep it under \$?\d+|add it all(?: to my order)?|yes|yes please|add it)\s*$/.test(text)) { relay = false; const said = fromHost(raw); if (said.then === undefined && !said.ticket) step = step || 'dishes'; save(); return said; }
      }
      heard = raw;
      const said = think(raw);
      heard = '';
      save();
      return said;
    }

    return {
      // Says hello, or picks the order up where it was. Returns null when nothing has changed since last time.
      open(looking, again = false) {
        if (looking) subject = looking;
        if (again && greeted) return null;
        greeted = true;
        host.open('menu', looking);
        if (!R.bag.length) return { ...go('Hungry? Let me help! I’m MenuAssist, and I’ll take your order from start to finish.'), then: 'What are you in the mood for? Name a dish, or tell me how many are eating.' };
        const n = R.quantity();
        return go(state.done ? 'Welcome back. Let’s finish your order.' : `Hungry? Let me help! You have ${n === 1 ? 'one item' : n + ' items'} in your order, ${money(total())}.`);
      },
      reply,
      picked,
      snapshot, difference,
      // The guest opened a dish on the menu while talking.
      viewing(id) {
        const dish = dishOf(id);
        if (!dish) return null;
        subject = { type: 'dish', id };
        step = 'viewing';
        const facts = [dish.price == null ? 'no listed price' : money(dish.price), dish.heat == null ? '' : ['no heat', 'mild', 'medium heat', 'hot'][dish.heat], dish.menuAllergens?.length ? 'lists ' + list(dish.menuAllergens) : ''].filter(Boolean);
        const avoid = (state.allergies || []).map(allergenOf).filter(item => carries(dish, item));
        return { text: `${short(dish)}: ${facts.join(', ')}.${avoid.length ? ` You asked me to watch for ${list(avoid.map(item => item.id))}, so check this one.` : ''} Want to know more, or shall I add it?`, asks: [...(dish.price == null ? [] : ['Add it']), 'Does it have nuts?', 'Is it spicy?', 'How many calories?', 'What goes with it?'], quiet: true };
      },
      look(looking) { if (looking) subject = looking; },
      // For the bag changing on the page without anything new in it.
      changed() { tidy(); state.placed = false; save(); },
      get step() { return step; },
      get order() {
        tidy();
        const rows = [];
        if (state.method) rows.push(['How', { pickup: `Pickup at ${branch().street}`, delivery: 'Delivery', 'dine-in': `Eating at the Palace, ${branch().street}` }[state.method], 'Pickup or delivery']);
        if (state.method === 'delivery' && state.street) rows.push(['To', state.street + (state.zip ? ', ' + state.zip : ''), 'Change the address']);
        if (state.when) rows.push(['When', whenLabel(), 'Change the time']);
        if (state.name) rows.push(['Name', state.name + (state.phone ? ', ' + state.phone : ''), 'Name and phone']);
        if (state.allergies) rows.push(['Allergies', state.allergies.length ? cap(list(state.allergies)) : state.other || 'None', 'Change allergies']);
        if (R.note.trim()) rows.push(['Notes', R.note.trim(), 'Special notes']);
        return {
          lines: R.bag.map(line => {
            const dish = line.dishId && dishOf(line.dishId), photo = line.feastId ? line.image : dish?.dishPhoto ? dish.image : dish?.samplePhoto;
            return { key: line.key, name: lineName(line), quantity: line.quantity, price: line.unit * line.quantity, photo: photo ? `resimages/${photo}.webp` : '', note: [state.heat[line.key] && state.heat[line.key] !== 'chef' ? HEATS[state.heat[line.key]] : '', ...(state.notes[line.key] || [])].filter(Boolean).join(', ') };
          }),
          rows, total: total(), count: R.quantity(), done: state.done, placed: state.placed, byPhone: state.method === 'dine-in' || hasTable(), orderUrl: orderUrl(), phone: branch()?.phone, phoneLabel: phone()
        };
      },
      // The order as plain words, to copy or read out.
      summary() {
        const order = this.order;
        return [`${data.name}, ${branch().name}`, ...order.lines.map(line => `${line.quantity} × ${line.name}${line.note ? ` (${line.note})` : ''}  ${money(line.price)}`), `Subtotal before tax: ${money(order.total)}`, ...order.rows.map(([label, value]) => `${label}: ${value}`)].join('\n');
      }
    };
  }
  globalThis.RestaurantOrder = { create };
})();
