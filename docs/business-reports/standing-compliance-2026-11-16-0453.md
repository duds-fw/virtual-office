# Standing compliance patrol — 2026-11-16 04:53 (simulated capital only)

**Verdict: CLEAR, with two noted order events.** No live trading, no real capital, no real-money
credentials are enabled in this office.

## Checked

- **Trades today:** 0 of a 20 cap. Kill switch: off. No same-day loss booked (daily-loss limit 5% not touched).
- **Orders:** 21 in the ledger, all `filled`; every one carries a `riskApproval` block measured by the
  risk engine. No order lacks an approval, and no order carries a warning.
- **Largest order on record:** 15.01% of NAV (single-order cap 20%). No order exceeded a limit.
- **Book:** gross 30.10% of NAV (cap 100%), leverage 0.30x (cap 2x), drawdown 6.16% (cap 25%),
  2 open positions (cap 6), AAPL 15.10% and XOM 15.01% of NAV (per-instrument cap 20%).

## Worth noting

- Two orders on 2026-11-13 (`ord_mwe95qfj003` GLD buy, `ord_mwe95qen001` NVDA sell) are recorded as
  `orphan exit`: the strategies behind them (`GLD-momentum-lookback30-threshold0`,
  `NVDA-mean_reversion-entry1-period20`) were no longer promoted. These are risk-reducing exits, which
  the risk engine never blocks, so they were correctly allowed through; they are logged here because an
  unwound book still carries a fee.
- `IWM-mean_reversion-entry1-5-period10` was promoted by quality assurance in this tick's desk run and
  holds no capital: the desk skipped it for "no entry signal". A promoted strategy with no position is
  compliant, but it is the only promoted rule not yet expressed in the book.
