# Pipeline Task — UI/UX Design

Design the pipeline task screen for the Virtual Office, covering the full visual
surface a user sees when browsing, creating, and progressing a pipeline task.

- Layout: two-column layout with a left sidebar for task filters and a main
  content area rendering the task list and detail card; use the existing
  spacing and type scale from `public/index.html`.
- Navigation: primary tab bar across the top for stage switching (Registration,
  Triage, Planning, Delivery, Acceptance, Done), with breadcrumb context
  indicating the active project.
- Responsive: collapse the sidebar into a top filter sheet below 768px and stack
  task cards vertically; preserve tab scroll on narrow viewports.

Acceptance check: the screen renders correctly at 360px, 768px, and 1280px
widths with all six stage tabs reachable by keyboard.