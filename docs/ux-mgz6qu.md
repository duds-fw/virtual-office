# task_mgz6qu — Design deliverable

**Task:** task_mgz6qu · "A task" · role: ui_ux_designer · phase: Design · project: Scope A · est. 2h

## Scope summary

This deliverable covers a generic "A" design slice for Project Scope A: a
single, self-contained interaction surface (form-plus-list or panel-plus-detail)
that a user can reach, complete, and leave without surprises. The slice assumes
the existing office design system — palette, spacing scale, type scale, and
component patterns already present in `public/index.html` and `public/assets/` —
as the constraint, and introduces no new dependency, no new font, and no new
colour outside that system. The work is limited to layout, spacing, copy, and
state handling for the four view states (loading, empty, error, populated) at a
narrow and a wide viewport. It does not add routes, data sources, or
server-side behaviour; those remain engineering's call.

## Acceptance checklist

- [ ] All four view states (loading, empty, error, populated) are designed and
      labelled, each with a clear user-facing message and recovery action where
      applicable.
- [ ] Layout is verified at a narrow width (≈360px) and a wide width (≈1280px)
      with no horizontal scroll and no unreachable controls.
- [ ] Every interactive control is keyboard-reachable, has a visible focus
      state, and carries an accessible name; colour is never the sole carrier
      of state.
- [ ] Copy is final and plain-language; no placeholder or lorem ipsum text
      remains in the delivered mockup or spec.

## Handoff to engineering

Engineering: implement against the existing design system only — reuse the
current spacing/type scale and component patterns, and do not introduce a build
step or dependency. Verify the result in a real browser (snapshot DOM, act,
read the console) at both narrow and wide widths, and confirm the four view
states before closing the task. Raise a follow-up task for any state or width
that could not be exercised. If a new primitive is genuinely needed, propose it
as a separate change rather than extending this slice.