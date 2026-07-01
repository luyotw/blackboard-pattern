# JSON Formatter Mini

Single-page, static JSON utility for formatting and minifying JSON entirely in the browser.

## Files

- `index.html` — minimal two-panel UI for input/output and action buttons
- `styles.css` — responsive styling
- `app.js` — parse/format/minify/copy/clear behavior
- `test.js` — dependency-free Node checks for core logic

## Controls

- `Format` — parse input JSON and output pretty JSON with two-space indentation
- `Minify` — parse input JSON and output minified JSON
- `Clear` — clear both input and output and reset status
- `Copy output` — copy output text using Clipboard API when available; use fallback copy when needed

## Local run

Open `index.html` directly in a browser, or serve it locally:

```bash
cd web/json-formatter-mini
python3 -m http.server 4173
```

Then open: `http://127.0.0.1:4173/`

## Verification

Run:

```bash
node web/json-formatter-mini/test.js
```
