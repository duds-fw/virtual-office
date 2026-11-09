# Standing Reconciliation — 2026-11-10 05:55 WIB (Asia/Jakarta)

Simulated paper book only: no live trading, no real capital, no custody or counterparty exposure. Every figure below is taken verbatim from `/home/stocks/state/business-snapshot.json` (snapshot `date` 2026-11-10, `generatedAt` 1794264937330 ms = 2026-11-10 05:55:37 WIB).

## 1. Cash and settlement position

| Item | Value as recorded | Snapshot field |
|---|---|---|
| Cash | 662,156.0487484315 | `account.cash` |
| NAV | 941,803.9666619535 | `account.nav` |
| Gross exposure | 566,951.5173264162 | `account.gross` |
| Net exposure | 279,647.917913522 | `account.net` |
| Leverage | 0.6019846352270833 | `account.leverage` |
| Realised P&L | -23,689.53655960046 | `account.realizedPnl` |
| Fees paid | 3,558.5232284045846 | `account.feesPaid` |
| Drawdown | 0.058196033338046516 | `account.drawdownPct` |
| Open positions | 4 | `account.openPositions` |
| Orders recorded | 15, every one `status: "filled"` | `orders[]` |
| Unsettled / open orders | 0 (no order has a status other than `filled`) | `orders[]` |
| Initial capital | 1,000,000 IDR | `capital.amount` |
| Settlement / custody balance | not recorded in the snapshot | — |

## 2. Position reconciliation

| Symbol | Side | Units | Average cost / entry price | Last marked price (IDR) | Market value (IDR) | Unrealised P&L (IDR) |
|---|---|---|---|---|---|---|
| XOM | buy | 0.045813480147741524 | not recorded in the snapshot | 3,002,247 | 137,543.38333311654 | -17,840.14046937818 |
| NVDA | buy | 0.042757690342175206 | not recorded in the snapshot | 3,378,183.9999999995 | 144,443.34539089078 | -13,326.406236002314 |
| GLD | sell | 0.021305066894913596 | not recorded in the snapshot | 6,742,612 | 143,651.79970644714 | 218.5731553389657 |
| AAPL | buy | 0.022803830513232964 | not recorded in the snapshot | 6,196,897 | 141,312.9888959618 | 0 |

For each position `valueIdr = units x priceIdr` holds at the recorded precision (checked for all four rows). The short GLD row stores its market value as a positive magnitude, so the signed net is longs minus that magnitude.

Reconciliation to the stated NAV — cash + net signed position value:

    662,156.0487484315 (cash) + 137,543.38333311654 (XOM long) + 144,443.34539089078 (NVDA long)
    + 141,312.9888959618 (AAPL long) - 143,651.79970644714 (GLD short)
    = 941,803.9666619535  == account.nav (exact to the recorded precision)

So yes: cash plus the marked position values reconciles exactly to the stated NAV once the short leg is signed. Second, independent reconciliation of the same NAV from capital and P&L:

    1,000,000 (capital) - 23,689.53655960046 (realised P&L)
    - 30,947.973550041528 (sum of the four unrealised P&L figures) - 3,558.5232284045846 (fees paid)
    = 941,803.9666619535  == account.nav

Third, gross and leverage are internally consistent:

    gross = sum of |valueIdr| = 566,951.51732641626  == account.gross 566,951.5173264162
    leverage = gross / nav = 566,951.5173264162 / 941,803.9666619535 = 0.6019846352270833 == account.leverage

Position units also tie back to the recorded fills: XOM = 0.04414084696868619 + 0.0016726331790553328; NVDA = 0.04038982405632569 + 0.002367866285849514; GLD = 0.021305066894913596 + 0.022463584780088076 + 0.02323169822611302 - 0.022463584780088076 - 0.02323169822611302 = 0.021305066894913596 short; AAPL = 0.022803830513232964; IWM and XLE net to zero and are absent from `positions[]`.

## 3. Cash movements

No prior `standing-reconciliation-*.md` file exists, so every order/fill the snapshot records is listed below; the newest is the only one on the report date.

