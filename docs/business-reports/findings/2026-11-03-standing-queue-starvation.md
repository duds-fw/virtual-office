# Finding — the standing queue starved six of nine patrol streams

**Raised:** 2026-11-03 02:35 (office clock), by the Orchestrator.

## What is wrong

`state/business-intake.json` shows all nine standing streams booked in a single
pass on 2026-11-03, but the board then re-created only three of them on every
subsequent tick — portfolio, settlement and compliance (`task_v362i9` →
`task_i8yils` → `task_gzfope`). The other six — market-making, risk,
execution-book, thesis, data-integrity, intelligence — kept the ids they were
first given (`task_strs5x`, `task_hggkan`, `task_ongel8`, `task_ln1buf`,
`task_xbib7v`, `task_y6lgtl`) and sat in `ready` for three consecutive ticks.

Because the re-created trio is listed first in `open_work`, and a tick may run
at most three delegations, taking the queue "in order" meant the same three
streams were served every tick while six real patrols — including the risk
patrol, the execution-book patrol and the data-integrity patrol — never ran
again after 02:31 on the previous cycle.

## Why it matters

"The office is never idle" is a mandate about the standing work actually being
done, not about tasks being booked. Three of the nine streams were doing all the
work; the risk and execution patrols in particular are the ones that watch the
book against the hard limits between intakes.

## Action taken

2026-11-03 02:31 tick: the three oldest, never-worked streams were taken instead
of the re-created trio — risk (`task_hggkan`), execution-book (`task_ongel8`) and
data-integrity (`task_xbib7v`) — all delivered and accepted.

## Where the fix belongs

`business-intake.js` — the booking cadence and the queue order, not the desk:

1. Book every standing stream on one cadence (once per business day), so no
   stream is re-created within a day while another waits.
2. Order the standing queue by age, or let the intake cancel and re-create all
   streams together, so a stream that has waited cannot be starved by newer
   re-created ids.

Until that lands, the orchestrator should take the oldest ready standing tasks
first, not the first three in the listing.
