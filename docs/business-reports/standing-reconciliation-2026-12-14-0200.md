# Standing Settlement Patrol — 2026-12-14 02:00

Account-level reconciliation passes: NAV 908,844.51 IDR = cash 1,047,469.32 + net -138,624.81; gross 684,050.38 = sum of the five position values; drawdown 9.12% matches the 1,000,000 IDR capital base.

Position-level mismatch found on GLD. The snapshot records a short of 0.0219982 units (value 137,873.08 IDR), but the fill history nets to -0.000693 units (flat) across 10 GLD fills (4 buys, 6 sells). The recorded unit count equals only the last two sells (0.0010105 + 0.0209877) and ignores the earlier paired round-trips. Impact: gross exposure overstated by ~137,873 IDR and openPositions should be 4, not 5; cash and NAV are internally consistent with the (incorrect) recorded position, so restating GLD flat moves NAV up by ~137,873 IDR once realized PnL is reconciled.

All other open symbols reconcile exactly: IWM +0.028162, MXNUSD -148.0506, CAT -0.0140252, EEM +0.129405.

Sources: /home/stocks/state/business-snapshot.json
