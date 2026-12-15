const { test, before } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const folder = path.join(__dirname, '..');
function load(files) {
  const context = { document: { documentElement: { dataset: {} }, addEventListener() {}, dispatchEvent() {} }, location: { search: '' }, addEventListener() {}, CustomEvent: class {}, Intl, URL, URLSearchParams };
  context.window = context;
  vm.createContext(context);
  files.forEach(file => vm.runInContext(fs.readFileSync(path.join(folder, file), 'utf8'), context, { filename: file }));
  return context;
}
let w;
before(() => { w = load(['restaurant-data.js', 'restaurant-plans.js', 'restaurant-sample-menu.js', 'restaurant-core.js', 'restaurant-menu.js']); });

test('sample dishes and values are always marked as samples', () => {
  const real = new Set(load(['restaurant-data.js']).RestaurantData.dishes.map(dish => dish.id));
  for (const dish of w.Restaurant.menuFor()) {
    assert.equal(Boolean(dish.sample), !real.has(dish.id), dish.id);
    assert.equal(dish.sampleNutrition, true, dish.id + ' has sample values');
    if (dish.sample) assert.match(w.RestaurantMenu.facts(dish), /Sample dish/);
  }
});
test('every meal lists dishes that exist, and breakfast and dinner have dishes of their own', () => {
  const ids = new Set(w.Restaurant.menuFor().map(dish => dish.id));
  for (const stop of w.Restaurant.data.dayPlan.stops) {
    const listed = stop.groups.flatMap(group => group.dishIds);
    assert.ok(stop.groups.every(group => group.dishIds.length), stop.id);
    assert.equal(new Set(listed).size, listed.length, stop.id);
    listed.forEach(id => assert.ok(ids.has(id), id));
  }
});
test('filters combine, sorting keeps every dish, and nothing picked means everything', () => {
  const { narrow, active, choices } = w.RestaurantMenu, all = w.Restaurant.menuFor();
  assert.equal(narrow(all, {}).length, all.length);
  const found = narrow(all, { diet: 'veg', price: '10', heat: '2' });
  assert.ok(found.length && found.every(dish => dish.price < 1000 && dish.heat === 2 && w.RestaurantMenu.vegetarian(dish)));
  assert.equal(active({ diet: 'veg', price: '', sort: 'price' }).length, 1);
  assert.equal(narrow(all, { sort: 'protein' }).length, all.length);
  for (const { id, options } of choices(all)) if (id !== 'sort') for (const [value] of options) assert.ok(narrow(all, { [id]: value }).length, id + ' ' + value);
  assert.ok(!w.RestaurantMenu.vegetarian(all.find(dish => dish.id === 'masala-omelette')));
});
test('without the sample file, heat and nutrition filters disappear', () => {
  const plain = load(['restaurant-data.js', 'restaurant-plans.js', 'restaurant-core.js', 'restaurant-menu.js']);
  const shown = plain.RestaurantMenu.choices(plain.Restaurant.menuFor());
  assert.equal(shown.map(choice => choice.id).join(), 'diet,price,kitchen,sort');
  assert.equal(shown.at(-1).options.length, 1);
});
test('the printed menu, the scan card and the code exist', () => {
  const { menuPdf, scanCardPdf, menuQr } = w.Restaurant.branch;
  [menuPdf, scanCardPdf, menuQr.image, ...['cover', 'starters', 'mains', 'scan-card'].map(name => `resimages/menu/${name}.webp`)].forEach(file => assert.ok(fs.existsSync(path.join(folder, file)), file));
});
