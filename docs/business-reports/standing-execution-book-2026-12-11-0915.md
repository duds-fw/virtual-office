# Standing Execution-Book Patrol — 2026-12-11 09:15

Scope: routine execution-book patrol. Read business-snapshot.json. Simulated capital only; no live trading; no real brokers.

## Book
- NAV 905,991 IDR | cash 1,042,014 IDR | gross 136,023 IDR | net 905,991 IDR | realised -83,471 IDR | fees 10,538 IDR.
- Open positions: 1 (limit 6). GLD (etfs) short 0.02098774909824573 @ 6,481,046.25 IDR, mark 6,481,046.25 IDR, value 136,022.57 IDR, unrealised P&L 0 IDR. Strategy: GLD-momentum-lookback30-threshold0 (promoted).

## Orders / fills / desk
- Trades today: 0/20. No new fills. No refusals recorded. Kill switch off.
- Desk decisions: skip for 4 promoted strategies (GLD at target; IWM-mean_reversion-entry1-5-period10, AAPL-trend-fast10-slow20, XMRUSD-mean_reversion-entry2-period30 no entry signal). No order placed.

## Reconciliation / integrity
- Position concentration: GLD 15.0% of NAV (within 20% instrument limit). Gross 15.0% of NAV (within 100%). Leverage within 2x. Book reconciles (cash + position value = NAV).
- No execution anomaly, no orphan order, no limit breach. No action required.
