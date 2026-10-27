# Design A Task

This document captures the entry-point design for a single task within the Scope A project, covering the Design phase layout decisions before delivery begins.

- **Layout:** Keep the form compact at 640px max-width with a stacked label-input rhythm, sectioned by purpose (identity, scope, acceptance).
- **Navigation:** Breadcrumb from Project → Scope A → Task; primary action bottom-right; cancel returns to the previous list view.
- **Responsive:** Collapse to a single column below 480px; headers shrink to 1.25rem; tap targets maintain 44px.

Acceptance check: rendering at 375px and 1440px shows no horizontal scroll and all fields remain tappable.