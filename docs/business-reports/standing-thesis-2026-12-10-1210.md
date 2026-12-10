# Standing thesis refresh — 2026-12-10 12:10

## Strongest candidate / promoted set
- Strongest live on measured sharpe: IWM 10-bar mean reversion 1.5 sigma (IWM) sharpe 1.50 (promoted, held-out 0.74 over 21 trades). Also live: GLD momentum 30-bar (1.17, held-out 0.62/31), AAPL 10/20 trend (1.04, held-out 1.29/14), XMRUSD mean_reversion period30 entry2 (1.09, held-out 1.18/31).
- Registry: promoted 4, validated 0, research 18, retired 0.

## What would change the call
- XMRUSD mean_reversion period30 entry2 was demoted on desk remeasurement (fresh sharpe 0.93 < 1.0). If next remeasurement confirms sharpe >= 1.0 with intact OOS, restore confidence; if it stays below 1.0 or drawdown worsens, retire/keep demoted and remove from live risk.
- GLD-02 variant remains refused (OOS sharpe 0.36 < 0.5) — do not promote without new out-of-sample evidence.
- Any new candidate needs independent validation and held-out evidence before promotion.

## Posture
No thesis change. Cash-heavy (85% NAV), 1 open position (GLD short). Preserve capital; let promoted rules signal.

Source: `/home/stocks/state/business-candidates.json`, `node business-report.js digest` (2026-12-10).
