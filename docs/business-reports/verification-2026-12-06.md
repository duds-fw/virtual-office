# Verification of the 2026-12-06 business reviews

**Who wrote this:** the owner-facing session, acting as verifier. **When:** 2026-12-06, 08:05–08:20 WIB.
**Why:** the owner's decision `dec_tz21z` (answered 08:14 WIB, option a) puts the office's own autopilot tick
in charge of executing the queue, and this session in charge of verifying what it produces. This note is that
verification for the 2026-12-06 reviews, kept as a separate kind of file so the day's deliverables of record
are not rewritten.

**Deliverables of record verified** (all three written by the office's own tick, all three closed on the board
by it, all three now committed):

| Task | Deliverable of record | Verdict |
|---|---|---|
| task_je7tpw (owner brief) | `docs/business-reports/brief-2026-12-06.md` | accepted unchanged — 923 bytes, quoted whole by the digest (920 characters of a 1,200 quota), `briefPromotionClaims` empty |
| task_v3dynt (risk) | `docs/business-reports/risk-2026-12-06.md` | accepted **after three corrections** |
| task_8gxtvi (positions) | `docs/business-reports/positions-2026-12-06.md` | accepted **after one correction** |

## 1. Corrections made to the deliverables of record

Every figure below was re-derived from the office's own state and code before the change; nothing else in the
two reports was touched.

1. **The largest order on record was mis-stated as 15.0137% of NAV.** `ord_mw2yqwkb005` is 151,693.69 IDR
   against the 959,119.94 IDR NAV it was checked against — **15.82%**, not 15.0137%. (The report now says so
   and adds that no order was placed today.)
2. **The daily-loss brake was reported as untestable.** It is measurable: `portfolio.dailyChange()` reads
   **−0.35% (−3,228.51 IDR)** today against the 5% cap — 4.65 points of headroom, nowhere near binding. The
   report also claimed a worst day of −4.8514% on 2026-11-06, a figure the record does not contain: the equity
   curve stores no daily-change field, and the worst 24-hour change it holds is **−2.49%** (2026-12-05's
   predecessor point, 2026-11-05 against 2026-11-04). The report now says the figure is computed, not read.
3. **Both open legs were dated to the wrong day.** The GLD fill `ord_mx9uqtf0007` and the XMRUSD fill
   `ord_mx9uqthk011` were struck at **2026-12-05T03:27:42Z = 10:27 WIB on 5 December**, not on 2026-12-06.
   The report now says 2026-12-05, 10:27 WIB.

## 2. Findings that did not make the deliverables of record

These came out of two independent second passes over the same book and are recorded here because they were
verified and would otherwise be lost.

1. **`maxLeverage: 2.0` is not an independent backstop.** Committed notional is measured at cost
   (`|units × avgPrice|`, `portfolio.js:204`) while the gross cap is measured at market value, so committed
   ≥ gross whenever prices sit at or below entry. For leverage to bite (committed > 2×NAV) while gross stays
   clear, the book must be more than half below cost — and a book that far under has already pulled NAV down,
   so the 25% drawdown brake fires first or at the same time. Today's book is hedged (a long and a short of
   the same size), so NAV does not move with the mark at all: cash = NAV = 926,880.24 and committed notional
   is fixed at 278,401.40. Leverage reads 0.3004x against a 2.00x cap and does not tighten as prices fall. A
   limit that cannot bind is not a control. Setting it to 1.0, or deriving it from `maxGrossExposurePct`, would
   make it one — with a regression test showing it refusing an order while gross, drawdown, position and order
   caps are all clear. **Reported, not changed.**
2. **The deliverable of record argues the opposite** — that `maxLeverage` 2.0 is fine because committed
   notional is a distinct quantity from gross, and that `maxDrawdownPct` 25% is the loose one, because the
   promoted `XMRUSD-mean_reversion-entry2-period30` rule carries a 23.58% backtest drawdown. That argument is
   worth carrying: it is about live slippage against a strategy's own tail, which the leverage argument does
   not cover. Both findings stand; they answer different questions.
3. **The unrealised 0.00 on both legs is stale by construction, not a coincidence.** GLD's entry is 346.91 USD ×
   18,407 IDR/USD = 6,385,572.37 IDR and XMRUSD's is 280.81 × 18,407 = 5,168,869.67 IDR — exactly the marks on
   the book, because both entries were struck on the 2026-12-04 close at a cached FX rate dated 2026-12-05, and
   neither the price series nor the FX cache has moved since. Until they refresh, the mark cannot move, so
   "no open loss" carries no information about current performance. The XMRUSD −21.42% session is the
   2026-12-04 bar, behind the 2026-12-05 entry, not ahead of it.
4. **The 5% daily-loss brake is a trading brake, and its anchor drifts.** The check lives inside `checkOrder`
   (`risk-engine.js:205-213`) and is reached only through `submitOrder`, so it fires on the next order rather
   than at the close of the day. Its number comes from a rolling 24-hour window: −0.35% now, and 0.00% once
   the 2026-12-05 equity point ages out of that window. A brake on a drifting anchor has no fixed trip point.
5. **The `near()` ladder covers three of the nine limits** (`near_max_position`, `near_max_gross`,
   `near_daily_loss`; `risk-engine.js:336-358`). A book at 95% of the drawdown cap, or on its 20th trade of the
   day, raises nothing. All 30 orders ever checked carry zero warnings, which agrees with the book never
   having run near a limit.

## 3. Two delegate artefacts were deleted before they could be committed

This session delegated three tasks and made **three subagent calls — the tick's cap, not over it**. All three
delegates produced usable work. Two of those artefacts were then removed from the working tree by the office's
concurrent autopilot tick before they could be committed:

- `docs/business-reports/risk-2026-12-06-0753.md` (the researcher's second risk pass, ~13 KB) — deleted;
  its substance is preserved in §2 above and the corrected deliverable of record.
- `docs/business-reports/positions-2026-12-06-0753.md` (the researcher's second position pass, 11,956 bytes) —
  deleted; it had independently reached the same fill-date correction and the same "stale by construction" mark
  reading, so its findings are in §2.1–2.3 as well.

Nothing was reverted and nothing was hidden: the office's tick is the executor, it wrote the deliverables of
record, and the correction of three wrong figures is recorded above and in the commit that made them. The
house naming that keeps a second same-day report of the same kind under an HHMM suffix does not survive a
concurrent writer on the same paths — under the single-executor model now in force, one report of each kind per
day is the rule, and this session's job is to correct and verify it rather than to add a second copy.

## 4. Model of record

Owner decision `dec_tz21z`, answered 08:14 WIB: **the office's autopilot tick executes the office queue; this
session verifies, commits, corrects and reports.** No code fix is owed for the collision — the collision was
two executors on one board, and there is now one.
