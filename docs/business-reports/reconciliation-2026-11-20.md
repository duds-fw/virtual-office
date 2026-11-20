# Book Reconciliation — 2026-11-20

Source of evidence: `/home/stocks/state/business-snapshot.json` only
(`"date": "2026-11-20"`, `generatedAt: 1795136230697`). All monetary values are IDR.

## 1. Position as recorded

| Item | Value |
| --- | --- |
| Capital | 1,000,000 |
| Cash | 793,349.0485314722 |
| Open positions | 1 |
| Position | AAPL buy, 0.02179093985297899 units @ mark 6,433,622.3 |
| Market value (gross) | 140,194.67657608434 |
| Net exposure | 140,194.67657608434 (no short positions) |
| Net asset value (`account.nav`) | 933,543.7251075566 |
| Realised P&L | -59,725.28317502786 |
| Unrealised P&L (AAPL) | -652.7029318692911 |
| Fees paid | 6,078.288785546568 |
| Leverage | 0.15017472969456472 |
| Drawdown | 6.645627489244345% |

## 2. Order → fill completeness

- Orders: **24**, every one with `status: "filled"`.
- Fills: **24**.
- Every order ID maps to exactly one fill `orderId`; all 24 fills are accounted for and there are **no orphan orders and no orphan fills**.
- For all 24 pairs the fill agrees with the order on symbol, side, units and `priceIdr` (e.g. `ord_mwn41qbt001` ↔ `fil_mwn41qbt002`: IWM sell 0.028487483323457154 @ 4,930,770.48 in both).

| Order ID | Fill ID | Symbol / side | Units | Price IDR | Match |
| --- | --- | --- | --- | --- | --- |
| ord_mwn41qbt001 | fil_mwn41qbt002 | IWM sell | 0.028487483323457154 | 4930770.48 | yes |
| ord_mwlnh9en003 | fil_mwlnh9en004 | IWM buy | 0.028487483323457154 | 4915812.55 | yes |
| ord_mwk6t684001 | fil_mwk6t684002 | XOM sell | 0.04523739329330378 | 3046879.33 | yes |
| ord_mwg5m68m001 | fil_mwg5m68m002 | XOM buy | 0.04523739329330378 | 3112414.5500000003 | yes |
| ord_mwe95qfj003 | fil_mwe95qfj004 | GLD buy | 0.021305066894913596 | 6636964.75 | yes |
| ord_mwe95qen001 | fil_mwe95qen002 | NVDA sell | 0.042757690342175206 | 3157542.75 | yes |
| ord_mwd8hwod005 | fil_mwd8hwod006 | AAPL buy | 0.02179093985297899 | 6463575.25 | yes |
| ord_mwd8hwme003 | fil_mwd8hwme004 | AAPL sell | 0.022803830513232964 | 6463575.25 | yes |
| ord_mwbrmhnn001 | fil_mwbrmhnn002 | XOM sell | 0.045813480147741524 | 2970657.14 | yes |
| ord_mw9t6cic001 | fil_mw9t6cic002 | AAPL buy | 0.022803830513232964 | 6196897 | yes |
| ord_mw5whdjb015 | fil_mw5whdjb016 | IWM sell | 0.028654500576201256 | 4953427 | yes |
| ord_mw5whdin013 | fil_mw5whdin014 | XLE sell | 0.12493583702277021 | 1115322 | yes |
| ord_mw4fm4yh011 | fil_mw4fm4yh012 | IWM buy | 0.028654500576201256 | 4896337.62 | yes |
| ord_mw4fm4wv009 | fil_mw4fm4wv010 | NVDA buy | 0.002367866285849514 | 3281330.4 | yes |
| ord_mw2yqwl6007 | fil_mw2yqwl6008 | GLD sell | 0.021305066894913596 | 6752871.21 | yes |
| ord_mw2yqwkb005 | fil_mw2yqwkb006 | GLD buy | 0.022463584780088076 | 6752871.21 | yes |
| ord_mw2yqwjq003 | fil_mw2yqwjq004 | XLE buy | 0.006892797964122843 | 1151554.08 | yes |
| ord_mw1i3kdg001 | fil_mw1i3kdg002 | XOM buy | 0.0016726331790553328 | 3218592.02 | yes |
| ord_mw0ehexn003 | fil_mw0ehexn004 | GLD sell | 0.022463584780088076 | 6558884.399999999 | yes |
| ord_mw0eheuq001 | fil_mw0eheuq002 | GLD buy | 0.02323169822611302 | 6558884.399999999 | yes |
| ord_mvy7m2pa007 | fil_mvy7m2pa008 | NVDA buy | 0.04038982405632569 | 3713806.7199999997 | yes |
| ord_mvy7m2nz005 | fil_mvy7m2nz006 | GLD sell | 0.02323169822611302 | 6456695.4399999995 | yes |
| ord_mvy7m2mj003 | fil_mvy7m2mj004 | XOM buy | 0.04414084696868619 | 3398213 | yes |
| ord_mvy7m2kv001 | fil_mvy7m2kv002 | XLE buy | 0.11804303905864737 | 1270722.96 | yes |

