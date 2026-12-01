'use strict';
/**
 * Verifies that the savings report reads RTK's real numbers, over one period.
 *
 * RTK prints compact magnitudes — "Tokens saved: 5.7K (37.7%)" — not plain
 * integers. The parser expected digits alone, so it read them as no number
 * at all and the office reported zero tokens saved while RTK had in fact
 * saved thousands. The report is how the owner sees whether the optimisation
 * layer earns its keep, so it has to read the real figures.
 *
 * The second defect was the scope. The report added RTK's global, all-time
 * counter to today's office spend and divided one by the other: "73% of
 * spend" for two numbers that never shared a period. And the caveman read
 * required `node:sqlite`, a builtin the office's Node 20 does not have, so it
 * failed silently and reported "0 saved, no error" while the database held
 * fifteen recoveries.
 *
 *   AC1  compact magnitudes parse to the number they stand for
 *   AC2  the summary totals parse, not just the per-command rows
 *   AC3  the largest saver is not lost to a NaN sort
 *   AC4  plain integers still parse — the old format keeps working
 *   AC5  the caveman read returns the records that are there (CLI fallback)
 *   AC6  the day's row is picked out of the per-day rows
 *   AC7  the report counts one period, and keeps the all-time view apart
 *   AC8  a read that fails says so — never a silent zero
 *   AC9  the per-command rows travel with the all-time figures, not the day's
 */
const path = require('path');
const os = require('os');
const fs = require('fs');
const { execFileSync } = require('child_process');

const ROOT = path.join(__dirname, '..');
const savings = require(path.join(ROOT, 'token-savings.js'));

let pass = 0;
let fail = 0;
function check(label, cond, detail) {
  if (cond) { pass++; console.log(`  PASS  ${label}`); }
  else { fail++; console.log(`  FAIL  ${label}${detail ? ' :: ' + detail : ''}`); }
}

// AC1 — the conversion itself.
check('a plain integer is itself', savings.parseCompact('807') === 807);
check('5.7K is 5700', savings.parseCompact('5.7K') === 5700);
check('1.2M is 1200000', savings.parseCompact('1.2M') === 1200000);
check('2K is 2000', savings.parseCompact('2K') === 2000);
check('a lowercase suffix is accepted', savings.parseCompact('3.4k') === 3400);
check('a spaced suffix is accepted', savings.parseCompact('5.7 K') === 5700);
check('nonsense is zero, not NaN', savings.parseCompact('abc') === 0);
check('an empty value is zero', savings.parseCompact('') === 0);

// AC2 — the summary block, in the format RTK actually prints.
const live = `RTK Token Savings (Global Scope)
═══════════════════════════════════════════════════════════

Total commands:    82
Input tokens:      15.1K
Output tokens:     9.4K
Tokens saved:      5.7K (37.7%)
Total exec time:   552ms (avg 6ms)

By Command
──────────────────────────────────────────────────────────────────────
  #  Command                   Count  Saved  Total%    Time  Impact
──────────────────────────────────────────────────────────────────────
 1.  rtk grep                     25   2.1K   28.6%     9ms  ██████████
 2.  rtk ls -la                    4    807   63.8%     6ms  ████░░░░░░
 3.  rtk ls -1                     1    202   71.4%     4ms  █░░░░░░░░░
`;
const parsed = savings.parseRtkGain(live);
check('the command count is read', parsed.commands === 82, String(parsed.commands));
check('the saved total is read, not zero', parsed.tokensSaved === 5700, String(parsed.tokensSaved));
check('the saved percent is read', parsed.percent === 37.7, String(parsed.percent));
check('the input tokens are read', parsed.inputTokens === 15100, String(parsed.inputTokens));
check('the output tokens are read', parsed.outputTokens === 9400, String(parsed.outputTokens));
check('every per-command row is read', parsed.byCommand.length === 3, String(parsed.byCommand.length));

// AC3 — the biggest saver must be first, and must not be NaN.
check('the largest saver sorts first', parsed.byCommand[0].command === 'rtk grep', parsed.byCommand[0].command);
check('the largest saver has a number, not NaN', Number.isFinite(parsed.byCommand[0].saved), String(parsed.byCommand[0].saved));
check('the largest saver is 2.1K', parsed.byCommand[0].saved === 2100, String(parsed.byCommand[0].saved));

// AC4 — the plain-integer format still parses.
const plain = `Total commands:    10
Input tokens:      1000
Output tokens:     500
Tokens saved:      250 (20.0%)
 1.  rtk ls                        2    100   50.0%     1ms  ████░░░░░░
`;
const parsedPlain = savings.parseRtkGain(plain);
check('plain integers still parse', parsedPlain.tokensSaved === 250, String(parsedPlain.tokensSaved));
check('plain rows still parse', parsedPlain.byCommand.length === 1 && parsedPlain.byCommand[0].saved === 100, JSON.stringify(parsedPlain.byCommand));

