# Standing positions patrol — 2026-11-25 12:42

**Source:** `/home/stocks/state/business-snapshot.json`, generatedAt 1795610529883. Read-only: no state written, no order placed.

Book: NAV 933,396.19 IDR · cash 933,411.28 · gross 281,307.46 (30.14% of NAV) · net −15.10 · leverage 0.301× · drawdown 6.66% · 0 trades today · kill switch off.

| Symbol | Side | Units | Price IDR | Value IDR | % of NAV | Unrealised IDR | Strategy |
|---|---|---:|---:|---:|---:|---:|---|
| AAPL | buy | 0.02179093985297899 | 6,454,342.03 | 140,646.18 | 15.07% | −201.20 | AAPL-trend-fast10-slow20 (promoted) |
| GLD | sell | 0.023709775007278763 | 5,932,628.05 | 140,661.28 | 15.07% | +4,255.09 | GLD-momentum-lookback30-threshold0 (promoted) |

Desk decisions for both symbols are `skipped` with reason "already at target" — no exit signal.

Close calls:
* AAPL — no close warranted; the promoted trend strategy remains at target weight, and the −201.20 IDR unrealised loss alone is not an exit trigger.
* GLD — no close warranted; the promoted momentum short remains at target, and the +4,255.09 IDR gain needs no action.

Caps: each position is under the 20%-of-NAV single-instrument cap; 2 positions are within the 6-position cap; gross and leverage are within limits. No risk-reducing order is proposed or placed; any future close would be a proposal only, subject to the deterministic pre-trade check.

Read-only patrol: no state changed, no order placed; simulated book only, live trading and real capital off.
