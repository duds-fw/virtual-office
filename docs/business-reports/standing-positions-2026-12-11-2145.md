# Standing Execution-Book Patrol — 2026-12-11 21:45

Scope: standing execution-book patrol. Read business-snapshot.json (selective). Simulated capital only; no live trading; no real brokers.

## Book
- NAV 911,274.16 IDR | cash 911,274.16 IDR | gross 273,468.06 IDR | net 0 IDR | leverage 0.3062x.
- Realised P&L -83,470.68 IDR | fees paid 10,824.40 IDR | peak NAV 1,000,000 IDR | drawdown 8.87%.
- Open positions: 2 (limit 6). Trades today: 2 (limit 20). Kill switch: off.

## Open positions (all)
| Symbol | Market | Side | Units | Avg price (IDR) | Mark (IDR) | Value (IDR) | % NAV | Unrealised P&L (IDR) | Action |
|---|---|---|---:|---:|---:|---:|---:|---:|---|
| GLD | etfs | short | 0.0219982078 | 6,468,857.44 | 6,215,689.48 | 136,734.03 | 15.00% | +5,569.24 | Hold — within plan (GLD-momentum-lookback30-threshold0 promoted); no exit signal indicated. |
| IWM | etfs | long | 0.0281621701 | 4,855,237.66 | 4,855,237.66 | 136,734.03 | 15.00% | 0.00 | Hold — within plan (IWM-mean_reversion-entry1-5-period10 promoted); at target. |

Nothing to close. Both positions sit at the 15% NAV target, within the 20% per-instrument limit and backed by promoted strategies.

## Orders / fills / desk
- Trades today: 2/20. Recent fills recorded in order history (latest in snapshot: XOM sell filled 136,096 IDR 2026-10-20; AAPL buy filled 141,313 IDR 2026-10-19; IWM sell filled 141,938 IDR 2026-10-16) — no same-tick anomaly flagged.
- Desk decisions in snapshot: none recorded. Refusals: 0. Kill switch: off.

## Reconciliation / integrity
- Concentration: GLD 15.00%, IWM 15.00% (each ≤20%). Gross 30.00% of NAV (≤100%). Leverage 0.3062x (≤2x).
- Book reconciles by construction (cash + positions = NAV per account). No orphan order, no limit breach, no execution anomaly observed. No action required.
