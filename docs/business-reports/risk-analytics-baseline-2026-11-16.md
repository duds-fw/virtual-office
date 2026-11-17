# Risk analytics baseline — portfolio VaR and correlation matrix (2026-11-16)

Spec for project `proj_u34xlh` (ac1, ac2, ac6). No code changes in this task.

## Placement

Add two pure functions to `risk-engine.js` and export them alongside `checkOrder`/`submitOrder`. They read only their arguments; they do not touch state, config, or the market feed.

- `portfolioVaR(positions, series, { nav, confidence = 0.95, horizonDays = 1 } = {}) -> number`
- `correlationMatrix(seriesBySymbol, { window } = {}) -> { symbols: string[], matrix: number[][] }`
- `checkPortfolioVaR(positions, series, { nav, limitPct } = {}) -> { allowed: boolean, code: string | null, varIdr: number, varPct: number }`

## Inputs and outputs

**portfolioVaR** — historical-simulation VaR over a position set.
- `positions`: `Array<{ symbol, units, side }>` (`side` `buy`/`sell`).
- `series`: `{ [symbol]: Array<{ t, c }> | number[] }`, aligned by date, oldest→newest.
- `nav`: NAV in IDR; derived from last prices × units when omitted.
- Returns VaR in IDR as a positive loss at `confidence` over `horizonDays` (sqrt-time scaling). Empty positions → `0`; insufficient history → `0`.

**correlationMatrix** — Pearson correlation of daily returns.
- `seriesBySymbol`: `{ [symbol]: number[] }` (closes; bars accepted, closes extracted).
- `window`: optional tail length in return observations.
- Returns symbols in input order and an `n×n` matrix with unit diagonal, entries in `[-1, 1]`; pairs with fewer than 2 overlapping returns → `0`.

## Module boundary in risk-engine.js

`risk-engine.js` gains `require('./market-data')` only inside the two analytics functions (lazy, so the kill switch and order path stay free of market I/O). `checkOrder(intent, { account, series })` gains an optional `series` argument. When present, after the existing rules it calls `checkPortfolioVaR` on the post-trade book (existing positions plus the intent) and, on failure, pushes:

`{ rule: 'portfolio_var', severity: 'violation', code: 'PORTFOLIO_VAR_EXCEEDED', value, limit }`

`allowed` becomes false. When `series` is omitted the rule is skipped, preserving current behaviour. Config addition (owner-facing, in `business-config.js` `RISK`): `maxPortfolioVaRPct` (proposed `0.05`).

## Unit-test cases (ac1, ac2, ac6)

ac1 — VaR exists and is numeric:
- T1 `portfolioVaR([], series) === 0`.
- T2 one position with seeded closes returns a finite number `> 0`.
- T3 fixed inputs reproduce a value within `1e-9`.

ac2 — correlation matrix from price series:
- T4 perfectly correlated series → off-diagonal `1`.
- T5 diagonal is `1`; single-pair short series → off-diagonal `0`.
- T6 `window` restricts observations; matrix is `n×n`.

ac6 — risk engine error code on breach:
- T7 `checkOrder(intent, { series })` with a book whose VaR exceeds `maxPortfolioVaRPct` → `allowed === false`, violations contains `rule === 'portfolio_var'` and `code === 'PORTFOLIO_VAR_EXCEEDED'`.
- T8 same inputs under the limit → no `portfolio_var` violation.
- T9 omitting `series` → rule skipped, verdict unchanged from today.