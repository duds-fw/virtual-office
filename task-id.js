'use strict';
/**
 * task-id.js — the one owner of a task id's shape and derivation.
 *
 * Why this rule exists: the office minted a task id by drawing a random
 * string at seed time, so the same work got a different id on every board and
 * an id quoted in a document was a claim nobody could check. An id is derived
 * from the work it names instead — the project's name, the task's title, its
 * phase and its role, the four things a document may cite a task by — so the
 * same work mints the same id anywhere, and an id already on a board is never
 * handed out twice. The shape, the identity, the derivation and the collision
 * rule live here together, because two owners of one rule is how an id ends up
 * quoted as one thing and minted as another.
 */

const crypto = require('crypto');

/** The shape of a task id: `task_` and exactly six lowercase alphanumerics. */
const ID_PATTERN = /^task_[a-z0-9]{6}$/;

/**
 * The id as it appears in prose.
 *
 * A fresh object every call: a shared global regex carries its lastIndex from
 * one match to the next, so two readers of the same rule can read each
 * other's cursor.
 */
function idInText() {
  return /\btask_[a-z0-9]{6}(?![A-Za-z0-9_.])/g;
}

/**
 * The identity of a piece of work: the four things a document may cite it by.
 *
 * The order is fixed and the fields are trimmed, so the identity of a piece
 * of work is the same wherever it is written down.
 */
function identityOf(input) {
  const i = input || {};
  const field = (v) => String(v == null ? '' : v).trim();
  return JSON.stringify([field(i.projectName), field(i.title), field(i.phase), field(i.role)]);
}

/** The id an identity derives to, on its own. */
function derive(identity) {
  const hex = crypto.createHash('sha256').update(identity).digest('hex').slice(0, 12);
  const n = BigInt('0x' + hex) % (36n ** 6n);
  return 'task_' + n.toString(36).padStart(6, '0');
}

/**
 * Mint an id for a piece of work, around the ids already taken.
 *
 * The base id is the identity's own; when the board already holds it, the
 * next deterministic variant of the identity is used instead, so two pieces of
 * work that name the same thing never share an id and the same work still
 * mints the same id everywhere.
 */
function mintTaskId(input, taken) {
  const used = taken instanceof Set ? taken : new Set(taken || []);
  const identity = identityOf(input);
  const base = derive(identity);
  if (!used.has(base)) return base;
  for (let n = 2; n <= 1000; n++) {
    const id = derive(identity + '#' + n);
    if (!used.has(id)) return id;
  }
  throw new Error('no free task id for identity: ' + identity);
}

module.exports = { mintTaskId, ID_PATTERN, idInText, identityOf };
