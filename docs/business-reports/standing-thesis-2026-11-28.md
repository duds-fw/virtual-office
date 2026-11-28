# Standing thesis refresh — 2026-11-28

Simulated capital only — no live broker, no real money. Internal research note for a simulated book, not investment advice.

## Current book

- **AAPL** — side `buy` (long) — value 142,400.50673712543 IDR — 15.27% of NAV
- **GLD** — side `sell` (short) — value 142,682.4883526802 IDR — 15.30% of NAV
- **XMRUSD** — side `buy` (long) — value 139,969.39516407973 IDR — 15.00% of NAV

NAV 932,849.3623035369 IDR (capital 1,000,000 IDR); cash 793,161.9487550119; gross 425,052.39025388536 (45.56% of NAV); net 139,687.41354852496 (14.97%); leverage 0.4556; realised PnL −63,738.22; fees 7,199.42; drawdown 6.72% (ceiling 25%); 3 open positions; 1 trade today.

## What the desk decided today

5 decisions recorded: **5 skipped, 0 fired**; refusals 0 (refusalCount 0).

- GLD — `GLD-momentum-lookback30-threshold0` — skipped: "already at target"
- IWM — `IWM-mean_reversion-entry1-5-period10` — skipped: "no entry signal"
- AAPL — `AAPL-trend-fast10-slow20` — skipped: "already at target"
- XMRUSD — `XMRUSD-mean_reversion-entry2-period30` — skipped: "already at target"
- GLD — `GLD-momentum-lookback30-threshold0-02` — skipped: "already at target"

## Market view

Grouped by sign of ret20d; "flat" means |ret20d| < 0.5%. 26 of 29 instruments are tradable.

**Positive 20-day trend (1):** AAPL +3.42% (1d +0.43%, 5d +0.89%).

**Flat (1):** META −0.42% (1d +3.40%, 5d −1.05%).

**Negative 20-day trend (24)** — ret1d/ret5d/ret20d: MSFT −1.25/−3.61/−7.74; AMZN −3.12/−8.71/−3.99; GOOGL −2.13/−3.31/−15.94; JPM −0.11/−2.27/−6.65; XOM −0.09/−1.56/−13.15; SPY −0.29/−1.85/−7.20; QQQ −0.65/−3.88/−12.63; IWM +0.65/−0.46/−4.42; XLK −0.83/−4.90/−18.43; XLE +0.74/−0.64/−11.03; GLD +0.61/−4.03/−12.33; COMP +2.31/+1.05/−7.85; NDX +2.61/+0.79/−9.10; EURUSD −0.16/−0.30/−1.92; JPYUSD −0.18/−0.56/−1.44; GBPUSD +0.14/−0.02/−2.07; SGDUSD +0.05/−0.10/−0.88; AUDUSD +0.50/+0.04/−5.07; BTCUSDT −1.08/−2.20/−21.02; ETHUSDT −1.62/−3.59/−25.79; SOLUSDT +0.89/+1.31/−20.21; XMRUSD −10.75/−17.28/−31.96; BTCUSDT-PERP −1.08/−2.19/−21.02; ETHUSDT-PERP −1.63/−3.59/−25.79.

**Not tradable, excluded from the trend view (3):** NVDA — "move of 31.5% on 2026-11-23 is beyond what a stocks can do"; CL — "30.8% of expected sessions missing"; GC — "no cached series".

## Candidate pipeline

Thresholds are present in the file (`criteria`): minSharpe 1, maxDrawdown 0.25, minTrades 30, minOutOfSampleTrades 10, requireOutOfSampleSharpe 0.5. 40 candidate records: 5 pass, 35 fail; the file declares menuSize 41 and 1148 evaluated.

**Closest to promotion — `XMRUSD-trend-fast5-slow40`**, 4 of 5 checks, short on drawdown only: measured maxDrawdown 0.4081 against the 0.25 ceiling (sharpe 1.1937 ≥ 1, OOS sharpe 1.8379 ≥ 0.5, 70 trades ≥ 30, 12 OOS trades ≥ 10).

**Next — `CL-mean_reversion-entry1-5-period10`**: sharpe 2.3401 and drawdown 0.0185 clear, but 22 trades against the 30 floor and 5 OOS trades against the 10 floor — and CL itself is marked not tradable. `COMP-mean_reversion-entry2-5-period20` is similarly short on sample: 11 trades vs 30 and 5 OOS trades vs 10, with sharpe 1.0750 and drawdown 0.0195 clearing.

In-sample/held-out gap worth watching: `AMZN-mean_reversion-entry1-period20` shows OOS sharpe 4.4454 but in-sample sharpe 0.1999 and drawdown 0.3022 > 0.25 — two failed checks.

## Thesis in one paragraph

The book is 45.56% gross and 14.97% net long across three ~15% positions: long AAPL on the only positive 20-day trend among tradable instruments (+3.42%), short GLD on a −12.33% 20-day trend, and long XMRUSD against a −31.96% 20-day trend purely on a mean-reversion rule whose held-out Sharpe is 1.4260 against the 0.5 floor. It is a set of small, rule-sized bets — 6.72% drawn against a 25% ceiling, −63,738.22 IDR realised — not a directional call on the tape, since 24 of 26 tradable instruments have a negative 20-day trend. The single falsifier: `XMRUSD-mean_reversion-entry2-period30`'s held-out Sharpe falling below 0.5 at re-measurement while the position stays long into a falling trend, which would leave the book with no position not already confirmed by its own trend.

## What would change the view

1. AAPL ret20d crossing below 0 (now +3.42%): no long left that agrees with its own 20-day trend.
2. Any promoted rule's out-of-sample Sharpe below 0.5 at re-measurement (lowest now IWM 0.8070; precedent: XLE 10/20 −1.14, XOM 10/30 0.31, NVDA −0.63 demoted).
3. Drawdown past the 25% ceiling — NAV at or below 750,000 IDR (now 932,849.36, 6.72% drawn).
