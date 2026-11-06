# Standing Reconciliation — 2026-11-06 17:45

Source snapshot: `/home/stocks/state/business-snapshot.json` (date 2026-11-06, generatedAt 1793958294877)
Account currency: IDR. Capital (initial): 1,000,000.

## Account summary

| Metric | Reported |
|---|---|
| NAV | 935,051.250635545 |
| Cash | 523,032.5625054954 |
| Gross exposure | 701,116.8904518448 |
| Net exposure | 412,018.6881300496 |
| Leverage (gross/NAV) | 0.7498165367676933 |
| Realized PnL | -6,731.662233414183 |
| Fees paid | 2,713.3339217214993 |
| Drawdown % | 6.4948749364455% |
| Open positions | 5 |
| Trades today | 2 |

## Reconciliation checks

1. **Cash + net exposure = NAV** — PASS (exact)
   - 523,032.5625054954 + 412,018.6881300496 = 935,051.2506355450
   - Equals reported NAV 935,051.250635545 (difference 0.000000000).

2. **Gross exposure = sum |position valueIdr|** — PASS
   - 139,127.60734170413 + 136,835.96364211122 + 140,302.1091535659 + 144,549.10116089752 + 140,302.1091535659 = 701,116.89045184467
   - Reported gross 701,116.8904518448 (rounding 1.3e-10).

3. **Net exposure = sum signed position valueIdr** — PASS
   - Longs (XLE, XOM, NVDA, IWM) 556,567.78929094715 minus GLD short 144,549.10116089752 = 412,018.68813004963
   - Reported net 412,018.6881300496 and account.net match.

4. **NAV = capital + realized PnL + unrealized PnL − fees** — PASS
   - Unrealized PnL total = -55,503.75320931934
   - 1,000,000 − 6,731.662233414183 − 55,503.75320931934 − 2,713.333921721499 = 935,051.2506355450
   - Equals reported NAV.

5. **openPositions count vs positions array** — PASS (5 = 5).

6. **Leverage = gross / NAV** — PASS (701,116.8904518448 / 935,051.250635545 = 0.7498165367676933).

7. **Drawdown % = (capital − NAV) / capital** — PASS (64,948.749364455 / 1,000,000 = 0.064948749364455).

## Position detail (signed exposure)

| Symbol | Market | Side | valueIdr | Signed exposure (IDR) | Unrealized PnL (IDR) |
|---|---|---|---|---|---|
| XLE | etfs | buy | 139,127.60734170413 | +139,127.60734170413 | -18,809.82227649724 |
| XOM | equities | buy | 136,835.96364211122 | +136,835.96364211122 | -18,547.56016038349 |
| NVDA | equities | buy | 140,302.1091535659 | +140,302.1091535659 | -17,467.6424733272 |
| GLD | etfs | sell | 144,549.10116089752 | -144,549.10116089752 | -678.7282991114113 |
| IWM | etfs | buy | 140,302.1091535659 | +140,302.1091535659 | 0.0 |

Net exposure: +412,018.6881300496 | Gross exposure: 701,116.89045184467 | Total unrealized PnL: -55,503.75320931934

## Orders / fills

- Orders recorded: 12 (all status `filled`).
- Fills recorded: 12 (1:1 with orders).
- Risk kill switch: false. Risk limits not breached on any captured approval (warnings: none across all orders).
- Max drawdown limit 25.0% vs current 6.49% — within limit. Max leverage limit 2.0 vs current 0.75 — within limit. Max open positions 6 vs current 5 — within limit. Max daily trades 20 vs 2 today — within limit.

## Verdict

Reconciled. Cash (523,032.56) + net exposure (412,018.69) = NAV (935,051.25) exactly within floating-point precision. All derived accounting identities (gross, net, leverage, drawdown, NAV roll-forward through realized/unrealized/fees) hold. No discrepancy detected; no adjustment required.

Position-level unrealized losses of -55,503.75 IDR drive the drawdown; realized PnL -6,731.66 and fees -2,713.33 account for the remainder. Five long positions (XLE, XOM, NVDA, IWM) offset one GLD short; gross exposure is 0.75x NAV, net exposure 0.44x NAV.
