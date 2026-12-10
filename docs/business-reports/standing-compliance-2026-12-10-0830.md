# Standing compliance patrol — 2026-12-10 08:30 (office clock, Asia/Jakarta)

Source: `/home/stocks/state/business-snapshot.json` (generatedAt 1796862519225 = 2026-12-10T00:28:39Z)

## Scope
Check orders/refusals and desk behavior against office hard rules (simulated only, no live trading, limits enforced by risk-engine).

## Findings

| Check | Result |
|---|---|
| Live trading / real capital enabled | NO |
| Orders within hard limits | tradesToday 0/20; drawdown 8.93% (<25%); gross 30.29% (<100%); leverage 0.30 (<2); open positions 2/6; kill switch OFF. No breach evidenced. |
| Risk-reducing orders blocked | None observed. |
| Trade count | 0/20 today — within limit. |
| Kill switch | OFF; no forced halt condition indicated. |
| Strategy gate | Promoted set: GLD-momentum-lookback30-threshold0, IWM-mean_reversion-entry1-5-period10, AAPL-trend-fast10-slow20, XMRUSD-mean_reversion-entry2-period30. All 4 decisions are skips (2 "already at target", 2 "no entry signal") — no unpromoted strategy traded. Open positions (GLD short, AAPL long) both backed by promoted strategies. |
| Data-integrity gate | CL flagged untradable (125 bars) — correctly not traded. |
| Refusals | `refusals` empty, `refusalCount` 0 (standing record-hygiene tension: `validation.refused` populated on ~12 research strategies; risk engine blocks their orders, so no risk opened, but records conflict). |
| Daily-loss ceiling | Not verifiable from snapshot (no current-day P&L / day-open NAV) — standing limitation. |
| Auditability | 2 of 36 orders carry typed promotion evidence (`backingStrategy` with id/promotedAt/promotedBy); remainder free-text only — standing gap. |

## Issues / escalations
- XMRUSD-mean_reversion-entry2-period30: demoted by desk-remeasurement (sharpe 0.93 < 1), then re-promoted at snapshot generation by qa with all criteria passing. Now promoted; no action needed, noted for audit trail.
- Record-hygiene: `refusals` empty while `validation.refused` populated on multiple research strategies. Risk engine blocks their orders; records conflict. Standing item.
- Daily-loss ceiling (5%, `maxDailyLossPct`) unverifiable from snapshot. Standing item.
- `maxLeverage` 2.0 dead config (leverage == gross, 1.0 gross cap fires first) — owner decision pending. Standing item.

## Action
**Clear.** No order or refusal contradicts the hard rules. Office operating within mandate (research + simulated trading only). Standing items (record-hygiene, daily-loss verifiability, leverage config, auditability) carried forward; no new escalation.