# Standing settlement patrol — 2026-11-26 19:22 (office clock)

**VERDICT: CLEAN — no cash or position mismatch found; book reconciles exactly and nothing changed since the 19:13 patrol.**

## Cash and NAV identity
- Snapshot generatedAt 1795692129976 (19:22 office clock); capital 1,000,000 IDR.
- NAV 933,129.8688 = cash 933,411.2827 + signed position value −281.4139 IDR (zero residual).
- Gross 284,509.0441 = 142,113.8151 + 142,395.2290; net −281.4139; leverage 0.3049 (30.49%).
- No external ledger field exists in the snapshot; cash is verified against the NAV identity only, not against an outside ledger.

## Open positions (2, both priced)
- AAPL buy 0.02179094 @ 6,521,692.78 = +142,113.8151 IDR; unrealised +1,266.4356; 15.23% of NAV.
- GLD sell 0.02370978 @ 6,005,760.45 = −142,395.2290 IDR; unrealised +2,521.1388; 15.26% of NAV.

## Orders and fills
- 28 orders, all `filled`; 28 fills, 28 distinct `orderId` values matching the 28 order IDs one-to-one.
- No pending, partial, cancelled or orphan orders; no non-empty risk warnings; refusalCount 0.

## PnL and enforced limits
- Realised PnL −63,738.2250, fees paid 6,919.4806, unrealised +3,787.5744 → total −66,870.1312 IDR = 6.687% drawdown from 1,000,000.
- Drawdown 6.687% < 25% cap; each position < 20% of NAV; gross 30.49% ≤ 100%; leverage 0.3049 ≤ 2x; 2 ≤ 6 open positions; tradesToday 0 ≤ 20/day.
- 5% max-day-loss not computable: snapshot has no day-start NAV; no breach evidenced. Order-notional 20% cap not re-measured historically; recorded approvals show no warnings.

## Feed and next actions
- No explicit feed timestamp in snapshot. Freshest settlement event is fill/order at 1795487567779 (2026-11-24 10:32 office clock), 56h49m before generation — a staleness observation, not a settlement break.
- Next: verify cash against the external ledger and obtain a feed `asOf` timestamp; both are unavailable in this snapshot.
- Since 19:13: no change in the audited figures — 2 positions, 28 orders ↔ 28 fills, drawdown 6.687% all identical.
- Boundaries: live trading OFF, real capital OFF, external publishing OFF.
