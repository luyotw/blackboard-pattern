# Token Budget Planner

Small static helper for estimating token usage in a single page (no backend).

## Files

- `index.html` — UI and layout
- `styles.css` — responsive styling
- `app.js` — calculation + status logic
- `test.js` — dependency-free Node syntax + logic checks

## Inputs

- Total token budget
- Prompt/context tokens
- Desired response tokens
- Reserve percentage

## Outputs

- Reserve tokens
- Used tokens
- Remaining tokens after reserve
- Usage percentage of work budget
- Status (`Safe`, `Warning`, `Critical`, `Validation error`)

## Input behavior

- Inputs are parsed as numeric values and must be non-negative.
- `reserve-percent` must be between `0` and `100`.
- Invalid input (including negative values and non-numeric text) is shown as a validation error.

## Local run

Open `index.html` directly in a browser, or run a lightweight static server:

```bash
cd web/token-budget-planner
python3 -m http.server 4173
```

Then open `http://127.0.0.1:4173/`.

## Formulas

- `reserve = totalBudget × (reservePercent / 100)`
- `used = promptTokens + desiredResponseTokens`
- `remaining = totalBudget - reserve - used`
- `usagePercent = (used / (totalBudget - reserve)) × 100`

## Verification

Run Node checks with:

```bash
node web/token-budget-planner/app.js
node web/token-budget-planner/test.js
```
