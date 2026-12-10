# Standing compliance patrol — 2026-12-10 08:40 UTC

Source: `/home/stocks/state/business-snapshot.json` (refreshed 2026-12-10, generatedAt 1796863119479)

## Scope
Check orders/refusals and desk behavior against office hard rules (simulated only, no live trading, limits enforced by risk-engine).

## Findings

| Check | Result |
|---|---|
| Live trading / real capital enabled | NO (boundaries: live OFF, real capital OFF). |
| Orders within hard limits | Recent fills (AAPL buy, GLD sell) desk-driven target-weight moves; no limit-breach flag in snapshot. |
| Risk-reducing orders blocked | None observed. |
| Trade count | 0/20 today — within limit. |
| Kill switch | OFF; no forced halt condition indicated. |
| Strategy gate | Promoted strategies only acted (GLD-momentum-lookback30-threshold0, AAPL-trend-fast10-slow20, IWM-mean_reversion-entry1-5-period10, XMRUSD-mean_reversion-entry2-period30). All four decisions this cycle were `skipped` (already at target / no entry signal) — no unpromoted strategy traded. |
| Order-level refusals | None (refusalCount 0; `refusals: []`). |
| Risk warnings on orders | None (all 30 riskApproval blocks carry `warnings: []`). |
| Concentration / drawdown / gross | Drawdown 8.9% (<25%), gross 30.3% (<100%), leverage 0.30 (<2), open positions 2 (<6) — within bounds. AAPL and GLD each ~15% of NAV (<20% instrument cap). |
| Data-integrity gate | GC untradable (0 bars) — correctly not traded; CL flagged untradable — not traded. |

## Gate activity (not violations)
Validation re-measurements refused promotion on several research strategies (OOS sharpe/trade-count below floor): XLE-trend-fast10-slow20, XOM-trend-fast10-slow30, XOM-trend-fast15-slow20, XOM-trend-fast10-slow40, NVDA-mean_reversion-entry1-period20, JPM-mean_reversion-entry1-period30, CL-mean_reversion-entry1-period10, CL-mean_reversion-entry1-5-period10, GLD-momentum-lookback30-threshold0-02. Demotions recorded: XMRUSD-mean_reversion-entry2-period30 (sharpe 0.93 < 1), GLD-momentum-lookback30-threshold0-02 (OOS sharpe 0.36 < 0.5). Gate operating as designed.

## Issues / escalations
- None requiring owner decision. Carry-over watch: AAPL single-name size vs 20% instrument cap (flagged in risk patrol) — not a breach evidenced in snapshot; confirm at next mark.

## Action
**Clear.** No order or refusal contradicts the hard rules. Office operating within mandate (research + simulated trading only).
