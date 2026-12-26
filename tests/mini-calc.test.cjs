const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const calc = require('../mini-calc.js');
const read = file => fs.readFileSync(path.join(__dirname, '..', file), 'utf8');
const near = (a, b) => assert.ok(Math.abs(a - b) < 0.005, a + ' vs ' + b);

test('catering calculator reproduces the worked example in the catering guide', () => {
  const r = calc.catering({ guests: '100', price: '85', service: '20', tax: '0', other: '210' });
  near(r.food, 8500); near(r.service, 1700); near(r.total, 10410); near(r.perGuest, 104.1);
  assert.ok(read('blog-catering-budget-guide.html').includes('10,410'));
});

test('catering tax can apply to food only or to food plus service charge', () => {
  near(calc.catering({ guests: 100, price: 50, service: 20, tax: 10 }).tax, 500);
  near(calc.catering({ guests: 100, price: 50, service: 20, tax: 10, taxService: true }).tax, 600);
});

test('banquet calculator reproduces the Singapore guide arithmetic', () => {
  const r = calc.banquet({ price: 1888, tables: 20, minimum: 20, seats: 10, service: 10, tax: 9 });
  near(r.headline, 37760); near(r.total, 45274.24); near(r.extra, 7514.24); near(r.perTable, 2263.712);
  assert.ok(read('blog-singapore-wedding-banquet-costs.html').includes('45,274.24'));
});

test('banquet calculator charges the minimum when fewer tables are needed', () => {
  const r = calc.banquet({ price: 1000, tables: 12, minimum: 20, seats: 10, service: 10, tax: 0 });
  assert.equal(r.billed, 20); near(r.total, 22000); near(r.headline, 12000); near(r.perGuest, 22000 / 120);
});

test('empty, zero or negative entries never give NaN', () => {
  for (const v of [{}, { guests: '', price: '-5' }, { guests: 0, price: 85, other: 210 }]) assert.equal(calc.catering(v).total, 0);
  for (const v of [{}, { tables: '', price: 'x' }]) for (const k of Object.values(calc.banquet(v))) assert.equal(k, 0);
});

test('calculator pages load the shared files and print the same starting answer as the code', () => {
  for (const [file, kind, total] of [['index.html', 'banquet', '45,274.24'], ['blog-singapore-wedding-banquet-costs.html', 'banquet', '45,274.24'], ['blog-catering-budget-guide.html', 'catering', '10,410.00']]) {
    const html = read(file);
    assert.ok(html.includes('data-mini-calc="' + kind + '"'), file);
    assert.ok(html.includes('/mini-calc.js?v=') && html.includes('/mini-calc.css?v='), file);
    assert.ok(html.includes('<strong data-out="total">' + total + '</strong>'), file);
  }
});
