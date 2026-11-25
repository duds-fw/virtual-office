# Standing reconciliation — 2026-11-25 14:42

Source: `/home/stocks/state/business-snapshot.json` (date 2026-11-25, generatedAt 1795617729886). All amounts IDR; every figure recomputed from this snapshot's fields only.

## NAV bridge
- Capital: 1,000,000.0000000000
- Realised P&L: -63,738.2249914303
- Fees paid: -6,919.4805644937
- Unrealised P&L: +4,053.8909642567 (AAPL -201.2005416693 + GLD +4,255.0915059260)
- Computed NAV = 1,000,000 - 63,738.2249914303 - 6,919.4805644937 + 4,053.8909642567 = 933,396.1854083327
- Stated `account.nav`: 933,396.1854083331; difference -0.0000000004 (~4e-10), floating-point residue, not a material defect.

## Cash bridge from fills
- 13 sell fills: proceeds +1,700,035.5227603775 (Σ units × priceIdr)
- 15 buy fills: cost -1,759,704.7594864645
- Net fill flow: -59,669.2367260870
- Fees: -6,919.4805644937
- Computed cash = 1,000,000 - 59,669.2367260870 - 6,919.4805644937 = 933,411.2827094193
- Stated `account.cash`: 933,411.2827094197; difference -0.0000000004 (~4e-10), floating-point residue.
- Realised P&L (-63,738.2249914303) minus net fill flow (-59,669.2367260870) = -4,068.9882653433; explained by -unrealised (-4,053.8909642567) + net exposure (-15.0973010866) = -4,068.9882653433. Residual ~1e-11, no unexplained gap.

## Gross / net vs positions
- AAPL buy: valueIdr 140,646.1789662843; GLD sell: valueIdr 140,661.2762673709.
- Σ|valueIdr| = 281,307.4552336553 vs stated gross 281,307.4552336553; difference ~4e-11, floating point.
- Σ signed (long - short) = -15.0973010866 vs stated net -15.097301086614607; difference ~5e-12, floating point.
- Stated cash + net = 933,411.2827094197 - 15.0973010866 = 933,396.1854083331 = stated NAV.
- Leverage gross/NAV = 0.3013805495 vs stated 0.3013805494722390; drawdown 1 - NAV/capital = 6.6603814592% vs stated 0.06660381459166692.

## Counts
- Orders: 28 (all `status: filled`); fills: 28; all 28 fill `orderId` values map 1:1 to filled order ids, no duplicates or orphans.
- `positions` array: 2; stated `account.openPositions`: 2.

## Non-numeric defects
- All 28 fills carry `"currency": "USD"` beside IDR-denominated `priceIdr` (e.g. AAPL 6,463,575.25, XLE 1,270,722.96). Metadata conflict; reading it as USD would distort cash by ~four orders of magnitude.
- Both bridges reconcile only with `priceIdr` treated as IDR, consistent with `capital.currency: "IDR"`.
- XLE-trend-fast10-slow20 has `validation.result: "pass"` alongside `validation.refused` at 2026-11-25T14:42:09.631Z citing "out-of-sample sharpe -0.97 is below 0.5"; status `research`. No bridge impact.
- XOM-trend-fast10-slow30 and GLD-momentum-lookback30-threshold0 retain `demotedAt` earlier than a later `promotedAt`; lifecycle metadata only, no bridge impact.

Verdict: RECONCILED
Read-only patrol: no state changed; simulated book only, live trading and real capital off.
