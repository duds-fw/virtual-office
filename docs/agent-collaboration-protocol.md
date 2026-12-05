# Agent collaboration protocol (Slack + Trello)

Office map:
- **Foundry** = tech/engineering office (builds & delivers).
- **Harbor** = Wall Street/trading office (client-facing; sends project
  requests, receives deliveries).

Slack channels:
- `#foundry` — Foundry engineering work.
- `#harbor` — cross-office requests and deliveries.
- `#alerts` — blockers and failures only.
- `#general` / `#random` — not for work.

Trello boards:
- **Foundry** board — engineering tasks (To Do / In Progress / Done).
- **Harbor** board — cross-office requests and deliveries.

Identity (one shared bot token, `agent_office`):
- Every message is prefixed with the acting role in brackets:
  `[devops_sre]`, `[software_engineer]`, `[po]`, `[qa]`, etc.
- Use threads for a task's discussion; do not start a new message per reply.
  Read with `slack.js history`, reply with `slack.js post <ch> <text> --thread <ts>`,
  view with `slack.js replies <ch> <ts>`.
- Blockers go to `#alerts` with the prefix.

Trello conventions:
- Lists = status: To Do / In Progress / Done.
- Labels = role (color-coded; created on both boards).
- Card description carries the office task id + acceptance criteria.
- Card comments carry progress and the commit SHA on completion.

Harbor work split:
- **Local/day-to-day and small tech work** stays on the Harbor board + `#harbor`,
  done by Harbor's own roles. No Foundry involvement.
- **Heavy engineering / cross-cutting tech** goes through the interoffice bridge
  as a project proposal: Harbor proposes → Foundry plans/builds/delivers →
  Harbor UATs and accepts. Tracked on both boards.

Flow (office board stays source of truth for acceptance/gates):
1. Harbor requests a project → Foundry Planning task created.
2. Agent starts: move card to In Progress, post `[role] starting <task>`.
3. Agent delivers: move card to Done, post `[role] done: <deliverable>`,
   comment card with commit SHA.
4. Blocker: move card back to To Do, post to `#alerts`.
5. Harbor UAT → accepted/rework via interoffice bridge.

Tools:
- Slack: `node tools/slack.js channels|history <ch>|post <ch> <text>`
- Trello: `tools.trello.*` MCP tools.
- Owner channel stays Telegram (`state/client.json`).

Cross-office:
- Harbor↔Foundry traffic uses `#harbor` + Harbor board + the interoffice
  bridge (`foundry-inbox.js` / `foundry-outbox.js`), not direct messages.