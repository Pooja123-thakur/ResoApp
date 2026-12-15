const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const { join } = require('node:path');
const files = ['restaurant-data.js','restaurant-core.js'].map(file => fs.readFileSync(join(__dirname,'..',file),'utf8'));

function setup({ search = '', stored = new Map(), confirmation = () => false, configure = () => {} } = {}) {
  const context = vm.createContext({
    URLSearchParams, Intl, location:{ search },
    localStorage:{ getItem:key=>stored.get(key), setItem:(key,value)=>stored.set(key,value) },
    document:{ dispatchEvent: () => {} }, CustomEvent:class {}, confirm:confirmation
  });
  vm.runInContext(files[0], context);
  configure(context.RestaurantData);
  vm.runInContext(files[1], context);
  return context.Restaurant;
}
const when = value => new Date(value);
const key = name => 'restaurant:royal-india-palace:' + name;
const sample = {
  id:'sample',name:'Demo branch',date:'2026-12-25',city:'Dallas',state:'TX',postalCode:'75201',
  timeZone:'America/Chicago',locale:'en-US',currency:'USD',
  menuOverrides:{ 'tandoori-chicken':{ price:1800 }, 'pani-puri':{ available:false } }
};

test('uses New York hours and daylight saving instead of visitor time', () => {
  const r = setup();
  assert.match(r.status(r.branch, when('2026-12-13T16:29:00Z')).label,/Opens today at 11:30/);
  assert.equal(r.status(r.branch, when('2026-12-13T16:30:00Z')).state,'open');
  assert.equal(r.status(r.branch, when('2026-06-01T15:30:00Z')).state,'open');
  assert.equal(r.status(r.branch, when('2026-12-14T04:00:00Z')).state,'closed');
});
test('handles split hours, overnight hours, exceptions and unknown service hours', () => {
  const r = setup();
  const branch = { ...r.branch, hours:Array.from({length:7},()=>[['11:00','14:00'],['17:00','02:00']]), specialHours:{'2026-12-25':[]} };
  assert.match(r.status(branch, when('2026-12-13T20:00:00Z')).label,/Opens today at 5:00/);
  assert.equal(r.status(branch, when('2026-12-14T06:30:00Z')).state,'open');
  assert.equal(r.status(branch, when('2026-12-25T06:30:00Z')).state,'closed');
  assert.equal(r.status(branch, when('2026-12-25T23:00:00Z')).today,'Closed');
  assert.equal(r.status(branch, when('2026-12-25T23:00:00Z'),'pickup').state,'unknown');
  assert.equal(r.status({...branch,timeZone:'bad zone'}, when('2026-12-25T23:00:00Z')).state,'unknown');
});
test('enforces branch scoping and local start/end for seasonal campaigns', () => {
  const r = setup();
  assert.equal(r.active(r.data.themes,r.branch,when('2026-12-25T04:59:00Z')).length,0);
  assert.equal(r.active(r.data.themes,r.branch,when('2026-12-25T05:00:00Z')).length,1);
  assert.equal(r.active(r.data.themes,sample,when('2026-12-25T06:00:00Z')).length,0);
  assert.equal(r.active(r.data.themes,r.branch,when('2026-12-26T05:00:00Z')).length,0);
});
test('validates quantity, catalog prices and modifiers and totals in minor currency units', () => {
  const r = setup({configure:data=>data.dishes.find(dish=>dish.id==='tandoori-chicken').modifiers=[{id:'naan',label:'Garlic naan',price:300}]});
  assert.equal(r.add('tandoori-chicken',0),false);
  assert.equal(r.add('tandoori-chicken',2,['unknown']),false);
  assert.equal(r.add('crispy-chicken-wings-6',1),false);
  assert.equal(r.add('tandoori-chicken',2,['naan']),true);
  assert.equal(r.bag[0].unit,1900);
  assert.equal(r.quantity(),2);
  r.update(r.bag[0].key,4);
  assert.equal(r.bag[0].quantity*r.bag[0].unit,7600);
  r.update(r.bag[0].key,0);
  assert.equal(r.quantity(),0);
});
test('does not show popularity without verified completed orders and a measurement period', () => {
  const r = setup();
  assert.equal(r.popularity(r.menuFor()[0]),'');
  assert.equal(r.popularity({popularity:{verified:true,completedOrders:42}}),'');
  assert.equal(r.popularity({popularity:{verified:true,completedOrders:42,period:'Last 30 days'}}),'42 completed orders · Last 30 days');
});
test('preview branch switches clear only its own bag after confirmation and persist', () => {
  const initial = setup();
  const stored = new Map([[key('draft'),JSON.stringify({branches:[initial.branch,sample]})]]);
  const r = setup({stored});
  r.add('tandoori-chicken',1);
  let allow = false;
  const preview = setup({search:'?preview=1',stored,confirmation:()=>allow});
  assert.equal(preview.add('tandoori-chicken',2),true);
  assert.equal(preview.select('sample'),false);
  assert.equal(preview.quantity(),2);
  allow = true;
  assert.equal(preview.select('sample'),true);
  assert.equal(preview.quantity(),0);
  assert.equal(preview.menuFor().find(dish=>dish.id==='tandoori-chicken').price,1800);
  assert.equal(preview.menuFor().some(dish=>dish.id==='pani-puri'),false);
  assert.equal(setup({search:'?preview=1',stored}).branch.id,'sample');
  assert.equal(setup({stored}).branch.id,'richmond-hill');
  assert.equal(setup({stored}).quantity(),1);
});

