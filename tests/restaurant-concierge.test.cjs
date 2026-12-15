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
  ['restaurant-data.js', 'restaurant-plans.js', 'restaurant-core.js', 'restaurant-planner.js', 'restaurant-concierge.js'].forEach(file => vm.runInContext(source(file), context));
  return { R: context.Restaurant, host: context.RestaurantConcierge.create(), create: context.RestaurantConcierge.create };
}
const LOOKING = { dish: { type: 'dish', id: 'pani-puri' }, 'menu-dish': { type: 'dish', id: 'pani-puri' }, tables: { type: 'feast', id: 'garden-table' }, combos: { type: 'combo', id: 'chaat-chai-combo' } };

test('every suggested reply is understood, in every place', () => {
  const { create } = setup(), places = Object.keys(create().places);
  places.forEach(place => {
    const seen = new Set(), paths = (create().open(place, LOOKING[place]).asks || []).map(ask => [ask]);
    while (paths.length) {
      const path = paths.shift();
      if (path.length > 3 || seen.has(path.at(-1))) continue;
      seen.add(path.at(-1));
      const host = create();
      host.open(place, LOOKING[place]);
      let said;
      path.forEach(ask => { said = host.reply(ask); });
      assert.ok(!said.unknown, place + ': ' + path.join(' > '));
      assert.ok(said.handOver || said.text && !/undefined|NaN|null/.test(said.text), place + ': ' + path.join(' > '));
      (said.asks || []).forEach(ask => paths.push([...path, ask]));
    }
  });
});
test('a question without a name is about what is on screen', () => {
  const { host, R } = setup();
  host.open('dish', { type: 'dish', id: 'tandoori-chicken' });
  assert.match(host.reply('how much is it?').text, /Tandoori Chicken is \$16/);
  host.look('dish', { type: 'dish', id: 'pani-puri' });
  host.reply('add it to my bag');
  assert.deepEqual([...R.bag].map(line => line.dishId), ['pani-puri']);
});
test('a meal keeps to the budget and the diet, and can go in the bag at the price shown', () => {
  const { host, R } = setup();
  host.open('welcome');
  const said = host.reply('vegetarian dinner for two under $40');
  assert.ok(said.total > 0 && said.total <= 4000);
  said.dishes.forEach(({ id }) => assert.doesNotMatch(id, /chicken|lamb|goat|fish|shrimp/));
  host.reply('add it all');
  assert.equal(R.bag.reduce((sum, line) => sum + line.unit * line.quantity, 0), said.total);
  assert.ok(host.reply('dinner for two').dishes.some(({ id }) => /chicken|lamb|goat/.test(id)), 'a new request does not keep the old diet');
});
test('six people are not sold two tables for four', () => {
  const { host } = setup();
  host.open('welcome');
  const said = host.reply('dinner for 6');
  assert.equal(said.feasts[0].n, 1);
  assert.ok(said.dishes.length > 0 && said.total < 20000);
});
test('big events go to an agent, and a small birthday gets a table', () => {
  const { host } = setup();
  host.open('welcome');
  assert.equal(host.reply('birthday party for 150 people on June 5').handOver, 'banquets');
  assert.equal(host.reply('we are planning a wedding').handOver, 'ballroom');
  assert.equal(host.reply('lunch for 40 people').handOver, 'catering');
  assert.match(host.reply('birthday dinner for 8 on saturday').text, /for 8\. What time\?/);
});
test('a table outside opening hours is not prepared', () => {
  const { host } = setup();
  host.open('welcome');
  assert.match(host.reply('table for 2 tomorrow at 11:30 pm').text, /isn’t open at 11:30 PM/);
  assert.match(host.reply('8 pm').text, /A table for 2 .* at 8:00 PM\..*Nothing is booked/);
});
test('the host says so when something is not written down', () => {
  const { host } = setup();
  host.open('welcome');
  assert.equal(host.reply('do you sell bicycles?').unknown, true);
  assert.match(host.reply('is the food halal?').text, /doesn’t say/);
  assert.match(host.reply('what’s in butter chicken? I have an allergy').text, /check ingredients and shared cooking equipment with the chef/);
});
