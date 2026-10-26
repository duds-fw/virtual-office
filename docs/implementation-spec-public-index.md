# Implementation spec: `public/index.html`

Target file only: `virtual-office/public/index.html`. No server, API or auth changes.

## D9 vocabulary and phase-room mapping
- Retain `loadVocabulary()` (477-487) and derived constants (489-498). Do not add task-status, phase, gate or role literals.
- Preserve one `PHASE_ROOM` map at 595-600, keyed by `VOCAB.phases`; keep `ROOM_SLOTS` positional layout only. Agent placement keeps using `PHASE_ROOM[homePhase]` (649-669, 830-839).
- Keep the loader's `apiFetch` path; the D9 vocabulary endpoint remains auth-protected. Static-source test adjustment is out of scope.

## Layout, spacing, labels
- Reuse existing `:root` tokens and `.panel`, `.card`, `.agent`, `.stat`, `.feed` components. Standardize section spacing at 8px; avoid new components.
- Promote 8-9px helper text to 10px in popup board/workload/escalation rows only where repeated.
- Station labels come from engine phases (575).

## Department and agent clarity
- Group rows in `renderAgentList()` (912-928) and popup team list (1528-1545) by first phase. Keep the existing badge, name, role and status dot styles. Role/department originates from `r.title`.
- `popup-team-count` stays the online count.

## Work activity visibility
- Keep engine journal read (`syncActivity`, 750-757) and popup feed render (1546-1578). Reuse `.feed` line markup and text-safe `el()` insertion.

## Responsive desktop/mobile
- Extend existing media queries (242-252): popup becomes full-width bottom sheet at <=680px; `scene-wrap` uses 40vh minimum height; hide orbit hint on coarse pointers.

## Explicitly deferred
- Hash routing, capacity retries, auth/session, store refactor, read-path purity (D9.6), CDN/Three.js reliability, escalation/security changes.
