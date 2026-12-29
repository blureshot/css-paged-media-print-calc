(function () {
  'use strict';
  var P = window.PrintCalc, $ = function (id) { return document.getElementById(id); };
  function opt(sel, v, t) { var o = document.createElement('option'); o.value = v; o.textContent = t; sel.appendChild(o); }
  Object.keys(P.SIZES).forEach(function (k) { opt($('size'), k, P.SIZES[k].name); });
  opt($('size'), 'custom', 'Custom (mm)');
  $('size').value = 'A4';
  var UNITS = [['mm', 'mm'], ['cm', 'cm'], ['in', 'in'], ['pt', 'pt'], ['pc', 'pc'], ['px', 'CSS px'], ['dpx', 'device px']];
  UNITS.forEach(function (u) { opt($('cfrom'), u[0], u[1]); });
  function fx(v, d) { return isFinite(v) ? String(P.round(v, d === undefined ? 2 : d)) : '-'; }
  function set(id, t) { $(id).textContent = t; }

  function run() {
    var custom = $('size').value === 'custom';
    $('custom').hidden = !custom;
    var size = custom ? { w: Number($('cw').value), h: Number($('ch').value) } : $('size').value;
    var r = P.cssPage({ size: size, orientation: $('ori').value, margin: $('margin').value, bleed: $('bleed').value, dpi: Number($('dpi').value), mode: $('mode').value, marks: $('marks').checked });
    var msg = $('msg');
    if (!r.ok) {
      ['o-trim', 'o-pt', 'o-px', 'o-content', 'o-media', 'o-raster'].forEach(function (id) { set(id, '-'); });
      $('css').value = ''; msg.textContent = r.errors.join(' '); msg.className = 'msg bad';
    } else {
      var L = r.layout;
      set('o-trim', L.trim.w + ' x ' + L.trim.h + ' mm (' + fx(P.fromMm(L.trim.w, 'in'), 3) + ' x ' + fx(P.fromMm(L.trim.h, 'in'), 3) + ' in)');
      set('o-pt', L.pt.w + ' x ' + L.pt.h + ' pt');
      set('o-px', L.cssPx.w + ' x ' + L.cssPx.h + ' px at 96 px per inch');
      set('o-content', L.content.w + ' x ' + L.content.h + ' mm');
      set('o-media', L.bleed ? L.media.w + ' x ' + L.media.h + ' mm (' + L.bleed + ' mm each side)' : 'no bleed');
      set('o-raster', L.pixels.w + ' x ' + L.pixels.h + ' px at ' + L.dpi + ' DPI' + (L.bleed ? ', ' + L.pixelsBleed.w + ' x ' + L.pixelsBleed.h + ' px with bleed' : ''));
      $('css').value = r.css;
      msg.textContent = r.mode === 'engine' ? 'Engine mode: size is the trim size, bleed and marks are drawn outside it by engines that implement CSS Paged Media bleed and marks. Check your engine docs.' : 'Browser mode: browsers ignore bleed and marks, so the page is made bigger by the bleed and each margin grows by the same amount.';
      msg.className = 'msg';
    }
    var tb = document.querySelector('#conv tbody'), mm = P.toMm($('cv').value, $('cfrom').value, Number($('dpi').value));
    tb.textContent = '';
    UNITS.forEach(function (u) {
      var tr = document.createElement('tr'), a = document.createElement('td'), b = document.createElement('td');
      a.textContent = u[1] + (u[0] === 'dpx' ? ' at ' + $('dpi').value + ' DPI' : ''); b.textContent = fx(P.fromMm(mm, u[0], Number($('dpi').value)), 4);
      tr.appendChild(a); tr.appendChild(b); tb.appendChild(tr);
    });
  }
  $('copy').addEventListener('click', function () {
    var t = $('css');
    t.select();
    var done = function () { $('copied').textContent = 'Copied'; };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t.value).then(done, function () { $('copied').textContent = 'Select the text and copy it'; });
    else $('copied').textContent = 'Select the text and copy it';
  });
  document.addEventListener('input', run); document.addEventListener('change', run);
  run();
})();
