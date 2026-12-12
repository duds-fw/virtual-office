<!-- office:board-history-record -->
# Foundry Support for Both Offices (Foundry + Harbor) — Planning Definition

**Task:** `task_m8sqn8` (Planning)  
**Phase:** Planning  
**Status:** Draft (planning deliverable; no implementation)  
**Owner (proposed):** Orchestrator / Product Owner to confirm (see Open Decisions)

## 1. Purpose

Define how **Foundry** (the tech/delivery office) supports **two office identities** — **Foundry** and **Harbor** — that share one office engine/runtime in this repository. The goal is a single, clear operating model for intake, prioritization, execution, communication, and boundaries so Harbor requests become trackable Foundry work without blurring authority or leaking credentials.

*Authority note:* D10 (`docs/agency-decisions.md`) defines the session-vs-office boundary (owner session vs office agency); it does **not** define a "two-site" inter-company model. The "two offices/companies sharing one engine" framing is an **assumption** from this task's scope and must be confirmed by owner (see §6).

## 2. Current Reality (from repo files)

**Known (evidenced):**
- `docs/collab-channels-setup.md`: Slack is used via `tools/slack.js` (bot token, Web API) for agent-to-agent and office-to-office comms; example channels include `#foundry` and `#harbor`. Telegram remains the owner channel (`state/client.json`); agents do not post to Telegram. Trello credentials are wired into `~/.config/opencode/opencode.jsonc` (`mcp.servers.slack/trello.environment`); setup script `tools/setup_collab_channels.sh` stores them (config mode 0600). Full replacement of internal board/comms with Trello/Slack is tracked separately.
- `collab-notify.js`: fire-and-forget task-transition side effects (Slack post + Trello card move). Reads credentials from `opencode.jsonc` (`SLACK_MCP_XOXB_TOKEN`/`SLACK_MCP_XOXP_TOKEN`, `TRELLO_API_KEY`, `TRELLO_API_TOKEN`). Never throws; best-effort.
  - **Office routing heuristic:** `isHarbor(task)` returns true when `task.title|description|projectId` contains `"harbor"` (case-insensitive); otherwise defaults to Foundry.
  - **Channel routing:** `blocked` -> `#alerts`; else `task.slackChannel || (isHarbor(task) ? 'harbor' : 'foundry')`. Channel name resolved via `conversations.list` (public/private, limit 200) before posting.
  - **Identity:** posts use `ROLE_IDENTITY` mapping (role -> display name/emoji) as Slack username/icon.
  - **Trello sync:** if task has `trelloCardId` and `trelloBoardId`, moves card to list by status (`ready/backlog/blocked -> To Do`, `in_progress -> In Progress`, `done/cancelled -> Done`) and adds a comment.
- `docs/collab-channels-mcp-plan.md`: **not present** (no file found).

**Unknown / not evidenced in these files:**
- No explicit "Harbor office" roster, project record, or separate engine instance in the read files; "two offices" exists as routing/identity convention in collab-notify, not as a formal data model.
- No documented Harbor intake SLA, priority contract, or dedicated capacity allocation.
- No separate credential sets per office (current config reads one Slack token and one Trello key/token).
- No confirmation that `#foundry`/`#harbor` Slack channels exist and bot is invited (setup doc lists it as manual step).

## 3. Operating Model

### 3.1 What "both offices" means
- **One engine, two office contexts.** The Virtual Office engine/board is the system of record for work. "Foundry" and "Harbor" are two operating contexts/clients served by the same delivery capability (Foundry tech team) unless owner decides otherwise (§6).
- **Backlog ownership:** Foundry owns the **delivery backlog** (engineering execution). Harbor owns **business intent, acceptance criteria, and domain decisions** for Harbor requests. A Harbor request becomes a Foundry board task/project only after intake captures scope, acceptance, and priority.

### 3.2 Intake (Harbor -> Foundry)
- **Entry channel:** Harbor posts requests in `#harbor` (Slack) using a structured brief; Foundry acknowledges in-thread. (Assumption: `#harbor` is the intake channel; confirm.)
- **Required brief format (minimum):** title, business goal, acceptance criteria (falsifiable checklist per D7/SOP), requested priority (P0-P3), requester/owner, target project/context, dependencies/risks, and "Harbor" marker (so routing/heuristics are unambiguous).
- **Conversion rule:** Foundry (Product Owner / Orchestrator per SOP) registers the request as a board task/project with: `projectId`/title containing explicit Harbor context, `slackChannel` set to `harbor` (or left for heuristic only when unambiguous), owner role, phase, and acceptance criteria. The Slack message/link is recorded in task description/deliverable notes for traceability.
- **Tracking:** Every accepted Harbor request maps to exactly one board task (or a project with child tasks). Status changes flow back via `collab-notify.js` to `#harbor` (or `#alerts` when blocked).

