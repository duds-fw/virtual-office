# Standing portfolio patrol 2026-11-26 06:00

Task task_rspi3g | Phase Review | Owner Head of Portfolio Strategy (po)
Scope: business-snapshot.json, business-market.json (2026-11-26; gen 1795643529891 / 1795643529879).

## Capital
- NAV 933,396.19 IDR | cash 933,411.28 | gross 281,307.46 (30.14% of NAV) | net −15.10
- Leverage 0.3014x | drawdown 6.66% | realised −63,738.22 | fees 6,919.48 | 2 of 6 positions open
- Deployed: 281,307.46 IDR = 28.13% of the 1,000,000 IDR book; 933,411.28 IDR idle cash; NAV 93.34% of book

## Exposure
- AAPL buy 140,646.18 IDR = 15.07% of NAV; unrealised −201.20
- GLD sell 140,661.28 IDR = 15.07% of NAV; unrealised +4,255.09
Gross 30.14% of NAV (limit 100%); net −0.002% — legs near-equal, flat by construction.

## One risk — concentration headroom
AAPL and GLD each sit at 15.07% of NAV (140,646 / 140,661 IDR) against the fixed 20% single-instrument limit: 4.93 points of headroom, about 46,000 IDR per leg. The desk's own new-position size is 15% of NAV, so a house-sized add starts 5 points under the cap: the per-name cap, not gross exposure, binds the next add.

## One opportunity — an armed new strategy
XOM-trend-fast10-slow30 was promoted by quality_assurance ("clears all five office criteria; 13 OOS trades"); today's decision was "skipped — no entry signal", so it is armed. XOM market data: tradable, no integrity flags, 2 days old. Capacity: 933,411.28 IDR cash (99.99% of NAV), 4 of 6 slots free, 0 of 20 trades today.

## One action — recommendation
Recommend the desk pre-commit to one XOM entry at 15% of NAV (≈140,000 IDR) on the first XOM-trend-fast10-slow30 signal, and cap any add to AAPL or GLD at 46,000 IDR — the amount that keeps each name under the fixed 20%-of-NAV limit. Recommendation only: no order is placed here; the deterministic risk engine approves every order.

Note: `account` has no day-open NAV or current-day P&L, so the 5% one-day loss ceiling is not measurable here.
