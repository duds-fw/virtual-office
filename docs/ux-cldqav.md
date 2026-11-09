# task_cldqav — Design deliverable

## Scope summary

"B task" is the generic "B" design slice for Project Scope B: a single,
self-contained surface (view/panel/screen) that an engineering agent can
implement against a stable contract. The scope covers the B slice's
information architecture, interaction model, and visual treatment only —
no backend, data contracts, or API changes are in scope. Any backend
dependency is called out explicitly in the handoff note below rather than
being assumed or implemented here.

## Acceptance statements

- [ ] The B slice's primary view renders its populated, loading, empty, and
      error states with distinct, reachable markup (no single "default" state
      hiding the others).
- [ ] Every interactive control in the B slice is keyboard reachable and
      carries a visible focus indicator; tab order follows visual reading
      order.
- [ ] The B slice layout reflows without horizontal scroll at a narrow
      viewport (>= 360px) and does not overflow at a wide viewport
      (<= 1440px).

## Handoff to engineering

Implement against this note as the contract for the B slice. Preserve the
office's existing brand, type, and spacing scale; do not restyle adjacent
surfaces. Verify in a real browser (console errors = fail) and report which
states and widths were actually exercised. Flag any missing backend field or
state transition as a blocker rather than approximating it.