### 3.3 Prioritization & arbitration
- **Default rule:** Owner/Product Owner sets priority across both contexts. Foundry does not self-reorder cross-office priorities.
- **Conflict rule (Foundry vs Harbor demand):** escalate to Owner/PO with options (swap, parallelize, defer, add capacity). No silent reprioritization. Record decision as owner/agency decision when strategic (per D10/D7).
- **Capacity:** shared unless owner allocates dedicated Harbor capacity (§6). WIP/capacity limits follow existing SOP/role budgets.

### 3.4 Boundaries
- Harbor decisions (business rules, trading/domain acceptance, Harbor priorities) stay Harbor-owned.
- Foundry executes tech work (design/build/test/deploy/ops) and owns technical implementation decisions within approved scope.
- Foundry may refuse/flag requests that violate security, gate, or credential-boundary rules; refusal is reported with reason.

## 4. Communication & Routing

| Concern | Mechanism | Source / Rule |
|---|---|---|
| Foundry channel | Slack `#foundry` | `collab-notify.js` default for non-Harbor tasks |
| Harbor channel | Slack `#harbor` | `isHarbor()` heuristic or explicit `task.slackChannel='harbor'` |
| Blocked alerts | Slack `#alerts` | overrides normal channel on `blocked` status |
| Owner channel | Telegram (`state/client.json`) | owner-only; agents do not post to Telegram (setup doc) |
| Task->Trello sync | Trello card move/comment | requires `trelloCardId` + `trelloBoardId` on task |
| Escalation path | Agent -> Orchestrator/PO -> Owner (Telegram/decision record) | D10/SOP; strategic forks only to owner |

**Routing safeguards (required for implementation phase):**
- Prefer explicit `task.slackChannel` / `task.office` field over substring heuristic; keep `isHarbor()` as fallback for legacy tasks.
- Make routing deterministic and testable (unit test: Harbor task -> #harbor, Foundry task -> #foundry, blocked -> #alerts).
- Log/record delivery failures (currently console.error only) so missed notifications are visible.

## 5. Acceptance Criteria (testable)

1. **Harbor intake traceability:** A request posted as a Harbor brief can be converted into a Foundry board task that records requester, Harbor context, priority, owner role, phase, and acceptance criteria; the task is findable by Harbor name/id.
2. **Channel routing correctness:** For a task marked Harbor (`slackChannel='harbor'` or Harbor marker), status notifications target `#harbor`; for a Foundry task they target `#foundry`; a blocked task targets `#alerts` regardless of office (per current rule) — verified by automated test with mocked Slack/Trello calls.
3. **No cross-office credential leakage:** Foundry and Harbor notifications use only the configured bot credentials; no Harbor-specific secret is written to Foundry task payloads, logs, or repo files; credentials remain in `opencode.jsonc` (0600) / env, never committed. If separate office credentials are adopted, each office runtime reads only its own credential set (verified by config review + test).
4. **Boundary enforcement:** A Harbor business-rule change is not accepted as a Foundry-only technical decision; it is routed to Harbor owner/PO and recorded. (Process check: decision/escalation record exists.)
5. **Owner visibility:** Owner receives strategic conflicts/escalations via Telegram/decision channel, not via agent Slack impersonation.

## 6. Open Decisions for Owner (strategic)

1. **Service model:** Is Foundry a **shared service team** for both Foundry and Harbor, or does Harbor get **dedicated capacity** (named roles/hours reserved)? *Impact:* prioritization, SLA, and budget.
2. **Priority rule on conflict:** When Foundry and Harbor requests conflict, which wins by default (Harbor-first, Foundry-first, business-value/owner-call per case)? *Impact:* sequencing and escalation load.
3. **Identity model:** Confirm "two offices/companies sharing one engine" is the intended model (vs. separate engines/repos). *Impact:* credential separation, data isolation, and routing design.
4. **Credential separation:** Keep one shared Slack/Trello config for both contexts, or provision separate Slack apps/tokens (and Trello boards/keys) per office? *Impact:* leakage risk and operational overhead.

## Assumptions (explicit)

- A1: "Two offices sharing one engine" means shared runtime/board with logical separation by project/channel markers, not two deployed engines (unconfirmed).
- A2: `#harbor` is the Harbor intake/notification channel and `#foundry` the Foundry channel; both exist and bot is invited (manual setup per doc).
- A3: Harbor requests are accepted into Foundry backlog only after PO/Orchestrator triage (SOP/D10).
- A4: Existing interoffice bridge docs (`docs/interoffice-operations.md`, `docs/harbor-stafffoundry-bridge-plan.md`) may contain operational detail; this plan does not override them and should be reconciled during implementation.

## Suggested Next Implementation Tasks (for backlog, not executed)

- Add explicit `office`/`slackChannel` fields to task model (remove string-match ambiguity).
- Add routing unit tests for `collab-notify.js`.
- Add credential-scope check (per-office config) per owner decision #4.
- Document Harbor brief template in `docs/`. 
