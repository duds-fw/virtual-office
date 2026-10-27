# Design B Task

A focused design brief for the Scope B project's Design phase, scoped to two hours of work. This establishes the page-level structure and interaction model for the in-scope view, ensuring the resulting UI is consistent with the existing design language while covering the states a real user will encounter.

- Layout: use the existing content container and spacing scale; primary content sits above the supporting actions, with the key result grouped in a distinct, visually anchored region.
- Navigation: entry is reachable from the main sidebar, with a back control that preserves scroll position; no new chrome is added beyond the established pattern.
- Responsive: verified from 360px up to 1440px, single-column below 768px, action buttons stack full-width on narrow viewports.

Acceptance: navigating to the Scope B view on a 360px and a 1440px viewport renders without overflow, and the empty/error states each show the expected fallback.