const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const { join } = require('node:path');
const source = file => fs.readFileSync(join(__dirname, '..', file), 'utf8');

/* final.js as the browser reads it, with just enough of a page for its first lines */
function design() {
  const root = { style: { setProperty() {}, removeProperty() {} }, dataset: {}, classList: { contains: () => false } };
  class Storage { getItem() { return null; } setItem() {} }
  const context = vm.createContext({
    URLSearchParams, URL, Storage, localStorage: new Storage(), location: { pathname: '/index.html', search: '' }, addEventListener() {}, matchMedia: () => ({ matches: false, addEventListener() {} }),
    document: { documentElement: root, querySelector: () => null, querySelectorAll: () => [] }
  });
  context.window = context;
  vm.runInContext(source('final.js'), context);
  return context.final;
}
const { LOOKS, GUIDE, aboutText, placeOf } = design();

const rgb = hex => [1, 3, 5].map(at => parseInt(hex.slice(at, at + 2), 16));
const light = color => { const [r, g, b] = color.map(v => (v /= 255) <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4); return .2126 * r + .7152 * g + .0722 * b; };
const contrast = (a, b) => { const [x, y] = [light(a), light(b)].sort((m, n) => n - m); return (x + .05) / (y + .05); };
const mix = (a, share, b) => a.map((v, i) => v * share + b[i] * (1 - share));

test('there are ten light color sets', () => {
  assert.equal(Object.keys(LOOKS).length, 10);
  for (const look of Object.values(LOOKS)) for (const paper of ['bg', 'band', 'card']) assert.ok(light(rgb(look[paper])) > .65, look.name + ' ' + paper);
  assert.equal(Object.keys(LOOKS)[0], 'navy');
});

test('words can be read in every color set', () => {
  const white = rgb('#fff8ec');
  for (const look of Object.values(LOOKS)) {
    const c = Object.fromEntries(Object.entries(look).filter(([key]) => key !== 'name').map(([key, hex]) => [key, rgb(hex)]));
    const muted = mix(c.text, .76, c.bg), combos = mix(c.gold, .17, c.card), spark = c.sun || c.gold, rewards = mix(spark, .26, c.card);
    const room = mix(c.gold, .34, white.map(() => 255));
    const pairs = {
      'main button': [white, c.cta], 'main button, pointed at': [white, c.hover], 'second button': [c.ink, c.gold],
      'dark card': [white, c.deep], 'quiet words on a dark card': [mix(white, .78, c.deep), c.deep], 'light accent on a dark card': [c.gold, c.deep], 'main button on a dark card': [c.ink, spark], 'what to notice on a dark card': [spark, c.deep],
      'accent in a navy room': [room, c.deep], 'accent in a room of the main color': [room, c.cta],
      'chosen link, phone menu': [c.gold, mix(c.gold, .15, c.deep)], 'ask bar suggestions': [white, mix(white, .12, c.deep)], 'headline': [c.deep, c.card]
    };
    for (const paper of ['bg', 'band', 'card']) Object.assign(pairs, { ['text on ' + paper]: [c.text, c[paper]], ['quiet text on ' + paper]: [muted, c[paper]], ['links on ' + paper]: [c.accent, c[paper]], ['marks on ' + paper]: [c.mark, c[paper]] });
    Object.assign(pairs, { 'links on tint': [c.accent, c.tint], 'marks on combos': [c.mark, combos], 'links on combos': [c.accent, combos], 'text on rewards': [c.text, rewards], 'links on rewards': [c.accent, rewards], 'main button edge': [c.cta, c.bg] });
    for (const [name, [a, b]] of Object.entries(pairs)) assert.ok(contrast(a, b) >= 4.5, `${look.name}: ${name} ${contrast(a, b).toFixed(2)}`);
  }
});

/* The assistants, on a Wednesday at 2 PM in New York */
function assistants() {
  const stored = new Map(), moment = new Date('2026-12-16T19:00:00Z').getTime();
  class Clock extends Date { constructor(...args) { args.length ? super(...args) : super(moment); } static now() { return moment; } }
  const store = { getItem: key => stored.get(key) ?? null, setItem: (key, value) => stored.set(key, value) };
  const context = vm.createContext({ URLSearchParams, URL, Intl, Date: Clock, location: { search: '' }, confirm: () => false, localStorage: store, sessionStorage: store, document: { dispatchEvent() {} }, CustomEvent: class {} });
  context.window = context;
  ['restaurant-data.js', 'restaurant-plans.js', 'restaurant-sample-menu.js', 'restaurant-core.js', 'restaurant-planner.js', 'restaurant-concierge.js', 'restaurant-order-agent.js'].forEach(file => vm.runInContext(source(file), context));
  return context;
}

