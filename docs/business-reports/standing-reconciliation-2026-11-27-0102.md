# Standing settlement patrol — 2026-11-27 01:02 (office clock)

**Verdict: CLEAR (no cash/position mismatch detected; labeling inconsistency noted).**

| Check | Result |
|---|---|
| NAV = cash + signed position value | 933,411.2827 + (−281.4139) = 933,129.8688 IDR ✓ |
| Cash vs ledger bridge | NOT RECONSTRUCTABLE from snapshot (no opening-cash/cash-ledger fields); NOT ASSERTED. |
| Positions priced | 2 positions priced: AAPL buy 142,113.8151 IDR unreal +1,266.4356; GLD sell signed −142,395.2290 IDR unreal +2,521.1388. |
| Orders vs fills | 28 orders / 28 fills, 1:1 by count/orderId. |
| PnL and fees | Realised −63,738.2250 IDR; fees 6,919.4806 IDR; unrealised +3,787.5744 IDR. |
| Drawdown vs peak | 6.687% (0.066870); peak/day-loss fields NOT RECONSTRUCTABLE/NOT ASSERTED. |

**Capital bridge:** 1,000,000 + realised (−63,738.225) − fees (6,919.4806) + unrealised (+3,787.5744) = NAV 933,129.8688 IDR. Gap +4,068.99 = unrealised (+3,787.57) − signed pos value (−281.41) = +4,068.99; **unconfirmed**.

**Labeling:** All 28 fills label currency "USD" while prices are IDR — labeling inconsistency only; amounts reconcile.

**Baseline comparison (gen 1795712530099):** NAV 933,129.8688, cash 933,411.2827, net −281.4139, gross 284,509.0441 (30.49% NAV), leverage 0.3049x, drawdown 6.687%, realised −63,738.225, fees 6,919.4806, tradesToday 0, killSwitch false. No diff field in snapshot; no material change asserted vs verified baseline.

**Limits:** 20% NAV one instrument, 100% NAV whole book, 2x leverage, 25% drawdown, 5% day loss, 6 positions, 20 trades/day, 20% NAV one order. Current gross 30.49% NAV, leverage 0.3049x, 2 positions, 0 tradesToday — within limits.

**Next actions:** Monitor fill currency labeling cleanup (non-blocking); confirm peak/day-loss/opening-cash ledger fields if ledger source becomes available.

**Boundaries:** live trading OFF, real capital OFF, external publishing OFF.