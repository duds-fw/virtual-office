# Standing positions patrol — 2026-12-09 18:52

**Source:** `/home/stocks/state/business-snapshot.json`, generatedAt 1796813537871. Read-only: no state written, no order placed.

Book: NAV 910,745.92 IDR · cash 912,303.23 · gross 274,863.08 (30.18% of NAV) · net −1,557.31 · leverage 0.303× · drawdown 8.93% · realised P&L −80,532.42 · fees 9,712.17 · 2 open positions · trades today 1 · kill switch off.

| Symbol | Side | Units | Price IDR | Value IDR | % of NAV | Unrealised IDR | Strategy |
|---|---|---:|---:|---:|---:|---:|---|
| AAPL | buy | 0.020978942247826416 | 6,513,811.90 | 136,652.88 | 15.00% | 0.00 | AAPL-trend-fast10-slow20 (promoted) |
| GLD | sell | 0.021799251923147474 | 6,340,134.78 | 138,210.20 | 15.18% | +990.51 | GLD-momentum-lookback30-threshold0 (promoted) |

Desk decisions for both symbols are `skipped` with reason "already at target" — no exit signal.

Close calls:
* AAPL — no close warranted; the promoted trend strategy remains at target weight, mark is flat (unrealised 0 IDR), and no risk limit is breached.
* GLD — no close warranted; the promoted momentum short remains at target, the +990.51 IDR gain needs no action, and the short is within the 20%-of-NAV single-instrument cap.

Caps: each position is under the 20%-of-NAV single-instrument cap (AAPL 15.00%, GLD 15.18%); 2 positions within the 6-position cap; gross 30.18% < 100% book cap; leverage 0.303× < 2×; drawdown 8.93% < 25%; 1 trade < 20 daily trade cap. No risk-reducing order is proposed or placed; any future close would be a proposal only, subject to the deterministic pre-trade check.

Read-only patrol: no state changed, no order placed; simulated book only, live trading and real capital off.