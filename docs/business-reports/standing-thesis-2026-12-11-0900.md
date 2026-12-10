# Standing Thesis Refresh — 2026-12-11 09:00

Scope: routine thesis refresh between scheduled reviews. Read business-snapshot.json and business-candidates.json. Simulated capital only; no live trading.

## Portfolio / risk context
- NAV 905,991 IDR | cash 1,042,014 IDR | gross 136,023 IDR (15.0% NAV) | drawdown 9.4% (limit 25%) | trades today 0/20 | kill switch off.
- 1 open position: GLD short 0.02098774909824573 @ 6,481,046.25 IDR, unrealised P&L 0 IDR (GLD-momentum-lookback30-threshold0).

## Candidate landscape (measured)
- Evaluated 40 candidates; 4 pass promotion criteria, 36 do not pass.
- Passing candidates (all already promoted, match registry):
  1. IWM-mean_reversion-entry1-5-period10 — sharpe 1.500, OOS sharpe 0.737, maxDD 4.4%, trades 70 (OOS 21). Pass.
  2. GLD-momentum-lookback30-threshold0 — sharpe 1.167, OOS sharpe 0.617, maxDD 13.9%, trades 102 (OOS 31). Pass (currently held short).
  3. XMRUSD-mean_reversion-entry2-period30 — sharpe 1.088, OOS sharpe 1.179, maxDD 23.6%, trades 84 (OOS 31). Pass; DD near upper comfort but within measured criteria.
  4. AAPL-trend-fast10-slow20 — sharpe 1.037, OOS sharpe 1.289, maxDD 12.4%, trades 43 (OOS 14). Pass.

## Thesis
- No new promotable edge beyond the 4 promoted strategies. Research set (18) and evaluated non-passers (36) show no candidate clearing criteria today.
- XMRUSD-mean_reversion carries the highest maxDD (23.6%) among passers; keep under watch but it remains within measured promotion criteria and risk limits (book drawdown 9.4%).
- GLD short is the sole exposure; no entry signal for IWM/AAPL/XMRUSD per desk. Concentration is 15% NAV in one instrument — within the 20% limit.

## Action
- Hold: keep 4 promoted strategies as-is. No promotion, no retirement. Next action is desk-driven on validated signals; no manual override.
