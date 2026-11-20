# Standing reconciliation - 2026-11-20 14:07
Source: /home/stocks/state/business-snapshot.json (generatedAt 1795154863762). No order placed, nothing promoted.

MISMATCH vs supplied ground truth - book advanced since that snapshot:
account: nav 931748.8267951786 (gt 933543.73); cash 792789.663604439 (gt 793349.05); gross 418651.6267074031 (gt 140194.68); net 138959.1631907396 (gt 140194.68); leverage 0.4493181152128599 (gt 0.1502).
cash+net = 931748.8267951786 = NAV (OK). cash+gross = 1211441.2903118421 != NAV; gap 279692.4635166635 = 2x GLD short 139846.23175833176 (gross includes short notional; cash already holds proceeds - not corruption).
positions 3 (gt 1): AAPL buy 0.02179093985297899 val 138959.1631907396 pnl -1888.2163172140265 (gt 0.02179/140194.68/-652.70); GLD sell 0.022847996072243058 val 139846.23175833176 pnl 0; IWM buy 0.02898414701193864 val 139846.23175833176 pnl 0. openPositions 3.
orders 26 (gt 24), all status filled, open 0; fills 26 (gt 24), unique ids, 1:1 with orders, no dup. newest fill at=1795154863696 (~2026-11-20), not 1795066166153 (gt; now 3rd). New orders 2026-11-20: ord_mwokutsg007 IWM buy, ord_mwokutrj005 GLD sell - these opened the 2 extra positions.
Unsettled/non-filled: none. Duplicated fills: none.
