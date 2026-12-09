# Standing compliance patrol (2026-12-10 02:03 UTC)

**Scope:** business-snapshot.json (orders/fills/risk). Kill switch off. Trades today 0/20.

**Order/refusal review (recent desk orders):** All checked orders carry `riskApproval` with measured nav/drawdown/gross/leverage/position% and a `backingStrategy` when opening risk. Opening orders (AAPL buy ord_mxfxk0h9001, XMRUSD buy ord_mx9uqthk011, GLD sells/buys, IWM buys, etc.) reference promoted strategies (AAPL-trend-fast10-slow20, XMRUSD-mean_reversion-entry2-period30, GLD-momentum-lookback30-threshold0, IWM-mean_reversion-entry1-5-period10) — compliant. Orphan exits (XMRUSD ord_mxbb9tmy001 reason "orphan exit: strategy not promoted", IWM ord_mwq1q9c9009, XOM ord_mwk6t684001, GLD ord_mwe95qfj003, NVDA ord_mwe95qen001) correctly marked reduceOnly with null backing — compliant (risk-reducing, no promoted strategy required).

**Verdict:** CLEAR — no order without backing where required, no refusal anomaly, no limit breach. No escalation.
