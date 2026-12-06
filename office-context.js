'use strict';
/**
 * office-context.js — single owner of this office's identity.
 */
const { OFFICE_ROOT: officeRoot, STATE_DIR: stateDir } = require('./office-paths');

const OFFICE_ID = (process.env.OFFICE_ID || '').trim().toLowerCase() ||
  (String(officeRoot).includes('stocks') ? 'harbor' : 'foundry');

const OFFICE_NAME = OFFICE_ID === 'harbor' ? 'Harbor Virtual Office' : 'Foundry Virtual Office';
const PEER_OFFICES = OFFICE_ID === 'harbor' ? ['foundry'] : ['harbor'];

function employeeOfficeId(employeeId) { return OFFICE_ID; }
function memoryNamespace(officeId, employeeId) {
  return `${officeId || OFFICE_ID}:${employeeId || 'office'}`;
}
function isPeer(officeId) {
  return PEER_OFFICES.includes(String(officeId || '').toLowerCase());
}

module.exports = {
  OFFICE_ID,
  OFFICE_NAME,
  PEER_OFFICES,
  STATE_DIR: stateDir,
  OFFICE_ROOT: officeRoot,
  employeeOfficeId,
  memoryNamespace,
  isPeer,
};
