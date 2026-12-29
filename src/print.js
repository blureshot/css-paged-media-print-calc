/* css-paged-media-print-calc: page sizes, margins, bleed, unit conversion
 * (mm, cm, in, pt, pc, CSS px, device px at a DPI) and a ready CSS @page block.
 * MIT License. No dependencies, works in Node and in the browser.
 */
(function (root) {
  'use strict';

  var MM_PER_IN = 25.4;
  // Unit length in millimetres. CSS: 1in = 96px = 72pt = 6pc = 2.54cm.
  var UNIT_MM = { mm: 1, cm: 10, in: MM_PER_IN, pt: MM_PER_IN / 72, pc: MM_PER_IN / 6, px: MM_PER_IN / 96 };

  // ISO 216 sizes in mm, US sizes in inches (stored in mm). css = CSS Paged Media size keyword, if one exists.
  var SIZES = {
    A3: { name: 'A3', w: 297, h: 420, css: 'A3' },
    A4: { name: 'A4', w: 210, h: 297, css: 'A4' },
    A5: { name: 'A5', w: 148, h: 210, css: 'A5' },
    A6: { name: 'A6', w: 105, h: 148, css: null },
    letter: { name: 'US Letter (8.5 x 11 in)', w: 8.5 * MM_PER_IN, h: 11 * MM_PER_IN, css: 'letter', inch: true },
    legal: { name: 'US Legal (8.5 x 14 in)', w: 8.5 * MM_PER_IN, h: 14 * MM_PER_IN, css: 'legal', inch: true },
    tabloid: { name: 'Tabloid / Ledger (11 x 17 in)', w: 11 * MM_PER_IN, h: 17 * MM_PER_IN, css: 'ledger', inch: true }
  };

  function num(v) {
    if (v === '' || v === null || v === undefined || v === true) return NaN;
    var n = typeof v === 'number' ? v : Number(String(v).trim());
    return isFinite(n) ? n : NaN;
  }
  function r(v, d) { var f = Math.pow(10, d === undefined ? 2 : d); return Math.round(v * f) / f; }

  /* Length in mm. unit 'dpx' = device pixels at dpi. */
  function toMm(value, unit, dpi) {
    var v = num(value);
    if (!isFinite(v)) return NaN;
    if (unit === 'dpx') { var d = num(dpi); return d > 0 ? v / d * MM_PER_IN : NaN; }
    return UNIT_MM[unit] ? v * UNIT_MM[unit] : NaN;
  }
  function fromMm(mm, unit, dpi) {
    if (!isFinite(mm)) return NaN;
    if (unit === 'dpx') { var d = num(dpi); return d > 0 ? mm / MM_PER_IN * d : NaN; }
    return UNIT_MM[unit] ? mm / UNIT_MM[unit] : NaN;
  }
  function convert(value, from, to, dpi) { return fromMm(toMm(value, from, dpi), to, dpi); }

  /* Parse a length like "20mm", "0.5in", "12pt", "3" (default unit). Returns mm. */
  function parseLength(s, defUnit) {
    var m = String(s).trim().match(/^(-?\d*\.?\d+)\s*(mm|cm|in|pt|pc|px)?$/i);
    if (!m) return NaN;
    return toMm(Number(m[1]), (m[2] || defUnit || 'mm').toLowerCase());
  }

  /* CSS-style margin shorthand with 1 to 4 values. Returns {top,right,bottom,left} in mm. */
  function parseMargins(s, defUnit) {
    var parts = String(s === undefined ? '' : s).trim().split(/\s+/).filter(Boolean).map(function (p) { return parseLength(p, defUnit); });
    if (!parts.length || parts.length > 4 || parts.some(function (p) { return !(p >= 0); })) return null;
    var t = parts[0], rt = parts[1] === undefined ? t : parts[1], b = parts[2] === undefined ? t : parts[2], l = parts[3] === undefined ? rt : parts[3];
    return { top: t, right: rt, bottom: b, left: l };
  }

  function fmt(mm, unit) {
    var v = fromMm(mm, unit);
    return String(r(v, unit === 'mm' || unit === 'pt' || unit === 'px' ? 2 : 3)) + unit;
  }

  /*
   * Page geometry.
   * o: { size: 'A4' | {w,h} in mm, orientation: 'portrait'|'landscape', margin: '20mm 15mm', bleed: '3mm', dpi: 300 }
   */
  function layout(o) {
    var errors = [], s;
    if (typeof o.size === 'object' && o.size) s = { name: 'Custom', w: num(o.size.w), h: num(o.size.h), css: null };
    else s = SIZES[o.size] || SIZES[String(o.size || '').toUpperCase()] || SIZES[String(o.size || '').toLowerCase()];
    if (!s) return { ok: false, errors: ['Unknown page size: ' + o.size + '. Use ' + Object.keys(SIZES).join(', ') + ' or a custom width x height.'] };
    if (!(s.w > 0 && s.h > 0)) errors.push('Page width and height must be greater than 0.');
    var land = o.orientation === 'landscape';
    var w = land ? Math.max(s.w, s.h) : Math.min(s.w, s.h), h = land ? Math.min(s.w, s.h) : Math.max(s.w, s.h);
    var m = parseMargins(o.margin === undefined ? '0' : o.margin, o.unit);
    if (!m) errors.push('Margin must be 1 to 4 lengths of 0 or more, like "20mm" or "0.75in 0.5in".');
    var bleed = o.bleed === undefined || o.bleed === '' ? 0 : parseLength(o.bleed, o.unit);
    if (!(bleed >= 0)) errors.push('Bleed must be a length of 0 or more, like "3mm" or "0.125in".');
    var dpi = o.dpi === undefined ? 300 : num(o.dpi);
    if (!(dpi > 0)) errors.push('DPI must be greater than 0.');
    if (errors.length) return { ok: false, errors: errors };
    var cw = w - m.left - m.right, ch = h - m.top - m.bottom;
    if (!(cw > 0 && ch > 0)) return { ok: false, errors: ['Margins leave no room for content on this page.'] };
    var mw = w + 2 * bleed, mh = h + 2 * bleed;
    return {
      ok: true, errors: [], size: s, orientation: land ? 'landscape' : 'portrait', inch: !!s.inch,
      trim: { w: r(w), h: r(h) }, margin: { top: r(m.top), right: r(m.right), bottom: r(m.bottom), left: r(m.left) },
      content: { w: r(cw), h: r(ch) }, bleed: r(bleed), media: { w: r(mw), h: r(mh) },
      pt: { w: r(fromMm(w, 'pt')), h: r(fromMm(h, 'pt')) },
      cssPx: { w: r(fromMm(w, 'px')), h: r(fromMm(h, 'px')) },
      dpi: dpi, pixels: { w: Math.round(fromMm(w, 'dpx', dpi)), h: Math.round(fromMm(h, 'dpx', dpi)) },
      pixelsBleed: { w: Math.round(fromMm(mw, 'dpx', dpi)), h: Math.round(fromMm(mh, 'dpx', dpi)) }
    };
  }

  /*
   * CSS @page block.
   * mode 'engine': size = trim, plus bleed and marks (for CSS Paged Media print engines).
   * mode 'browser': browsers ignore bleed and marks, so the page grows by the bleed and the margins move inward with it.
   */
  function cssPage(o) {
    var L = layout(o);
    if (!L.ok) return L;
    var u = o.cssUnit || (L.inch ? 'in' : 'mm'), lines = [], mode = o.mode === 'browser' ? 'browser' : 'engine';
    var m = L.margin, b = L.bleed;
    var sizeVal;
    if (mode === 'browser' && b > 0) {
      sizeVal = fmt(L.media.w, u) + ' ' + fmt(L.media.h, u);
      m = { top: m.top + b, right: m.right + b, bottom: m.bottom + b, left: m.left + b };
    } else if (L.size.css && !o.explicitSize) {
      sizeVal = L.size.css + (L.orientation === 'landscape' ? ' landscape' : '');
    } else {
      sizeVal = fmt(L.trim.w, u) + ' ' + fmt(L.trim.h, u);
    }
    lines.push('@page {');
    lines.push('  size: ' + sizeVal + ';');
    var mv = [m.top, m.right, m.bottom, m.left].map(function (x) { return fmt(x, u); });
    if (mv[0] === mv[2] && mv[1] === mv[3]) mv = mv[0] === mv[1] ? [mv[0]] : [mv[0], mv[1]];
    lines.push('  margin: ' + mv.join(' ') + ';');
    if (mode === 'engine' && b > 0) { lines.push('  bleed: ' + fmt(b, u) + ';'); if (o.marks !== false) lines.push('  marks: crop cross;'); }
    lines.push('}');
    if (o.colorExact !== false) lines.push('html {', '  -webkit-print-color-adjust: exact;', '  print-color-adjust: exact;', '}');
    return { ok: true, errors: [], layout: L, mode: mode, css: lines.join('\n') + '\n' };
  }

  var api = { MM_PER_IN: MM_PER_IN, UNIT_MM: UNIT_MM, SIZES: SIZES, toMm: toMm, fromMm: fromMm, convert: convert, parseLength: parseLength, parseMargins: parseMargins, layout: layout, cssPage: cssPage, round: r };
  if (typeof module === 'object' && module.exports) module.exports = api; else root.PrintCalc = api;
})(this);
