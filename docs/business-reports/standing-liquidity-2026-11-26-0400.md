# Standing Liquidity Patrol — 2026-11-26

- **Task:** task_ry050d — Standing market-making patrol (phase Monitoring, owner mm, est. 0.25h)
- **Report file:** standing-liquidity-2026-11-26-0400.md
- **In-scope records:** /home/stocks/state/business-market.json, /home/stocks/state/business-snapshot.json (date 2026-11-26)

## Patrol verdict

**Gap noted.**

## Finding

No spread, bid/ask, quote-depth, or resting-liquidity data exists in either
in-scope record. Searches for spread / bid / ask / quote / depth / liquidity /
patrol / intake / schedule across both files returned no quote-related fields.
The market file carries last price, 1/5/20-day returns, max move vs limit, missing
sessions and data age; the snapshot carries book, positions, orders, fills,
risk and strategies. Neither holds live or scheduled spread/quote state.

## What the record does support

- Coverage: 27 instruments across equities, ETFs, indices, FX, crypto and
  futures; last bars 2026-11-24 (non-FX) and 2026-11-25 (FX); data age 1–2 days.
- Tradability flags: NVDA (31.5% move on 2026-11-23 exceeded the 30% limit), CL
  (30.7% of expected sessions missing) and GC (no cached series) not tradable;
  all others tradable.
- Gaps list empty; account gross ~281,307 IDR, net -15.10 IDR, leverage 0.30,
  drawdown 0.067%, 2 of 6 open positions.

## Between scheduled intakes

- Promoted strategies exist with intake logic (GLD momentum, IWM mean reversion,
  AAPL/XOM/XLE trends, NVDA/JPM means, CL/XMR means); decision log shows skips
  ("no entry signal" / "already at target") and one refusal (CL, data integrity).

## Assessment

- No spread or liquidity change can be computed or flagged from this record.

## Open questions

- Location of the standing quote / intake schedule feed is outside the two
  in-scope files; patrol cannot be completed as scoped.

---

**One-line report:** No spread or quote data exists in the patrol record, so no spread or liquidity change can be assessed for 2026-11-26.

**Verdict:** gap noted
