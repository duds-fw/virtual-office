# Standing positions patrol — 2026-11-25 23:22

**Source:** `/home/stocks/state/business-snapshot.json`, generatedAt 1795562529834. Read-only: no state written, no order placed.

Book: NAV 928,144.25 IDR · cash 933,411.28 · gross 282,488.57 (30.44% of NAV) · net −5,267.03 · leverage 0.304× · drawdown 7.19% · 0 trades today · kill switch off.

| Symbol | Side | Units | Price IDR | Value IDR | % of NAV | Unrealised IDR | Strategy |
|---|---|---:|---:|---:|---:|---:|---|
| AAPL | buy | 0.02179093985297899 | 6,360,935.76 | 138,610.77 | 14.93% | −2,236.61 | AAPL-trend-fast10-slow20 (promoted) |
| GLD | sell | 0.023709775007278763 | 6,068,290.44 | 143,877.80 | 15.50% | +1,038.57 | GLD-momentum-lookback30-threshold0 (promoted) |

Desk decisions for both symbols are `skipped` with reason "already at target" — no exit signal.

Close calls:
* AAPL — no close warranted; the promoted trend strategy remains at target weight, and the −2,236.61 IDR unrealised loss alone is not an exit trigger.
* GLD — no close warranted; the promoted momentum short remains at target, and the +1,038.57 IDR gain needs no action.

Caps: each position is under the 20%-of-NAV single-instrument cap; 2 positions are within the 6-position cap; gross and leverage are within limits. No risk-reducing order is proposed or placed; any future close would be a proposal only, subject to the deterministic pre-trade check.

Read-only patrol: no state changed, no order placed; simulated book only, live trading and real capital off.
