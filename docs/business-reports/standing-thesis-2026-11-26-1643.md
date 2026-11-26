# Standing Thesis Refresh — 2026-11-26 16:43 (08:43Z)

Lane: Thesis · Task: task_snhku3 (owner aie) · Candidate file: `/home/stocks/state/business-candidates.json`
(date 2026-11-26, generatedAt 1795665181218 = 06:33:01Z, 40 candidates, data through 2026-11-25)
Promotion criteria in force: in-sample sharpe ≥ 1.0, max drawdown ≤ 0.25, trades ≥ 30,
out-of-sample trades ≥ 10, out-of-sample sharpe ≥ 0.5.

## The strongest candidate now, and the fact that would change the call

**XMRUSD-mean_reversion-entry2-period30** is the strongest candidate the office holds today, and
not because of its headline: its in-sample sharpe is only 1.072, the lowest of the five rules that
clear every criterion. It is strongest on the evidence that is hardest to manufacture. It is
measured on 724 daily bars from 2024-12-02 to 2026-11-25 — the longest history in the file, and
the only candidate whose sample spans a full crypto cycle — and its out-of-sample record is 29
held-out trades at sharpe 1.434 and +38.07% return with an out-of-sample drawdown of 11.20%,
against 81 in-sample trades at 49.4% hit rate and 3.17 profit factor. The market itself is
tradable (XMRUSD, 724 bars, last 517.21, +1.50% on the day and -16.14% over 20 days), so the
rule is shippable in a way the best-looking rule in the file is not. It is already promoted and
live in the registry, and at the 08:43Z desk run it was skipped with "no entry signal" — the rule
is ready, the trigger has not fired.

**The fact that would change the call is the in-sample drawdown.** XMRUSD's own measured
max drawdown is 23.58% against the 25% criterion: 1.42 percentage points of headroom, the
tightest of any live rule. The next daily re-measurement is the moment this thesis moves in either
direction — a drawdown reading above 25% demotes the rule, and because the rule holds no position
that costs nothing; a held-out sharpe falling below 0.5 does the same. Nothing else in the live
set is close to a criterion floor. AAPL-trend-fast10-slow20 sits at 11 out-of-sample trades
against a floor of 10 (one trade of headroom) and carries a live 142,114 IDR position, so if that
count falls below 10 the demotion arrives with an exit attached. XMRUSD is the opposite: a
demotion would cost the office nothing and a trigger would deploy the strongest held-out base in
the book.

## The near-miss that is one measurement away from promotion

COMP-mean_reversion-entry2-period30 fails exactly one of the five checks: in-sample sharpe 0.815
against the 1.0 floor. Everything else clears — out-of-sample sharpe 2.320 over 10 held-out
trades, 31 in-sample trades, max drawdown 3.98%, and the instrument is tradable (302 bars,
longest hole 1 session, 10 missing sessions, all within holiday tolerance). The fact that would
change it is the next re-measurement crossing sharpe 1.0; no floor would have to be moved. It
would also add a market the book does not hold: the live exposure is one US equity long and one
US ETF short, with no index, no FX, no digital asset and no futures leg.

Its sibling COMP-mean_reversion-entry2-5-period20 passes both sharpe floors (1.078 and 2.000) but
fails both trade floors (11 trades against 30, 5 held-out trades against 10). Thin evidence with
good ratios is the case the floors exist to refuse, so this one stays where it is.

## Why the best numbers in the file are not shippable

CL-mean_reversion-entry1-5-period10 carries the strongest numbers in the candidate file —
in-sample sharpe 2.350, out-of-sample sharpe 2.545, profit factor 16.24 — and it was refused by
the strategy layer at the 08:43Z run. Two independent reasons: it fails the trade floors (22
in-sample trades against 30, 5 held-out trades against 10), and its market is not tradable
(CL, 116 bars, "30.5% of expected sessions missing"). A rule measured on a series with a third of
its sessions missing is not a rule with a good track record; it is a rule measured on less data
than its own floors require. The same run refused six candidates, each on a single failing
measure: CL-mean_reversion-entry1-period10 (9 held-out trades), JPM-mean_reversion-entry1-5-period10
(in-sample sharpe 0.55), XLE-trend-fast10-slow20 (held-out sharpe -1.14), XOM-trend-fast10-slow30
(0.31), XOM-trend-fast10-slow40 (0.02 and 24 trades) and XOM-trend-fast15-slow20 (-0.36).

## Lane state

Five candidates clear all five criteria, and those five are exactly the five promoted strategies
in the live registry (AAPL-trend-fast10-slow20, GLD-momentum-lookback30-threshold0,
GLD-momentum-lookback30-threshold0-02, IWM-mean_reversion-entry1-5-period10,
XMRUSD-mean_reversion-entry2-period30). The research lane therefore has no un-promoted passer
today: every rule that measures well is already live, and every rule not live failed a floor on
the current measurement. There is nothing to promote this run, and the desk placed no order.

Reporting note, carried forward and unchanged: the append-only promotion log still holds older
measurement strings (e.g. the IWM note reads "297 bars … 2025-11-17") while the live candidate
file is measured on 303 bars through 2026-11-25. `status` is the authoritative field and the
current measurement is the one to quote.

The office trades simulated capital only: live trading OFF, real capital OFF, external
publishing OFF. No order is placed until the deterministic risk engine approves it.
