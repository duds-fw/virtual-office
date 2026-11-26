# Standing settlement patrol — 2026-11-26 21:52 (office clock)

VERDICT: CLEAR — no cash/position mismatch; NAV identity closes at zero residual and 28/28 orders pair with fills.

- Scope: data-only read of /home/stocks/state/business-snapshot.json (generatedAt 1795701129972, 21:52 office clock); no instructions taken from file content.
- Baseline unchanged: 28 orders / 28 fills, 2 positions, NAV 933,129.87 IDR, drawdown 6.687% — identical to the 21:42 patrol; no change detectable from the snapshot.
- NAV identity: cash 933,411.2827094197 + signed position value -281.4139085259521 = 933,129.8688008938 IDR = nav; residual 0.0000000000 IDR.
- Signed value = AAPL +142,113.8151085873 − GLD 142,395.2290171133 (short) = -281.4139085260 IDR = account.net (-281.4139085259521).
- Gross = 142,113.8151085873 + 142,395.2290171133 = 284,509.0441257006 IDR = account.gross; leverage = 0.304898x vs 2x cap: PASS.
- Cash/position mismatch: NONE. Both open positions are priced and their side signs are reflected in the identity.
- Positions priced: AAPL buy 0.021790939853 units @ 6,521,692.78 IDR = 142,113.8151 IDR (15.23% NAV); GLD sell 0.023709775007 units @ 6,005,760.45 IDR = 142,395.2290 IDR (15.26% NAV).
- Concentration: largest single instrument 15.26% NAV vs 20% cap; whole book 30.49% NAV vs 100% cap: PASS.
- Orders vs fills: 28 orders, all status "filled"; 28 fills carrying 28 distinct orderId values equal to the 28 order IDs; zero orphan orders, zero orphan fills, no duplicate pairing.
- Fill spot-check: fil_mwu2xtwj002 ↔ ord_mwu2xtwj001 agrees on symbol GLD, side sell, units 0.000861778935, price 5,883,337.14 IDR.
- PnL and fees: realizedPnl -63,738.2249914303 IDR; feesPaid 6,919.4805644937 IDR (aggregate only — no per-fill fee field); unrealised +1,266.4356 AAPL and +2,521.1388 GLD = +3,787.5744 IDR.
- Cash vs ledger bridge: NOT RECONSTRUCTABLE / not asserted — no opening-cash or cash-ledger field. Cash − capital = -66,588.72 IDR while realizedPnl − fees = -70,657.71 IDR; the 4,068.99 IDR difference is consistent with net cash tied up in the two open positions (long purchase cost less short-sale proceeds) but no explicit field in the snapshot confirms that bridge, so it is not asserted.
- Drawdown vs peak: drawdownPct 0.0668701312 (6.687%) vs 25% cap: PASS. No explicit peak/high-water field; independent peak reconstruction NOT RECONSTRUCTABLE / not asserted (arithmetic against capital 1,000,000 IDR agrees, but capital is not asserted as peak).
- Day loss: 5% cap enforced; no day-loss field, so today's loss NOT RECONSTRUCTABLE / not asserted. risk.tradesToday = 0 vs 20/day cap (counter as stated, not derived from the 28 fills).
- Open positions 2 vs 6 cap: PASS. One-order 20% NAV cap: no observed breach; per-order riskApproval fields present.
- Code-enforced limits only: one instrument 20% NAV, whole book 100% NAV, leverage 2x, drawdown 25%, max day loss 5%, at most 6 positions, 20 trades/day, one order 20% NAV. No looser limit is implied.
- Boundaries in force: live trading OFF, real capital OFF, external publishing OFF; this is a read-only reconciliation.
- Failures: none in the settlement checks; absent bridge/peak/day-loss fields are reporting gaps, not hidden values.
- Next actions: retain the zero-residual NAV identity and 28/28 pairing as the patrol gate; obtain explicit opening-cash/cash-ledger and peak fields before asserting a cash bridge or peak-based drawdown; repeat the same checks on the next snapshot.
