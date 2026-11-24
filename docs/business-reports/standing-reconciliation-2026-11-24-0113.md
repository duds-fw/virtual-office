# Standing settlement patrol — 2026-11-24 01:13

**Scope.** Single-source reconciliation of `/home/stocks/state/business-snapshot.json` (date 2026-11-24, generatedAt 1795482729736). No other file, venue or live price was consulted. The book is simulated capital: starting capital IDR 1,000,000. All figures below are IDR.

## Headline figures

| Item | Value (IDR) |
|---|---|
| NAV | 929,954.2645222113 |
| Cash | 928,351.2869664844 |
| Gross position value | 271,052.8137528617 |
| Net position value (shorts netted) | +1,602.9775557269168 |
| Open positions | 2 |
| Realised P&L | −63,738.22499143033 |
| Fees paid | 6,909.340292463753 |

## Check 1 — cash against the ledger

Ledger identity: cash = starting capital + realised P&L − fees paid + net entry cash flow of the two open positions. Entry cash flow from the matching fills: AAPL long (fil_mwd8hwod006) −140,847.37950795362; GLD short (fil_mwokutrj006) +139,846.23175833176; net −1,001.14774962186.

1,000,000 − 63,738.22499143033 − 6,909.340292463753 − 1,001.14774962186 = **928,351.2869664841**, against reported cash **928,351.2869664844** — residual 0.0000000003 IDR. Cross-check: NAV − net = 929,954.2645222113 − 1,602.9775557269168 = 928,351.2869664844, exact.

## Check 2 — NAV against cash plus net position value

Cash 928,351.2869664844 + net 1,602.9775557269168 = **929,954.2645222113**, identical to reported NAV (difference 0). Position detail: 136,327.8956542943 (AAPL long) + 134,724.91809856737 (GLD short) = 271,052.8137528617 gross, matching reported gross; long − short = 1,602.97755572693 against reported net 1,602.9775557269168, residual 0.00000000001. Unrealised P&L −4,519.483853659347 + 5,121.313659764395 = +601.829806105048; capital + realised + unrealised − fees = 929,954.2645222110 against NAV 929,954.2645222113, residual 0.0000000003. Open-position count 2 matches `account.openPositions`.

## Check 3 — filled orders and fills

27 orders, all with status `filled`; 27 fills; 27 distinct `orderId` references. Each filled order has exactly one fill agreeing on symbol, side, units and price; no fill points at an unknown order, no order lacks a fill, no duplicates. Latest pair: ord_mwq1q9c9009 / fil_mwq1q9c9010, IWM sell 0.02898414701193864 @ 4,686,468.430000001. Fill `currency` labels read "USD" while every amount is IDR-denominated — a labelling quirk, not a figure discrepancy; IDR amounts were used throughout.

## Finding

**No mismatch: cash, NAV and all 27 filled-order/fill pairs reconcile. Residuals are ≤0.0000000003 IDR floating-point tails, far below one rupiah, and are not settlement breaks.**
