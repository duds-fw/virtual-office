'use strict';
/**
 * task_attachment_test.js — the rules for the evidence a task carries.
 *
 * A task may carry attachments: the files that show its work. The office
 * stores the file under `evidence/<taskId>/` and records the attachment on
 * the task; the office serves the file back over its own credentialed route.
 *
 * What this suite holds:
 *
 *   - a new task carries no attachment;
 *   - a valid attachment is stored with its kind, name, summary and time;
 *   - the attachment list is readable from the board state and from the
 *     project detail;
 *   - an unknown kind, a name that is not a plain file name, an overlong
 *     summary and an overlong list are refused;
 *   - a refused patch leaves the task exactly as it was.
 *
 * Runs against an isolated state directory, never against live office data.
 */
const path = require('path');

const { prepareState } = require('./test-state');
prepareState('/tmp/agency-attachment-test');

const agency = require(path.join(__dirname, '..', 'agency.js'));

let pass = 0;
let fail = 0;
function check(label, cond, detail) {
  if (cond) { pass++; console.log(`  PASS  ${label}`); }
  else { fail++; console.log(`  FAIL  ${label}${detail ? ' :: ' + detail : ''}`); }
}

const CLIENT = { id: 'owner', kind: 'owner', matrixRole: 'client', name: 'Owner', scopes: ['board'] };

const project = agency.createProject({ name: 'Attachment project' });
const task = agency.createTask({ title: 'Carry evidence', projectId: project.id, estimateHours: 2 });
check('a new task carries no attachment', Array.isArray(task.attachments) && task.attachments.length === 0);

const ok = agency.updateTask(task.id, {
  attachments: [{ kind: 'screenshot', name: 'kantor-office-9012-mcp.png', summary: 'the office room as drawn' }],
}, CLIENT);
check('a valid attachment is accepted', ok.ok === true, JSON.stringify(ok.errors || ok.reason));

const fromState = agency.state().tasks.find((t) => t.id === task.id);
check('the attachment is stored on the task', fromState.attachments.length === 1);
check('the attachment keeps its kind and name',
  fromState.attachments[0].kind === 'screenshot' && fromState.attachments[0].name === 'kantor-office-9012-mcp.png');
check('the attachment keeps its summary', fromState.attachments[0].summary === 'the office room as drawn');
check('the attachment is stamped with a time', Number(fromState.attachments[0].at) > 0);

const detail = agency.projectDetail(project.id);
const detailed = detail.tasks.find((t) => t.id === task.id);
check('the project detail carries the attachment', Array.isArray(detailed.attachments) && detailed.attachments.length === 1);

const refused = [
  ['an unknown kind is refused', { kind: 'video', name: 'a.mp4' }],
  ['a name with a path separator is refused', { kind: 'file', name: '../escape.png' }],
  ['a name with a slash is refused', { kind: 'file', name: 'sub/file.png' }],
  ['an empty name is refused', { kind: 'file', name: '' }],
  ['an overlong summary is refused', { kind: 'file', name: 'a.png', summary: 'x'.repeat(281) }],
];
for (const [label, attachment] of refused) {
  const res = agency.updateTask(task.id, { attachments: [attachment] }, CLIENT);
  check(label, res.ok === false && res.reason === 'invalid_attachments', JSON.stringify(res));
}
const notAnArray = agency.updateTask(task.id, { attachments: 'screenshot.png' }, CLIENT);
check('a non-array attachment list is refused', notAnArray.ok === false && notAnArray.reason === 'invalid_attachments');
const tooMany = agency.updateTask(task.id, {
  attachments: Array.from({ length: 9 }, (_, i) => ({ kind: 'file', name: `f${i}.png` })),
}, CLIENT);
check('more than eight attachments are refused', tooMany.ok === false && tooMany.reason === 'invalid_attachments');

const after = agency.state().tasks.find((t) => t.id === task.id);
check('a refused patch leaves the task as it was',
  after.attachments.length === 1 && after.attachments[0].name === 'kantor-office-9012-mcp.png');

const replaced = agency.updateTask(task.id, {
  attachments: [{ kind: 'file', name: 'report.txt', summary: 'the run log' }],
}, CLIENT);
check('a patch replaces the list', replaced.ok === true && replaced.task.attachments.length === 1);
check('the replacement is the one stored',
  replaced.task.attachments[0].name === 'report.txt' && replaced.task.attachments[0].kind === 'file');

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
