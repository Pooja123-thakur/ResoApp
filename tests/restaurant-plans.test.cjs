const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const { join } = require('node:path');
const source = file => fs.readFileSync(join(__dirname, '..', file), 'utf8');

function setup() {
  const stored = new Map();
  const context = vm.createContext({
    URLSearchParams, URL, Intl, location: { search: '' }, confirm: () => false,
    localStorage: { getItem: key => stored.get(key), setItem: (key, value) => stored.set(key, value) },
    document: { dispatchEvent: () => {} }, CustomEvent: class {}
  });
  context.window = context;
  ['restaurant-data.js', 'restaurant-plans.js', 'restaurant-core.js', 'restaurant-planner.js'].forEach(file => vm.runInContext(source(file), context));
  return context;
}
const { Restaurant: R, RestaurantPlanner: planner, RestaurantData: data } = setup();
const read = (text, step) => ({ ...planner.understand(text, { today: '2026-12-15', venues: data.venues, step }) });

test('every $100 table costs less than its dishes on the menu', () => {
  const tables = R.feastsFor();
  assert.equal(tables.length, 4);
  tables.forEach(table => {
    assert.equal(table.price, 10000);
    assert.ok(table.menuPrice > table.price, table.title);
    assert.equal(table.saving, table.menuPrice - table.price);
  });
});
test('a $100 table can be added to the bag, and an unknown one cannot', () => {
  const { Restaurant } = setup();
  assert.equal(Boolean(Restaurant.addFeast('tandoor-table', 2)), true);
  assert.equal(Boolean(Restaurant.addFeast('not-a-table', 1)), false);
});
test('an agent reads the whole event from one sentence', () => {
  assert.deepEqual(read('We are planning a wedding for 180 guests on June 12, 2027 at 6pm'),
    { date: '2027-06-12', time: '18:00', guests: 180, occasion: 'Wedding' });
  assert.deepEqual(read('office lunch for 30 people tomorrow at noon, please deliver'),
    { date: '2026-12-16', time: '12:00', guests: 30, occasion: 'Corporate event', fulfil: 'Delivery' });
});
test('dates without a year are always upcoming, and impossible dates are ignored', () => {
  assert.equal(read('December 20').date, '2026-12-20');
  assert.equal(read('3/14').date, '2027-03-14');
  assert.equal(read('next saturday').date, '2026-12-19');
  assert.equal(read('February 30').date, undefined);
});
test('a bare number answers the question that was asked', () => {
  assert.equal(read('150', 'guests').guests, 150);
  assert.equal(read('4', 'hours').hours, 4);
  assert.equal(read('11419', 'zip').zip, '11419');
  assert.equal(read('150').guests, undefined);
});
test('contact details and halls are recognised', () => {
  const found = read('Skylark please, guest@example.com or 212-555-0100');
  assert.equal(found.hall, 'Skylark Hall 2');
  assert.equal(found.email, 'guest@example.com');
  assert.equal(found.phone, '212-555-0100');
});
test('what the chat agents offer exists in the event catalogue', () => {
  const context = setup();
  ['restaurant-event-catalog.js', 'restaurant-event-cart.js'].forEach(file => vm.runInContext(source(file), context));
  const C = context.RestaurantEventCatalog, ids = list => list.map(item => item.id);
  const known = { catering: ids(C.menus), decor: ids(C.decor), ballroom: ['none', ...ids(C.bars)], banquets: ['own', 'house', 'complete'] };
  Object.entries(data.servicePlans).forEach(([service, plans]) => plans.forEach(plan => assert.ok(known[service].includes(plan.id), service + ' ' + plan.id)));
});