test('every example question gets an answer', () => {
  for (const [topic, { ask, quick, hint }] of Object.entries(GUIDE)) for (const question of [...ask, ...quick, hint]) {
    const page = assistants(), helper = topic === 'order' ? page.RestaurantOrder.create() : page.RestaurantConcierge.create();
    if (topic === 'order') helper.open();
    const said = helper.reply(question);
    assert.ok(said && !said.unknown && (said.text || said.handOver), `${topic}: ${question}`);
  }
});

test('every point to mention is ticked by its own example, and not before', () => {
  for (const { say } of Object.values(GUIDE)) for (const [name, words, is, line] of say) {
    assert.ok(is.test(words), name);
    assert.ok(is.test(line), line);
    assert.ok(!is.test('hello'), name);
  }
});

test('a tap on a point starts the conversation, and is understood', () => {
  for (const [topic, { say }] of Object.entries(GUIDE)) for (const [, , , line] of say) {
    const page = assistants(), said = topic === 'order' ? page.RestaurantOrder.create() : topic === 'event' ? null : page.RestaurantConcierge.create();
    if (topic === 'order') said.open();
    const answer = said ? said.reply(line) : { text: placeOf(line, 'bar', 'event').view };
    assert.ok(answer && !answer.unknown && (answer.text || answer.handOver), `${topic}: ${line}`);
  }
});

test('the page behind the chat follows the subject', () => {
  const where = (text, from = 'bar', lean = 'order') => { const to = placeOf(text, from, lean); return to ? to.view || 'menu: ' + to.menu : ''; };
  const places = { 'Dinner for 4 people': 'menu: show all combos', 'Something mild': 'menu: something mild', 'See the $100 tables': 'menu: show all combos', 'two garlic naan': 'menu: menu', 'Show me the halls': 'banquets',
    'Catering for 40': 'catering', 'Décor for a wedding': 'decor', 'A ballroom reception': 'ballroom', 'Table for 4 people': 'reservations', '$100 gift card': 'gift-cards', 'How do rewards work?': 'rewards', 'Opening hours': 'contact' };
  for (const [text, place] of Object.entries(places)) assert.equal(where(text), place, text);
  // Said to MenuAssist, checking out and everyday questions leave the menu where it is
  for (const text of ['Place order', 'Are you open now?', 'That’s everything']) assert.equal(where(text, 'order'), '', text);
  assert.equal(where('I also need catering for 50 people', 'order'), 'catering');
  // "Wedding" is an answer to an event agent, not a new subject
  assert.equal(where('Wedding', 'agent'), '');
});

const helper = topic => ['order', 'event'].includes(topic) ? topic : 'host';
test('the ask bar sends a question by what it says, not by where it was asked', () => {
  for (const [topic, { ask, quick, hint }] of Object.entries(GUIDE)) for (const question of [...ask, ...quick, hint]) { const said = aboutText(question); assert.ok(!said || helper(said) === helper(topic), question); }
  for (const [text, topic] of [['Table for 4 tonight at 9 PM', 'table'], ['I want to book a table', 'table'], ['Wedding for 150 guests in June', 'event'], ['Are you open now?', 'visit'], ['two garlic naan and a mango lassi', ''], ['Dinner for 4, mild', '']]) assert.equal(aboutText(text), topic, text);
});

/* Reserve a table, with the real opening hours */
test('the table page offers open times only, and reads a typed table', () => {
  const page = assistants();
  vm.runInContext(source('final-reserve.js'), page);
  const { timesOn, read, clock } = page.finalTable, branch = page.Restaurant.branch, now = { date: '2026-12-16', minute: 14 * 60 };
  const today = timesOn(branch, '2026-12-16', now), tomorrow = timesOn(branch, '2026-12-17', now);
  assert.equal(clock(today[0]), '2:30 PM');
  assert.equal(clock(tomorrow[0]), '11:30 AM');
  assert.equal(clock(tomorrow.at(-1)), '10:30 PM');
  assert.equal(timesOn(branch, '2026-12-15', now).length, 0);
  assert.deepEqual({ ...read('Table for 6 tomorrow at 8 pm', branch) }, { people: 6, date: '2026-12-17', minute: 1200 });
  assert.deepEqual({ ...read('book a table for four tonight at 7', branch) }, { people: 4, date: '2026-12-16', minute: 1140 });
  assert.deepEqual({ ...read('are you open on Christmas?', branch) }, {});
});
