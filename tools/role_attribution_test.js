'use strict';
/**
 * Verifies who a session's tokens are billed to.
 *
 * The office stopped delegating because the lead's own session was billed to
 * the phantom role 'orchestrator'. The engine never caps the lead
 * (agency.js UNLIMITED_TOKEN_ROLES), so the phantom role looked like a
 * specialist that had blown its per-role cap, the tick prompt reported it as
 * EXHAUSTED and told the lead "do not delegate here" — and the work stalled.
 *
 * The office server is loaded as a module (no timers, no listener) against an
 * isolated state directory, so it never touches live office data.
 *   AGENCY_STATE_DIR=/tmp/role-attribution-test node tools/role_attribution_test.js
 */
const path = require('path');

const { prepareState } = require('./test-state');
prepareState('/tmp/role-attribution-test');

const office = require(path.join(__dirname, '..', 'server.js'));

let pass = 0;
let fail = 0;
function check(label, cond, detail) {
  if (cond) { pass++; console.log(`  PASS  ${label}`); }
  else { fail++; console.log(`  FAIL  ${label}${detail ? ' :: ' + detail : ''}`); }
}

const AUTOPILOT = 'ses_autopilot';
const roster = [
  { id: 'se', matrixRole: 'software_engineer', subagent: 'build' },
  { id: 'ux', matrixRole: 'ui_ux_designer', subagent: 'frontend' },
];
const mapping = {};
for (const a of roster) {
  if (!mapping[a.subagent]) mapping[a.subagent] = { roles: [], agentIds: [] };
  mapping[a.subagent].roles.push(a.matrixRole);
  mapping[a.subagent].agentIds.push(a.id);
}

(async () => {
  console.log('--- the office lead is billed as the lead ---');
  {
    const key = office.roleKeyForSession({
      sessionId: AUTOPILOT, agentName: 'orchestrator', mapping: mapping['orchestrator'], autopilotRoot: AUTOPILOT,
    });
    check('the autopilot session is billed to orchestrator_lead', key === 'orchestrator_lead', key);
    check('the lead is not billed to the phantom orchestrator role', key !== 'orchestrator', key);
  }

  console.log('--- a delegated specialist is billed to its own role ---');
  {
    const key = office.roleKeyForSession({
      sessionId: 'ses_child', agentName: 'build', mapping: mapping['build'], autopilotRoot: AUTOPILOT,
    });
    check('a build subagent is billed to software_engineer', key === 'software_engineer', key);
  }

  console.log('--- an unmapped agent keeps its own name ---');
  {
    const key = office.roleKeyForSession({
      sessionId: 'ses_other', agentName: 'media', mapping: mapping['media'], autopilotRoot: AUTOPILOT,
    });
    check('an agent no role claims is billed to itself', key === 'media', key);
  }

  console.log('--- the lead cannot freeze the office ---');
  {
    const ROLE_BUDGET = 1_000_000;
    const decision = office.tokenBudgetDecision({
      spentToday: 4_000_000,
      budget: 12_000_000,
      roleSpend: { orchestrator_lead: 4_000_000, software_engineer: 10 },
      roleBudget: ROLE_BUDGET,
    });
    check('the lead over its cap does not stop the office', decision.allowed === true, JSON.stringify(decision));
    check('the lead is not named as an exhausted role', !decision.exhaustedRoles.includes('orchestrator_lead'), JSON.stringify(decision.exhaustedRoles));
  }

  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail === 0 ? 0 : 1);
})();
