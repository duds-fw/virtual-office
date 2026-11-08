# Standing Liquidity Report — 2026-11-09 01:55

Source: `state/business-market.json`, `state/business-snapshot.json` (generatedAt 1794160495048 / 1794160495078).

## Notice

- **GC (futures, alphavantage)** — not tradable: "no cached series" (0 bars). No liquidity data; cannot be held or traded until series is cached.
- **CL (futures, alphavantage)** — not tradable: last bar 2026-11-03 is 6 days old; 31.0% of expected sessions missing (45 missing, longest hole 3). Stale/illiquid; do not rely on.
- All other 25 instruments `tradable: true`; `gaps: []`.
- Account (paper): NAV 942,086.59 IDR, cash 803,751.66, gross 425,638.53, leverage 0.45, open positions 3 (XOM, NVDA, GLD-short); drawdown 5.79%. No kill switch; 0 trades today; limits not breached (max gross 1.0, max lev 2.0).
- Crypto basis tight (BTC spot 75,737.67 vs perp 75,700.10; ETH 2,228.25 vs 2,227.12). FX vol modest; largest single-day move AUDUSD -1.85% (maxMovePct 0.0185 on 2026-11-06).

## Verdict

Liquidity acceptable for all quoted instruments except GC (no data) and CL (stale); both already flagged non-tradable. No spread or other liquidity change merits action beyond existing flags.
