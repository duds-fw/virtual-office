# Standing positions — 2026-11-26 03:32

Source: `state/business-snapshot.json`, generatedAt 1795663929915, read-only. Simulated IDR book; no order placed.

| Instrument | Side | Value (IDR) | % NAV | Unrealised (IDR) | Strategy |
|---|---|---:|---:|---:|---|
| AAPL | buy | 140,646.18 | 15.07% | -201.20 | AAPL-trend-fast10-slow20 (promoted) |
| GLD | sell | 140,661.28 | 15.07% | +4,255.09 | GLD-momentum-lookback30-threshold0 (promoted) |

NAV 933,396.19; gross 281,307.46 (30.14% of NAV); leverage 0.30x; drawdown 6.66%; kill switch off.

- **AAPL — keep.** 15.07% of NAV, 4.93 pp under the 20% cap; -201.20 is -0.14% of the 140,646.18 position, a mark move and not a breach; desk decision "already at target".
- **GLD — keep.** 15.07% of NAV, the same 4.93 pp headroom; +4,255.09 is +3.03% of the 140,661.28 position; desk decision "already at target".

Nothing changed since `standing-positions-2026-11-26-1112.md`: same two positions and units, no new order or fill (28 orders / 28 fills, newest `fil_mwu2xtwj002` at 1795487567779), and NAV, gross and both marks are identical. The tick's only delta is a re-promotion batch in `strategies`, which opened no position.

No close proposed: neither position breaches a limit and both backing strategies remain promoted.
