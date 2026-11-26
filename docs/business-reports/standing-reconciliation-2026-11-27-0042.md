# Standing settlement patrol — 2026-11-27 00:42 (office clock)
**Verdict: CLEAR — no cash/position mismatch; reconcilable with noted labeling/data gaps.**

| Check | Result |
|---|---|
| Baseline | gen 1795711329965, 28 orders/28 fills 1:1, 2 positions, NAV 933,129.8688 IDR, cash 933,411.2827, net −281.4139, gross 284,509.0441 (30.49% NAV), leverage 0.3049x, drawdown 6.687%, realised −63,738.225, fees 6,919.4806, tradesToday 0, killSwitch false |
| NAV identity | cash 933,411.2827 + signed pos value (AAPL buy 142,113.8151 + GLD sell −142,395.2290 = −281.4139) = 933,129.8688 = NAV ✓ |
| Cash/ledger bridge | opening-cash/cash-ledger/peak/day-loss fields absent in snapshot — **NOT RECONSTRUCTABLE / NOT ASSERTED** |
| Capital bridge | 1,000,000 + realised −63,738.225 − fees 6,919.4806 + unrealised +3,787.5744 = NAV 933,129.8688 ✓ |
| Gap note | +4,068.99 gap = unrealised (+3,787.57) − signed pos value (−281.41) = +4,068.99; **unconfirmed** |
| Positions priced | AAPL buy 0.02179094 @ 6,521,692.78 = 142,113.8151, unreal +1,266.4356; GLD sell 0.02370978 @ 6,005,760.45 = 142,395.2290, unreal +2,521.1388 ✓ |
| Orders vs fills | 28 orders / 28 fills, 1:1 by count; no orphan/missing fill detected in snapshot ✓ |
| PnL/fees | realised −63,738.225 IDR, fees 6,919.4806 IDR, unrealised +3,787.5744 IDR; drawdown 6.687% vs peak — within 25% limit |
| Currency labels | All 28 fills label currency "USD" while prices/notionals are IDR — **labeling inconsistency only, amounts reconcile** |
| Change state | No diff field in snapshot; change vs prior patrol **not asserted from snapshot alone** |

**Next actions:** (1) Add opening-cash/cash-ledger/peak/day-loss fields to snapshot for full ledger bridge. (2) Correct fill currency label USD→IDR or document convention. (3) Investigate unconfirmed +4,068.99 unrealised-vs-signed-position-value gap before relying on it.

**Limits:** 20% NAV one instrument; 100% NAV whole book; 2x leverage; 25% drawdown; 5% day loss; 6 positions; 20 trades/day; 20% NAV one order. Current: gross 30.49% NAV, leverage 0.3049x, 2 positions, 0 tradesToday — within limits.

**Boundaries:** live trading OFF, real capital OFF, external publishing OFF.