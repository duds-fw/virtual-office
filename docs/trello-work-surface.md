# Trello as the work surface

Status: active (Foundry). Harbor's tree is a different code line and needs
the same module ported before its board syncs (see *Harbor* below).

Trello is where the work is visible and moved. The office board stays the
authority: it decides which moves are legal, and it alone accepts work.

## The board

Each office has one board (Foundry, Harbor). The lists are the task
lifecycle:

| List | Office status | Meaning |
|---|---|---|
| Epics | – | one card per open project |
| Backlog | `backlog` | captured, not ready |
| Ready | `ready` | passed Definition of Ready |
| In Progress | `in_progress` | being worked |
| Review | `review` | submitted, waiting for QA/PO |
| Blocked | `blocked` | needs a decision or another task |
| Done | `done` / `cancelled` | accepted by the office |

One project is one epic card in **Epics**, named `[EPIC] <project name>`.
Its description carries `Project: <id>`, the goal and the project's
acceptance criteria. A task card names its epic through `Project: <id>` in
the description; there are no custom fields on these boards, so the
description is the record.

## How a task becomes a card

A task is born in the office (`backlog`). It becomes a card only when it
leaves the backlog: that is the DoR gate. Cards are created by
`trello-sync` on its next pass, or by a role through the Trello tools using
the same description template.

Every card description starts with:

```
Task: <task id>
Project: <project id>
Owner: <owner or role>
Estimate: <hours>h
Sprint: <sprint id or ->
```

followed by the DoR and DoD checklists, the epic's acceptance criteria and
the task's context.

## Definition of Ready (Backlog -> Ready)

- the title says what the work is;
- the task is tied to an epic (project);
- the owner or role is named;
- acceptance criteria are written (the epic's, or the task's context);
- an estimate exists;
- dependencies are done and nothing blocks it;
- there is enough context to start without asking.

## Definition of Done (Review -> Done)

- the deliverable exists and is recorded on the task;
- tests pass;
- the acceptance criteria are verified by QA/PO;
- no blocker remains;
- the commit/date is in the task or card comments;
- the office accepts the task (`acceptanceStatus: accepted`).

Done is an office verdict. Moving a card to **Done** submits the task to
Review; it never accepts the work.

## Who owns what

- **PO** splits epics into tasks and keeps the DoR: a task that does not
  meet it stays in Backlog.
- **Hermes / Orchestrator** assigns the task to an eligible owner.
- **The role owner** works the task and moves its card.
- **QA** verifies the DoD and the acceptance criteria.
- **Orchestrator / PO / client** give the final acceptance.

The daily standup posts each role's done / doing / blocked / load report to
the office channel (see `notifyStandup` in `collab-notify.js`).

## Sync

`trello-sync.js` reconciles the board and the office:

- **push** – an office status change moves the card (and a task that left
  the backlog gets its card);
- **pull** – a card move is a *request*: the office applies it through its
  own transition rules. A refused move comments the reason and the card is
  put back. `Done` maps to `Review`.
- The last reconciled list of each card is stored in
  `state/trello-sync.json`, so a change can be attributed to one side: if
  the office moved the task, the card follows; if the card moved, the
  office is asked.

The office runs a pass every 5 minutes; `node tools/trello_sync.js` runs
one by hand. A scratch copy of the office never syncs (it shares the same
credentials and must not move real cards).

## Harbor

`/home/stocks/virtual-office` predates this module and has no
`collab-notify.js` / `office-paths.js`. Its board still needs:
`trello-sync.js`, the list rename, and a call from its server (or a manual
`node tools/trello_sync.js`). Its board id is already in `BOARDS`.
