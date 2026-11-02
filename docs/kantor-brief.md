# Kantor Planning Brief

## 1. Purpose and outcome

Kantor replaces the console's 3D office view with a 2D isometric room built from the office's own inline SVG and CSS. The outcome is a self-contained console screen with no external image, font or script dependency: it shows the live roster at desks, activity bubbles from the last 30 minutes, an activity feed, agent cards and a status bar showing office status, active tasks and active sprints. The work also preserves the existing Dashboard and agency panels and remains usable when the CDN is unreachable.

## 2. Scope and non-goals

In scope:
- Update `public/index.html` by removing the Three.js scene and its CDN import map.
- Draw all room geometry, desks, agents, speech bubbles, activity panel and status bar with inline SVG and CSS owned by the console.
- Read live data from endpoints already used by the console: `/api/opencode/live`, `/api/agency/state` and `/api/agency/activity`.
- Add a Kantor screen definition to `tools/ui_screens.js`.
- Add or update browser verification for the Kantor screen in `tools/ui_verify.js`.
- Keep the Dashboard view and existing agency panels functional.

Non-goals:
- No external artwork, fonts, scripts or binary assets in git.
- No change to server, API or authentication behaviour.
- No build step or generated assets.
- No copy of another product's artwork; only its information structure is reference.
- No changes to unrelated 3D scene code beyond removing it from the console path.

## 3. Interfaces and data sources

- Roster and site status come from `/api/opencode/live`.
- Active task and active sprint counts come from `/api/agency/state`.
- Activity bubbles come from `/api/agency/activity`.
- The room layout must tolerate any roster size returned by `/api/opencode/live`, arranging agents at desks without overlap.
- The console must continue to work when `cdn.jsdelivr.net` is unreachable.

## 4. Delivery sequence

The task walks the standing project phases and their owners:
1. Planning (Product Owner, current phase): scope, constraints and acceptance checklist.
2. Analysis (Product Owner / Orchestrator): verify endpoint payloads and console structure.
3. Design (UI/UX): specification in `docs/kantor-ui-spec.md`.
4. Development (Software Engineer): implementation in `public/index.html`, screen definition in `tools/ui_screens.js`, test updates in `tools/ui_verify.js`.
5. Review (QA, Network and Security, SOC): browser verification and unbundled-network checks.
6. Deployment (DevOps, Cloud Engineering, IT Infrastructure, DBA): local commit and restart-safe release checks.
7. Operations (Service Desk and support roles): handover notes for console maintenance.

Dependencies: Design cannot start without this brief and project acceptance criteria. Development cannot start without the room specification. Review depends on the Kantor screen being present and the console drawing without CDN access.

## 5. Acceptance checklist

The project checklist remains binary and is not pre-populated. It covers:
- ac_1: the room is drawn from inline SVG/CSS and no external image, font or script is loaded.
- ac_2: every agent reported by the live agency state is drawn exactly once.
- ac_3: a speech bubble with a 30-minute activity line appears for each agent that has one, and no bubble appears for agents without.
- ac_4: the status bar shows office status, active task count and active sprint count, matching `/api/agency/state`.
- ac_5: no horizontal scrollbar at 1440x900 and 390x844.
- ac_6: `public/index.html` contains no three.js import or `cdn.jsdelivr.net` reference, and the screen still draws with the CDN unreachable.
- ac_7: `tools/ui_verify.js` exits 0 with the Kantor screen defined.
- ac_8: a browser check through the Playwright MCP server shows the room drawn with the live roster and a screenshot reference.

## 6. Risks and mitigation

- Risk: removing Three.js prematurely breaks the current console if the SVG replacement is not complete. Mitigation: keep Dashboard and agency panels independent and replace the office view last.
- Risk: a fixed desk layout clips agents for large or small rosters. Mitigation: define a deterministic roster-driven layout algorithm before implementation.
- Risk: external assets remain through imports or styles. Mitigation: search `public/index.html` and generated screens for remote URLs before review.
- Risk: acceptance verification relies on timings or viewport assumptions. Mitigation: use explicit ready checks and separate 1440x900 and 390x844 captures in UI verification.

## 7. Budget and resourcing

The project budget is 32 hours. The planning task uses 16 hours and 4 points. The remaining budget covers Design at 4 hours, Development at 8 hours, Review at 2 hours and Deployment at 2 hours. The Product Owner is accountable for scope; the Software Engineer delivers implementation; QA verifies all criteria before acceptance.
