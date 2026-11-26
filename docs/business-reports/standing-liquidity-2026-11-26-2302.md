# Standing market-making patrol — 2026-11-26 23:02 (office clock)
Verdict: no spread/liquidity change merits notice; the data still exposes no quote/bid/ask/depth fields, so this is an unchanged data limitation, not a passed spread check.
Scope: data-only reads of `/home/stocks/state/business-market.json` and `/home/stocks/state/business-snapshot.json`; no shell, tests, git or state edits on this tick.
As-of: market `generatedAt` 1795705329967; snapshot `generatedAt` 1795705329980; both files dated 2026-11-26.

## Counts and exclusions
- Instruments: 29 total, 26 tradable, 3 excluded — unchanged from the verified baseline; the earlier 28/25 count was a miscount.
- Excluded: NVDA (31.5% move on 2026-11-23, beyond the stocks limit), CL (30.5% of expected sessions missing), GC (no cached series).
- No instrument newly untradable: the excluded set is identical to the verified baseline.
- Integrity verdicts: there is no explicit integrity field; `tradable` plus `reasons` are the only exclusion signals on each instrument, unchanged in form and membership.

## Spread and depth evidence
- `business-market.json`: grep for spread/bid/ask/depth/quote/volume/liquidity/integrity/verdict/quality/halt found no matches; fields are bar-derived statistics only.
- `business-snapshot.json`: account/positions/orders contain no quote, bid, ask, depth, spread or limit-price field; sampled order risk approval carries warnings and measured ratios only.
- Data limitation unchanged from the 22:52 patrol: available statistics are `last`, `ret1d`/`ret5d`/`ret20d`, `maxMovePct`, `missingSessions`, `longestHole`, `longestFlatRun`, `ageDays` — no spread/depth mechanism exists in these files to patrol.

## Book and limits
- Orders: 28 entries, all `"type": "market"` (grep count 28), unchanged from baseline; no limit/stop or quote-linked fields.
- Positions: 2 open — AAPL buy 0.021790939853 units, 142,113.82 IDR (~15.2% NAV); GLD sell 0.023709775007 units, 142,395.23 IDR (~15.3% NAV).
- Account: NAV 933,129.87 IDR, cash 933,411.28, gross 284,509.04, net -281.41, leverage 0.305, drawdown 6.69%, realized PnL -63,738.22, fees 6,919.48.
- Sampled approval (ord_mwu2xtwj001): warnings empty; order 0.545% NAV, post-position 15.0% NAV, post-gross 29.6% NAV, post-leverage 0.296, post-open-positions 2, tradesToday 0.
- Code-enforced limits only: one instrument 20% NAV, whole book 100% NAV, leverage 2x, drawdown 25%, max day loss 5%, at most 6 positions, 20 trades/day, one order 20% NAV; no looser limit is claimed and observed values sit inside these limits.

## Boundaries, failures, open question
- Boundaries respected: live trading OFF, real capital OFF, external publishing OFF; no code, state or config changed.
- Failures: none in patrol execution; the unresolved gap is that spread/depth cannot be verified from these data files, as at 22:52.
- Open question: whether a downstream component derives liquidity from bars was out of scope (code reads not permitted on this tick); no spread mechanism is asserted.
