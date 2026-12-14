Standing reconciliation 2026-12-14 11:25

Source: /home/stocks/state/business-snapshot.json (date 2026-12-14; generatedAt 1797218549654)

Checks:
- NAV 908,844.51 = cash 1,047,469.32 + net -138,624.81; gross 684,050.38 equals the sum of the 5 position values; cash + net ties.
- Open units vs fill history reconcile for IWM (+0.0281622), MXNUSD (-148.05065), CAT (-0.0140252) and EEM (+0.1294050).
- GLD does not reconcile: snapshot shows a short of 0.0219982 units (IDR 137,873.08), but netting all 10 GLD fills gives a short of 0.0006931 units (~IDR 4,344). The gap is 0.0213051 units (IDR 133,529.18), exactly fill fil_mwe95qfj004 (orphan exit, buy 0.0213051 @ 6,636,964.75, notional 141,400.98), which moved cash but was not netted into the GLD position.
- Cash itself reconciles to fills/capital; the miss is positional. Gross exposure and the short net are overstated by ~IDR 133,529, so a cash + corrected-net NAV would be ~IDR 1,042,374 versus the reported 908,844.51.

Result: GLD position mismatch against its fill history; escalate to desk reconciliation. No other cash or position mismatch found.
