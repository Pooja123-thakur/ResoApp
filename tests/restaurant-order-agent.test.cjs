const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const { join } = require('node:path');
const source = file => fs.readFileSync(join(__dirname, '..', file), 'utf8');

// A Wednesday at 2 PM in New York, when the Palace is open.
function setup(now = '2026-12-16T19:00:00Z', visit = new Map()) {
  const stored = new Map(), moment = new Date(now).getTime();
  class Clock extends Date { constructor(...args) { args.length ? super(...args) : super(moment); } static now() { return moment; } }
  const context = vm.createContext({
    URLSearchParams, URL, Intl, Date: Clock, location: { search: '' }, confirm: () => false,
    localStorage: { getItem: key => stored.get(key), setItem: (key, value) => stored.set(key, value) },
    sessionStorage: { getItem: key => visit.get(key) ?? null, setItem: (key, value) => visit.set(key, value) },
    document: { dispatchEvent: () => {} }, CustomEvent: class {}
  });
  context.window = context;
  ['restaurant-data.js', 'restaurant-plans.js', 'restaurant-sample-menu.js', 'restaurant-core.js', 'restaurant-planner.js', 'restaurant-concierge.js', 'restaurant-order-agent.js'].forEach(file => vm.runInContext(source(file), context));
  const agent = context.RestaurantOrder.create();
  agent.open();
  return { R: context.Restaurant, agent, visit, tell: (...lines) => lines.map(line => agent.reply(line)).at(-1) };
}
const bag = R => Object.fromEntries(R.bag.map(line => [line.name, line.quantity]));

test('starts by helping a hungry guest, with or without a bag', () => {
  const { R, agent } = setup();
  assert.match(agent.open().text, /^Hungry\? Let me help!/);
  R.add('butter-chicken', 1);
  assert.match(agent.open().text, /^Hungry\? Let me help! You have one item/);
});

test('takes a delivery order from the first dish to the end', () => {
  const { R, agent, tell } = setup();
  const said = tell('2 butter chicken and a garlic naan', 'medium', 'that’s everything', '2 people', 'no allergies', 'Delivery', '104-20 Liberty Ave Apt 3B, Ozone Park 11417', '7 PM', 'Sam Rivera', '718-555-0142');
  assert.deepEqual(bag(R), { 'Butter Chicken': 2, 'Garlic Naan': 1 });
  assert.equal(said.bill, true);
  const done = tell('Place order');
  assert.equal(done.ticket, true);
  assert.equal(agent.order.placed, true);
  const words = agent.summary();
  ['2 × Butter Chicken (Medium)', '104-20 Liberty Ave Apt 3B, Ozone Park, 11417', 'Today at 7 PM', 'Sam Rivera, (718) 555-0142', 'Subtotal before tax: $31'].forEach(part => assert.ok(words.includes(part), part + '\n' + words));
});

test('orders combos and sharing tables by name', () => {
  const { R, tell } = setup();
  const combo = tell('pani puri combo');
  assert.match(combo.text, /Pani Puri & Masala Chai/);
  assert.deepEqual(bag(R), { 'Pani Puri': 1, 'Masala Chai': 1 });
  assert.match(tell('add 2 garden tables').text, /They feed 8/);
  assert.equal(bag(R)['Garden Table'], 2);
});

test('a question never loses the step it was on', () => {
  const { tell } = setup();
  tell('butter chicken');
  for (const question of ['does it have nuts?', 'how many calories?', 'is it spicy?', 'what goes with it?', 'how much is delivery?', 'how long will it take?', 'where are you?', 'are you open now?', 'change location', 'is the food halal?', 'high protein dishes', 'can I pay with cash?'])
    assert.match(tell(question).then || '', /How spicy would you like the Butter Chicken/, question);
});

test('checks allergies against the whole order and never calls a dish safe', () => {
  const { R, tell } = setup();
  tell('chicken korma', 'mild');
  const said = tell('I’m allergic to nuts');
  assert.match(said.text, /menu lists nuts in Chicken Korma/i);
  assert.match(said.text, /tell the Palace directly/);
  const swap = said.asks.find(ask => /^Swap/.test(ask));
  assert.ok(swap);
  tell(swap);
  assert.equal(bag(R)['Chicken Korma'], undefined);
  for (const dish of R.menuFor()) assert.doesNotMatch(tell(`is ${dish.name.replace(/ \(.*/, '')} safe?`).text, /\b(?:is|are) (?:safe|fine|ok)\b/i);
});

