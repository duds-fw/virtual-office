# Standing positions patrol — 2026-11-25 23:35

Snapshot (`/home/stocks/state/business-snapshot.json`, generatedAt 1795556529804): NAV IDR 928,144.25; cash IDR 933,411.28; gross IDR 282,488.57 (30.44% of NAV); net IDR -5,267.03; leverage 0.30; drawdown 7.19%; realized P&L IDR -63,738.22; kill switch off; 0 trades today.

| Symbol | Side | Units | Value IDR | % of NAV | Unrealised P&L IDR | Promoted strategy |
| --- | --- | --- | --- | --- | --- | --- |
| AAPL | buy | 0.02179093985297899 | 138,610.77 | 14.93% | -2,236.61 | AAPL-trend-fast10-slow20 |
| GLD | sell | 0.023709775007278763 | 143,877.80 | 15.50% | +1,038.57 | GLD-momentum-lookback30-threshold0 |

Attribution: both entry reasons and strategy records in the snapshot match candidate IDs marked `passes: true` in `/home/stocks/state/business-candidates.json`; each strategy is status `promoted` in the snapshot (AAPL promotedAt 1795556529444, GLD promotedAt 1795154863611).

Desk decisions: AAPL and GLD are both `skipped` with reason "already at target"; no exit signal, no new order and no change since the prior patrol.

Close calls:
- AAPL: no close warranted — promoted trend strategy remains at its target weight; the IDR -2,236.61 unrealised loss alone is not an exit trigger.
- GLD: no close warranted — promoted momentum strategy remains at its target short; the IDR +1,038.57 unrealised gain needs no action.

No risk-reducing order is placed, and none is proposed at this tick. If a cap breach or desk exit signal appears later, any close would be a proposal only — no order is placed by this patrol.

Caps: AAPL 14.93% and GLD 15.50% are each under the 20%-of-NAV single-instrument cap; 2 open positions are within the 6-position cap; gross 30.44% and leverage 0.30 are within limits.

Read-only patrol: no state changed, no order placed; simulated book only, live trading and real capital off.
