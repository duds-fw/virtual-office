'use strict';
const assert = require('assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'mem-'));
process.env.AGENCY_STATE_DIR = tmp;
process.env.OFFICE_ID = 'foundry';
delete require.cache[require.resolve('../office-context')];
delete require.cache[require.resolve('../memory-store')];
const ms = require('../memory-store');

const owner = { officeId: 'foundry', employeeId: 'owner', owner: true };
const be = { officeId: 'foundry', employeeId: 'be', owner: false };
const harborOwner = { officeId: 'harbor', employeeId: 'owner', owner: true };

// employee private write/read
assert.strictEqual(ms.writeEmployeePrivate('foundry', 'be', be, { x: 1 }), true);
assert.deepStrictEqual(ms.readEmployeePrivate('foundry', 'be', be), { x: 1 });
// owner can read
assert.deepStrictEqual(ms.readEmployeePrivate('foundry', 'be', owner), { x: 1 });
// cross-office blocked
assert.strictEqual(ms.readEmployeePrivate('foundry', 'be', harborOwner), null);
// another employee blocked
assert.strictEqual(ms.readEmployeePrivate('foundry', 'be', { officeId:'foundry', employeeId:'ux', owner:false }), null);

// office shared
assert.strictEqual(ms.writeOfficeShared('foundry', be, { shared: true }), true);
assert.deepStrictEqual(ms.readOfficeShared('foundry', be), { shared: true });
assert.strictEqual(ms.readOfficeShared('foundry', harborOwner), null);

// cross-office shared: harbor cannot read until participant
assert.strictEqual(ms.writeCrossShared('proj1', be, { participants: ['foundry'], data: 'secret' }), true);
assert.strictEqual(ms.readCrossShared('proj1', harborOwner), null);
// add harbor as participant
assert.strictEqual(ms.writeCrossShared('proj1', be, { participants: ['foundry','harbor'] }), true);
const rec = ms.readCrossShared('proj1', harborOwner);
assert(rec && rec.data === 'secret');

console.log('memory_store tests pass');
