const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.join(__dirname, '..');
const guides = fs.readdirSync(root).filter(f => /^blog-.*\.html$/.test(f));

test('every guide has one chart with matching bars, numbers and styles', () => {
  assert.equal(guides.length, 20);
  for (const file of guides) {
    const html = fs.readFileSync(path.join(root, file), 'utf8');
    const figures = html.match(/<figure class="g-chart"[\s\S]*?<\/figure>/g) || [];
    assert.equal(figures.length, 1, file);
    assert.ok(html.includes('/guide-charts.css?v='), file);
    const id = figures[0].match(/aria-labelledby="([^"]+)"/)[1];
    assert.ok(figures[0].includes('<figcaption id="' + id + '">'), file);
    const bars = [...figures[0].matchAll(/--v:([\d.]+)"[^>]*><\/i><b>([^<]+)<\/b>/g)].map(m => [Number(m[1]), Number(m[2].replace(/[^\d.]/g, ''))]);
    assert.ok(bars.length >= 2, file);
    const max = Math.max(...bars.map(b => b[1]));
    for (const [share, value] of bars) assert.ok(Math.abs(share - value / max) < 0.0002, file + ' bar length for ' + value);
    assert.match(figures[0], /<p class="g-note">[^<]+<\/p>/, file);
  }
});
