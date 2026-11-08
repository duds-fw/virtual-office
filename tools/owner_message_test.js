'use strict';
/**
 * owner_message_test.js — the owner channel must never lose a message.
 *
 * Telegram rejects the WHOLE body when it meets an unescaped '&', '<' or
 * '>'. One task title containing '&' used to cost the owner every message
 * in that batch — silence, not a mangled line. These checks prove that
 * board data is escaped at the composition sites, that the transport
 * repairs and clips a body before sending, and that the plain-text path is
 * left exactly as it is.
 *
 * The oracle below is written INDEPENDENTLY of owner-message.js: it
 * re-declares the tags and attributes Telegram accepts and scans the body
 * itself, so the module and the harness check each other. A check that
 * cannot run is a FAIL, never a skip.
 */
const fs = require('fs');
const path = require('path');

const ownerMessage = require('../owner-message');
const briefing = require('../briefing');
const client = require('../client');
const { createAvailability } = require('../provider-availability');

let pass = 0;
let fail = 0;
function check(label, cond, detail) {
  if (cond) { pass++; console.log(`  PASS  ${label}`); }
  else { fail++; console.log(`  FAIL  ${label}${detail ? ' :: ' + detail : ''}`); }
}

/** Run a check that may throw. A throw is a FAIL, never a skip. */
async function attempt(label, fn) {
  try {
    const value = await fn();
    check(label, true);
    return { ok: true, value };
  } catch (e) {
    check(label, false, 'threw: ' + (e && e.message ? e.message : String(e)));
    return { ok: false, value: undefined };
  }
}

/* ------------------------------------------------------------------ *
 * The independent oracle. It re-declares what Telegram accepts and
 * scans a body for anything Telegram would reject.
 * ------------------------------------------------------------------ */

const ORACLE_TAGS = {
  b: [], strong: [], i: [], em: [], u: [], ins: [], s: [], strike: [], del: [], blockquote: [],
  'tg-spoiler': [],
  span: ['class'], code: ['class'], pre: ['class'],
  a: ['href', 'title'],
  'tg-emoji-custom-emoji': ['custom-emoji-id'],
};

const ORACLE_ENTITIES = ['&amp;', '&lt;', '&gt;', '&quot;', '&#123;', '&#x1F;'];

/**
 * Scan a body the way Telegram would. Returns a list of problems; an
 * empty list means the body is acceptable HTML.
 */
