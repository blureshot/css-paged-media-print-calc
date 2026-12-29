'use strict';
const test = require('node:test');
const assert = require('node:assert');
const path = require('node:path');
const { execFileSync, spawnSync } = require('node:child_process');
const bin = path.join(__dirname, '..', 'bin', 'print-calc.js');
const run = (args) => execFileSync(process.execPath, [bin, ...args]).toString();

test('cli summary', () => {
  const out = run(['--size', 'A4', '--margin', '20mm 15mm', '--bleed', '3mm']);
  assert.match(out, /Content: {2}180 x 257 mm/);
  assert.match(out, /2480 x 3508 px at 300 DPI, with bleed 2551 x 3579 px/);
});

test('cli css only', () => {
  const out = run(['--size', 'letter', '--landscape', '--margin', '0.75in', '--css']);
  assert.ok(out.startsWith('@page {\n  size: letter landscape;'));
});

test('cli convert', () => {
  assert.match(run(['--convert', '210', '--from', 'mm', '--to', 'pt']), /= 595\.2756 pt/);
});

test('cli custom size and json', () => {
  const j = JSON.parse(run(['--size', '200x250', '--json']));
  assert.deepStrictEqual(j.trim, { w: 200, h: 250 });
  assert.match(j.css, /size: 200mm 250mm;/);
});

test('cli exits 1 on bad input', () => {
  const r = spawnSync(process.execPath, [bin, '--size', 'B9']);
  assert.strictEqual(r.status, 1);
  assert.match(r.stderr.toString(), /Unknown page size/);
});
