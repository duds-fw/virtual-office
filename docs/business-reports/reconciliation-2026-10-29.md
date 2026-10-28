# Reconciliation Report - 2026-10-29

Source: /home/stocks/state/business-snapshot.json
Snapshot date: 2026-10-29. Currency IDR. Capital base 1,000,000.00.

## 1. Cash and capital base

Capital 1,000,000.00. Cash 497,537.77. Buy cost basis from the four filled orders: JPM 80,000.00 (0.05 x 1,600,000); XLE tranche 1 99,355.42 (0.08013483 x 1,239,853.17); XLE tranche 2 149,976.00 (0.05869443 x 2,555,200); XOM 172,127.89 (0.05263489 x 3,270,224.07). Total cost 501,459.31. Cash + cost + fees (1,002.92) = 1,000,000.00. Variance 0.00. Realized PnL 0 with no sell orders.

## 2. Positions and market value

3 open positions; their marks sum to gross 649,438.52 (= net).

JPM: 0.05 units @ 6,103,654.83 = 305,182.74; unrealized +225,182.74.
XLE: 0.13882925 units @ 1,239,853.17 = 172,127.89; unrealized -77,203.53.
XOM: 0.05263489 units @ 3,270,224.07 = 172,127.89; unrealized 0.00.

NAV = cash + market value = 497,537.77 + 649,438.52 = 1,146,976.29, equal to recorded NAV 1,146,976.29 (variance 0.00). Leverage = gross / NAV = 0.5662. openPositions = 3. drawdownPct = 0 (NAV above capital).

## 3. Fees paid

Fees paid 1,002.92 IDR. No fill record carries a fee field, so the charge cannot be checked against a venue schedule; it holds only as the residual of capital - cost - cash, to which it ties exactly.

## 4. Order-to-fill matching

Orders: 4 (all status filled). Fills: 4. Each order pairs to one fill on symbol, side, units, price and timestamp:

- ord_mvsew86v015 -> fil_mvsew86v016 (JPM, 0.05, 1,600,000)
- ord_mvsew8ai017 -> fil_mvsew8ai018 (XLE, 0.05869443, 2,555,200)
- ord_mvseyver001 -> fil_mvseyver002 (XLE, 0.08013483, 1,239,853.17)
- ord_mvseyvfn003 -> fil_mvseyvfn004 (XOM, 0.05263489, 3,270,224.07)

Unmatched orders: 0. Orphan fills: 0. risk.tradesToday = 4 agrees with four fills.

## 5. Where the record does not add up

1. XLE lot pricing conflated. Two fills at 1,239,853.17 and 2,555,200 are stored as one position of 0.13882925 units at 1,239,853.17. Blended cost is about 1,795,957 per unit (249,331.42 / 0.13882925), while the reported unrealised loss of -77,203.53 marks every unit, including the tranche bought at 2,555,200, at the first tranche price. The position record has no lot breakdown, cost basis or weighted average. This is the one valuation item that does not add up.

2. Fees are inferred, not itemised: 1,002.92 IDR is only the residual.

3. Risk-check NAVs are point-in-time, not ledger NAV: measured.nav per order is 1,000,000; 999,840; 1,147,519; 1,147,321, against final NAV 1,146,976.29. They must not be read as account NAV.

4. The promoted XOM 10/30 trend strategy carries a 290-bar backtest (+41.91 percent, 32 research trades), but the account holds only the one live XOM buy and realized PnL is 0; the research unit and the IDR account are not related by any FX rate in the file.

## 6. Closing

Matched: cash vs capital (0.00); position marks vs gross and net (649,438.52); NAV vs cash + market value (1,146,976.29); leverage 0.5662 vs gross / NAV; open-position count 3; all four orders matched to fills. Does not add up: XLE single-lot mark across two entry prices, and non-itemised fees. Not verifiable from this file: custodian or broker statement, fee schedule, lot-level valuation, dated price marks beyond the snapshot, and any FX between account currency and the research unit.