// An empty or broken output must not produce NaN anywhere.
const empty = savings.parseRtkGain('');
check('empty output is zero, not NaN', empty.tokensSaved === 0 && empty.commands === 0);
check('empty output has no rows', empty.byCommand.length === 0);

// AC6 — the per-day rows, and the day the report is about.
const dailyJson = JSON.stringify({
  summary: { total_commands: 10, total_saved: 900, avg_savings_pct: 40 },
  daily: [
    { date: '2026-11-26', commands: 5, input_tokens: 10, output_tokens: 5, saved_tokens: 100, savings_pct: 20 },
    { date: '2026-11-27', commands: 7, input_tokens: 20, output_tokens: 9, saved_tokens: 300, savings_pct: 55.5 },
  ],
});
const daily = savings.parseRtkDaily(dailyJson);
check('the daily rows are read', daily.daily.length === 2, String(daily.daily.length));
check('the daily summary is read', daily.summary && daily.summary.total_saved === 900);
const todayRow = savings.pickDailyRow(daily.daily, '2026-11-27');
check("the day's row is picked by date", !!todayRow && todayRow.saved_tokens === 300, JSON.stringify(todayRow));
check('a day with no row has none', savings.pickDailyRow(daily.daily, '2026-01-01') === null);
const brokenDaily = savings.parseRtkDaily('not json');
check('broken daily output is an error, not a crash', !!brokenDaily.error && brokenDaily.daily.length === 0);

