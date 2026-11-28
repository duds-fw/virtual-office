# Incident — autopilot tick cannot run: shell denied to the orchestrator

Date: 2026-11-28
Severity: blocking (office idle, not trading)
Affected: every autopilot tick since 2026-11-28
Status: open — needs an operator change to the harness permission config

## What happened

The orchestrator's `shell` tool is refused before execution for every command,
including a no-op. Observed verbatim on repeated attempts:

    curl -s -H "X-Agency-Token: owner.$(cat /home/stocks/owner.secret)" .../api/agency/state
      -> Command interrupted by the user before it started.
    git -C /home/stocks/virtual-office status --porcelain
      -> Command interrupted by the user before it started.
    echo ok
      -> Command interrupted by the user before it started.

The refusal is uniform across commands, so it is not a per-command allowlist
miss: the shell action itself is denied (or gated behind an approval that never
arrives in an unattended tick).

## Consequence for this tick

- The board API is unreachable, so no task can be started, recorded, submitted
  or accepted. The review lane cannot be closed.
- `git` and `node` are unreachable, so no deliverable can be committed and no
  required check (`business_test.js`, `sop-consistency-check.js`, board tests)
  can be run.
- The desk was not run: no market refresh, no risk report, no snapshot.
- Because a deliverable that is not committed does not exist, no specialist was
  delegated: a written artifact could not be committed or recorded, and an
  uncommitted file would leave the office root dirty.

## What was still done

The three review-lane deliverables were read and adjudicated against their
tasks. All three are acceptable and need only `status: done`:

| Task | Deliverable | Verdict |
|---|---|---|
| task_ngg8q0 | docs/business-reports/standing-portfolio-2026-11-27-1542.md | accept |
| task_l503aq | docs/business-reports/standing-reconciliation-2026-11-27-1542.md | accept |
| task_vtqocd | docs/business-reports/standing-compliance-2026-11-27-1542.md | accept |

Each is simulated-capital only, ties to the snapshot it was written from,
checks the hard limits one by one, and marks unverifiable items (daily-loss,
external ledger) as unverified rather than asserting them.

## Recovery options (operator decision)

1. Allow the `shell` action for this agent, at minimum for
   `/home/stocks/virtual-office` with `node`, `git` and `curl` to `127.0.0.1:9013`.
2. Or expose the board token through an environment variable the `execute`
   runtime can read, so board calls can go over `fetch` without the secret ever
   entering the model context. `fetch` to `127.0.0.1:9013` already works; it
   currently returns `401 credential required`.

No order was placed and no risk limit was tested during this incident.
