#!/usr/bin/env node
'use strict';
const p = require('../src/print.js');
const HELP = `print-calc: page sizes, margins, bleed, unit conversion and a CSS @page block

Usage:
  print-calc --size A4 --margin "20mm 15mm" --bleed 3mm --dpi 300
  print-calc --size letter --landscape --margin 0.75in --css
  print-calc --size A5 --bleed 3mm --css --browser
  print-calc --convert 210 --from mm --to pt
  print-calc --convert 2480 --from dpx --to mm --dpi 300

Options:
  --size       ${Object.keys(p.SIZES).join(', ')}, or WxH in mm like 200x250
  --landscape  landscape orientation
  --margin     1 to 4 lengths, CSS order (top right bottom left); units mm cm in pt pc px
  --bleed      bleed on each side, like 3mm or 0.125in
  --dpi        device pixels per inch for raster size (default 300)
  --css        print the @page block
  --browser    @page for browsers (bigger page instead of bleed and marks)
  --no-marks   no crop marks in engine mode
  --unit       unit for numbers without a unit (default mm)
  --convert N --from U --to U   convert a length (U: mm cm in pt pc px dpx)
  --json       print JSON`;

function parse(argv) {
  const a = {};
  for (let i = 0; i < argv.length; i++) {
    const k = argv[i];
    if (!k.startsWith('--')) continue;
    const key = k.slice(2), nx = argv[i + 1];
    if (nx === undefined || nx.startsWith('--')) a[key] = true; else { a[key] = nx; i++; }
  }
  return a;
}

function main(argv) {
  const a = parse(argv);
  if (a.help || a.h || !argv.length) { console.log(HELP); return 0; }
  if (a.convert !== undefined) {
    const v = p.convert(a.convert, String(a.from || 'mm'), String(a.to || 'in'), a.dpi || 300);
    if (!isFinite(v)) { console.error('Cannot convert: check the value and the units (mm cm in pt pc px dpx).'); return 1; }
    console.log(a.json ? JSON.stringify({ value: p.round(v, 4) }) : `${a.convert} ${a.from || 'mm'} = ${p.round(v, 4)} ${a.to || 'in'}`);
    return 0;
  }
  let size = a.size || 'A4';
  const cm = String(size).match(/^(\d*\.?\d+)x(\d*\.?\d+)$/i);
  if (cm) size = { w: Number(cm[1]), h: Number(cm[2]) };
  const opts = { size, orientation: a.landscape ? 'landscape' : 'portrait', margin: a.margin === undefined ? '0' : String(a.margin), bleed: a.bleed === undefined ? 0 : String(a.bleed), dpi: a.dpi, unit: a.unit, mode: a.browser ? 'browser' : 'engine', marks: !a['no-marks'] };
  const out = p.cssPage(opts);
  if (!out.ok) { out.errors.forEach((e) => console.error(e)); return 1; }
  const L = out.layout;
  if (a.json) { console.log(JSON.stringify(Object.assign({}, L, { css: out.css }), null, 2)); return 0; }
  if (a.css) { process.stdout.write(out.css); return 0; }
  console.log(`${L.size.name}, ${L.orientation}`);
  console.log(`Trim:     ${L.trim.w} x ${L.trim.h} mm = ${L.pt.w} x ${L.pt.h} pt = ${L.cssPx.w} x ${L.cssPx.h} CSS px`);
  console.log(`Content:  ${L.content.w} x ${L.content.h} mm (margins ${L.margin.top} / ${L.margin.right} / ${L.margin.bottom} / ${L.margin.left} mm)`);
  if (L.bleed) console.log(`Bleed:    ${L.bleed} mm each side, page with bleed ${L.media.w} x ${L.media.h} mm`);
  console.log(`Raster:   ${L.pixels.w} x ${L.pixels.h} px at ${L.dpi} DPI` + (L.bleed ? `, with bleed ${L.pixelsBleed.w} x ${L.pixelsBleed.h} px` : ''));
  console.log('');
  process.stdout.write(out.css);
  return 0;
}
process.exitCode = main(process.argv.slice(2));
