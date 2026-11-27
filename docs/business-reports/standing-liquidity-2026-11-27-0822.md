# Standing market-making / liquidity patrol — 2026-11-27 08:22 (office clock, Asia/Jakarta)

Lane: Market-making · Task: `task_dv6ylm` · Owner: mm
Written by the orchestrator (the tick's three delegations went to reconciliation, token watch
and the cross-market scan).

**Sources, read only:** `/home/stocks/state/business-market.json` (`generatedAt`
1795742530155 = 2026-11-27T01:22:10.155Z) and `/home/stocks/state/business-snapshot.json`
(`generatedAt` 1795742530177 = 01:22:10.177Z). Nothing was traded, configured or written to
state.
**Baseline:** `standing-liquidity-2026-11-27-0812.md`.

**One-line clear report: no spread or liquidity change to report — and no spread to report
one from, because the office's market file carries no liquidity field at all.**

## What the file does and does not carry

`business-market.json` has no volume, turnover, bid, ask, spread, depth, open-interest or
intraday-bar field for any of its 29 rows. A spread therefore cannot be computed and a
liquidity change cannot be measured. What it does carry is density and staleness, and those
are the proxies this patrol reports.

## Density and staleness (29 instruments, 26 tradable, `gaps` empty)

| Provider | Rows | Bars | Missing | Series ends | Age |
|---|---:|---:|---:|---|---:|
| nasdaq | 16 | 4,848 | 160 (3.3%) | 2026-11-25 | 2 days |
| frankfurter (FX) | 5 | 1,540 | 30 (1.9%) | 2026-11-26 | 1 day |
| binance (spot) | 3 | 3,048 | 0 | 2026-11-25 | 2 days |
| kraken | 1 | 724 | 0 | 2026-11-25 | 2 days |
| binance_perp | 2 | 2,032 | 0 | 2026-11-25 | 2 days |
| alphavantage | 2 | 116 | 51 (30.5%) | 2026-11-25 | 2 days |

The only stress signal in the file is the beta-ordered market-wide repricing dated
2026-11-23 (SPY 4.71%, QQQ 7.00%, XLK 8.97%, COMP 6.51%, NDX 6.86%, NVDA 31.48%), two
sessions old and unchanged. The crypto series end 2026-11-25 — two days short in a market
that trades around the clock — while FX is a session fresher; the FX feed is a daily
reference rate, not a venue tape.

## The perp basis, computed from the daily closes

BTC: spot 60,458.01, perp 60,429.90 — the perp trades **4.65 bp below** spot. ETH: spot
1,692.65, perp 1,691.78 — **5.14 bp below** spot. Both are unchanged from the 08:12 patrol,
and both are computed from daily closes, so they are end-of-day marks rather than a live
basis.

## Where the book sits against this

The office holds no crypto, no FX and no commodity: only AAPL and GLD, both marked on nasdaq
daily closes. Nothing on the book is exposed to a gap the office cannot see. Cash is
933,411.28 IDR — 100.03% of NAV, because the short's proceeds sit in cash (the 69.51% figure
that appeared in the 07:35 and 07:36 patrols was 1 − gross exposure, the uninstrumented
share, and was corrected at 08:01).

## Action

Keep reporting the absence rather than inventing a spread: when the feeds grow a volume or
quote field, measure the spread and the depth of the two instruments the book actually
holds and compare them with the 20% per-instrument cap before treating liquidity as a
constraint. Until then, the honest liquidity statement is that the office cannot see it.

No order placed, no limit changed.
