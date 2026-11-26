# Standing settlement patrol — 2026-11-26 19:13 (office clock)

**Verdict: CLEAN — no cash or position mismatch; NAV, the cash ledger bridge and every fill reconcile exactly.**

- Source: `state/business-snapshot.json`, generatedAt 1795691529970 (~19:12:10 office clock). The snapshot carries no stored verdict field; this verdict is computed from its own numbers.
- NAV identity: cash 933,411.28 + signed position value −281.41 = NAV 933,129.87 (exact). Gross 284,509.04 = |AAPL| + |GLD|; `net` −281.41 is long minus short, not a plug.
- Cash vs ledger: 1,000,000.00 capital − 63,738.22 realised PnL − 6,919.48 fees − 140,847.38 AAPL long cost + 144,916.37 GLD short proceeds = 933,411.28 cash (delta < 0.01 IDR).
- Open positions (2, both priced): AAPL buy 0.02179094 @ 6,521,692.78 = 142,113.82 IDR, unrealised +1,266.44, 15.23% of NAV; GLD sell 0.02370978 @ 6,005,760.45 = 142,395.23 IDR, unrealised +2,521.14, 15.26% of NAV short.
- Book: NAV 933,129.87, gross 284,509.04 (30.49% NAV), leverage 0.305x, 2 open positions, tradesToday 0.
- Drawdown: 6.687% = 66,870.13 IDR below peak NAV 1,000,000.00. Enforced limit 25% — pass.
- PnL and fees: realised −63,738.22; fees paid 6,919.48; unrealised +3,787.57; total equity change −66,870.13 against the 1,000,000.00 peak.
- Orders/fills: 28 orders, all status `filled`; 28 fills, one per orderId, IDs matching one-for-one in order. No pending, partial, rejected or orphan fill; no unsettled item. Last fill at 1795487567779; no new order today.
- Feed freshness: snapshot generated ~60 s before this patrol; most strategy `updatedAt` stamps fall in the same second. Two older measurement stamps (1794261521871, 1794889407126) are stale analytics, not stale prices — flagged, not a settlement break.
- Enforced limits check: one instrument 20% NAV (max seen 15.26%), whole book 100% NAV (30.49%), leverage 2x (0.305x), drawdown 25% (6.687%), max day loss 5% (no trades today), at most 6 positions (2), 20 trades/day (0), one order 20% NAV (last approvals 0.55% and 14.6%). All pass; no limit is looser than stated.
- Boundaries: live trading OFF, real capital OFF, external publishing OFF. Read-only patrol; no state was changed.
- Next actions: none for settlement. At the next intake, re-run the same identity and confirm no order appears without a matching fill; review the two stale strategy measurement stamps separately.
- Not measurable here: no external broker statement or settlement timestamps exist in this snapshot, so cash integrity is verified only against its internal capital/PnL/fee/position-cost bridge.
