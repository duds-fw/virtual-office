# Implement Project/Sprint/Task Engine

This deliverable implements the Development-stage project/sprint/task engine for the Virtual Office, giving software_engineer-owned work (16h) a persistent model across project, sprint and task with lifecycle, gates and capacity integration.

- **Project model** — define the project record (id, goal, budget, window, status) with CRUD and stage transitions.
- **Sprint binding** — bind tasks to sprints, enforcing sprint start/end and project membership.
- **Task lifecycle** — implement task state machine (backlog → in_progress → review → done) with immutable history.
- **Gates** — wire quality, security and acceptance gates as blocking checkpoints before done.
- **Capacity** — compute role capacity utilisation from assigned tasks and refuse overload.

Acceptance check: a task moves backlog→in_progress→review→done only when all gates pass and capacity is available.