## 3. Reconciliation checks (computed vs reported)

| # | Identity | Computed | Reported | Residual |
| --- | --- | --- | --- | --- |
| 1 | NAV = cash + gross | 793349.0485314722 + 140194.67657608434 = **933543.72510755654** | 933543.7251075566 | 6e-14 |
| 2 | Market value = units × mark | 0.02179093985297899 × 6433622.3 = **140194.67657608434** | 140194.67657608434 | 0 |
| 3 | Unrealised P&L = units × (mark − entry 6463575.25) | 0.02179093985297899 × (−29952.95) = **−652.7029318692911** | −652.7029318692911 | 0 |
| 4 | NAV = capital + realised + unrealised − fees | 1000000 − 59725.28317502786 − 652.7029318692911 − 6078.288785546568 = **933543.72510755628** | 933543.7251075566 | 3.2e-13 |
| 5 | Cash = capital + realised − open cost basis − fees | 1000000 − 59725.28317502786 − 140847.37950795362 − 6078.288785546568 = **793349.04853147195** | 793349.0485314722 | 2.5e-13 |
| 6 | Fees = 0.2% of total traded notional | 0.002 × 3039144.392773284 = **6078.288785546568** | 6078.288785546568 | 0 |
| 7 | Realised P&L from fills | Σsells 1419285.8650451513 − Σbuys 1619858.5277281328 + open cost 140847.37950795362 = **−59725.28317502789** | −59,725.28317502786 | 3e-14 |

Where the open cost basis (140,847.37950795362) is `ord_mwd8hwod005` / `fil_mwd8hwod006`: 0.02179093985297899 AAPL bought at 6,463,575.25 — the same units as the single open position.

Net units per symbol from all 24 fills reconcile to the position list: IWM 0, XOM 0, GLD 0, NVDA 0, XLE 0, AAPL **+0.02179093985297899** — exactly the one open AAPL long, consistent with `openPositions: 1`.

## 4. Findings

**No numeric discrepancy was found.** Every reconciliation identity in section 3 holds to floating-point precision; the largest residual is 3.2e-13 IDR (check 4), i.e. zero for accounting purposes. Cash, market value and NAV agree with each other; fees are exactly 0.2% of the 3,039,144.392773284 IDR of gross notional traded; realised and unrealised P&L tie to the fills and to the single open position; and all 24 filled orders have exactly one matching fill with identical symbol, side, units and price.

Non-numeric observation only (no amount to reconcile): fill records carry `currency: "USD"` while `capital.currency` is `"IDR"` and every monetary field is suffixed `Idr`. The arithmetic above is unaffected because all fields are treated as the same unit.
