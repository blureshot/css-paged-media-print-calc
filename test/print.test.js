'use strict';
const test = require('node:test');
const assert = require('node:assert');
const p = require('../src/print.js');
const near = (a, b, eps) => assert.ok(Math.abs(a - b) < (eps || 0.01), a + ' != ' + b);

test('CSS unit relations: 1in = 25.4mm = 72pt = 96px = 6pc', () => {
  near(p.convert(1, 'in', 'mm'), 25.4);
  near(p.convert(1, 'in', 'pt'), 72);
  near(p.convert(1, 'in', 'px'), 96);
  near(p.convert(1, 'in', 'pc'), 6);
  near(p.convert(10, 'mm', 'cm'), 1);
});

test('device pixels at a DPI', () => {
  near(p.convert(1, 'in', 'dpx', 300), 300);
  near(p.convert(2480, 'dpx', 'mm', 300), 209.97);
  near(p.convert(96, 'dpx', 'px', 96), 96);
  assert.ok(Number.isNaN(p.convert(1, 'in', 'dpx', 0)));
});

test('A4 at 300 DPI is 2480 x 3508 px and 595.28 x 841.89 pt', () => {
  const L = p.layout({ size: 'A4', dpi: 300 });
  assert.deepStrictEqual(L.pixels, { w: 2480, h: 3508 });
  assert.deepStrictEqual(L.pt, { w: 595.28, h: 841.89 });
});

test('US Letter is 612 x 792 pt and 2550 x 3300 px at 300 DPI', () => {
  const L = p.layout({ size: 'letter' });
  assert.deepStrictEqual(L.pt, { w: 612, h: 792 });
  assert.deepStrictEqual(L.pixels, { w: 2550, h: 3300 });
});

test('margin shorthand follows CSS order', () => {
  assert.deepStrictEqual(p.parseMargins('10mm'), { top: 10, right: 10, bottom: 10, left: 10 });
  assert.deepStrictEqual(p.parseMargins('20mm 15mm'), { top: 20, right: 15, bottom: 20, left: 15 });
  assert.deepStrictEqual(p.parseMargins('1 2 3'), { top: 1, right: 2, bottom: 3, left: 2 });
  near(p.parseMargins('0.5in').top, 12.7);
  assert.strictEqual(p.parseMargins('1 2 3 4 5'), null);
  assert.strictEqual(p.parseMargins('-1mm'), null);
});

test('content box and bleed', () => {
  const L = p.layout({ size: 'A4', margin: '20mm 15mm', bleed: '3mm' });
  assert.deepStrictEqual(L.content, { w: 180, h: 257 });
  assert.deepStrictEqual(L.media, { w: 216, h: 303 });
  assert.deepStrictEqual(L.pixelsBleed, { w: 2551, h: 3579 });
});

test('landscape swaps width and height', () => {
  const L = p.layout({ size: 'A5', orientation: 'landscape' });
  assert.deepStrictEqual(L.trim, { w: 210, h: 148 });
});

test('margins too large are rejected', () => {
  const L = p.layout({ size: 'A6', margin: '60mm' });
  assert.strictEqual(L.ok, false);
  assert.match(L.errors[0], /no room/);
});

test('engine CSS uses the size keyword, bleed and marks', () => {
  const c = p.cssPage({ size: 'A4', margin: '20mm 15mm', bleed: '3mm' }).css;
  assert.match(c, /size: A4;/);
  assert.match(c, /margin: 20mm 15mm;/);
  assert.match(c, /bleed: 3mm;/);
  assert.match(c, /marks: crop cross;/);
});

test('browser CSS grows the page instead of using bleed', () => {
  const c = p.cssPage({ size: 'A4', margin: '20mm', bleed: '3mm', mode: 'browser' }).css;
  assert.match(c, /size: 216mm 303mm;/);
  assert.match(c, /margin: 23mm;/);
  assert.doesNotMatch(c, /bleed:/);
});

test('tabloid maps to the CSS ledger keyword, A6 to explicit size', () => {
  assert.match(p.cssPage({ size: 'tabloid' }).css, /size: ledger;/);
  assert.match(p.cssPage({ size: 'A6' }).css, /size: 105mm 148mm;/);
  assert.match(p.cssPage({ size: 'letter', orientation: 'landscape', margin: '0.75in' }).css, /size: letter landscape;\n {2}margin: 0\.75in;/);
});

test('unknown size and bad DPI are errors', () => {
  assert.strictEqual(p.layout({ size: 'B9' }).ok, false);
  assert.strictEqual(p.layout({ size: 'A4', dpi: -5 }).ok, false);
});
