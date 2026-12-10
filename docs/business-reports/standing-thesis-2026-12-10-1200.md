# Standing Thesis Refresh

- Date: 2026-12-10 12:00
- Task: task_resid9 (Standing thesis refresh)
- Owner role: ai_engineer

## Strongest candidate now (one paragraph)
The strongest live candidate remains GLD-momentum-lookback30-threshold0 (promoted; currently the only open position, short GLD ~15% of NAV). It is the sole promoted rule with active exposure and it sits within risk limits (drawdown 9.4% of 25%, gross 15.0% of 100%). The other promoted rules (IWM-mean_reversion-entry1-5-period10, AAPL-trend-fast10-slow20, XMRUSD-mean_reversion-entry2-period30) are promoted but not currently expressing risk; the 18 research candidates and 0 validated candidates give no stronger evidenced replacement this tick.

## Fact that would change the call
A verified drawdown breach of the daily-loss or max-drawdown limit, or a data-integrity failure on GLD bars, would invalidate the hold and force a risk-reducing exit (risk-reducing orders remain allowed). Conversely, a validated candidate with out-of-sample edge and passing risk check could displace GLD as the lead expression.

Source: `/home/stocks/state/business-candidates.json`, `/home/stocks/state/business-snapshot.json`.
