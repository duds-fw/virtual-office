# Standing Liquidity Patrol — 2026-11-24 16:22

**Scope.** Inter-intake patrol of market liquidity and spreads. Sources: `state/business-market.json` (instrument universe and data-integrity verdicts) and `state/business-snapshot.json` (account, orders and fills). Both are dated 2026-11-24. All monetary amounts in the system are simulated IDR; no live capital is at risk.

## Result

No spread or liquidity change is measurable from the available data. This is recorded as a **control finding**, not as a clean bill of health: neither source carries a bid, ask, spread, depth or volume field, and the order ledger records only market orders, each with a single fill price. There is no simulation mechanism for market making in this system. A patrol therefore cannot measure a bid-ask spread, quoted depth, or any change in them between intakes, and it will not substitute a proxy such as returns for a spread. The honest report is "not measurable," not a number.

## What was checked

**Instrument universe and integrity verdicts.** 29 instruments are listed; 27 carry `tradable: true` with empty reason lists. Two are excluded and untradable: CL (114 bars, 51 missing sessions, reason "30.9% of expected sessions missing") and GC (0 bars, reason "no cached series"). These are the current verdicts in the market file; this patrol neither promoted nor demoted any instrument.

**Order book census.** The current snapshot holds 28 orders and 28 fills. Every order is `type: market`, and every fill carries exactly one price. There are no limit, quote or two-sided orders, so no quoted spread exists in the ledger to compare across intakes. For the record: a prior patrol reported 25 orders; the correct current figure is 28, and that is the count to carry forward.

**Account context (illustrative only).** Two open positions are shown, with the account at roughly 0.30 leverage and a modest drawdown. These figures describe exposure, not quoted liquidity, and are not evidence of a spread.

## Open items

Spread and depth can only be patrolled once a source begins carrying bid/ask or depth data, or a market-making simulation is introduced. Until then each patrol will report instrument integrity and ledger census, and will repeat the not-measurable finding rather than invent a spread.