| Filled at (WIB) | Fill / order id | Side | Symbol | Units | Price (IDR) | Notional (IDR) | Fee | Settlement state |
|---|---|---|---|---|---|---|---|---|
| 2026-11-10 05:04 | fil_mw9t6cic002 / ord_mw9t6cic001 | buy | AAPL | 0.022803830513232964 | 6,196,897 | 141,312.9888959618 | not recorded in the snapshot | not recorded in the snapshot |
| 2026-11-07 11:25 | fil_mw5whdjb016 / ord_mw5whdjb015 | sell | IWM | 0.028654500576201256 | 4,953,427 | 141,937.97682567086 | not recorded in the snapshot | not recorded in the snapshot |
| 2026-11-07 11:25 | fil_mw5whdin014 / ord_mw5whdin013 | sell | XLE | 0.12493583702277021 | 1,115,322 | 139,343.6876199101 | not recorded in the snapshot | not recorded in the snapshot |
| 2026-11-06 10:45 | fil_mw4fm4yh012 / ord_mw4fm4yh011 | buy | IWM | 0.028654500576201256 | 4,896,337.62 | 140,302.1091535659 | not recorded in the snapshot | not recorded in the snapshot |
| 2026-11-06 10:45 | fil_mw4fm4wv010 / ord_mw4fm4wv009 | buy | NVDA | 0.002367866285849514 | 3,281,330.4 | 7,769.7516268930995 | not recorded in the snapshot | not recorded in the snapshot |
| 2026-11-05 10:05 | fil_mw2yqwl6008 / ord_mw2yqwl6007 | sell | GLD | 0.021305066894913596 | 6,752,871.21 | 143,870.3728617861 | not recorded in the snapshot | not recorded in the snapshot |
| 2026-11-05 10:05 | fil_mw2yqwkb006 / ord_mw2yqwkb005 | buy | GLD | 0.022463584780088076 | 6,752,871.21 | 151,693.69493485094 | not recorded in the snapshot | not recorded in the snapshot |
| 2026-11-05 10:05 | fil_mw2yqwjq004 / ord_mw2yqwjq003 | buy | XLE | 0.006892797964122843 | 1,151,554.08 | 7,937.429618201354 | not recorded in the snapshot | not recorded in the snapshot |
| 2026-11-04 09:31 | fil_mw1i3kdg002 / ord_mw1i3kdg001 | buy | XOM | 0.0016726331790553328 | 3,218,592.02 | 5,383.523802494726 | not recorded in the snapshot | not recorded in the snapshot |
| 2026-11-03 15:02 | fil_mw0ehexn004 / ord_mw0ehexn003 | sell | GLD | 0.022463584780088076 | 6,558,884.399999999 | 147,336.0557821971 | not recorded in the snapshot | not recorded in the snapshot |
| 2026-11-03 15:02 | fil_mw0eheuq002 / ord_mw0eheuq001 | buy | GLD | 0.02323169822611302 | 6,558,884.399999999 | 152,374.02308076035 | not recorded in the snapshot | not recorded in the snapshot |
| 2026-11-02 02:14 | fil_mvy7m2pa008 / ord_mvy7m2pa007 | buy | NVDA | 0.04038982405632569 | 3,713,806.7199999997 | 150,000 | not recorded in the snapshot | not recorded in the snapshot |
| 2026-11-02 02:14 | fil_mvy7m2nz006 / ord_mvy7m2nz005 | sell | GLD | 0.02323169822611302 | 6,456,695.4399999995 | 150,000 | not recorded in the snapshot | not recorded in the snapshot |
| 2026-11-02 02:14 | fil_mvy7m2mj004 / ord_mvy7m2mj003 | buy | XOM | 0.04414084696868619 | 3,398,213 | 150,000 | not recorded in the snapshot | not recorded in the snapshot |
| 2026-11-02 02:14 | fil_mvy7m2kv002 / ord_mvy7m2kv001 | buy | XLE | 0.11804303905864737 | 1,270,722.96 | 150,000 | not recorded in the snapshot | not recorded in the snapshot |

The file records order `status` (`filled`) and risk-approval counters only; it has no settlement, clearing or custody field, so settlement state is not recorded in the snapshot and is not inferred here. Fill-level fees are not recorded either — only the account-level `feesPaid` total of 3,558.5232284045846.

## 4. Mismatches

No cash or position mismatch is evidenced by the snapshot. Checks run and results:

1. Cash + signed position value vs NAV: 662,156.0487484315 + 279,647.917913522 = 941,803.9666619535 = `account.nav` — reconciles.
2. Capital + realised + unrealised - fees vs NAV: 1,000,000 - 23,689.53655960046 - 30,947.973550041528 - 3,558.5232284045846 = 941,803.9666619535 — reconciles.
3. Sum of |valueIdr| vs `account.gross`: 566,951.51732641626 vs 566,951.5173264162 — reconciles.
4. gross / nav vs `account.leverage`: 0.6019846352270833 — reconciles.
5. Position units vs the recorded fills for every symbol — reconciles (shown in section 2).

One presentation note, not a mismatch: adding cash to the four `valueIdr` figures as stored gives 1,229,107.5660748477, because the snapshot stores the short GLD market value as a positive magnitude. Signing that single row (143,651.79970644714) restores the NAV exactly, and `account.gross` is likewise the sum of absolute values while `account.net` is the signed figure, so the file's own fields confirm this treatment.
