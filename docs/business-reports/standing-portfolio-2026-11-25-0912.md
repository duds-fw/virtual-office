# Standing portfolio patrol — 2026-11-25 09:12
Source: `state/business-snapshot.json`, `state/business-market.json` (simulated).

## Book
- Start 1,000,000 IDR; NAV 933,396.19 (−66,603.81, −6.66%).
- Cash 933,411.28 (100.00% NAV); gross 281,307.46 (30.14%); net −15.10 IDR.
- Realised −63,738.22 IDR; fees 6,919.48 IDR; drawdown 6.66% (cap 25%).
- Leverage 0.30 (cap 2); 2/6 positions; 0/20 trades today; killSwitch false.

## Exposure (valueIdr / nav, fresh)
- Equities 140,646.18 IDR = 15.07% NAV.
- ETFs 140,661.28 IDR = 15.07% NAV.
- Gross total 281,307.46 IDR = 30.14% NAV.

## Positions
- AAPL buy 0.02179094 @ 6,454,342.03 = 140,646.18 IDR = 15.07% NAV; unrealised −201.20 IDR.
- GLD sell 0.02370978 @ 5,932,628.05 = 140,661.28 IDR = 15.07% NAV; unrealised +4,255.09 IDR.

## Risk
- Tightest: maxPositionPct 20.00% vs 15.07% per leg (75.4% of cap; 4.93 pp headroom). Gross 30.14% vs 100% cap, leverage 0.30 vs 2 cap, drawdown 6.66% vs 25% cap — all inside their caps. No breach.

## Opportunity (research only — not a trade)
- JPM-mean_reversion-entry1-period30: research, Sharpe 0.895 (<1 floor), OOS 1.863 on 17 trades — monitor, no order.
- CL non-tradable: 51/115 sessions missing (30.7%); CL-mean_reversion-entry1-period10 OOS 4.870 still untradeable.

## Failures / integrity
- 4 records: validation.result "pass" + nested validation.refused + demotedAt:
  - XLE-trend-fast10-slow20: OOS −0.97 < 0.5; demotedAt 1794261521858.
  - XOM-trend-fast15-slow20: OOS −0.24 < 0.5; demotedAt 1794468977279.
  - XOM-trend-fast10-slow40: OOS 0.40 < 0.5, 24 < 30 trades; demotedAt 1794261521872.
  - JPM-mean_reversion-entry1-5-period10: Sharpe 0.55 < 1; demotedAt 1794977870840.
- Top-level demotions: [], refusals: [], refusalCount: 0 disagree. Corrections: 0.55 refusal = JPM-mean_reversion-entry1-5-period10 (not AAPL-trend-fast10-slow20); XOM-trend-fast15-slow20 is XOM, not XLE.

## Action
- Hold both legs at target ("already at target"); no order. Escalate the 4 inconsistent records for QA re-measurement before promotion-driven sizing.

Read-only patrol: no state changed, no order placed; simulated book only, live trading and real capital off.