test('changes amounts, notes, time and address on request', () => {
  const { R, agent, tell } = setup();
  tell('lamb vindaloo hot and 2 garlic naan', 'change garlic naan to 4', 'no onion on the lamb vindaloo', 'remove one garlic naan');
  assert.deepEqual(bag(R), { 'Lamb Vindaloo': 1, 'Garlic Naan': 3 });
  assert.equal(agent.order.lines[0].note, 'Hot, no onion');
  tell('pickup tomorrow at 1 pm');
  assert.match(agent.summary(), /Tomorrow at 1 PM/);
  assert.match(tell('what about tomorrow at 2am').text, /isn’t open at 2 AM/);
  tell('deliver to 88-10 Lefferts Blvd, Queens 11418');
  assert.match(agent.summary(), /88-10 Lefferts Blvd, Queens, 11418/);
});

test('suggests more food only when there is too little', () => {
  const little = setup().tell('butter chicken', 'mild', 'that’s everything', '4 people');
  assert.ok(little.dishes.length && little.total > 0);
  assert.equal(setup().tell('3 butter chicken', 'mild', 'that’s everything', '3 people').dishes, undefined);
});

test('asks for a later time when the Palace is closed', () => {
  const { tell } = setup('2026-12-16T08:00:00Z'); // 3 AM
  const said = tell('butter chicken', 'mild', 'that’s everything', 'just me', 'none', 'Pickup');
  assert.ok(!said.asks.includes('As soon as possible'));
  assert.match(tell('asap').text, /closed right now/);
});

test('an order survives a page change, and starting again empties it', () => {
  const first = setup();
  first.tell('butter chicken', 'mild', 'that’s everything', 'just me', 'nuts');
  const again = setup(undefined, first.visit);
  again.tell('butter chicken');
  assert.match(again.agent.summary(), /Allergies: Nuts/);
  again.tell('start over', 'Yes, empty it');
  assert.equal(again.R.bag.length, 0);
});

test('a special note stays with the order, from the bag or the chat', () => {
  const { R, agent, tell } = setup();
  assert.match(tell('special notes').text, /something in your order/);
  tell('butter chicken', 'mild');
  R.setNote('Ring the bell');
  assert.match(agent.summary(), /Notes: Ring the bell/);
  assert.match(tell('add a note: extra napkins please').text, /on the order/);
  assert.equal(R.note, 'extra napkins please');
  assert.match(tell('change the note').text, /extra napkins please/);
  tell('Sauce on the side');
  assert.equal(R.note, 'Sauce on the side');
  assert.deepEqual(bag(R), { 'Butter Chicken': 1 });
  // An allergy is never left to a note alone
  tell('change the note');
  tell('I’m allergic to nuts');
  assert.equal(R.note, 'Sauce on the side');
  assert.match(agent.summary(), /Allergies: Nuts/);
  assert.match(tell('add a note: nut allergy').text, /tell the staff/);
  tell('remove the note');
  assert.doesNotMatch(agent.summary(), /Notes:/);
  R.setNote('x'.repeat(400));
  assert.equal(R.note.length, R.NOTE_LENGTH);
  tell('start over', 'Yes, empty it');
  assert.equal(R.note, '');
});

test('every suggested reply is understood', () => {
  const starts = setup().agent.open().asks.map(ask => [ask]), order = ['chicken korma and butter chicken', 'mild', 'that’s everything', '4 people'];
  const paths = [...starts, order], seen = new Set();
  for (let path; (path = paths.shift());) {
    const taps = path[0] === order[0] ? path.length - order.length : path.length;
    if (taps > 5 || seen.has(path.at(-1))) continue;
    seen.add(path.at(-1));
    const said = setup().tell(...path);
    assert.ok(!said.unknown, path.join(' > ') + ' was not understood');
    (said.asks || []).forEach(ask => paths.push([...path, ask]));
  }
  assert.ok(seen.size > 35, 'only ' + seen.size + ' replies were reached');
});
