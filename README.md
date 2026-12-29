# CSS @page print calculator: page size, margins, bleed, mm / in / pt / px

[![test](https://github.com/blureshot/css-paged-media-print-calc/actions/workflows/test.yml/badge.svg)](https://github.com/blureshot/css-paged-media-print-calc/actions/workflows/test.yml)
[![Open in StackBlitz](https://developer.stackblitz.com/img/open_in_stackblitz.svg)](https://stackblitz.com/github/blureshot/css-paged-media-print-calc)

**Open the page:** https://blureshot.github.io/css-paged-media-print-calc/

Small, dependency-free helper for print stylesheets and HTML to PDF templates: page sizes, margins, bleed, unit conversion and a ready CSS `@page` block. Browser page plus a Node CLI (`print-calc`), MIT licensed.

## Features

- Sizes: A3, A4, A5, A6 (ISO 216), US Letter (8.5 x 11 in), US Legal (8.5 x 14 in), Tabloid / Ledger (11 x 17 in), or a custom width x height in mm. Portrait or landscape.
- Margins in CSS shorthand order (1 to 4 values), each value in mm, cm, in, pt, pc or px.
- Content box size (page minus margins), with an error when the margins leave no room.
- Bleed per side and the page size with bleed.
- Unit conversion with the CSS absolute units (1in = 2.54cm = 25.4mm = 72pt = 6pc = 96px) and device pixels at any DPI (96, 150, 200, 300 on the page).
- Raster size of the page at a DPI, for example A4 at 300 DPI = 2480 x 3508 px.
- `@page` CSS in two modes:
  - **engine**: `size` is the trim size and `bleed` plus `marks` are written out, for print engines that implement those CSS Paged Media properties (check the docs of your engine).
  - **browser**: browsers ignore `bleed` and `marks` when printing to PDF, so the page is made bigger by the bleed on each side and every margin grows by the same amount.
- Uses a CSS size keyword where one exists (`A3`, `A4`, `A5`, `letter`, `legal`, `ledger`). There is no `tabloid` keyword in CSS, so Tabloid is written as `ledger`; A6 has no keyword in CSS Paged Media Level 3 and is written as `105mm 148mm`.
- The page has a Content Security Policy that blocks every network request.

## Command line

Node.js 18 or newer, nothing to install:

```
git clone https://github.com/blureshot/css-paged-media-print-calc
cd css-paged-media-print-calc

$ node bin/print-calc.js --size A4 --margin "20mm 15mm" --bleed 3mm
A4, portrait
Trim:     210 x 297 mm = 595.28 x 841.89 pt = 793.7 x 1122.52 CSS px
Content:  180 x 257 mm (margins 20 / 15 / 20 / 15 mm)
Bleed:    3 mm each side, page with bleed 216 x 303 mm
Raster:   2480 x 3508 px at 300 DPI, with bleed 2551 x 3579 px

@page {
  size: A4;
  margin: 20mm 15mm;
  bleed: 3mm;
  marks: crop cross;
}
html {
  -webkit-print-color-adjust: exact;
  print-color-adjust: exact;
}
```

More:

```
node bin/print-calc.js --size letter --landscape --margin 0.75in --css
node bin/print-calc.js --size A5 --bleed 3mm --css --browser
node bin/print-calc.js --size 200x250 --margin 12mm --json
node bin/print-calc.js --convert 210 --from mm --to pt
node bin/print-calc.js --convert 2480 --from dpx --to mm --dpi 300
```

Exit code 1 on invalid input.

## Homebrew

```sh
brew install blureshot/tap/css-paged-media-print-calc
print-calc --help
```

## Docker

Public image (`node:20-alpine`, runs as a non-root user):

```sh
docker run --rm ghcr.io/blureshot/css-paged-media-print-calc --size A4 --margin "20mm 15mm" --bleed 3mm
docker run --rm ghcr.io/blureshot/css-paged-media-print-calc --size letter --landscape --margin 0.75in --css --browser
```

## Library

```js
const p = require('./src/print.js');
p.layout({ size: 'A4', margin: '20mm 15mm', bleed: '3mm', dpi: 300 });
// trim, content, media (with bleed), pt, cssPx, pixels, pixelsBleed
p.cssPage({ size: 'letter', orientation: 'landscape', margin: '0.75in', mode: 'browser' }).css;
p.convert(1, 'in', 'dpx', 300); // 300
```

In the browser the same module is available as `window.PrintCalc`.

## Tests

```
node --test test/*.test.js
```

Rendering HTML templates to PDF from your own app? [PDFGeny](https://pdfgeny.com/?utm_source=github&utm_campaign=css-paged-media-calc) does that through an API.

## License

MIT
