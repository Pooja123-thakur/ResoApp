/* The Palace host: what the chat assistant knows and how it answers.

   It helps with the whole restaurant: choosing dishes, building a meal for a group and a budget, the bag,
   $100 tables, combos, offers, rewards, gift cards, the calendar, reservations, hours, directions and jobs.
   Event questions go to the catering, banquet, ballroom or décor agent.

   Every answer comes from restaurant-data.js and restaurant-plans.js. When something is not written there,
   the host says so and gives the phone number.

   This file has no page code, so it can be tested on its own. restaurant-chat.js draws the conversation.

   create() returns { open(place, looking), reply(text), look(looking) }.
   `place` is the page, or the part of the homepage on screen. `looking` is the thing shown there, such as
   { type: 'dish', id: 'butter-chicken' }, so "How much is it?" and "Add it to my order" work without naming it.
   Answers look like { text, dishes, feasts, combos, links, asks, services, handOver, unknown }. */
(() => {
  const NUMBERS = { a: 1, an: 1, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12, dozen: 12 };
  const COUNT = '\\d{1,4}|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|a dozen|dozen';
  const toNumber = word => word === undefined ? 0 : Number(word) || NUMBERS[String(word).toLowerCase().replace(/^a (?=dozen)/, '')] || 0;
  const DAYS = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
  const list = (items, word = 'and') => items.length < 2 ? items.join('') : items.slice(0, -1).join(', ') + ' ' + word + ' ' + items.at(-1);
  const plain = text => ' ' + String(text).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[’‘]/g, "'").replace(/\b(what|where|who|how)s\b/g, "$1's").replace(/[^a-z0-9$%.,'?:/&-]+/g, ' ').trim() + ' ';

  /* ---------- reading what the guest wants ---------- */
  const EVENTS = [
    ['catering', /\bcater(?:ing|er|ed)?\b|\btrays?\b|half pan|full pan|office lunch/],
    ['decor', /\bdecor|draping|flower|floral|backdrop|centerpiece|throne/],
    ['ballroom', /ballroom|open bar|wedding|shaadi|\breception\b/],
    ['banquets', /banquet|\bhalls?\b|private event|private room|corporate|conference|fundrais/]
  ];
  const PARTY = /birthday|engagement|shower|anniversar|graduation|\bparty\b|celebrat|reunion|get.?together/;
  const ALIASES = [
    [/\bpanipuri\b|\bgol ?gapp?a\b/g, 'pani puri'], [/\bbiriyani\b|\bbiryanis\b/g, 'biryani'], [/\btika\b/g, 'tikka'],
    [/\b(?:punjabi )?chole bhat[uo]re?\b|\bchole\b/g, 'punjabi chole bhature'], [/\bgulab ?jamuns?\b/g, 'gulab jamun'], [/\brasmalai\b/g, 'ras malai'],
    [/\b(?:masala )?(?:chai|tea)\b/g, 'masala chai'], [/\b(?<!mango |salt )lassi\b/g, 'mango lassi'], [/\b(?:fresh )?lime soda\b/g, 'fresh lime soda'],
    [/\b(?<!garlic |butter |keema )naans?\b/g, 'butter naan'], [/\bvegetable samosas?\b|\bsamosas?(?! chaat)\b/g, 'vegetable samosa'], [/\bpapdi\b/g, 'papri'],
    [/\bpalak paneer\b/g, 'saag paneer'], [/\brogan ?josh\b/g, 'rogan josh'], [/\blamb lamb\b/g, 'lamb'], [/\bmurgh makhani\b/g, 'butter chicken'],
    [/\b(?:hakka )?noodles\b/g, 'veg hakka noodles'], [/\bveg veg\b/g, 'veg'], [/\bkebabs?\b|\bkabobs?\b/g, 'kebab']
  ];
  // Words that narrow the menu. Each one tests a dish.
  const uses = word => dish => new RegExp(word, 'i').test(dish.name + ' ' + (dish.ingredients || []).join(' '));
  const WANTS = [
    ['seafood', /\bsea ?food\b/, dish => uses('fish|shrimp|salmon')(dish)], ['chicken', /\bchicken\b/, uses('chicken')], ['lamb', /\blamb\b|\bmutton\b/, uses('lamb')],
    ['goat', /\bgoat\b/, uses('goat')], ['shrimp', /\bshrimps?\b|\bprawns?\b/, uses('shrimp')], ['fish', /\bfish\b|\bsalmon\b/, uses('fish|salmon')],
    ['paneer', /\bpaneer\b/, uses('paneer')], ['chickpea', /\bchick ?peas?\b|\bchana\b/, uses('chickpeas')], ['lentil', /\blentils?\b|\bdal\b|\bdaal\b/, uses('lentil')],
    ['spinach', /\bspinach\b|\bsaag\b/, uses('spinach')], ['potato', /\bpotato(?:es)?\b|\baloo\b/, uses('potato')], ['mushroom', /\bmushrooms?\b/, uses('mushroom')]
  ];
  const KINDS = [
    ['desserts', /\bdesserts?\b|\bsweets?\b|something sweet|sweet tooth/], ['chaat', /\bchaats?\b|street food/], ['soups', /\bsoups?\b/],
    ['breads', /\bbreads?\b|\bnaans\b|\bkulchas?\b|\bparathas?\b/], ['biryani', /\bbiryani\b|\brice\b/], ['indochinese', /indo.?chinese|\bchinese\b|\bwok\b/],
    ['tandoor', /\btandoori?\b|\bgrill(?:ed)?\b|clay oven|\bkebab\b/], ['curries', /\bcurr(?:y|ies)\b/], ['appetizers', /\bappeti[sz]ers?\b|\bstarters?\b|\bsnacks?\b/],
    ['bar', /\bdrinks?\b|\bbeverages?\b|\bthirsty\b|\blassis\b/]
  ];
  const MILD = ['butter-chicken', 'chicken-malai', 'chicken-korma', 'malai-kofta', 'paneer-makhani', 'lamb-korma'];
  const HOT = ['chicken-vindaloo', 'lamb-vindaloo', 'chili-chicken', 'chili-paneer', 'shrimp-vindaloo', 'chili-shrimp'];

  // Used to build a meal. Earlier dishes are offered first.
  const COURSES = {
    veg: { main: ['dal-makhani', 'paneer-tikka-masala', 'saag-paneer', 'malai-kofta', 'chana-masala', 'baingan-bharta'], starter: ['vegetable-samosa-2', 'samosa-chaat', 'pani-puri', 'vegetable-pakora'], rice: ['veg-biryani'] },
    any: { main: ['butter-chicken', 'dal-makhani', 'lamb-rogan-josh', 'chicken-tikka-masala', 'saag-paneer', 'goat-curry'], starter: ['tandoori-chicken', 'vegetable-samosa-2', 'chicken-tikka', 'samosa-chaat'], rice: ['chicken-biryani', 'lamb-biryani'] }
  };
  const BREADS = ['garlic-naan', 'butter-naan', 'roti'], SWEETS = ['gulab-jamun-2', 'ras-malai-2', 'kheer'], DRINKS = ['mango-lassi', 'masala-chai', 'fresh-lime-soda'];

  function create() {
    const R = globalThis.Restaurant, data = R.data, Planner = globalThis.RestaurantPlanner;
    const money = minor => R.money(minor).replace(/\.00$/, '');
    const branch = () => R.branch;
    const phone = () => branch()?.phoneLabel || branch()?.phone || 'the restaurant';
    const page = (view, extra = '') => 'restaurant.html?view=' + view + extra + (R.preview ? '&preview=1' : '');
    const today = () => R.status(branch()).date || new Date().toISOString().slice(0, 10);
    const clockNow = () => new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: branch()?.timeZone }).format(new Date());
    const dayLabel = day => new Intl.DateTimeFormat('en-US', { weekday: 'long', month: 'long', day: 'numeric', timeZone: 'UTC' }).format(new Date(day + 'T12:00:00Z'));
    const timeLabel = time => new Intl.DateTimeFormat('en-US', { hour: 'numeric', minute: '2-digit', timeZone: 'UTC' }).format(new Date('2000-01-01T' + time + ':00Z'));
    const menu = () => R.menuFor().filter(dish => !dish.sample); // sample dishes are never recommended
    const dishOf = id => R.menuFor().find(dish => dish.id === id);
    const feastOf = id => R.feastsFor().find(feast => feast.id === id);
    const comboOf = id => R.combosFor().find(combo => combo.id === id);
    const short = dish => dish.name.replace(/ \(.*\)$/, '');
    const callLink = label => branch()?.phone ? [{ label: label || 'Call ' + phone(), url: 'tel:' + branch().phone }] : [];
    const link = (label, view, extra) => ({ label, url: page(view, extra) });
    const menuLink = (label = 'Open the menu', category = '') => ({ label, url: page('menu', category ? '&category=' + category : ''), category, menu: true });
    const orderLink = () => branch()?.orderUrl ? [{ label: 'Order online', url: branch().orderUrl }] : [];
    const say = (text, more = {}) => ({ text, ...more });
    const { meatless } = R;
    const comboPrice = combo => combo.items.reduce((sum, dish) => sum + (dish.price || 0), 0);

    /* What the guest is looking at, what was last talked about, and the meal or table being worked out. */
    let place = 'welcome', subject = null, waiting = '', meal = {}, table = {}, round = 0, plate = null;

    /* ---------- reading numbers, names and limits ---------- */
    function peopleIn(text) {
      const match = text.match(new RegExp(`\\b(${COUNT})\\s*(?:people|persons?|guests?|adults|of us|friends|diners|pax)\\b`))
        || text.match(new RegExp(`\\b(?:for|feeds?|we are|we're|family of|party of|group of|table of|serves?)\\s+(?:about |around )?(${COUNT})\\b(?!\\s*(?:dollars|bucks|%|:|am\\b|pm\\b|a\\.m|p\\.m))`));
      if (match) return toNumber(match[1]);
      if (/\bjust me\b|for myself|\balone\b|by myself/.test(text)) return 1;
      if (/\b(?:my (?:wife|husband|partner|girlfriend|boyfriend) and (?:i|me)|date night|the two of us|couple)\b/.test(text)) return 2;
      const bare = waiting === 'people' || waiting === 'table' || place === 'tables' || place === 'offers' ? text.match(new RegExp(`^\\s*(?:just |about |around |maybe )?(${COUNT})\\s*$`)) : null;
      return bare ? toNumber(bare[1]) : 0;
    }
    function budgetIn(text) {
      const each = /\b(?:each|per person|a person|a head|per head)\b/.test(text);
      const match = text.match(/(?:under|below|less than|within|up to|max(?:imum)?|around|about|budget(?: is| of)?|for|have|spend|only)?\s*\$\s?(\d{1,4}(?:\.\d\d)?)/) || text.match(/\b(\d{1,4})\s*(?:dollars|bucks)\b/)
        || text.match(/\b(?:under|below|less than|budget(?: is| of)?)\s+(\d{1,4})\b/);
      return match ? { amount: Math.round(Number(match[1]) * R.minorUnits()), each } : null;
    }
    const isVeg = text => /\bveg(?:gie|etarian|an)?s?\b|meat.?less|no meat|without meat|meat.?free/.test(text) && !/non.?veg/.test(text);
    // Finds dishes named in the message, with how many of each. "2 butter chicken and four garlic naan"
    function dishesIn(text) {
      let rest = text;
      ALIASES.forEach(([from, to]) => { rest = rest.replace(from, to); });
      rest = rest.replace(/\b(samosa|pakora|kebab|biryani|curry|kofta|kulcha|paratha|tikka|chop|wing|lassi|naan|roti)s\b/g, '$1');
      const found = [];
      R.menuFor().map(dish => [dish, plain(short(dish)).trim().replace(/\bchops\b/, 'chop').replace(/\bwings\b/, 'wing')]).sort((a, b) => b[1].length - a[1].length).forEach(([dish, name]) => {
        const at = rest.search(new RegExp('\\b' + name + '\\b'));
        if (at < 0) return;
        const before = rest.slice(0, at).match(new RegExp(`\\b(${COUNT}|an?)\\s*(?:x|plates? of|orders? of|portions? of)?\\s*$`));
        const after = rest.slice(at + name.length).match(/^\s*x\s?(\d{1,2})\b/);
        found.push({ dish, at, n: Math.min(99, toNumber((before || after)?.[1]) || 1) });
        rest = rest.slice(0, at) + ' '.repeat(name.length) + rest.slice(at + name.length);
      });
      return found.sort((a, b) => a.at - b.at);
    }

    /* ---------- dishes ---------- */
    const about = dish => [dish.price == null ? `${short(dish)} has no listed price, so please ask the Palace.` : `${short(dish)} is ${money(dish.price)}.`,
      dish.description, dish.ingredients?.length && !dish.description ? `It’s made with ${list(dish.ingredients.map(item => item.toLowerCase()))}.` : ''].filter(Boolean).join(' ');
    function insideDish(dish) {
      const parts = dish.ingredients?.length ? [`${short(dish)} lists ${list(dish.ingredients.map(item => item.toLowerCase()))}.`] : [`The menu doesn’t list what’s in ${short(dish)}.`];
      if (dish.allergens?.length) parts.push(`Contains ${list(dish.allergens)}.`);
      else if (dish.menuAllergens?.length) parts.push(`Listed ingredients indicate ${list(dish.menuAllergens)}.`);
      if (dish.allergenNote) parts.push(dish.allergenNote);
      parts.push('If you have an allergy, ask our staff to check ingredients and shared cooking equipment with the chef before you order.');
      return say(parts.join(' '), { dishes: [{ id: dish.id, n: 1 }], links: callLink('Ask the kitchen'), asks: ['What goes with it?'] });
    }
    function nutritionOf(dish) {
      const facts = dish?.nutrition;
      if (!facts) return say('Nutrition facts aren’t listed for that. I can tell you what’s in a dish, though.', { asks: ['What are you known for?', 'What’s in Butter Chicken?'] });
      return say(`${short(dish)} has about ${facts.Calories} calories a serving, with ${facts.Protein} of protein, ${facts.Carbs} of carbs and ${facts.Fat} of fat.${dish.sampleNutrition ? ' Those are sample figures for now, so please ask the kitchen if it matters to you.' : ''}`,
        { dishes: [{ id: dish.id, n: 1 }], asks: ['What’s in it?', 'What goes with it?'] });
    }
    function breakfast() {
      const stop = data.dayPlan?.stops?.find(item => item.id === 'breakfast');
      if (!stop) return null;
      const picks = stop.groups.map(group => dishOf(group.dishIds[0])).filter(Boolean).slice(0, 4);
      return say(`${stop.copy}${picks.some(dish => dish.sample) ? ' Some of these are sample dishes, so check with the Palace first.' : ''}`, { dishes: picks.map(dish => ({ id: dish.id, n: 1 })), links: [menuLink('See breakfast', 'breakfast')], asks: ['Opening hours', 'What goes with it?'] });
    }
    function pairing(dish) {
      const combo = R.combosFor().find(item => item.dishIds[0] === dish.id);
      if (combo) return say(`${short(dish)} goes well with ${list(combo.items.slice(1).map(short))}. Together they’re ${money(comboPrice(combo))}.`, { combos: [combo.id], asks: ['Show all combos'] });
      const partners = { curries: ['garlic-naan', 'veg-biryani'], veg: ['garlic-naan', 'veg-biryani'], tandoor: ['garlic-naan', 'fresh-lime-soda'], biryani: ['saag-paneer', 'mango-lassi'],
        indochinese: ['chicken-fried-rice', 'fresh-lime-soda'], chaat: ['masala-chai'], appetizers: ['masala-chai'], breads: ['butter-chicken', 'dal-makhani'], desserts: ['masala-chai'], soups: ['garlic-naan'], bar: ['samosa-chaat', 'vegetable-samosa-2'] };
      const picks = (partners[dish.category] || ['garlic-naan']).map(dishOf).filter(item => item && item.id !== dish.id);
      return say(`With ${short(dish)}, I’d have ${list(picks.map(short))}.`, { dishes: picks.map(item => ({ id: item.id, n: 1 })) });
    }
    function findDishes(text) {
      const veg = isVeg(text), vegan = /\bvegan\b|dairy.?free|no dairy/.test(text), limit = budgetIn(text), kind = KINDS.find(([, words]) => words.test(text));
      const want = WANTS.find(([, words]) => words.test(text));
      const mild = /\bmild\b|not (?:too )?spicy|less spicy|no spice|\bkids?\b|\bchild/.test(text), hot = !mild && /\bspic(?:y|iest|e)\b|\bhot\b|\bfiery\b/.test(text);
      const cheap = /cheap|lowest price|least expensive|affordable/.test(text);
      if (!veg && !vegan && !limit && !kind && !want && !mild && !hot && !cheap) return null;
      let found = menu().filter(dish => dish.price != null && (kind?.[0] === 'bar' || dish.category !== 'bar'));
      if (kind) found = found.filter(dish => dish.category === kind[0] || kind[0] === 'curries' && dish.category === 'veg' && veg);
      if (want) found = found.filter(want[2]);
      if (veg || vegan) found = found.filter(meatless);
      if (vegan) found = found.filter(dish => !dish.menuAllergens.includes('milk') && !/paneer|yogurt|cream|butter|milk|cheese/i.test((dish.ingredients || []).join(' ')) && ['veg', 'appetizers', 'indochinese', 'biryani'].includes(dish.category));
      if (limit) found = found.filter(dish => dish.price <= limit.amount);
      if (mild || hot) { const order = mild ? MILD : HOT, only = found.filter(dish => order.includes(dish.id)); found = only.sort((a, b) => order.indexOf(a.id) - order.indexOf(b.id)); }
      const label = [veg && !vegan ? 'vegetarian' : '', mild ? 'milder' : hot ? 'hotter' : '', want?.[0] || ''].filter(Boolean).join(' ');
      const what = kind ? { bar: 'drinks', biryani: 'rice dishes', indochinese: 'Indo-Chinese dishes', tandoor: 'dishes from the tandoor', chaat: 'chaats', appetizers: 'starters' }[kind[0]] || kind[0] : 'dishes';
      const cap = (vegan ? ' that list no meat or dairy' : '') + (limit ? ` at ${money(limit.amount)} or less` : '');
      if (!found.length) return say(`Nothing on the menu fits that${cap}. Try a higher price or another dish.`, { links: [menuLink()], asks: ['What are you known for?'] });
      const main = dish => ['curries', 'veg', 'tandoor', 'biryani', 'indochinese'].includes(dish.category) ? 0 : 1;
      if (cheap) found.sort((a, b) => a.price - b.price);
      else if (!mild && !hot) found.sort((a, b) => (kind || limit && limit.amount < 1000 ? 0 : main(a) - main(b)) || (b.featured >= 0) - (a.featured >= 0) || Boolean(b.samplePhoto) - Boolean(a.samplePhoto));
      if (!kind && !want && !cheap && !mild && !hot && found.length > 4) { // a varied plate beats four of the same course
        const seen = new Set(), first = found.filter(dish => !seen.has(dish.category) && seen.add(dish.category));
        found = [...first, ...found.filter(dish => !first.includes(dish))];
      }
      const note = vegan ? ' The menu doesn’t mark vegan dishes, so ask the kitchen about butter and ghee.'
        : mild ? ' The menu doesn’t rate heat, so tell the kitchen you’d like it mild.' : hot ? ' The menu doesn’t rate heat, so tell the kitchen how hot you’d like it.'
        : veg && !want && !kind ? ' These list no meat or fish.' : '';
      const total = found.length, shown = found.slice(0, 4);
      subject = { type: 'dish', id: shown[0].id };
      if (kind?.[0] === 'bar') return say(`We have ${list(found.map(short))}. The Palace also pours beer, wine and spirits.`, { dishes: shown.map(dish => ({ id: dish.id, n: 1 })), links: data.drinks ? [{ label: 'Drink menu', url: data.drinks }] : [], asks: ['Show all combos'] });
      return say(`${cheap && !limit ? 'These are the lowest prices.' : total > 4 ? `I found ${total} ${[label, what].filter(Boolean).join(' ')}${cap}. Start with these.` : `Here ${total === 1 ? 'is the one' : 'are the ' + total} ${[label, what].filter(Boolean).join(' ')}${cap}.`.replace('is the one dishes', 'is the one dish')}${note}`,
        { dishes: shown.map(dish => ({ id: dish.id, n: 1 })), links: [menuLink(kind ? 'See all ' + what : 'Open the menu', kind?.[0])], asks: ['What goes with it?', 'Dinner for 4'] });
    }
    function signatures() {
      const known = menu().filter(dish => dish.featured >= 0).sort((a, b) => a.featured - b.featured);
      if (known[0]) subject = { type: 'dish', id: known[0].id };
      return say(`The Palace is known for ${list(known.map(short))}.`, { dishes: known.slice(0, 4).map(dish => ({ id: dish.id, n: 1 })), asks: ['Help me choose dinner', 'Something vegetarian'] });
    }

    /* ---------- a meal for a group ---------- */
    function cook(people, veg, budget, light = people === 1) {
      const course = COURSES[veg ? 'veg' : 'any'], turn = (ids, i) => ids[(i + round) % ids.length];
      const steps = [['main', turn(course.main, 0)], ['bread', BREADS[0]]];
      for (let i = 1; i < people; i++) { if (i < Math.max(2, Math.ceil(people * .75))) steps.push(['main', turn(course.main, i)]); steps.push(['bread', BREADS[0]]); }
      for (let i = 0; !light && i < Math.ceil(people / 3); i++) steps.push(['starter', turn(course.starter, i)]);
      for (let i = 0; i < (!light ? Math.ceil(people / 4) : 0); i++) steps.push(['rice', turn(course.rice, i)]);
      for (let i = 0; i < people; i++) steps.push(['drink', turn(DRINKS, 0)]);
      for (let i = 0; i < (people === 1 || !light ? Math.ceil(people / 2) : 0); i++) steps.push(['sweet', turn(SWEETS, 0)]);
      const picked = new Map();
      let total = 0;
      steps.forEach(([, id]) => {
        const dish = dishOf(id);
        if (!dish || dish.price == null || budget && total + dish.price > budget) return;
        total += dish.price;
        picked.set(id, (picked.get(id) || 0) + 1);
      });
      return { dishes: [...picked].map(([id, n]) => ({ id, n })), total, mains: [...picked].filter(([id]) => course.main.includes(id)).length };
    }
    function buildMeal() {
      const { people, veg = false, budget, dishesOnly } = meal;
      waiting = '';
      if (people > 24) return say(`For ${people} people, trays work better than single plates. The catering agent can size them for you.`, { services: ['catering'], asks: ['See the $100 tables'].filter(() => R.feastsFor().length) });
      const viewed = meal.feast && feastOf(meal.feast), feasts = viewed ? [viewed] : R.feastsFor().filter(feast => veg === (feast.diet === 'Vegetarian') && (!veg || people < 6 || feast.serves > 4 || round));
      const feast = feasts[round % (feasts.length || 1)];
      if (feast && !dishesOnly && people >= 3) {
        // Whole tables first. A few people left over get their own plates instead of a second table.
        const whole = Math.floor(people / feast.serves), left = people - whole * feast.serves, up = !whole || left / feast.serves >= .7;
        const count = whole + (left && up ? 1 : 0), extra = left && !up ? cook(left, feast.diet === 'Vegetarian', 0, true) : { dishes: [], total: 0 }, total = count * feast.price + extra.total;
        if (!budget || total <= budget) {
          plate = { feasts: [{ id: feast.id, n: count }], dishes: extra.dishes };
          subject = { type: 'meal' };
          return say(`For ${people}, I’d go with ${count > 1 ? count + ' ' + feast.title + 's' : 'the ' + feast.title}${extra.total ? `, plus a few plates for ${left === 1 ? 'one more person' : 'the other ' + left}` : ''}. ${feast.line} That’s ${money(total)}, or about ${money(Math.round(total / people / 100) * 100)} a person.${feast.saving ? ` The ${count > 1 ? 'tables save' : 'table saves'} you ${money(feast.saving * count)} on the same dishes ordered one by one.` : ''}`,
            { feasts: plate.feasts, dishes: plate.dishes.length ? plate.dishes : undefined, total, asks: ['Something different', 'Choose dish by dish', veg ? 'With meat instead' : 'Vegetarian instead'] });
        }
      }
      const plan = cook(people, veg, budget);
      if (!plan.mains) return say(`${money(budget)} is a little tight for ${people}. The closest I can do is a snack. A curry is ${money(dishOf('butter-chicken')?.price ?? 1400)}, and naan is ${money(dishOf('butter-naan')?.price ?? 200)}.`, { asks: ['What’s under $10?', 'Show all combos'] });
      subject = { type: 'meal' };
      plate = { feasts: [], dishes: plan.dishes };
      return say(`Here’s ${veg ? 'a vegetarian' : 'a'} meal for ${people}${budget ? ' within ' + money(budget) : ''}. It comes to ${money(plan.total)} before tax.`,
        { dishes: plan.dishes, total: plan.total, asks: ['Something different', veg ? 'With meat instead' : 'Vegetarian instead', ...(budget ? [] : ['Keep it under $' + Math.max(20, people * 15)])] });
    }
    function mealFrom(text, asked = false) {
      const people = peopleIn(text), limit = budgetIn(text);
      if (people && !asked) { meal = {}; round = 0; } // a new request starts clean
      if (people) meal.people = people;
      if (asked && subject?.type === 'feast') { meal.feast = subject.id; meal.veg = feastOf(subject.id)?.diet === 'Vegetarian'; }
      if (isVeg(text)) { meal.veg = true; delete meal.feast; }
      if (/with meat|non.?veg|meat eater|eat everything|anything/.test(text)) { meal.veg = false; delete meal.feast; }
      if (limit) meal.budget = limit.each && meal.people ? limit.amount * meal.people : limit.amount;
      if (!meal.people) { waiting = 'people'; return say('Happy to. How many are eating?', { asks: ['Just me', '2 people', '4 people', '8 people'] }); }
      return buildMeal();
    }

    /* ---------- the bag ---------- */
    const bagTotal = () => R.bag.reduce((sum, line) => sum + line.unit * line.quantity, 0);
    const bagLinks = () => [link('Review my order', 'bag'), ...orderLink()];
    function bagSays() {
      if (!R.bag.length) return say('You haven’t added anything to your order yet. Want help choosing?', { asks: ['Help me choose dinner', 'Show all combos', 'See the $100 tables'] });
      const tables = R.bag.some(line => line.feastId);
      return say(`You have ${list(R.bag.map(line => (line.quantity > 1 ? line.quantity + ' × ' : '') + line.name))}. That’s ${money(bagTotal())} before tax. ${tables ? 'Sharing tables are ordered by phone.' : 'You can place your order on the Palace’s ordering page or by phone.'}`,
        { links: tables ? [link('Review my order', 'bag'), ...callLink('Call to order')] : bagLinks(), asks: ['Add a dessert', 'Add a drink'] });
    }
    function put(items) {
      const added = items.filter(item => R.add(item.id, item.n)), names = added.map(item => (item.n > 1 ? item.n + ' × ' : '') + short(dishOf(item.id)));
      if (!added.length) return say('That one can’t be added here because it has no listed price. Please ask the Palace.', { links: callLink() });
      subject = { type: 'dish', id: added.at(-1).id };
      const asks = [...(added.some(item => dishOf(item.id).category === 'bar') ? [] : ['Add a drink']), ...(added.some(item => dishOf(item.id).category === 'desserts') ? [] : ['Add a dessert']), 'What’s in my order?'];
      return say(`Added ${list(names)}. Your subtotal is ${money(bagTotal())}.`, { links: bagLinks(), asks });
    }
    function addSubject(n) {
      if (subject?.type === 'dish') return put([{ id: subject.id, n }]);
      if (subject?.type === 'feast' && R.addFeast(subject.id, n)) return say(`The ${feastOf(subject.id).title} is in your order. Your subtotal is ${money(bagTotal())}. Sharing tables are ordered by phone.`, { links: [link('Review my order', 'bag'), ...callLink('Call to order')] });
      if (subject?.type === 'combo') return put(comboOf(subject.id).items.map(dish => ({ id: dish.id, n })));
      if (subject?.type === 'meal' && plate) {
        const tables = plate.feasts.filter(item => R.addFeast(item.id, item.n));
        plate.dishes.forEach(item => R.add(item.id, item.n));
        return say(`It’s all in your order, ${money(bagTotal())} in total.${tables.length ? ' Sharing tables are ordered by phone.' : ''}`, { links: tables.length ? [link('Review my order', 'bag'), ...callLink('Call to order')] : bagLinks(), asks: ['What’s in my order?', 'Reserve a table'] });
      }
      return say('Which dish shall I add?', { asks: ['What are you known for?', 'Show all combos'] });
    }

    /* ---------- offers, rewards and gift cards ---------- */
    function feastSays(feast) {
      subject = { type: 'feast', id: feast.id };
      waiting = 'people';
      meal.veg = feast.diet === 'Vegetarian';
      return say(`The ${feast.title} is ${money(feast.price)} and feeds ${feast.serves}. It has ${list(feast.items.map(({ dish, count }) => (count > 1 ? count + ' × ' : '') + short(dish)))}.${feast.saving ? ` On the menu that’s ${money(feast.menuPrice)}.` : ''} How many are eating?`,
        { feasts: [{ id: feast.id, n: 1 }], asks: ['4 people', '8 people', '12 people'] });
    }
    function tables() {
      const feasts = R.feastsFor();
      if (!feasts.length) return say('There are no sharing tables right now.', { asks: ['Show all combos'] });
      waiting = 'people';
      return say(`There are ${feasts.length} sharing tables at ${money(feasts[0].price)} each. How many are eating?`, { feasts: feasts.map(feast => ({ id: feast.id, n: 1 })), asks: ['4 people', '8 people'] });
    }
    function combos(text = '') {
      const limit = budgetIn(text), veg = isVeg(text);
      const all = R.combosFor(), found = all.filter(combo => (!limit || comboPrice(combo) <= limit.amount) && (!veg || combo.items.every(dish => meatless(dish) || dish.category === 'bar')));
      if (!all.length) return say('There are no combo meals right now.', { asks: ['See the $100 tables'] });
      if (!found.length) return say('None of the combos fit that. These are all of them.', { combos: all.map(combo => combo.id) });
      subject = { type: 'combo', id: found[0].id };
      return say(`${found.length === all.length ? 'These are all the combo meals' : found.length === 1 ? 'This one fits' : 'These ' + found.length + ' fit'}. Each one is a plate with its drink, at menu prices.`, { combos: found.map(combo => combo.id), asks: ['See the $100 tables'] });
    }
    function offers(text = '') {
      const best = /\bmost\b|\bbest\b|biggest/.test(text) && R.feastsFor().sort((a, b) => b.saving - a.saving)[0];
      if (best?.saving) {
        subject = { type: 'feast', id: best.id }; waiting = 'people';
        return say(`The ${best.title} saves the most. Its dishes are ${money(best.menuPrice)} on the menu and ${money(best.price)} together, so you keep ${money(best.saving)}. How many are eating?`, { feasts: [{ id: best.id, n: 1 }], asks: ['4 people', '8 people'] });
      }
      const feasts = R.feastsFor(), limited = R.active(data.offers, branch()).filter(offer => offer.kind === 'limited');
      return say(['Here’s what’s on.', feasts.length && `${feasts.length} sharing tables at ${money(feasts[0].price)}.`, R.combosFor().length && `${R.combosFor().length} combo meals from ${money(Math.min(...R.combosFor().map(comboPrice)))}.`,
        data.rewards && `${money(data.rewards.back)} back for every ${money(data.rewards.spend)} you spend.`, ...limited.map(offer => offer.title + ': ask the catering agent.')].filter(Boolean).join(' '),
      { links: [link('All offers', 'offers')], asks: ['See the $100 tables', 'Show all combos', 'How do rewards work?'], services: limited.length ? ['catering'] : [] });
    }
    function rewards(text) {
      const plan = data.rewards;
      if (!plan) return say('Please ask the Palace about rewards.', { links: callLink() });
      subject = { type: 'rewards' };
      const spend = budgetIn(text), email = branch()?.email;
      const join = email ? [{ label: 'Ask to join by email', url: `mailto:${email}?subject=${encodeURIComponent('Join ' + plan.name)}&body=${encodeURIComponent('Hello,\n\nI’d like to join ' + plan.name + '.\n\nName: \nPhone: ')}` }] : [];
      if (spend && spend.amount >= 1000) {
        const weekly = /week/.test(text), yearly = /year/.test(text), once = /\b(?:today|tonight|once|order|bill|meal)\b/.test(text) && !/month/.test(text);
        const year = once ? spend.amount : spend.amount * (weekly ? 52 : yearly ? 1 : 12), back = Math.floor(year / plan.spend) * plan.back, treat = dishOf(plan.treat);
        const plates = treat?.price ? Math.floor(back / treat.price) : 0;
        if (once) return say(back ? `${money(spend.amount)} earns ${money(back)} back.` : `Spend ${money(plan.spend - spend.amount)} more and you’ll have ${money(plan.back)} back. Visits add up.`, { links: [...join, link('How it works', 'rewards')] });
        return say(`${money(spend.amount)} a ${weekly ? 'week' : yearly ? 'year' : 'month'} brings about ${money(back)} back in a year.${plates ? ` That’s ${plates} ${plates === 1 ? 'plate' : 'plates'} of ${treat.name}.` : ''}`, { links: [...join, link('How it works', 'rewards')] });
      }
      if (/\bjoin|sign ?up|enrol|member/.test(text)) return say('Ask the Palace to add you. Your name and phone number are all it needs.', { links: [...join, ...callLink('Call to join')] });
      return say(`${plan.name} gives you ${money(plan.back)} off a later meal for every ${money(plan.spend)} you spend. Give your number when you pay and it adds up. What do you usually spend in a month?`, { links: [link('See rewards', 'rewards')], asks: ['$100 a month', '$200 a month', 'How do I join?'] });
    }
    function gifts(text) {
      const cards = data.giftCards, limit = budgetIn(text);
      subject = { type: 'gift' };
      return say(`${limit ? `A ${money(limit.amount)} gift card is a lovely idea.` : cards ? `Gift cards come in ${list(cards.amounts.map(money), 'or')}.` : 'You can ask the Palace for a gift card.'} Pick the amount and picture and add a note. ${R.giftCardUrl() ? 'You pay on the Palace’s checkout.' : 'The Palace confirms it and takes payment.'}`,
        { links: [link('Make a gift card', 'gift-cards'), ...callLink('Call about gift cards')] });
    }

    /* ---------- visiting ---------- */
    const upcoming = () => (data.events || []).filter(event => event.enabled !== false && event.date >= today() && (!event.branchId || event.branchId === branch()?.id)).sort((a, b) => a.date.localeCompare(b.date));
    function hours(text) {
      const spot = branch(), status = R.status(spot), holiday = upcoming().find(event => text.includes(plain(event.title).trim().replace(/ at .*/, '')));
      const day = DAYS.findIndex(name => new RegExp('\\b' + name + 's?\\b').test(text));
      if (holiday) {
        const special = Object.hasOwn(spot.specialHours || {}, holiday.date), listed = R.hoursLabel(R.intervals(spot, holiday.date), spot.locale);
        return say(special ? `On ${holiday.title}, ${dayLabel(holiday.date)}: ${listed}.` : `No separate hours are listed for ${holiday.title}. The regular hours that day are ${listed}. Please call to be sure.`, { links: callLink(), asks: ['Reserve a table'] });
      }
      if (day >= 0 || /\btomorrow\b/.test(text)) {
        let date = today();
        do { date = Planner.addDays(date, 1); } while (day >= 0 && new Date(date + 'T12:00:00Z').getUTCDay() !== day);
        return say(`On ${dayLabel(date)}, the hours are ${R.hoursLabel(R.intervals(spot, date), spot.locale)}.`, { asks: ['Reserve a table', 'Where are you?'] });
      }
      return say(`${status.label}. Today’s hours are ${status.today}.`, { links: callLink(), asks: ['Reserve a table', 'Where are you?'] });
    }
    const where = text => say(`We’re at ${R.address(branch()).replace(/, United States$/, '')}.${/park/.test(text) ? ' Parking isn’t listed, so please call to ask.' : ''}`,
      { links: [{ label: 'Get directions', url: R.mapUrl(branch(), true) }, ...(/park/.test(text) ? callLink() : [])], asks: ['Are you open now?', 'Reserve a table'] });
    function reserve(text) {
      const found = Planner.understand(text, { today: today() }), people = peopleIn(text);
      if (people) table.people = people;
      if (/\btonight\b|\btoday\b/.test(text)) table.date = today();
      const named = DAYS.findIndex(name => new RegExp('\\b' + name + '\\b').test(text));
      if (found.date) table.date = found.date;
      else if (named >= 0) { let date = today(); do { date = Planner.addDays(date, 1); } while (new Date(date + 'T12:00:00Z').getUTCDay() !== named); table.date = date; }
      const clock = text.match(/\b(?:at|around|by)\s+(1[0-2]|[1-9])(?::([0-5]\d))?\b(?!\s*(?:people|guests|[ap]\.?m))/);
      if (found.time) table.time = found.time;
      else if (clock) table.time = String(Number(clock[1]) % 12 + 12).padStart(2, '0') + ':' + (clock[2] || '00'); // "at 7" for a table means the evening
      if (table.date && table.date < today()) { delete table.date; waiting = 'table'; return say('That date has passed. Which day suits you?', { asks: ['Tonight', 'Tomorrow', 'Saturday'] }); }
      if (!table.people) { waiting = 'table'; return say('Gladly. A table for how many?', { asks: ['2 people', '4 people', '6 people'] }); }
      if (!table.date) { waiting = 'table'; return say(`A table for ${table.people}. Which day?`, { asks: ['Tonight', 'Tomorrow', 'Saturday'] }); }
      if (table.time && table.date === today() && table.time <= clockNow()) { const gone = timeLabel(table.time); delete table.time; waiting = 'table'; return say(`${gone} has already passed today. What other time works?`, { asks: ['Tomorrow', '8 PM', '9 PM'] }); }
      if (!table.time) { waiting = 'table'; return say(`${dayLabel(table.date)}, for ${table.people}. What time?`, { asks: ['6 PM', '7 PM', '8 PM'] }); }
      const minutes = Number(table.time.slice(0, 2)) * 60 + Number(table.time.slice(3)), open = R.intervals(branch(), table.date);
      if (open && !open.some(([from, to]) => minutes >= from && minutes < to)) {
        const bad = timeLabel(table.time);
        delete table.time; waiting = 'table';
        return say(`The Palace isn’t open at ${bad} that day. The hours are ${R.hoursLabel(open, branch().locale)}. What other time works?`, { asks: ['6 PM', '7 PM', '8 PM'] });
      }
      waiting = '';
      meal = { people: table.people };
      const line = `A table for ${table.people} on ${dayLabel(table.date)} at ${timeLabel(table.time)}`;
      table = {};
      return say(`${line}. Tables are booked by phone, so call and tell them that. Nothing is booked until the Palace confirms.`, { links: [...callLink('Call to book'), link('Reservation page', 'reservations')], asks: ['What should we order?', 'Where are you?'] });
    }
    function calendar(text = '') {
      const [next, ...rest] = upcoming();
      if (!next) return say('No events are on the calendar yet.', { services: ['banquets'] });
      const named = upcoming().find(event => text.includes(plain(event.title).trim().split(/['’ ]/)[0]));
      if (named) return say(`${named.title} is on ${dayLabel(named.date)}. The details are on the Palace’s events page.`, { links: [{ label: 'Event details', url: named.url }], asks: ['Reserve a table', `Are you open on ${named.title}?`] });
      const away = Planner.daysBetween(today(), next.date);
      return say(`${next.title} is next, ${away === 0 ? 'today' : away === 1 ? 'tomorrow' : 'on ' + dayLabel(next.date)}.${rest.length ? ` After that: ${list(rest.slice(0, 3).map(event => event.title))}.` : ''}`, { links: [link('See the calendar', 'events')], asks: ['Reserve a table', `Are you open on ${next.title}?`, 'Plan my own event'] });
    }
    const planning = text => say(text || 'What are you planning? Each of these has its own agent, and they share one plan.', { services: ['catering', 'banquets', 'ballroom', 'decor'] });
    function halls() {
      const rooms = (data.venues || []).filter(venue => venue.capacity);
      return say(`The Palace lists ${list(rooms.map(venue => `${venue.name} for about ${venue.capacity}`))}. How many guests are you expecting?`, { links: [link('Compare the halls', 'banquets')], services: ['banquets', 'ballroom'] });
    }
    const deposits = () => say('A deposit holds your date, and it comes off the final bill. You see the exact amount, the balance date and the refund date before you pay.', { links: [link('Build your celebration', 'celebrate')], services: ['banquets', 'ballroom', 'decor', 'catering'] });

    /* ---------- everything else, most exact first ---------- */
    const FACTS = [
      [/\b(?:track|where(?:'s| is) my|status of my|late|missing|wrong|refund|cancel)\b.*\border\b|\border\b.*\b(?:status|late|missing|wrong|track|cancel|refund)\b/, () => say('The Palace can check an order for you. Have your order number ready, and look for a tracking link in your confirmation.', { links: callLink('Call about an order') })],
      [/\bdeposits?\b|\brefund/, deposits],
      [/\bgift\b/, gifts],
      [/\breward|\bloyal|\bpoints\b|cash ?back|\bmember/, rewards],
      [/\bcombos?\b|\bmeal deal/, combos],
      [/\$ ?100 tables?|hundred.dollar|sharing tables?|\bfeast\b/, tables],
      [/\b(?:hiring|jobs?|careers?|vacanc\w*|work (?:here|for you|at))\b/, () => say('Open roles are on the Palace’s hiring page.', { links: [{ label: 'See open roles', url: branch()?.careersUrl || data.careers }, link('Careers', 'careers')] })],
      [/\breviews?\b|\bratings?\b/, () => say('Guests leave their reviews on Google.', { links: [{ label: 'Read Google reviews', url: data.reviewsUrl }], asks: ['Reserve a table', 'What are you known for?'] })],
      [/\binstagram\b|\bfacebook\b|social media/, () => say('Follow the Palace here.', { links: (data.social || []).map(([label, url]) => ({ label, url })) })],
      [/\b(?:your|the) (?:story|history|owners?)\b|family.owned|how long have you|about (?:you|the palace|the restaurant)\b|who (?:owns|runs)/, () => say(data.story, { links: [link('Our story', 'about')] })],
      [/\b(?:beer|wine|whisk(?:e)?y|cocktails?|alcohol|spirits|vodka)\b/, () => say('Yes, the Palace serves beer, wine and spirits, along with chai and lassi.', { links: data.drinks ? [{ label: 'Drink menu', url: data.drinks }] : [], asks: ['Show me the drinks'] })],
      [/\bhalal\b|\bkosher\b|\bjain\b/, () => say('The menu doesn’t say. The kitchen can tell you, so please ask before you order.', { links: callLink('Ask the kitchen') })],
      [/\bcalories?\b|nutrition|\bprotein\b|\bcarbs?\b/, () => nutritionOf(subject?.type === 'dish' && dishOf(subject.id))],
      [/\bbreakfast\b|\bbrunch\b/, breakfast],
      [/allerg|gluten|\bnuts?\b|\bcashews?\b|\bdairy\b(?!.?free)|\blactose\b|\begg/, () => say('Tell me the dish and I’ll share the ingredients and allergens listed on the menu. If you have an allergy, ask our staff to check ingredients and shared cooking equipment with the chef before you order.', { links: callLink('Ask the kitchen'), asks: ['What’s in Butter Chicken?', 'What’s in Chicken Korma?'] })],
      [/\b(?:wi-?fi|wheelchair|accessib\w*|high ?chairs?|dress code|pets?|dogs?|credit cards?|cash|apple pay|payment|pay with)\b/, () => say(`That isn’t written down here. The Palace can tell you at ${phone()}.`, { links: callLink() })],
      [/\bhours?\b|\bare you (?:still )?(?:open|closed)\b|\b(?:open|close|closing|opening)\b(?! bar)/, hours],
      [/\bwhere\b|\baddress\b|\bdirections?\b|\blocat(?:ed|ion|ions)\b|\bparking\b|\bpark\b|how do i get (?:there|to)|\bnear(?:by)?\b/, where],
      [/\breserv\w*|\bbook (?:a |us )?(?:table|seats?)|\btable (?:for|of)\b|\bget a table\b|\bbook\b/, reserve],
      [/\b(?:upcoming|next|this month|special) events?\b|\bevents\b|\bcalendar\b|what's (?:on|happening)|christmas|new year|valentine|mardi gras/, calendar],
      [/\boffers?\b|\bdeals?\b|\bdiscounts?\b|\bspecials?\b|\bpromo|\bcoupon|\bsav(?:e|ing)/, offers],
      [/\b(?:whats in|what's in|see|show|review|open|check) (?:my |the )?(?:order|bag|cart|basket)\b|\bmy (?:order|bag|cart|total)\b|\bcheck ?out\b/, bagSays],
      [/\b(?:deliver\w*|take ?-?out|take ?-?away|pick ?-?up|order online|order ahead|place an order|to go)\b|^\s*(?:i want to |i'd like to |can i )?order\s*\??\s*$/, () => {
        const ways = Object.keys(R.orderingMethods(branch()));
        return say(ways.length ? `You can order ${list(ways.sort().reverse(), 'or')} on the Palace’s ordering page.${ways.includes('delivery') ? ' It checks your address for delivery.' : ''} Want help choosing first?` : 'Online ordering is paused right now. Please call the Palace.', { links: [...orderLink(), ...callLink()], asks: ['Help me choose dinner', 'What’s in my order?'] });
      }],
      [/\b(?:phone|call|human|person|someone|staff|manager|email|contact|talk to|speak to|whatsapp)\b/, () => say(`You can reach the Palace at ${phone()}.`, { links: [...callLink(), ...(branch()?.email ? [{ label: 'Email the Palace', url: 'mailto:' + branch().email }] : []), ...(R.whatsappUrl() ? [{ label: 'WhatsApp', url: R.whatsappUrl() }] : [])] })],
      [/known for|\bsignatures?\b|popular|famous|best ?sell|\bbest\b|favou?rites?|must.?try/, signatures]
    ];

    // Short follow-ups such as "how much is it?" are about the last thing mentioned, or the thing on screen.
    function followUp(text) {
      if ((subject?.type === 'rewards' || place === 'rewards') && /\bjoin|sign ?up|enrol/.test(text)) return rewards(text);
      const dish = subject?.type === 'dish' && dishOf(subject.id), feast = subject?.type === 'feast' && feastOf(subject.id), combo = subject?.type === 'combo' && comboOf(subject.id);
      const it = /\b(?:it|this|that|these|them|one)\b/.test(text);
      if (/goes? (?:well )?with|\bpair|\bside\b/.test(text)) return dish ? pairing(dish) : null;
      if (/what(?:'s| is)? ?(?:in|inside) (?:it|this|that|the table)|ingredients|what do i get|what does it (?:come with|include)|what's included/.test(text)) {
        if (dish) return insideDish(dish);
        if (feast) return feastSays(feast);
        if (combo) return say(`${combo.title}: ${list(combo.items.map(item => `${short(item)} at ${money(item.price)}`))}.`, { combos: [combo.id] });
      }
      if (/how much|\bprice\b|\bcosts?\b/.test(text) && (it || text.trim().split(' ').length < 4)) {
        if (dish) return say(about(dish), { dishes: [{ id: dish.id, n: 1 }], asks: ['What’s in it?', 'What goes with it?'] });
        if (feast) return feastSays(feast);
        if (combo) return say(`${combo.title} is ${money(comboPrice(combo))}.`, { combos: [combo.id] });
      }
      if (/tell me more|more (?:info|about)|how does (?:it|this) work/.test(text)) {
        if (dish) return say(about(dish), { dishes: [{ id: dish.id, n: 1 }], asks: ['What’s in it?', 'What goes with it?'] });
        if (feast) return feastSays(feast);
        if (subject?.type === 'rewards') return rewards(text);
        if (subject?.type === 'gift') return gifts(text);
      }
      if (dish && it && /\bveg|\bmeat\b/.test(text)) return say(meatless(dish) ? `The menu lists no meat or fish in ${short(dish)}.` : `${short(dish)} isn’t listed as vegetarian.`, { dishes: [{ id: dish.id, n: 1 }], asks: ['Something vegetarian'] });
      return null;
    }

    const menuSays = () => say('The menu runs from chaat and tandoor to curries, biryani and Indo-Chinese. What are you in the mood for?', { links: [menuLink()], asks: ['Something vegetarian', 'Something mild', 'From the tandoor', 'What are you known for?'] });

    function think(raw) {
      const text = plain(raw), people = peopleIn(text), named = dishesIn(text), words = text.trim().split(' ').length;
      const open = waiting;
      if (/^\s*(?:hi|hello|hey|hiya|namaste|good (?:morning|afternoon|evening)|salaam)(?: there| palace)?[ .,?]*$/.test(text)) return { ...greet(), asks: PLACES[place].asks };
      if (/^\s*(?:thanks?|thank you|thx|great|perfect|ok(?:ay)?|cool|bye|goodbye|no thanks?|nope?|that's all)(?: so much| very much| you)?[ .,]*$/.test(text)) { waiting = ''; return say('You’re welcome. I’m here if you need anything else.', { asks: PLACES[place].asks.slice(0, 3) }); }
      if (/who are you|are you (?:a )?(?:real|human|robot|bot|ai)\b|what can you do|^\s*help\s*\??\s*$|can you help/.test(text)) return say('I’m the Palace’s virtual assistant. I can help you choose a meal, build your order, find a table time, explain offers and rewards, or start an event plan.', { asks: ['Help me choose dinner', 'Reserve a table', 'See the offers', 'Plan an event'] });

      // Adding to the bag
      const adding = /\b(?:add|put|get me|i'?ll (?:have|take|get)|i(?:'d| would) like|give me|order)\b/.test(text);
      if (adding && named.length && !/what|\?|\bknow\b|\babout\b/.test(text)) return put(named.map(({ dish, n }) => ({ id: dish.id, n })));
      if (/\badd a (?:dessert|sweet)/.test(text)) return findDishes(' dessert ');
      if (/\badd a drink/.test(text)) return findDishes(' drinks ');
      if (/\b(?:add|put|take|have|want|get)\b.*\b(?:it|this|that|them|these|one|both|all)\b|^\s*(?:yes )?(?:please )?add\b/.test(text) && !/\?|different|know/.test(text) && words < 9) return addSubject(toNumber(text.match(new RegExp(`\\b(${COUNT})\\b`))?.[1]) || 1);

      if (/^\s*(?:yes|yeah|yep|sure|yes please|please do|go ahead)[ .,]*$/.test(text)) return !waiting && subject && !['rewards', 'gift'].includes(subject.type) ? addSubject(1) : say('Good. Tell me a little more, or pick one of these.', { asks: PLACES[place].asks });
      if (/^\s*(?:(?:open|show|see|view|browse)(?: me)? )?(?:the |your |full )*menu\s*$/.test(text)) return menuSays();

      // A table or a meal already being worked out
      if (open === 'table' && !named.length && (people || /\b(?:tonight|today|tomorrow|noon|[ap]\.?m)\b|\d/.test(text) || DAYS.some(day => text.includes(day)))) return reserve(text);
      if (people && (open === 'people' || subject?.type === 'feast' && words < 4)) return mealFrom(text, true);
      if (meal.people && /something (?:different|else)|another (?:idea|option)|surprise me/.test(text)) { round++; delete meal.feast; return buildMeal(); }
      if (meal.people && /dish by dish|separate dishes|a la carte/.test(text)) { meal.dishesOnly = true; return buildMeal(); }
      if (meal.people && !named.length && words < 8 && (/\binstead\b|make it|keep it|^\s*(?:vegetarian|veg)\s*$/.test(text))) return mealFrom(text);

      // Events. A small birthday is a dinner table. A big dinner is catering.
      const service = EVENTS.find(([, test]) => test.test(text))?.[0], crowd = people > 24;
      if (service === 'banquets' && !people && /show|list|which|what|how (?:big|many)/.test(text)) return halls();
      if (service) return { handOver: service };
      if (PARTY.test(text) && !/party of/.test(text)) {
        if (people && people <= 20) { table.people = people; return { ...reserve(text), services: ['banquets', 'catering'] }; }
        return { handOver: 'banquets' };
      }
      if (crowd && /\b(?:food|feed|lunch|dinner|order|deliver|meal)\b/.test(text)) return { handOver: 'catering' };
      if (/\b(?:plan|host|throw|organi[sz]e|arrange|book)\b.*\b(?:event|function|something)\b|^\s*(?:an? )?(?:private )?event\s*$/.test(text)) return planning();

      if (!named.length) { const follow = followUp(text); if (follow) return follow; }

      // "What should we order?", "dinner for 4 under $60"
      const choosing = /help me (?:choose|decide|pick)|what should (?:i|we)|recommend|suggest|surprise me|\bhungry\b|don't know what|\bfeed\b|something to eat|\bwhat's good\b/.test(text);
      const eating = /\b(?:dinner|lunch|meal|food|eat|eating|takeout)\b/.test(text);
      if (!named.length && !/\breserv|\bbook\b|\btable\b(?! (?:of|is))/.test(text) && (choosing || eating && (people || budgetIn(text)))) { waiting = ''; return mealFrom(text); }

      // A named dish
      if (named.length && /calorie|nutrition|\bprotein\b|\bcarbs?\b/.test(text)) { subject = { type: 'dish', id: named[0].dish.id }; return nutritionOf(named[0].dish); }
      if (named.length && !/calorie|nutrition|\bprotein\b|\bcarbs?\b/.test(text)) {
        const [{ dish }] = named;
        subject = { type: 'dish', id: dish.id };
        if (/goes? (?:well )?with|\bpair/.test(text)) return pairing(dish);
        if (/allerg|gluten|\bnuts?\b|dairy|lactose|what(?:'s| is)? ?in\b|ingredient|contain|\bveg|\bmade (?:of|with)/.test(text)) return insideDish(dish);
        if (named.length > 1) return say(named.map(item => `${short(item.dish)} is ${item.dish.price == null ? 'priced on request' : money(item.dish.price)}`).join('. ') + '.', { dishes: named.slice(0, 4).map(item => ({ id: item.dish.id, n: item.n })) });
        return say(about(dish), { dishes: [{ id: dish.id, n: named[0].n }], asks: ['What’s in it?', 'What goes with it?'] });
      }
      const feast = R.feastsFor().find(item => text.includes(plain(item.title).trim()) || text.includes(plain(item.title).trim().replace(' table', ' feast')));
      if (feast) return feastSays(feast);
      if (/vegetarian table/.test(text)) { const garden = R.feastsFor().find(item => item.diet === 'Vegetarian'); if (garden) return feastSays(garden); }

      for (const [test, answer] of FACTS) if (test.test(text)) { const said = answer(text); if (said) return said; }
      if (place === 'rewards' && budgetIn(text)) return rewards(text);
      if (place === 'gift-cards' && budgetIn(text)) return gifts(text);
      const dishes = findDishes(text);
      if (dishes) return dishes;
      if (people) return place === 'reserve' ? reserve(text) : mealFrom(text);
      if (/\bmenu\b|\bdish(?:es)?\b|\bfood\b|\bcuisine\b|\beat\b/.test(text)) return menuSays();
      return { unknown: true };
    }
    function reply(raw) {
      const before = waiting;
      const said = think(raw);
      if (waiting === before && before && !said.unknown && !/\?\s*$/.test(said.text || '')) waiting = '';
      if (!said.unknown) return said;
      return say(`I don’t have that one written down. The Palace can answer at ${phone()}.`, { unknown: true, links: callLink(), asks: PLACES[place].asks.slice(0, 3) });
    }

    /* ---------- how it opens in each place ---------- */
    function greet() {
      const status = R.status(branch());
      const state = status.state === 'open' ? 'We’re open until ' + status.label.split('Closes ')[1] + '.' : status.state === 'closed' ? 'We open ' + (status.label.split('Opens ')[1] || 'soon') + '.' : '';
      return say(`Welcome to the Palace. ${state} Are you eating with us, ordering in, or planning something?`);
    }
    const thing = {
      dish: () => subject?.type === 'dish' && dishOf(subject.id), feast: () => subject?.type === 'feast' && feastOf(subject.id), combo: () => subject?.type === 'combo' && comboOf(subject.id)
    };
    const PLACES = {
      welcome: { topic: 'anything at the Palace', invite: 'Hungry, or planning something? Ask me.', hello: () => greet().text,
        asks: ['Help me choose dinner', 'Reserve a table', 'Order online', 'See the offers', 'Plan an event'] },
      dish: { topic: 'our signature plates', invite: 'Want to know what’s in that plate?',
        hello: () => { const dish = thing.dish(); return dish ? `That’s our ${short(dish)}${dish.price == null ? '' : ', ' + money(dish.price)}. Ask me what’s in it, or I’ll put it in your order.` : 'These are the plates we’re known for. Which one looks good?'; },
        asks: ['What’s in it?', 'Add it to my order', 'What goes with it?', 'Something vegetarian'] },
      menu: { topic: 'the menu', invite: 'Can’t decide? Tell me what you’re in the mood for.', hello: () => 'I know the whole menu. Tell me what you’re in the mood for, or how many are eating.',
        asks: ['Dinner for 4', 'Vegetarian under $15', 'Something mild', 'What are you known for?'] },
      'menu-dish': { topic: 'the menu', hello: () => PLACES.dish.hello(), asks: ['What’s in it?', 'Add it to my order', 'What goes with it?', 'Something vegetarian'] },
      drinks: { topic: 'drinks', invite: 'Thirsty? Ask me about the drinks.', hello: () => 'Chai, lassi, beer, wine or spirits. What are you having?', asks: ['Show me the drinks', 'Do you serve beer and wine?', 'Show all combos'] },
      tandoor: { topic: 'the tandoor', invite: 'Ask me what’s best from the tandoor.', hello: () => 'Everything here comes out of the clay oven. Want a recommendation?', asks: ['From the tandoor', 'What’s in the Mixed Grill?', 'Dinner for 4'] },
      tables: { topic: 'the $100 tables', invite: 'How many are eating? I’ll work out your table.',
        hello: () => { const feast = thing.feast(); waiting = 'people'; return feast ? `You’re looking at the ${feast.title}: ${money(feast.price)}, and it feeds ${feast.serves}. How many are eating?` : 'Four spreads, one price each. How many are eating?'; },
        asks: ['4 people', '8 people', 'What’s in it?', 'Vegetarian table'] },
      combos: { topic: 'combo meals', invite: 'Want one of these combos in your order?',
        hello: () => { const combo = thing.combo(); return combo ? `${combo.title} comes to ${money(comboPrice(combo))}. Shall I add it?` : 'A plate with the drink that suits it. Which one looks good?'; },
        asks: ['Add it to my order', 'Combos under $10', 'Show all combos'] },
      offers: { topic: 'offers', invite: 'Ask me which offer saves you the most.', hello: () => 'Tell me how many are eating and I’ll find the offer that suits you best.', asks: ['4 people', 'Show all combos', 'See the $100 tables', 'How do rewards work?'] },
      rewards: { topic: 'Palace Rewards', invite: 'What do you spend in a month? I’ll show what comes back.', hello: () => data.rewards ? `You get ${money(data.rewards.back)} back for every ${money(data.rewards.spend)} you spend. Tell me your usual month and I’ll work it out.` : 'Ask me about rewards.',
        asks: ['$100 a month', '$200 a month', 'How do I join?'] },
      'gift-cards': { topic: 'gift cards', invite: 'Need a gift? I can help with a card.', hello: () => 'Who’s the lucky one? Tell me an amount, or ask how the cards work.', asks: ['$50 gift card', '$100 gift card', 'How does it work?'] },
      calendar: { topic: 'upcoming events', invite: 'Ask me what’s coming up at the Palace.', hello: () => calendar().text, asks: ['Reserve a table', 'Are you open on Christmas?', 'Plan my own event'] },
      planning: { topic: 'planning an event', invite: 'Tell me the occasion and I’ll bring in the right agent.', hello: () => 'Tell me the occasion, the date and how many guests. I’ll bring in the right agent.', asks: [], services: ['catering', 'banquets', 'ballroom', 'decor'] },
      catering: { topic: 'catering', invite: 'Feeding a crowd? I’ll bring in the catering agent.', hello: () => 'Feeding an office or a family gathering? The catering agent can size the trays.', asks: ['How does the deposit work?'], services: ['catering'] },
      halls: { topic: 'our rooms', invite: 'Ask me which hall fits your guests.', hello: () => 'Tell me how many guests you have and I’ll point you to the right room.', asks: ['Show me the halls', 'Reserve a table'], services: ['banquets', 'decor'] },
      reviews: { topic: 'your visit', invite: 'Ready to try it? I’ll help you get a table.', hello: () => 'Would you like a table, or a hint about what to order?', asks: ['Reserve a table', 'What are you known for?', 'Read reviews'] },
      reserve: { topic: 'your table', invite: 'Tell me the day, time and how many. I’ll get you ready to call.', hello: () => { waiting = 'table'; return 'A table for how many, and when?'; }, asks: ['2 people', '4 people', 'Table for 4 tonight at 7 PM'] },
      visit: { topic: 'your visit', invite: 'Ask me about hours or directions.', hello: () => `${R.status(branch()).label}. We’re at ${branch()?.street}, ${branch()?.city}.`, asks: ['How do I get there?', 'Opening hours', 'Reserve a table', 'Talk to someone'] },
      bag: { topic: 'your order', invite: 'Anything missing from your order?', hello: () => bagSays().text, asks: ['Add a drink', 'Add a dessert', 'How do I order online?'] },
      careers: { topic: 'working here', invite: 'Looking for work at the Palace?', hello: () => 'Looking for work at the Palace? I can point you to the open roles.', asks: ['Show me the jobs', 'Where are you?', 'Talk to someone'] },
      about: { topic: 'our story', invite: 'Ask me anything about the Palace.', hello: () => data.story || 'Ask me anything about the Palace.', asks: ['What are you known for?', 'Reserve a table', 'Where are you?'] }
    };
    const placeOf = id => Object.hasOwn(PLACES, id) ? id : 'welcome';

    return {
      // Says hello for this place. Returns null when the guest is still in the same place.
      open(id, looking, again = false) {
        const next = placeOf(id), moved = next !== place || JSON.stringify(looking || null) !== JSON.stringify(this.seen || null);
        if (again && !moved) return null;
        place = next;
        this.seen = looking || null;
        subject = looking || { rewards: { type: 'rewards' }, 'gift-cards': { type: 'gift' } }[place] || null;
        waiting = '';
        const spot = PLACES[place];
        return { text: spot.hello(), asks: spot.asks, services: spot.services };
      },
      reply,
      // The page moved while the chat was open. Keeps the conversation, and notices a new thing on screen.
      look(id, looking) {
        place = placeOf(id);
        if (!looking || JSON.stringify(looking) === JSON.stringify(this.seen || null)) return;
        this.seen = looking;
        subject = looking;
        waiting = '';
      },
      added(looking) { subject = looking; return say(`It’s in your order. Your subtotal is ${money(bagTotal())}.`, { links: looking.type === 'feast' ? [link('Review my order', 'bag'), ...callLink('Call to order')] : bagLinks(), asks: ['Add a drink', 'Add a dessert', 'What’s in my order?'] }); },
      // For the event agents: an answer to a question outside their own subject, or null. `sure` only answers clear ones.
      aside(raw, sure = false) {
        const text = plain(raw), named = dishesIn(text);
        if (sure && !named.length && !/\bare you (?:still )?(?:open|closed)\b|opening hours|your hours|what time do you (?:open|close)|your address|where are you|\breward|\bgift\b|\bparking\b|\$ ?100 table|\bcombos?\b|\breserve a table\b|\bjobs?\b|\bhiring\b/.test(text)) return null;
        const said = think(raw);
        waiting = '';
        return said.unknown || said.handOver || said.services?.length === 4 ? null : said;
      },
      // For the order agent (restaurant-order-agent.js), which reads messages the same way.
      reads: { plain, list, dishesIn, peopleIn, budgetIn, isVeg, short, money, mild: MILD, hot: HOT, courses: COURSES },
      get topic() { return PLACES[place].topic; },
      invite: id => PLACES[placeOf(id)].invite,
      places: PLACES
    };
  }

  globalThis.RestaurantConcierge = { create };
})();