function assertTelegramHtml(body) {
  const s = String(body == null ? '' : body);
  const problems = [];
  const open = [];
  let i = 0;
  while (i < s.length) {
    const ch = s[i];
    if (ch === '&') {
      const ent = ORACLE_ENTITIES.find((e) => s.startsWith(e, i));
      if (!ent) {
        problems.push(`bare & at ${i} (${JSON.stringify(s.slice(i, i + 8))})`);
        i += 1;
        continue;
      }
      i += ent.length;
      continue;
    }
    if (ch === '<') {
      const m = /^<(\/?)([A-Za-z0-9_-]+)([^>]*)>/.exec(s.slice(i));
      if (!m) { problems.push(`< at ${i} does not start a tag`); i += 1; continue; }
      const closing = m[1] === '/';
      const name = m[2];
      const attrText = m[3].trim();
      if (!Object.prototype.hasOwnProperty.call(ORACLE_TAGS, name)) {
        problems.push(`unsupported tag <${name}>`);
        i += 1;
        continue;
      }
      if (closing) {
        if (attrText) problems.push(`closing tag </${name}> carries attributes`);
        if (open.length === 0 || open[open.length - 1] !== name) {
          problems.push(`closing tag </${name}> has no matching open tag`);
        } else {
          open.pop();
        }
      } else {
        const attrRe = /([A-Za-z0-9_-]+)(?:\s*=\s*("[^"]*"|'[^']*'|[^\s>]+))?/g;
        let am;
        while ((am = attrRe.exec(attrText)) !== null) {
          if (!ORACLE_TAGS[name].includes(am[1])) {
            problems.push(`tag <${name}> has disallowed attribute ${am[1]}`);
          }
        }
        open.push(name);
      }
      i += m[0].length;
      continue;
    }
    if (ch === '>') { problems.push(`stray > at ${i}`); i += 1; continue; }
    i += 1;
  }
  if (open.length) problems.push(`tags left open: ${open.join(' ')}`);
  return problems;
}

const oracle = (body) => assertTelegramHtml(body).join('; ');

async function main() {
  console.log('--- escape ---');
  check('escapeHtml escapes & < >', ownerMessage.escapeHtml('A & B < C > D') === 'A &amp; B &lt; C &gt; D', ownerMessage.escapeHtml('A & B < C > D'));
  check('escapeHtml turns a null into an empty string', ownerMessage.escapeHtml(null) === '');
  check('escapeHtml escapes the ampersand of an entity as well', ownerMessage.escapeHtml('&amp;') === '&amp;amp;', ownerMessage.escapeHtml('&amp;'));

  console.log('\n--- sanitize ---');
  check('sanitizeHtml keeps office markup', ownerMessage.sanitizeHtml('<b>Daily briefing</b>') === '<b>Daily briefing</b>', ownerMessage.sanitizeHtml('<b>Daily briefing</b>'));

  const s3 = ownerMessage.sanitizeHtml('a < b & c > d');
  check('sanitizeHtml neutralises a stray <', s3.includes('&lt;'), s3);
  check('sanitizeHtml neutralises a bare &', s3.includes('&amp;'), s3);
  check('sanitizeHtml neutralises a stray >', s3.includes('&gt;'), s3);
  check('sanitizeHtml output passes the oracle', assertTelegramHtml(s3).length === 0, oracle(s3));

  const s4 = ownerMessage.sanitizeHtml('<b>open');
  check('sanitizeHtml closes a tag left open', s4.endsWith('</b>'), s4);
  check('sanitizeHtml output passes the oracle', assertTelegramHtml(s4).length === 0, oracle(s4));

  const s5 = ownerMessage.sanitizeHtml('<script>x</script>');
  check('sanitizeHtml neutralises an unsupported tag', !s5.includes('<script'), s5);
  check('sanitizeHtml output passes the oracle', assertTelegramHtml(s5).length === 0, oracle(s5));

  const s6 = ownerMessage.sanitizeHtml('<b>a</i>b');
  check('sanitizeHtml neutralises a mismatched closing tag', !s6.includes('</i>'), s6);
  check('sanitizeHtml output passes the oracle', assertTelegramHtml(s6).length === 0, oracle(s6));

  console.log('\n--- clip ---');
  let long = '';
  while (long.length < 5200) long += `Task <b>item</b> number ${long.length}\n`;
  const clipped = ownerMessage.clipHtml(long, 4000);
  check('clipHtml returns at most the limit', clipped.length <= 4000, String(clipped.length));
  check('clipHtml output passes the oracle', assertTelegramHtml(clipped).length === 0, oracle(clipped));
  check('clipHtml keeps the office markup', clipped.includes('<b>'), clipped.slice(0, 80));

  console.log('\n--- briefing ---');
  const state = {
    projects: [{ id: 'p1', name: 'Virtual Office', budgetHours: 480 }],
    tasks: [{ id: 't1', title: 'Fix A & B <script>', status: 'done', estimateHours: 8, completedAt: Date.now() - 3600000 }],
    escalations: [],
  };
  const metrics = {
    currentSprint: { name: 'Sprint & Co', doneTasks: 1, totalTasks: 1, openTasks: 0, daysRemaining: 3 },
    velocity: [],
    utilization: { percent: 0.5 },
    sla: { compliance: 1 },
    leadTime: { avgHours: 2 },
  };
  const tokens = { spentToday: 1000, spentTodayLabel: '1K tokens', cost: 1.5, byRole: [], roleBudget: 0 };

  const digest = briefing.digest(state, metrics, tokens, [{ id: 'dec_1', question: 'Ship A & B?' }]);
  check('digest escapes a task title', digest.includes('Fix A &amp; B &lt;script&gt;'), digest);
  check('digest escapes a decision question', digest.includes('Ship A &amp; B?'), digest);
  check('digest escapes the sprint name', digest.includes('Sprint &amp; Co'), digest);
  check('digest passes the oracle', assertTelegramHtml(digest).length === 0, oracle(digest));

  const authority = briefing.authorityMessage({ title: 'Budget & overrun', detail: 'detail', needs: 'Approve & decide' });
  check('authorityMessage escapes the title', authority.includes('Budget &amp; overrun'), authority);
  check('authorityMessage escapes the need', authority.includes('Approve &amp; decide'), authority);
  check('authorityMessage passes the oracle', assertTelegramHtml(authority).length === 0, oracle(authority));

  console.log('\n--- client builders ---');
  const decision = client.decisionRequestBody(
    { id: 'dec_1', requestedBy: 'Product Owner', question: 'Pick <b>one</b> & go', severity: 'strategic' },
    { taskTitle: 'Fix A & B' },
  );
  check('decisionRequestBody escapes the question', decision.includes('Pick &lt;b&gt;one&lt;/b&gt; &amp; go'), decision);
  check('decisionRequestBody escapes the task title', decision.includes('Fix A &amp; B'), decision);
  check('decisionRequestBody passes the oracle', assertTelegramHtml(decision).length === 0, oracle(decision));

  const escalation = client.escalationBody(
    { level: 3, owner: 'Client & Co', taskTitle: 'Fix A & B', reason: 'quota & waiting' },
    {},
  );
  check('escalationBody escapes the reason', escalation.includes('quota &amp; waiting'), escalation);
  check('escalationBody escapes the owner', escalation.includes('Client &amp; Co'), escalation);
  check('escalationBody passes the oracle', assertTelegramHtml(escalation).length === 0, oracle(escalation));

  console.log('\n--- provider availability ---');
  let captured = '';
  const availability = createAvailability({ send: (t) => { captured = t; return true; } });
  await attempt('the blind notice is delivered', () => availability.report('blind', { reason: 'quota & <down>' }));
  check('the blind notice escapes the reason', captured.includes('&amp;'), captured);
  check('the blind notice passes the oracle', assertTelegramHtml(captured).length === 0, oracle(captured));

  console.log('\n--- transport ---');
  const mb1 = client.messageBody('A < B');
  check('messageBody escapes a stray <', mb1.text.includes('&lt;'), mb1.text);
  check('messageBody defaults to HTML', mb1.parse_mode === 'HTML', String(mb1.parse_mode));
  check('messageBody output passes the oracle', assertTelegramHtml(mb1.text).length === 0, oracle(mb1.text));

  const mb2 = client.messageBody('x'.repeat(5000));
  check('messageBody clips to 4000 characters', mb2.text.length <= 4000, String(mb2.text.length));
  check('clipped body passes the oracle', assertTelegramHtml(mb2.text).length === 0, oracle(mb2.text));

  const mb3 = client.messageBody('a & b', { parse_mode: null });
  check('plain text is not mangled', mb3.text === 'a & b', mb3.text);
  check('plain text carries no parse_mode', mb3.parse_mode === undefined, String(mb3.parse_mode));

  console.log('\n--- server ---');
  const serverSrc = fs.readFileSync(path.join(__dirname, '..', 'server.js'), 'utf8');
  check('the notify route sends the owner text as plain text',
    /client\.send\(text\.slice\(0, 4000\), \{ parse_mode: null \}\)/.test(serverSrc));
}

main()
  .catch((e) => {
    console.error('harness error:', e && e.stack ? e.stack : e);
    fail += 1;
  })
  .then(() => {
    console.log(`\n${pass} passed, ${fail} failed`);
    process.exit(fail === 0 ? 0 : 1);
  });
