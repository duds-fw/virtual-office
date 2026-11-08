# Title payload sanitization

A task title that carries an HTML/JavaScript payload is stored and served unchanged, then rendered as text, not markup.

- Storage: `agency.js:1459` keeps `title` verbatim (`title: title || 'Untitled task'`); `updateTask` trims only (`agency.js:2473`). `state()` returns it unfiltered (`agency.js:2316`).
- Service: `server.js:2708` emits it as JSON via `JSON.stringify`; JSON is treated as data, not HTML.
- Rendering: FOUNDRY's `esc()` escapes `&<>"'` (`public/app.js:82-86`). Task titles reach the DOM only through it: `public/app.js:871` (`t.title`), `:883` (`d.title`), `:1085` (`taskTitle`), and `:989` (`currentTask`).
- Why: HTML entity encoding makes `<script>` etc. inert text; no title path uses `eval` or raw `innerHTML`.
- Regression: `tools/activity_journal_test.js:243-275` (AC5) stores the payload verbatim and the browser proof confirms no markup or execution.

Constraints unchanged: sanitization lives at render time; storage stays faithful. Other unescaped DOM sinks (`public/index.html:441/953/958/971`, F-15/F-16) are not covered by this app.js path.