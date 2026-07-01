# CSS Clamp Calculator

Static web tool for calculating fluid typography clamp expressions.

## Files

- `index.html` – tool UI
- `styles.css` – responsive styles
- `app.js` – parser, validator, calculator, copy/reset behavior
- `test.js` – Node-based checks for formula, validation, defaults reset, and copy fallback logic

## Usage

Open the page directly from the folder (or any static server):

```bash
cd web/css-clamp-calculator
python3 -m http.server 4173
```

Then visit `http://localhost:4173`.

## Verification

Run:

```bash
node web/css-clamp-calculator/test.js
```

Expected output:

- All checks pass and command exits with code `0`.
