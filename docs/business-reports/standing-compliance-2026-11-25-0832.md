# Standing compliance patrol — 2026-11-25 08:32
Source: /home/stocks/state/business-snapshot.json, generatedAt 1795595529838. NAV 933396.19 IDR, 2 open positions.

## Promoted-evidence audit
28 orders; 28/28 carry riskApproval; only 2/28 carry backingStrategy.promotedAt.
riskApproval.measured.reduceOnly: 17 risk-opening (false/null), 11 reduce-only exits (true).
Risk-opening: 1/17 has promotedAt (ord_mwu2xtwj001); 16/17 missing.
Exits: 1/11 has promotedAt (ord_mwn41qbt001, reduceOnly true); 10/11 missing.
Total missing promoted evidence: 26/28 = 16 openings + 10 exits; the earlier 15/17 was a miscount.

## Desk decisions (7)
skipped / no entry signal: XOM-trend-fast10-slow30 (XOM), IWM-mean_reversion-entry1-5-period10 (IWM), XMRUSD-mean_reversion-entry2-period30 (XMRUSD).
skipped / already at target: GLD-momentum-lookback30-threshold0 (GLD), AAPL-trend-fast10-slow20 (AAPL), GLD-momentum-lookback30-threshold0-02 (GLD).
refused: CL-mean_reversion-entry1-period10 (CL) — data integrity: 30.7% of expected sessions missing.

## Hard limits vs observed state
Position 0.15014 <= 0.2; gross and leverage 0.74959 <= 1 / 2.
Drawdown 0.0666 account, 0.23584 worst strategy <= 0.25; worst daily change -0.04851 within 0.05.
Open positions 2 (peak 5) <= 6; trades today 0 (peak 3) <= 20.
Min notional 5070.14 >= 5000; max order %NAV 0.15014 <= 0.2. No breach, no looser limit claimed.

## Safety and reporting
killSwitch false; no liveTrading/realCapital enable flag in snapshot; notes say paper_only; simulated book only.
refusals [] and refusalCount 0 vs the recorded CL desk refusal: reporting gap.

## Validation integrity
16 strategy ids checked: the 0.55-Sharpe refusal is JPM-mean_reversion-entry1-5-period10 (sharpe 0.5479), not AAPL-trend-fast10-slow20 (demotedAt null, no refusal).
pass + nested validation.refused + demotedAt on 4: XLE-trend-fast10-slow20, XOM-trend-fast15-slow20, XOM-trend-fast10-slow40, JPM-mean_reversion-entry1-5-period10.
Yes, that contradicts top-level demotions: [] — the demotion log omits all four.

Verdict: simulated book within hard limits, but promoted-evidence and refusal/demotion bookkeeping fail the office's own evidence rules.
Read-only patrol: no state changed, no order placed; simulated book only, live trading and real capital off.
