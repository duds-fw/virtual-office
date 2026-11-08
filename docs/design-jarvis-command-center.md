# FOUNDRY · JARVIS Command Center — design & implementation plan

**Status:** implemented on this office's console · **Owner:** the console, not the
office engine · **State:** the engine's, read live.

## What this is

The office view used to be a floor plan: rooms, desks, blocky people and a
break room. It showed where people sat. It did not show what the office was
doing, because what the office does is not a place — it is **projects**, run by
**agents**, coordinated by **JARVIS**.

This document is the plan the implementation followed. It records the
decisions that the code cannot explain by itself.

## The operating model on screen

```
project intake → assessment → planning → work breakdown → agent allocation
→ task execution → monitoring → quality assurance → consolidation → delivery → closure
```

The engine's own pipeline is six stages (`registered → triaged → planning →
delivering → acceptance → done`, published by `/api/agency/vocabulary` as
`projectStages`). The console does **not** own that list: it reads it and maps
its own visual phases onto it. The engine's task statuses (`backlog`, `ready`,
`in_progress`, `review`, `blocked`, `done`, `cancelled`) are read from the same
vocabulary endpoint and used the same way.

JARVIS's operational state is therefore **derived**, never stored:

| JARVIS state | derived from |
| --- | --- |
| `OFFLINE` | the console cannot reach the office |
| `EXCEPTION` | blocked tasks, or open escalations |
| `REVIEWING` | tasks in review, or a project in acceptance |
| `DELIVERING` | a project in delivery whose tasks are all done |
| `EXECUTING` | tasks in progress |
| `ALLOCATING` | tasks ready and waiting for an owner |
| `PLANNING` | a project in the planning stages |
| `ANALYZING` | a project in registration/assessment |
| `RECEIVING` | a project registered in the last two minutes |
| `COMPLETED` | a project closed in the last two minutes |
| `MONITORING` | active projects, no work in flight |
| `IDLE` | no active project at all |

## Layers (the four the brief names)

| layer | owner | file |
| --- | --- | --- |
| project management | the office engine | `agency.js`, `project-pipeline.js` |
| orchestration | the office engine | `agency.js`, `foundry-inbox.js`, `foundry-outbox.js` |
| execution | the office engine | `model-router.js`, `work-queue.js`, `provider-availability.js` |
| visualisation | the console | `public/jarvis.js`, `public/jarvis.css` |

The console reads the first three and never writes to them. It has no endpoint
of its own and changes no API contract.

## Project source: human or office

A project records the entity that asked for it in `project.client`.

- `client === 'internal'` — the owner of this console, a human.
- any other `client` — an external organisation. The brief is explicit that
  an external office must not be assumed to be human-controlled, so external
  clients are treated as **autonomous offices**.

Offices are discovered from the data: the distinct external `client` values
plus the offices named on a handoff record (`project.handoff.to`). The network
panel and the organisational nodes are built from that set — no hardcoded
office list in the console.

## What the console reads

| source | endpoint | used for |
| --- | --- | --- |
| vocabulary | `/api/agency/vocabulary` | phases, stages, statuses, roles (D9) |
| live board | `/api/opencode/live` | projects, tasks, roster, escalations, metrics |
| journal | `/api/agency/activity` | the intelligence log |
| capacity | `/api/agency/capacity` | providers, models, runtime, resources, execution stats |

Nothing is invented. Where a number cannot be read from the engine, the panel
says so instead of filling it in.

## Simulation

The old console had an invisible fallback simulation: when the office could
not be reached, the browser invented tasks and showed them as if they were
real. That is gone. The command centre shows `OFFLINE` and says what it cannot
see.

A **SIMULATION** mode exists and is switched on deliberately from the control
bar. While it is on, the whole viewport carries a `SIMULATION` badge and the
intelligence log says `SIM` on every line it writes. It never pretends to be
engine activity.

## Interaction

- **Click** an agent, a project or an office in the scene to inspect it.
- **Click** a project or an agent in the roster to focus the camera on it.
- The detail card (`#inspector`) shows the focused object: JARVIS itself, a
  project's lifecycle, or an agent's work.
- `PAUSE` stops the animation loop; `HUD` hides the overlays; `SIMULATION`
  starts the labelled demo.
- Keyboard: `Escape` clears the focus, `P` pauses, `S` toggles simulation.

## Responsiveness

- **Desktop (≥1180px):** three columns — project rail, the JARVIS core,
  workforce/infrastructure/log rail.
- **Tablet (820–1180px):** the core keeps the middle, the rails collapse into
  a drawer that slides over it.
- **Phone (<820px):** the core keeps 44vh at the top, a tab strip jumps to
  each panel, and the panels stack below it. The layout is rebuilt, not
  shrunk.

## Motion

`prefers-reduced-motion: reduce` stops ring rotation, packet travel, particle
drift and camera easing. The console still works; it simply holds still.

## Verification

- `node tools/ui_verify.js` — the sweep, desktop and phone, including the new
  `jarvis` and `jarvis-project` screens.
- The office's rule: a client-visible change is not accepted until it has
  been looked at in a real browser.