test('explicitly selecting the default branch saves it and preserves the bag', () => {
  const stored = new Map();
  const r = setup({stored});
  assert.equal(r.branchSelected, false);
  assert.equal(r.add('tandoori-chicken', 1), true);
  assert.equal(r.select(r.branch.id), true);
  assert.equal(r.branchSelected, true);
  assert.equal(r.quantity(), 1);
  assert.equal(r.select('demo-astoria'), false);
  const reopened = setup({stored});
  assert.equal(reopened.branchSelected, true);
  assert.equal(reopened.branch.id, 'richmond-hill');
  assert.equal(reopened.quantity(), 1);
});

test('ordering methods use tenant defaults, branch URLs, schedules and pauses', () => {
  const r = setup({
    configure(data) {
      data.ordering = { delivery: { enabled:true } };
      data.branches[0].ordering = { pickup: { enabled:true, url:'https://ordering.example/pickup' }, delivery:{enabled:false} };
      data.branches[0].serviceHours = { pickup:{hours:Array.from({length:7},()=>[['12:00','18:00']])} };
    }
  });
  const branch = r.branch;
  const noon = when('2026-12-13T17:00:00Z');
  assert.deepEqual(Object.keys(r.orderingMethods(branch, noon)), ['pickup']);
  assert.equal(r.orderingMethods(branch,noon).pickup.url, 'https://ordering.example/pickup');
  assert.deepEqual(Object.keys(r.orderingMethods(branch,when('2026-12-13T16:59:00Z'))), []);
  branch.ordering.pickup.allowScheduled = true;
  assert.deepEqual(Object.keys(r.orderingMethods(branch,when('2026-12-13T16:59:00Z'))), ['pickup']);
  branch.ordering.pickup.pausedUntil = '2026-12-13T17:01:00Z';
  assert.deepEqual(Object.keys(r.orderingMethods(branch,noon)), []);
  assert.deepEqual(Object.keys(r.orderingMethods(branch,when('2026-12-13T17:01:00Z'))), ['pickup']);
  assert.deepEqual(Object.keys(r.orderingMethods({...branch,active:false},noon)), []);
  assert.deepEqual(Object.keys(r.orderingMethods({...branch,ordering:{paused:true}},noon)), []);
});
