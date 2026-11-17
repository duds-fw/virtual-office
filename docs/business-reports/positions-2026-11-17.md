# Position & Portfolio Review — 2026-11-17

Verdict: book consistent — 2 open positions, each backed by a promoted strategy, all risk limits inside bounds.

Source: `state/business-snapshot.json` (generatedAt 1794874997443). Simulated trading only.

## AAPL — AAPL-trend-fast10-slow20 (promoted)

| Units | Entry | Current | Value (IDR) | Unrealised P&L |
|---|---|---|---|---|
| 0.02179094 | 6,463,575.25 | 6,500,146.15 | 141,644.29 | +796.91 (+0.57%) |

- 15.10% of NAV (limit 20%).
- Why open: order `ord_mwd8hwod005`, buy 0.02179094, reason `AAPL-trend-fast10-slow20: target weight 1.00`; strategy promoted (sharpe 1.21, held-out 1.86, DD 12.4%), risk approval `warnings: []`. Today: skipped, "already at target".
- Close when: AAPL 10-period SMA crosses below its 20-period SMA — target weight flips, desk flattens (precedent `ord_mwd8hwme003`, "target weight changed sign").
- Risk triggers: strategy demoted → orphan exit (precedent GLD/NVDA, `ord_mwe95qfj003`/`ord_mwe95qen001`); value > 20% NAV = 187,673.71 IDR, i.e. AAPL above ≈8,613,600; book drawdown ≥ 25% (NAV ≤ 750,000).

## XOM — XOM-trend-fast30-slow40 (promoted)

| Units | Entry | Current | Value (IDR) | Unrealised P&L |
|---|---|---|---|---|
| 0.04523739 | 3,112,414.55 | 3,112,414.55 | 140,797.52 | 0.00 (0.00%) |

- 15.00% of NAV (limit 20%); filled today at the current mark, so P&L is flat by construction.
- Why open: order `ord_mwg5m68m001`, buy 0.04523739, reason `XOM-trend-fast30-slow40: target weight 1.00`; strategy promoted (sharpe 1.23, held-out 0.65, DD 17.9%), risk approval `warnings: []`. Today: skipped, "already at target".
- Close when: XOM 30-period SMA crosses below its 40-period SMA — target weight flips, desk flattens.
- Risk triggers: strategy demoted → orphan exit; value > 20% NAV = 187,673.71 IDR, i.e. XOM above ≈4,148,300; book drawdown ≥ 25% (NAV ≤ 750,000).

## Book

Gross 282,441.81 = 30.10% of NAV 938,368.55 (limits: gross 100%, leverage 2x). Cash 655,926.73 (69.90%). Drawdown 6.16% against the 25% ceiling — 18.84 points of headroom, NAV floor 750,000. 2 of 6 position slots; 0 of 20 trades today; 5% daily-loss limit untouched. All four promoted strategies accounted for: AAPL and XOM at target, IWM and JPM skipped "no entry signal", so neither has an orphan position.

No position lacks a promoted strategy — the orphan class the risk engine refuses to open (GLD and NVDA were closed on that ground) is empty.

Observation, not a breach: AAPL was flattened and re-entered at the same 6,463,575.25 on 2026-11-12 (`ord_mwd8hwme003` sell → `ord_mwd8hwod005` buy, 40 ms apart), paying fees for zero price movement.
