# Standing settlement patrol — 2026-11-27 00:52 (office clock)
Verdict: CLEAR — no cash/position mismatch detected; snapshot reconciles to verified baseline.

- **Baseline (verified, not contradicted):** gen 1795711929939; 28 orders/28 fills 1:1; 2 positions; NAV 933,129.8688 IDR; cash 933,411.2827; net −281.4139; gross 284,509.0441 (30.49% NAV); leverage 0.3049x; drawdown 6.687%; realised −63,738.225; fees 6,919.4806; tradesToday 0; killSwitch false.
- **Positions (priced):** AAPL buy 142,113.8151 IDR, unreal +1,266.4356; GLD sell signed −142,395.2290 IDR, unreal +2,521.1388. Signed position value −281.4139.
- **NAV identity:** cash 933,411.2827 + signed position value −281.4139 = NAV 933,129.8688 — matches.
- **Cash vs ledger bridge:** opening-cash/cash-ledger fields absent — NOT RECONSTRUCTABLE/NOT ASSERTED from snapshot.
- **Capital bridge:** 1,000,000 + realised −63,738.225 − fees 6,919.4806 + unrealised +3,787.5744 = NAV 933,129.8688. Gap +4,068.99 = unrealised (+3,787.57) − signed pos value (−281.41) = +4,068.99; unconfirmed.
- **Orders vs fills:** 28 orders, 28 fills, all filled; 1:1 by count. No orphan/missing fill indicated.
- **PnL/fees:** realised −63,738.225, fees 6,919.4806, unrealised +3,787.5744; consistent with positions/account.
- **Drawdown/peak:** drawdown 6.687% vs peak; peak field absent — NOT ASSERTED. Day-loss field absent — NOT ASSERTED.
- **Labeling:** All 28 fills label currency "USD" while prices are IDR — labeling inconsistency only; amounts reconcile.
- **Limits (observed within):** 20% NAV/instrument, 100% NAV whole book, 2x leverage, 25% drawdown, 5% day loss, 6 positions, 20 trades/day, 20% NAV one order. Gross 30.49%, lev 0.3049x, DD 6.687%, 2 pos, 0 tradesToday.
- **Change state:** no diff field present in snapshot; no change asserted beyond baseline match.
- **Next actions:** Continue patrol; resolve fill currency labeling; confirm peak/day-loss/opening-cash ledger fields if reconciliation depth required.
- **Boundaries:** live trading OFF, real capital OFF, external publishing OFF.