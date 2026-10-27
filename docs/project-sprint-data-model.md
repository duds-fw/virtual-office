# Project & Sprint Data Model

Defines the entities, fields, and relationships used to track projects and sprints
through the office's planning and delivery pipeline, from registration through
done.

- **Project**: `id`, `name`, `goal`, `budgetHours`, `stage` (Registration → Done), `createdAt`, `ownerId`
- **Sprint**: `id`, `projectId`, `number`, `startsAt`, `endsAt`, `capacity`, `status`
- **Task**: `id`, `projectId`, `sprintId`, `title`, `status`, `role`, `estimateHours`, `assignee`
- **Role**: `id`, `name`, `capacityPerDay`, `skills`, `allocation`
- **Milestone**: `id`, `projectId`, `name`, `dueDate`, `criteria[]`, `status`
- **Relationships**: Project 1..n Sprint, Sprint 1..n Task, Task 1..1 Role, Project 1..n Milestone

Acceptance: a Project and Sprint can be created, linked, and retrieved with all
required fields populated and validated.