async function main() {
  // AC5 — the caveman read, against a scratch database with known rows.
  const day = savings.localDay();
  const y = Number(day.slice(0, 4));
  const m = Number(day.slice(5, 7));
  const d = Number(day.slice(8, 10));
  const noon = new Date(y, m - 1, d, 12, 0, 0).toISOString();
  const yesterday = new Date(y, m - 1, d - 1, 12, 0, 0).toISOString();
  const scratch = path.join(os.tmpdir(), `savings-test-${process.pid}.db`);
  try { fs.unlinkSync(scratch); } catch (e) { /* first run */ }
  execFileSync('/usr/bin/sqlite3', [scratch, [
    'CREATE TABLE recoveries (handle TEXT PRIMARY KEY, created_at TEXT NOT NULL, content_type TEXT NOT NULL, compressor TEXT NOT NULL, tokens_before INTEGER NOT NULL, tokens_after INTEGER NOT NULL);',
    `INSERT INTO recoveries VALUES ('h1','${noon}','terminal','terminal',1000,600);`,
    `INSERT INTO recoveries VALUES ('h2','${noon}','tool','tool',500,450);`,
    `INSERT INTO recoveries VALUES ('h3','${yesterday}','terminal','terminal',200,100);`,
  ].join(' ')]);
  const cav = await savings.readCavemanSavings({ db: scratch, date: day });
  check('the caveman read finds the records, not zero', cav.period.records === 2, JSON.stringify(cav.period));
  check('the caveman read reports no error', cav.error === null, String(cav.error));
  check("the day's recoveries are counted", cav.period.tokensSaved === 450, String(cav.period.tokensSaved));
  check('the tokens before and after are read', cav.period.tokensBefore === 1500 && cav.period.tokensAfter === 1050);
  check('the all-time view holds every recovery', cav.allTime.records === 3 && cav.allTime.tokensSaved === 550, JSON.stringify(cav.allTime));
  check('the by-type breakdown is kept', cav.period.byType.length === 2 && cav.period.byType[0].type === 'terminal', JSON.stringify(cav.period.byType));
  fs.unlinkSync(scratch);

  // AC8 — a read that cannot happen is an error, never a silent zero.
  const missing = await savings.readCavemanSavings({ db: path.join(os.tmpdir(), 'no-such-caveman.db'), date: day });
  check('a missing database is an error', !!missing.error, String(missing.error));
  check('a missing database reports no records', missing.period.records === 0);

  // AC7 — the report counts one period and keeps the all-time view apart.
  const report = savings.buildReport({
    spentTokens: 100000,
    date: '2026-11-27',
    rtk: {
      scopePath: '/home/opencode/virtual-office',
      daily: [{ date: '2026-11-27', commands: 47, input_tokens: 100, output_tokens: 50, saved_tokens: 11849, savings_pct: 66.71 }],
      allTime: {
        commands: 13136, tokensSaved: 1931269, percent: 39.8, scope: 'project',
        scopePath: '/home/opencode/virtual-office',
        byCommand: [{ command: 'rtk grep', saved: 6000000 }],
      },
      error: null,
    },
    caveman: {
      period: { records: 0, tokensBefore: 0, tokensAfter: 0, tokensSaved: 0, percent: 0, byType: [] },
      allTime: { records: 15, tokensBefore: 43854, tokensAfter: 41474, tokensSaved: 2380, percent: 0.054, byType: [] },
      error: null,
    },
  });
  check('the total is the period figure alone', report.totalSaved === 11849, String(report.totalSaved));
  check('the all-time counter is kept out of the total', report.totalSaved < report.rtk.allTime.tokensSaved);
  check('the baseline is the spend plus the period savings', report.baselineTokens === 111849, String(report.baselineTokens));
  check('the percentage is period over period', Math.abs(report.percentOfSpend - (11849 / 111849)) < 1e-9, String(report.percentOfSpend));
  check('the scope names the period and the date', report.scope.period === 'day' && report.scope.date === '2026-11-27', JSON.stringify(report.scope));
  check('the scope names the tree rtk measured', report.scope.rtkPath === '/home/opencode/virtual-office');
  check('the scope carries a label for the digest', typeof report.scope.label === 'string' && report.scope.label.length > 0);
  check('the rtk figures are the day', report.rtk.commands === 47 && report.rtk.tokensSaved === 11849);
  check('the rtk percent is the day percent', report.rtk.percent === 66.7, String(report.rtk.percent));
  check('the all-time context is carried alongside', report.rtk.allTime.tokensSaved === 1931269 && report.caveman.allTime.records === 15);

  // AC9 — the per-command rows are the all-time, project-scoped breakdown.
  // They are handed over in both places: the top-level key is where the
  // reader used to leave them, the all-time block is where they belong.
  // The published day block must not pick up the all-time ones — a consumer
  // reading `rtk.byCommand` as today's rows next to `rtk.commands: 0` reads
  // an all-time counter as the day's figure.
  const mixed = savings.buildReport({
    spentTokens: 100000,
    date: '2026-11-27',
    rtk: {
      scopePath: '/home/opencode/virtual-office',
      byCommand: [{ command: 'rtk grep', count: 13793, saved: 2000000, percent: 39.8 }],
      daily: [{ date: '2026-11-27', commands: 0, input_tokens: 0, output_tokens: 0, saved_tokens: 0, savings_pct: 0 }],
      allTime: {
        commands: 13793, tokensSaved: 2000000, percent: 39.8, scope: 'project',
        scopePath: '/home/opencode/virtual-office',
        byCommand: [{ command: 'rtk grep', count: 13793, saved: 2000000, percent: 39.8 }],
      },
      error: null,
    },
    caveman: {
      period: { records: 0, tokensBefore: 0, tokensAfter: 0, tokensSaved: 0, percent: 0, byType: [] },
      allTime: { records: 0, tokensBefore: 0, tokensAfter: 0, tokensSaved: 0, percent: 0, byType: [] },
      error: null,
    },
  });
  check('the day block carries no all-time per-command row', !mixed.rtk.byCommand || mixed.rtk.byCommand.length === 0, JSON.stringify(mixed.rtk.byCommand));
  check('the all-time block carries the per-command rows', !!(mixed.rtk.allTime.byCommand && mixed.rtk.allTime.byCommand.length === 1 && mixed.rtk.allTime.byCommand[0].saved === 2000000), JSON.stringify(mixed.rtk.allTime.byCommand));
  check('the day figures stay the day', mixed.rtk.commands === 0 && mixed.rtk.tokensSaved === 0);
  check('the all-time figures stay all time', mixed.rtk.allTime.commands === 13793 && mixed.rtk.allTime.tokensSaved === 2000000);
  check('the all-time block stays out of the percentage maths', mixed.totalSaved === 0 && mixed.percentOfSpend === 0 && mixed.baselineTokens === 100000, JSON.stringify({ totalSaved: mixed.totalSaved, percentOfSpend: mixed.percentOfSpend, baselineTokens: mixed.baselineTokens }));

  // A failed read is reported in the payload it belongs to.
  const failed = savings.buildReport({
    spentTokens: 0,
    date: day,
    rtk: { daily: [], allTime: {}, error: 'rtk failed' },
    caveman: { period: {}, allTime: {}, error: 'caveman failed' },
  });
  check('a failed rtk read is reported', failed.rtk.error === 'rtk failed');
  check('a failed caveman read is reported', failed.caveman.error === 'caveman failed');

  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
}

main().catch((e) => {
  console.error('harness error:', e);
  console.log(`\n${pass} passed, ${fail + 1} failed`);
  process.exit(1);
});
