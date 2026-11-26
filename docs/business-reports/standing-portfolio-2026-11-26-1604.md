# Standing portfolio patrol — 2026-11-26 16:04

Source: state/business-snapshot.json and state/business-market.json, 2026-11-26; figures agree with the risk engine.

## 1. Capital

- NAV: 933,129.87 IDR, 93.31% of the 1,000,000 IDR starting capital
- Cash: 933,411.28 IDR, 100.03% of NAV
- Gross exposure: 284,509.04 IDR, 30.49% of NAV (0.30x leverage, fixed limit 2x)
- Realised P&L: -63,738.22 IDR, -6.83% of NAV
- Fees paid: 6,919.48 IDR, 0.74% of NAV
- Open positions: 2, holding 284,509.04 IDR gross (30.49% of NAV), 2 of the 6 permitted
- Net exposure -281.41 IDR (-0.03% of NAV); drawdown 6.69% vs the fixed 25% ceiling; kill switch off; 0 trades today

## 2. Exposure

- Equities: 142,113.82 IDR (15.23% of NAV), AAPL long
- ETFs: 142,395.23 IDR (15.26% of NAV), GLD short
- Indices 0, FX 0, digital assets 0, futures 0 (0.00% of NAV each)
- Idle cash: 933,411.28 IDR (100.03% of NAV). Net of the GLD short, uncommitted capital is 791,016.05 IDR (84.77% of NAV).

Coverage: 29 instruments, 3 untradable (NVDA 31.5% move on 2026-11-23, CL 30.5% of sessions missing, GC no cached series). The market file's `gaps` array is still empty, so the gap the earlier patrol today flagged is unfixed.

## 3. The one risk

The largest risk is being flat while capital sits idle: 791,016.05 IDR (84.77% of NAV) is uncommitted and earns nothing, the two live lines net to -281.41 IDR (-0.03% of NAV), and NAV sits 6.69% below peak after -63,738.22 IDR realised (-6.83% of NAV) and 6,919.48 IDR of fees (0.74%). Supply, not appetite, is the constraint: seven strategies failed today, six promotion refusals with held-out Sharpe between -1.14 and 0.55 plus AUDUSD 30-day momentum at 0.87 against a floor of 1. Three promoted rules are at target and two have no entry signal, so 0 orders were placed.

## 4. The one opportunity

No promoted strategy offers an entry right now: the last desk run skipped all five (GLD on both rules and AAPL "already at target", IWM and XMRUSD "no entry signal"). The closest is IWM-mean_reversion-entry1-5-period10, re-promoted today; its missing signal is IWM closing 1.5 standard deviations below its 10-bar mean (4.4% measured drawdown, 0.81 held-out Sharpe). If that fires, the rule permits a long IWM at the book's standard target size, 139,969.48 IDR (15.0% of NAV), giving 3 positions of 6 and gross 424,478.52 IDR (45.49% of NAV), inside every fixed limit.

## 5. The one action

Commission a re-test of AUDUSD-momentum-lookback30-threshold0, 0.13 Sharpe short of the floor, so the idle 84.77% of NAV gains a promoted rule in the FX family, where exposure is 0.00%.

Simulated capital. No live broker, no real money.
