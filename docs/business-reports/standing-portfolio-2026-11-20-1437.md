# Standing Portfolio Patrol — 2026-11-20 14:37

Sources: `state/business-snapshot.json` (generatedAt 1795156630735 = 2026-11-20T06:37:10.735Z, 14:37 local UTC+8) and `state/business-market.json` (generatedAt 1795156630712). Every figure below comes from those two files. Amounts in IDR.

## Capital

- Starting capital 1,000,000; NAV 931,748.83; cash 792,789.66 (85.09% of NAV).
- Gross 418,651.63 (44.93% NAV); net 138,959.16 (14.91% NAV); leverage 0.4493x.
- Realized P&L -59,725.28; fees paid 6,637.67; drawdown 6.83%; 3 open positions; 2 trades today; kill switch off.

## Exposure (as % of NAV)

| Symbol | Side | Value | % NAV |
|---|---|---|---|
| AAPL | buy | 138,959.16 | 14.91% |
| GLD | sell | 139,846.23 | 15.01% |
| IWM | buy | 139,846.23 | 15.01% |

Unrealised P&L: AAPL -1,888.22; GLD 0; IWM 0. The long IWM and short GLD nearly cancel, leaving net exposure at 14.91% of NAV.

## Risk

Both longs sit in a risk-off tape: IWM is -2.18% 1d, -5.11% 5d and -4.50% 20d, AAPL -1.60% 5d, and AAPL already carries -1,888.22 unrealised — the book's only losing leg, which a further decline widens.

## Opportunity

The GLD short is the one position aligned with its instrument's trend: gold is -9.17% over 20d and -5.55% over 5d, and `GLD-momentum-lookback30-threshold0` is promoted with a passing validation in the snapshot.

## Action

No new orders this patrol: hold the three positions and keep 792,789.66 in cash; re-check the AAPL long at the next snapshot.

## Hard limits — UNCHANGED

One instrument 20% NAV; whole book 100% NAV; leverage 2x; drawdown 25%; daily loss 5%; 6 open positions; 20 trades/day; one order 20% NAV.
