# Standing settlement patrol — 2026-11-26 20:12 (office clock)

VERDICT: CLEAN — no cash/position mismatch; all bridges close to zero residual.

- Scope: `/home/stocks/state/business-snapshot.json` only (date 2026-11-26, generatedAt 1795695129938), read as data. No shell, tests or git used.
- Baseline held: 28 orders, 28 fills, 2 positions, NAV 933,129.87 IDR, drawdown 6.687%; the 20:02 patrol was CLEAN with zero-residual bridges. Nothing changed in this snapshot.
- NAV bridge: 933,129.8688008938 IDR = cash 933,411.2827094197 + signed position value −281.4139085259 IDR. Residual 0.0000000000 IDR.
- Positions priced: AAPL long 0.021790939852979 units @ 6,521,692.78 IDR = +142,113.8151085873; GLD short 0.023709775007279 units @ 6,005,760.45 IDR = −142,395.2290171133. Gross 284,509.0441257006 = sum of absolute values; leverage 0.3048975857x = gross/NAV.
- Cash vs ledger bridge: capital 1,000,000 + realized −63,738.2249914303 − fees 6,919.4805644937 = 929,342.2944440760; open-mark adjustment = unrealised +3,787.5743568174 − signed position value (−281.4139085259) = +4,068.9882653433; total 933,411.2827094193 vs cash 933,411.2827094197 (residual ~0.0000000004 IDR).
- Orders vs fills: 28/28; every order has status `filled`; the 28 fills carry 28 distinct `orderId` values matching the 28 order ids. No orphan, duplicate or partially filled order.
- PnL and fees: realized −63,738.2249914303 IDR; unrealised +3,787.5743568174 IDR (AAPL +1,266.4356006337, GLD +2,521.1387561837); fees paid 6,919.4805644937 IDR. Capital + realized − fees + unrealised = 933,129.8688008934 vs NAV 933,129.8688008938 (residual ~0.0000000004 IDR).
- Drawdown vs peak: reported 6.6870131199% = 1 − NAV/1,000,000 initial capital; implied peak 1,000,000 IDR. No separate peak field exists in the snapshot, so a higher historical peak cannot be verified from this file; the 25% ceiling is not breached.
- Code-enforced limits (snapshot `risk.limits`): one instrument ≤20% NAV (largest 15.26%), whole book ≤100% NAV (30.49%), leverage ≤2x (0.3049x), drawdown ≤25% (6.687%), max day loss ≤5% (no separate field reported), at most 6 positions (2), 20 trades/day (0 today), one order ≤20% NAV (max observed 150,000 IDR = 15% of 1,000,000 at placement). No looser limit is in force.
- Risk state: kill switch `false`, no populated warning arrays on measured orders, refusals 0. No limit breach or settlement failure detected.
- Limitations: peak equity is inferred from capital, not stored; realized-PnL attribution to individual fills is not present in the snapshot and was not recomputed.
- Boundaries unchanged: live trading OFF, real capital OFF, external publishing OFF.
- Next actions: keep the same patrol at the next tick; recompute both bridges if any order, fill or position count changes; treat any nonzero residual as an incident. No trading action taken.
