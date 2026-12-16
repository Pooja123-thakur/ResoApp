const { test, before } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const folder = path.join(__dirname, '..');
let w;
before(() => {
  const context = { document: { documentElement: { dataset: {} }, addEventListener() {}, dispatchEvent() {} }, location: { search: '', href: 'file:///x', hash: '' },
    addEventListener() {}, CustomEvent: class {}, Intl, URL, URLSearchParams, setTimeout, setInterval() {}, console };
  context.window = context;
  vm.createContext(context);
  for (const file of ['restaurant-data.js', 'restaurant-plans.js', 'restaurant-core.js', 'restaurant-menu.js', 'restaurant-header-markup.js']) {
    vm.runInContext(fs.readFileSync(path.join(folder, file), 'utf8'), context, { filename: file });
  }
  w = context;
});

test('every category has a round photo that exists', () => {
  for (const id of ['signature', ...Object.keys(w.Restaurant.data.categories)]) {
    const file = w.Restaurant.categoryPhoto(id).match(/src="([^"]+)"/)?.[1];
    assert.ok(file && fs.existsSync(path.join(folder, file)), id);
  }
});

test('the site drawer groups destinations and opens the full menu on both kinds of page', () => {
  const home = w.restaurantSiteMenu(), service = w.restaurantSiteMenu({ servicePage: 'catering' });
  for (const menu of [home, service]) {
    assert.equal((menu.match(/<details>/g) || []).length, 4);
    assert.match(menu, /Open the full menu/);
    assert.match(menu, /view=reservations/);
    assert.match(menu, /view=catering/);
    assert.doesNotMatch(menu, /view=menu&amp;category=/);
  }
  assert.match(home, /data-open-menu aria-haspopup="dialog"/);
  assert.ok(!service.includes('data-open-menu'));
});

test('the category list appears only when there is a choice, and names are escaped', () => {
  const { rail, facts } = w.RestaurantMenu;
  assert.equal(rail([{ id: 'a', name: 'A', count: 1 }]), '');
  assert.match(rail([{ id: 'a', name: 'Rice & Biryani', count: 1 }, { id: 'b', name: 'B', count: 2 }]), /Rice &amp; Biryani/);
  assert.match(facts({ featured: -1, menuAllergens: ['milk'] }, 'Vegetarian'), /Vegetarian.*Listed ingredients indicate milk/);
});
