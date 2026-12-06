'use strict';
const assert = require('assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'comm-'));
process.env.AGENCY_STATE_DIR = tmp;
process.env.OFFICE_ID = 'foundry';
delete require.cache[require.resolve('../office-context')];
delete require.cache[require.resolve('../comm-orchestrator')];
const co = require('../comm-orchestrator');

const c = co.createConversation({ topic: 't', participants: ['a','b'], crossOffice: false });
assert(c.status === 'active');
assert(co.canContinue(c).ok === true);

const m1 = co.addMessage(c.id, { from: 'a', text: 'hi' });
assert(m1.ok === true);
// cooldown blocks immediate repeat from same agent
const m2 = co.addMessage(c.id, { from: 'a', text: 'hi2' });
assert(m2.ok === false && m2.reason === 'cooldown');
// different agent ok
const m3 = co.addMessage(c.id, { from: 'b', text: 'reply' });
assert(m3.ok === true);

// turn cap
const c2 = co.createConversation({ topic: 'x', participants: ['a'], maxTurns: 2 });
co.addMessage(c2.id, { from: 'a', text: 'one' });
// force cooldown bypass by waiting? use different agent
co.addMessage(c2.id, { from: 'b', text: 'two' });
const mcap = co.addMessage(c2.id, { from: 'c', text: 'three' });
assert(mcap.ok === false && mcap.reason === 'max_turns');

// idempotency
const c3 = co.createConversation({ topic: 'idem', participants: ['a'] });
const i1 = co.addMessage(c3.id, { from: 'a', text: 'msg', idempotencyKey: 'k1' });
assert(i1.ok === true);
const i2 = co.addMessage(c3.id, { from: 'a', text: 'msg', idempotencyKey: 'k1' });
assert(i2.ok === true && i2.duplicate === true);

// selectParticipants
const conv = co.createConversation({ topic: 'design review ui', participants: ['a','b'] });
const sel = co.selectParticipants(conv, { candidates: [
  { id: 'ux', role: 'ui_ux', expertise: ['ui','design'] },
  { id: 'be', role: 'backend', expertise: ['api'] },
], limit: 1 });
assert(sel.length === 1 && sel[0].id === 'ux');

console.log('comm_orchestrator tests pass');
