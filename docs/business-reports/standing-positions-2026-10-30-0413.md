# Standing Positions — 2026-10-30 04:13

Snapshot generatedAt: 1793304750223

## Account

- NAV: IDR 1,130,817.35
- Cash: IDR 557,298.18
- Gross: IDR 573,519.18
- Realised PnL: IDR -36,762.22 (fees paid IDR 3,267.43)
- Open positions: 3 (leverage 0.51, drawdown 1.83%)

## Open positions

| Symbol | Market | Side | Units | priceIdr | valueIdr | unrealisedPnlIdr | %NAV |
|---|---|---|---|---|---|---|---|
| JPM | equities | buy | 0.03750 | 6,155,919.90 | 230,847.00 | +170,847.00 | 20.4% |
| XOM | equities | buy | 0.05239 | 3,302,388.86 | 172,998.67 | 0.00 | 15.3% |
| XLE | etfs | buy | 0.13663 | 1,241,888.35 | 169,673.50 | 0.00 | 15.0% |

## Recommendations

- JPM: hold. Largest unrealised gain (+170.8k IDR); just sold 0.0125 units under office source at 6.10M IDR. Promoted XOM strategy is XOM-only, no JPM equivalent — no strategy signal to close. Watch near_max_position warning (limit 20% of NAV).
- XOM: hold. Rebuilt by promoted strategy XOM-trend-fast10-slow30 (status promoted, QA validation pass); current desk decision says "already at target". Unrealised 0 (entry at current mark).
- XLE: hold. Rebuilt at current mark after promoted XLE-trend-fast10-slow20 flip (sell then buy same tick, desk_promoted); current desk decision "already at target". No unrealised PnL.

Note: only the current snapshot was read; no other state or config consulted.