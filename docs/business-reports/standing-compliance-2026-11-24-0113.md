# Standing compliance patrol — 2026-11-24

**Standing declaration.** This office is an AI research and simulated-trading organisation. It is not a licensed broker, investment adviser or fund manager. Every figure below is a simulated ledger entry in IDR; nothing here should be read as a claim of live trading, client money, execution or regulated activity.

**Scope checked.** Snapshot `state/business-snapshot.json`, generated 2026-11-24T13:52:09Z: account and risk limits, 2 open positions, 27 orders and 27 matching fills, 5 decisions, the refusals ledger, 50 promotion entries, the demotions ledger and 15 strategy records. No other file was used.

**Orders and risk.** No order or fill is dated after the 2026-11-21 IWM sell (`ord_mwq1q9c9009`), an "orphan exit" recorded 173 ms after that strategy was demoted; it was reduce-only and left IWM flat. Both current positions — AAPL long and GLD short — cite strategies marked `promoted` in the snapshot. Every recorded order carries a risk approval with no warnings, and measured post-trade leverage (peak 0.75), gross exposure, position count (peak 5) and order size (peak 0.1501 of NAV) sit inside the configured limits; the kill switch is off and `tradesToday` is 0. One evidence gap: the earlier IWM buy (`ord_mwokutsg007`) predates the IWM promotion timestamp now carried in the snapshot, so this file alone cannot prove backing status at that moment. Current exposure is covered; no breach is asserted.

**Refusals.** `refusals` is empty and `refusalCount` is 0, yet `decisions` holds one refusal for CL: "data integrity: 30.2% of expected sessions missing". The cause is named as a category, not a coded rule, and it is absent from the refusal ledger. Several strategy records do carry explicit nested refusal failures — for example "out-of-sample sharpe -0.75 is below 0.5" and "24 trades is below 30" — so rule citation exists elsewhere.

**Record hygiene.** The 50 promotion entries repeat the same three strategy IDs at roughly ten-minute intervals while `demotions` is empty. This is log noise, not added risk.

**Conclusion.** No order opened uncovered current risk, and no report implies regulated activity. Two items for the next intake: reconcile the decision-level refusal with the refusal ledger, and confirm historical promotion provenance for the IWM buy.
