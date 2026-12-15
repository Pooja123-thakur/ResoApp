const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const { join } = require('node:path');
const root = join(__dirname, '..');

function setup() {
  const stored = new Map();
  const context = vm.createContext({
    URLSearchParams, URL, Intl, location: { search: '' }, confirm: () => true,
    localStorage: { getItem: key => stored.get(key) ?? null, setItem: (key, value) => stored.set(key, value) },
    document: { dispatchEvent: () => {} }, CustomEvent: class {}
  });
  context.window = context;
  ['restaurant-data.js', 'restaurant-plans.js', 'restaurant-sample-menu.js', 'restaurant-core.js', 'restaurant-event-catalog.js', 'restaurant-event-cart.js']
    .forEach(file => vm.runInContext(fs.readFileSync(join(root, file), 'utf8'), context));
  return context;
}
const open = (Cart, hall, slot) => { let day = Cart.shift(Cart.today(), 20); while (!Cart.openSlots(hall, day).includes(slot)) day = Cart.shift(day, 1); return day; };
const bill = (Cart, plan) => Cart.price(Cart.tidy(plan));

test('a birthday for 30 with its own food is priced line by line and booked', () => {
  const { RestaurantEventCart: Cart } = setup();
  Cart.set({ occasion: 'Birthday', guests: 30, place: 'hall', hall: 'cellar', food: 'own', decor: 'classic', extras: { server: 2 }, hours: 4, slot: 'evening', date: open(Cart, 'cellar', 'evening') });
  Cart.set({ slot: 'evening' });
  const due = Cart.price(Cart.plan);
  assert.equal(due.total, 200000 + 14900 + 45000 + 2 * 4 * 3500);
  assert.equal(due.deposit, Math.round(due.total * .2));
  assert.equal(Cart.issues(Cart.plan).length, 0);
  assert.equal(Cart.book().paid, due.deposit);
});
test('a package price covers everything it lists, at its own guest count', () => {
  const { RestaurantEventCart: Cart } = setup();
  Cart.packages.forEach(pack => {
    const plan = Cart.withPackage(pack.id, Cart.tidy({ guests: pack.guests }));
    assert.equal(Cart.price(plan).total, pack.price, pack.name);
    assert.ok(pack.guests <= Cart.hallOf(plan).capacity, pack.name);
    assert.ok(pack.deposit < pack.price);
  });
});
test('more than the package includes costs only the difference', () => {
  const { RestaurantEventCart: Cart } = setup();
  const plan = Cart.withPackage('birthday-feast', Cart.tidy({ guests: 40 }));
  assert.equal(Cart.price(plan).total, 129900 + 10 * 3500);
  assert.equal(bill(Cart, { ...plan, menu: 'royal' }).total, 129900 + 10 * 3500 + 40 * 800);
  assert.equal(bill(Cart, { ...plan, hall: 'galaxy' }).total, 129900 + 10 * 3500 + 250000);
});
test('both halls together and each hall alone can never overlap', () => {
  const { RestaurantEventCart: Cart } = setup();
  for (let i = 1; i < 120; i++) {
    const day = Cart.shift(Cart.today(), i);
    const both = [...Cart.openSlots('combined', day)], each = Cart.openSlots('galaxy', day).filter(slot => Cart.openSlots('skylark', day).includes(slot));
    assert.deepEqual(both, [...each]);
  }
  const day = open(Cart, 'combined', 'midday');
  Cart.set({ occasion: 'Wedding', guests: 150, place: 'hall', hall: 'galaxy', food: 'none', date: day });
  Cart.set({ slot: 'midday' });
  Cart.book();
  assert.ok(!Cart.openSlots('combined', day).includes('midday'));
  assert.ok(Cart.openSlots('skylark', day).includes('midday'));
});
test('outside food is charged once, and only in a Palace hall', () => {
  const { RestaurantEventCart: Cart } = setup();
  const fees = plan => bill(Cart, plan).lines.filter(line => line.group === 'Outside food');
  assert.equal(fees({ place: 'hall', hall: 'cellar', food: 'caterer', guests: 80 }).length, 1);
  assert.equal(fees({ place: 'hall', hall: 'cellar', food: 'cake', guests: 80 }).length, 0);
  assert.equal(fees({ place: 'away', food: 'own', menu: 'classic', guests: 80 }).length, 0);
});
test('only the best offer applies, packages take none, and deposits are not savings', () => {
  const { RestaurantEventCart: Cart } = setup();
  const all = bill(Cart, { place: 'hall', hall: 'galaxy', food: 'house', menu: 'royal', decor: 'royal', guests: 150 });
  assert.equal(all.offer.id, 'together');
  assert.equal(all.total, all.subtotal - 50000);
  assert.equal(Cart.price(Cart.withPackage('royal-reception')).offer, null);
  assert.ok(all.security > 0);
  assert.ok(!all.lines.some(line => /security/i.test(line.label)));
});
test('a hall that is too small, a missing menu and an unknown ZIP code stop the booking', () => {
  const { RestaurantEventCart: Cart } = setup();
  const steps = plan => Cart.issues(Cart.tidy(plan)).map(item => item.step);
  assert.ok(steps({ occasion: 'Wedding', place: 'hall', hall: 'cellar', guests: 180, date: Cart.shift(Cart.today(), 30), food: 'house' }).includes('place'));
  assert.ok(steps({ place: 'hall', hall: 'galaxy', food: 'house' }).includes('food'));
  assert.ok(Cart.issues(Cart.tidy({ place: 'away', fulfil: 'delivery', zip: '90210', menu: 'classic' })).some(item => /90210/.test(item.text)));
});
test('a shared link restores a plan, and a tampered one is made safe', () => {
  const { RestaurantEventCart: Cart } = setup();
  const plan = Cart.fillMenu(Cart.withPackage('maharaja-birthday'));
  assert.deepEqual(JSON.parse(JSON.stringify(Cart.unpack(Cart.pack(plan)))), JSON.parse(JSON.stringify(plan)));
  const bad = Cart.unpack(encodeURIComponent(JSON.stringify({ guests: -5, hall: '<img>', items: { 'made-up': 3 }, trays: 'x', extras: { server: 1e9 }, sign: 'a'.repeat(500) })));
  assert.equal(bad.hall, ''); assert.equal(Object.keys(bad.items).length, 0); assert.ok(bad.guests >= 1 && bad.extras.server <= 999 && bad.sign.length <= 60);
  assert.equal(Cart.unpack('%%%'), null);
});
test('sample dishes never reach the catering menus, and every photo exists', () => {
  const { RestaurantEventCart: Cart, RestaurantEventCatalog: C } = setup();
  C.courses.forEach(course => { assert.ok(Cart.courseDishes(course).every(dish => !dish.sample)); assert.ok(course.favorites.every(id => Cart.courseDishes(course).some(dish => dish.id === id)), course.id); });
  [...C.halls, ...C.food, ...C.feasts, ...C.decor, ...Cart.packages].forEach(item => { if (item.image) assert.ok(fs.existsSync(join(root, item.image)), item.image); });
});
