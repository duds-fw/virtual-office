# Position and portfolio review — 2026-12-11

## Open positions (1)

| Symbol | Market | Side | Units | Avg price (IDR) | Mark (IDR) | Notional (IDR) | Unrealised (IDR) |
|---|---|---|---:|---:|---:|---:|---:|
| GLD | etfs | short | 0.02098774909824573 | 6,481,046.25 | 6,481,046.25 | 136,022.57 | 0.00 |

**Why open:** last fill `ord_mxh12tlc003` (GLD sell, 6,481,046.25 IDR) — strategy `GLD-momentum-lookback30-threshold0` signalled target weight -1.00. The position is a fresh short, flat on mark.

**Promoted strategy:** `GLD-momentum-lookback30-threshold0` (status `promoted`, promoted by quality_assurance, re-measured Sharpe 1.17 / OOS 0.62 on 312 bars). The single open position is backed by a promoted strategy — no unbacked-position finding.

## Portfolio
NAV 905,990.95 IDR; cash 1,042,013.52; gross 136,022.57 (15.01% of NAV); leverage 0.15x; drawdown 9.40%; realised P&L -83,470.68; fees 10,538.37.

## What would make me close it
- GLD-momentum target weight flips to 0/+1 → desk buys to cover.
- Strategy demoted → orphan exit covers the short.
- Risk breach: drawdown >25%, single-instrument >20% of NAV, leverage >2x, or daily loss >5%.

Currently flat (0 unrealised), within all limits; hold until the signal flips or risk tightens. No close warranted.
