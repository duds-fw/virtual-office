# Standing reconciliation — snapshot 1795612329845

Source: `/home/stocks/state/business-snapshot.json` (date 2026-11-25, generatedAt 1795612329845). All amounts IDR. Recomputed from snapshot fields only.

## NAV bridge
- Capital: 1,000,000.0000000000
- Realised P&L: -63,738.2249914303
- Fees paid: -6,919.4805644937
- Unrealised P&L: +4,053.8909642567 (AAPL -201.2005416693 + GLD +4,255.0915059260)
- Computed NAV = 1,000,000 - 63,738.2249914303 - 6,919.4805644937 + 4,053.8909642567 = 933,396.1854083327
- Stated `account.nav`: 933,396.1854083331; difference -0.0000000004 (~4e-10), floating point.

## Cash bridge from fills
- 13 sell fills: proceeds +1,700,035.5227603775 (Σ units × priceIdr)
- 15 buy fills: cost -1,759,704.7594864645
- Net fill flow: -59,669.2367260870
- Fees: -6,919.4805644937
- Computed cash = 1,000,000 - 59,669.2367260870 - 6,919.4805644937 = 933,411.2827094193
- Stated `account.cash`: 933,411.2827094197; difference -0.0000000004 (~4e-10), floating point.
- Realised P&L (-63,738.2249914303) minus net fill flow (-59,669.2367260870) = -4,068.9882653433; explained exactly by -unrealised (-4,053.8909642567) + net exposure (-15.0973010866). No unexplained residue.

## Gross / net vs positions
- AAPL buy: valueIdr 140,646.1789662843; GLD sell: valueIdr 140,661.2762673709.
- Σ|valueIdr| = 281,307.4552336553 vs stated gross 281,307.4552336553; difference +0.00000000000004 (~4e-11), floating point.
- Σ signed (long - short) = -15.0973010866 vs stated net -15.097301086614607; difference ~5e-12, floating point.
- Stated cash + net = 933,411.2827094197 - 15.0973010866 = 933,396.1854083331 = stated NAV.
- Leverage gross/nav = 0.3013805495 vs stated 0.3013805494722390; drawdown 1 - nav/capital = 6.6603814592% vs stated 0.06660381459166692.

## Counts
- Orders: 28; fills: 28; every fill `orderId` maps 1:1 to a filled order id, no duplicates or orphans.
- `positions` array: 2; stated `account.openPositions`: 2.

## Non-numeric defect
- All 28 fills carry `"currency": "USD"` beside an IDR-denominated `priceIdr` (e.g. AAPL 6,463,575.25, XLE 1,270,722.96).
- The bridges reconcile only with `priceIdr` treated as IDR; the USD label is a metadata defect, not a numeric conversion. Reading it as USD would distort cash by ~four orders of magnitude.

Verdict: RECONCILED
Read-only patrol: no state changed; simulated book only, live trading and real capital off.
