# Standing portfolio patrol — 2026-11-25 09:02

Simulated IDR book. Sources: `state/business-snapshot.json`, `state/business-market.json` (2026-11-25).

## Account
- Start capital 1,000,000 IDR. NAV 933,396.19 IDR; cash 933,411.28 IDR.
- Gross 281,307.46 IDR (30.14% NAV); net -15.10 IDR; leverage 0.30.
- Realised P&L -63,738.22 IDR; fees paid 6,919.48 IDR; drawdown 6.66%.
- Open positions 2; trades today 0; kill switch off.

## Exposure — fresh valueIdr / account.nav
| Family | Symbol | Side | Value IDR | % NAV | Unrealised IDR |
|---|---|---|---:|---:|---:|
| equities | AAPL | buy | 140,646.18 | 15.07% | -201.20 |
| etfs | GLD | sell | 140,661.28 | 15.07% | +4,255.09 |

Family totals: equities 15.07%, etfs 15.07%; cash 100.00% of NAV (15.10 above NAV, matching net).

## Risk — one item (integrity; no hard limit breached)
- Four records have `validation.result: "pass"` plus nested `validation.refused` and `demotedAt`, while top-level `demotions: []` and `refusalCount: 0` disagree:
  - `XLE-trend-fast10-slow20`: OOS Sharpe -0.97 < 0.5; demotedAt 1794261521858.
  - `XOM-trend-fast15-slow20`: OOS Sharpe -0.24 < 0.5; demotedAt 1794468977279.
  - `XOM-trend-fast10-slow40`: OOS Sharpe 0.40 < 0.5, 24 trades < 30; demotedAt 1794261521872.
  - `JPM-mean_reversion-entry1-5-period10`: Sharpe 0.55 < 1; demotedAt 1794977870840.
- Caps vs measured: maxPositionPct 0.20 vs 15.07%; maxGrossExposurePct 1.00 vs 30.14%; maxLeverage 2 vs 0.30; maxDrawdownPct 0.25 vs 6.66%.

## Opportunity — research only, not a trade
- `CL-mean_reversion-entry1-period10` promoted: Sharpe 1.19, OOS Sharpe 4.87 on 10 OOS trades. CL is non-tradable (51/115 sessions missing, 30.7%): no order.
- GLD 20-day move -12.58%; short is +4,255.09 unrealised. Monitor only.

## Action inside mandate
- Keep AAPL and GLD at target (both "skipped: already at target"); pass the four validation contradictions to desk QA; place no order.

Read-only patrol: no state changed, no order placed; simulated book only, live trading and real capital off.
