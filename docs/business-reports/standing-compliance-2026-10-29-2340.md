# Standing Compliance Patrol — 2026-10-29 23:40

Source: /home/stocks/state/business-snapshot.json (7 orders, all filled; risk.tradesToday=0).

Limits MET: gross 48.81%/100, leverage 0.49x/2x, drawdown 6.01%/25, JPM 18.81% of 20% cap, 3/6 positions, kill switch off. No refused/cancelled/rejected order recorded.

Notable: JPM sell ord_mvsg6886001 carried `near_max_position` caution (would hit 20% of NAV) but was reduceOnly, cleared risk and filled.

Standing violations (ac_promotion UNMET): JPM buy ord_mvsew86v015 ("harness") opened risk with no promoted JPM strategy; `desk_promoted` is flagged promoted with null metrics/validation/promotedBy yet three XLE buys were approved on status text only.

Audit gaps: daily trade counter stale (0 vs 7 fills); reduceOnly null on 3 opens; fills labelled USD on IDR notional; no persisted refusal trail.

ac_no_live MET. This office is not a licensed broker and does not present itself as one. No limit breach this patrol, but ac_promotion and audit trail remain open.