'use strict';
/**
 * business-report.js — what the owner is told.
 *
 * Two reports, from one source of truth:
 *
 *   the daily digest    one screen, every morning, on the owner's channel
 *   the weekly report   the longer read: performance, attribution, the
 *                       research pipeline, and what the office changed
 *
 * Both are computed from the account, the risk state, the strategy registry
 * and the board. Nothing is estimated and nothing is carried over from
 * yesterday: if a number is unknown, the report says so rather than
 * repeating the last value.
 *
 * The digest is written for a phone. It is the owner's first read of the
 * business, so it leads with the money, then the risk, then the work.
 */

const fs = require('fs');
const path = require('path');
const config = require('./business-config');
const clock = require('./business-clock');
const portfolio = require('./portfolio');
const riskEngine = require('./risk-engine');
const strategy = require('./strategy');
const market = require('./market-data');
const desk = require('./business-desk');
const revenueRegistry = require('./subscriber-registry');

const OFFICE_ROOT = process.env.AGENCY_ROOT || path.join(__dirname);
const REPORT_DIR = process.env.AGENCY_REPORT_DIR
  ? path.resolve(process.env.AGENCY_REPORT_DIR)
  : path.join(OFFICE_ROOT, 'docs', 'business-reports');
const TELEGRAM_MAX = 4000;

if (!fs.existsSync(REPORT_DIR)) fs.mkdirSync(REPORT_DIR, { recursive: true });

function idr(n) {
  const v = Math.round(Number(n) || 0);
  return `IDR ${v.toLocaleString('en-US')}`;
}

/** XMR amounts, without trailing zeroes. Registry figures, never a wallet balance. */
function xmr(n) {
  const v = Number(n) || 0;
  const text = v.toFixed(8).replace(/0+$/, '').replace(/\.$/, '');
  return `${text} XMR`;
}

function pct(n, digits = 2) {
  const v = Number(n);
  if (!Number.isFinite(v)) return '—';
  return `${(v * 100).toFixed(digits)}%`;
}

function signedIdr(n) {
  const v = Math.round(Number(n) || 0);
  return `${v >= 0 ? '+' : '-'}${Math.abs(v).toLocaleString('en-US')}`;
}

/**
 * Escape text for Telegram's HTML parse mode.
 *
 * The digest is sent as HTML, so every value that came from a market, a
 * ledger or a task title has to be escaped before it goes near a tag. A
 * stray `&` in an instrument name would otherwise make Telegram reject the
 * whole message.
 */
function esc(s) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

/**
 * The owner's own read of the day, if the office has written one.
 *
 * The brief is the one piece of the digest that is judgement rather than
 * arithmetic, so it is quoted rather than summarised — but only if it is
 * there, and only as much of it as fits on a phone.
 *
 * The brief is a file that is written once and then quoted for the rest of
 * the day, so it carries the time it was written. The book does not stand
 * still: a brief written before the last desk run may describe a position
 * that has since been closed, or a strategy that has since lost its
 * standing. The time is returned so the digest can say so rather than let
 * an old brief pass as the current one.
 */
function ownerBrief(date) {
  const file = path.join(REPORT_DIR, `brief-${date}.md`);
  if (!fs.existsSync(file)) return null;
  let text;
  let writtenAt = null;
  try {
    text = fs.readFileSync(file, 'utf8');
    writtenAt = fs.statSync(file).mtimeMs;
  } catch (e) {
    return null;
  }
  const body = text
    .split('\n')
    .map((l) => l.trim())
    .filter((l) => l && !l.startsWith('#') && !l.startsWith('|'))
    .join(' ')
    .replace(/\s+/g, ' ')
    .trim();
  if (!body) return null;
  return {
    text: fitBrief(body),
    writtenAt,
  };
}

/**
 * The brief, trimmed to what the owner's channel can carry.
 *
 * A brief that is cut in the middle of a sentence reads as a broken report,
 * and the cut often lands on the failure the owner most needs to read, so
 * the cut is made at a sentence boundary. The quota is generous enough for
 * a full day's brief: the digest itself is still well inside the channel's
 * limit, and the whole brief stays a file the owner can open.
 */
const BRIEF_QUOTA = 1200;
function fitBrief(body) {
  if (body.length <= BRIEF_QUOTA) return body;
  const cut = body.lastIndexOf('. ', BRIEF_QUOTA);
  const kept = cut > 200 ? body.slice(0, cut + 1) : body.slice(0, BRIEF_QUOTA);
  return `${kept}…`;
}

/** A moment on the office's clock, as YYYY-MM-DD HH:MM. */
function stamp(ts) {
  const p = clock.parts(ts);
  return `${p.date} ${String(p.hour).padStart(2, '0')}:${String(p.minute).padStart(2, '0')}`;
}

/**
 * The brief's promotion claims, checked against the registry.
 *
 * The brief is prose written by an agent, so it can say something the
 * registry no longer supports — for instance that a strategy clears the
 * promotion criteria after that strategy has been measured and demoted.
 * The owner reads the digest as the office's word, so a claim about the
 * promotion gate is checked against the gate itself: every strategy the
 * brief says qualifies must actually be promoted now.
 *
 * Only affirmative claims are checked. A sentence that reports a failure
 * ("did not clear", "no longer qualifies", "was demoted") is the office
 * reporting a bad result, which is what the brief is for.
 *
 * Names are compared with the punctuation normalised: prose writes a strategy
 * id with a typographic dash, the registry with a plain one, and the two
 * are the same strategy.
 */
function briefPromotionClaims(briefText, strategies) {
  if (!briefText) return [];
  const norm = (s) =>
    String(s)
      .replace(/[\u2010-\u2015\u2212]/g, '-')
      .toLowerCase();
  const sentences = briefText.split(/(?<=[.!?])\s+/);
  const out = [];
  for (const sentence of sentences) {
    if (!/promot/i.test(sentence)) continue;
    if (/\b(not|no longer|never|failed|fail|refus|demot|reject)\w*\b/i.test(sentence)) continue;
    const said = norm(sentence);
    for (const s of strategies) {
      if (!s.id || !said.includes(norm(s.id))) continue;
      if (s.status === 'promoted') continue;
      out.push({ id: s.id, status: s.status, notes: s.notes || '' });
    }
  }
  return out;
}

function todayLabel() {
  return clock.dateKey();
}

/** The board, as a plain summary. The caller supplies it so this module
 *  does not depend on the office engine. */
function boardSummary(board) {
  if (!board || !Array.isArray(board.tasks)) return null;
  const byStatus = {};
  for (const t of board.tasks) byStatus[t.status] = (byStatus[t.status] || 0) + 1;
  const active = board.tasks
    .filter((t) => t.status === 'in_progress' || t.status === 'ready')
    .slice(0, 5)
    .map((t) => ({ title: t.title, owner: t.ownerId, phase: t.phase, status: t.status }));
  const blocked = board.tasks.filter((t) => t.status === 'blocked').slice(0, 5);
  return {
    byStatus,
    total: board.tasks.length,
    active,
    blocked: blocked.map((t) => ({ title: t.title, reason: t.blockedReason })),
    escalations: (board.escalations || []).filter((e) => !e.resolvedAt).length,
    pendingDecisions: (board.pendingDecisions || []).length,
  };
}

/** What the desk did today, as the last run left it. */
function deskSnapshot() {
  if (!fs.existsSync(desk.SNAPSHOT_FILE)) return null;
  try {
    return JSON.parse(fs.readFileSync(desk.SNAPSHOT_FILE, 'utf8'));
  } catch (e) {
    return null;
  }
}

/** Everything the reports need, gathered once. */
function gather(board) {
  const acct = portfolio.account();
  const daily = portfolio.dailyChange();
  const strategies = strategy.list();
  const byStatus = { research: 0, validated: 0, promoted: 0, retired: 0 };
  for (const s of strategies) byStatus[s.status] = (byStatus[s.status] || 0) + 1;
  const deskState = deskSnapshot();
  const brief = ownerBrief(todayLabel());

  const positions = acct.positions.map((p) => ({
    symbol: p.symbol,
    market: p.market,
    side: p.side,
    units: p.units,
    priceIdr: p.priceIdr,
    valueIdr: p.valueIdr,
    unrealisedPnlIdr: p.unrealisedPnlIdr,
    unrealisedPct: p.avgPriceIdr > 0 ? p.unrealisedPnlIdr / (p.units * p.avgPriceIdr) : 0,
  }));

  return {
    date: todayLabel(),
    acct,
    daily,
    positions,
    strategies,
    strategyCounts: byStatus,
    promoted: strategies.filter((s) => s.status === 'promoted'),
    promotedToday: strategies.filter(
      (s) => s.status === 'promoted' && s.promotedAt && clock.dateKey(s.promotedAt) === todayLabel()
    ),
    promotedWeek: strategies.filter(
      (s) => s.status === 'promoted' && Number(s.promotedAt || 0) >= Date.now() - 7 * 86400000
    ),
    risk: {
      killSwitch: riskEngine.killSwitchEngaged(),
      drawdownPct: acct.drawdownPct,
      maxDrawdownPct: config.risk.maxDrawdownPct,
      grossPct: acct.nav > 0 ? acct.gross / acct.nav : 0,
      maxGrossPct: config.risk.maxGrossExposurePct,
      leverage: acct.leverage,
      maxLeverage: config.risk.maxLeverage,
      openPositions: acct.openPositions,
      maxOpenPositions: config.risk.maxOpenPositions,
      tradesToday: riskEngine.tradesToday(portfolio.load()),
      maxDailyTrades: config.risk.maxDailyTrades,
    },
    board: boardSummary(board),
    capital: config.capital,
    // Only confirmed registry entries are counted. No intent, no claim and no
    // wallet balance is reported as income.
    revenue: revenueRegistry.summary(),
    gaps: market.gaps(),
    desk: deskState
      ? {
          date: deskState.date,
          decisions: deskState.decisions || [],
          orders: (deskState.orders || []).slice(0, 10),
          promotions: deskState.promotions || [],
          // A strategy that lost its standing is a decision the owner reads,
          // not an edit the office makes quietly.
          demotions: deskState.demotions || [],
          // The orders the risk engine refused, and how many: a rejected
          // order is reported, never hidden.
          refusals: deskState.refusals || [],
          refusalCount: Number(deskState.refusalCount) || (deskState.refusals || []).length,
        }
      : null,
    brief,
    // When the book state was last written. The desk snapshot is that
    // write: it is the moment the figures in the digest became true.
    bookStateAt: deskState && deskState.generatedAt ? Number(deskState.generatedAt) : null,
    briefClaims: briefPromotionClaims(brief ? brief.text : null, strategies),
  };
}

/**
 * The daily digest. One screen, plain text, sized for a phone.
 *
 * It is written in Telegram's HTML dialect, because that is where it is read:
 * the office sends it to the owner's channel unchanged. The weekly report is
 * markdown, because that is a file.
 */
function dailyDigest(board) {
  const d = gather(board);
  const lines = [];
  lines.push('<b>Virtual Stockbroker — Daily Digest</b>');
  lines.push(`${esc(d.date)} · ${esc(config.capital.currency)} book · simulated capital`);
  lines.push('');
  lines.push(
    `<b>NAV</b>  ${esc(idr(d.acct.nav))}   (${esc(pct(d.daily.percent))} today, ${esc(signedIdr(d.daily.absolute))})`
  );
  lines.push(
    `Cash ${esc(idr(d.acct.cash))} · Exposure ${esc(idr(d.acct.gross))} (${esc(pct(d.risk.grossPct, 1))} of NAV)`
  );
  lines.push(`Realised ${esc(idr(d.acct.realizedPnl))} · Fees ${esc(idr(d.acct.feesPaid))}`);
  lines.push('');

  lines.push('<b>Positions</b>');
  if (!d.positions.length) {
    lines.push('  none — the book is flat');
  } else {
    for (const p of d.positions) {
      lines.push(
        `  ${esc(p.symbol)} (${esc(p.market)}) ${esc(p.side)} ${esc(p.units.toFixed(4))} · ${esc(idr(p.valueIdr))} · ${esc(pct(p.unrealisedPct))}`
      );
    }
  }
  lines.push('');

  // Revenue is what the confirmed-entry registry records, not money the office
  // holds or has received. A zero registry is reported as zero, every day.
  lines.push('<b>Revenue (registry)</b>');
  const rev = d.revenue;
  lines.push(
    `  collected on record ${esc(xmr(rev.collected))} · spent ${esc(xmr(rev.spent))} · net ${esc(xmr(rev.net))} · subscribers ${esc(rev.subscriberCount)}`
  );
  lines.push('  confirmed entries only — not a wallet balance; the office holds and moves no funds');
  lines.push('');

  // Monero family (kraken provider) — price and volume from the cached feed.
  // Reported here so the xmr market family is visible in the digest with its
  // price and volume fields, as the acceptance criteria require.
  try {
    const xmrPrice = market.lastPrice('XMRUSD');
    const xmrBars = market.series('XMRUSD');
    const xmrVol = xmrBars && xmrBars.length ? xmrBars[xmrBars.length - 1].v : null;
    if (xmrPrice != null) {
      lines.push('<b>XMR (Monero, kraken)</b>');
      lines.push(
        `  price ${esc(Number(xmrPrice).toFixed(2))} USD · volume ${esc(xmrVol != null ? Number(xmrVol).toLocaleString('en-US') : '—')}`
      );
      lines.push('');
    }
  } catch (e) {
    // never let a missing market break the digest
  }

  lines.push('<b>Risk</b>');
  lines.push(
    `  Drawdown ${esc(pct(d.risk.drawdownPct, 1))} / ${esc(pct(d.risk.maxDrawdownPct, 0))} · Gross ${esc(pct(d.risk.grossPct, 1))} / ${esc(pct(d.risk.maxGrossPct, 0))}`
  );
  lines.push(
    `  Leverage, committed ${esc(d.risk.leverage.toFixed(2))}x / ${esc(d.risk.maxLeverage)}x · Positions ${esc(d.risk.openPositions)} / ${esc(d.risk.maxOpenPositions)} · Trades today ${esc(d.risk.tradesToday)} / ${esc(d.risk.maxDailyTrades)}`
  );
  lines.push(`  Kill switch: ${d.risk.killSwitch ? 'ENGAGED — no new risk' : 'off'}`);
  lines.push('');

  lines.push('<b>Trading today</b>');
  if (!d.desk || !d.desk.decisions.length) {
    lines.push('  the desk placed no orders');
  } else {
    for (const dec of d.desk.decisions.slice(0, 6)) {
      const verb =
        dec.action === 'opened'
          ? `opened ${dec.side} ${Number(dec.units || 0).toFixed(4)}`
          : dec.action === 'closed'
            ? `closed ${dec.side} ${Number(dec.units || 0).toFixed(4)}`
            : dec.action === 'refused'
              ? `refused ${dec.symbol}`
              : `skipped ${dec.symbol}`;
      const why =
        dec.action === 'refused' && dec.rule
          ? ` — ${dec.rule}`
          : dec.reason
            ? ` — ${dec.reason}`
            : '';
      lines.push(`  ${esc(verb)} · ${esc(dec.strategyId || 'no strategy')}${esc(why)}`);
    }
  }
  lines.push('');

  // The refusals, with the rule that refused them. An order the office turned
  // away is part of what the owner is told, not a gap in the record.
  const refusals = (d.desk && d.desk.refusals) || [];
  const refusalCount = (d.desk && d.desk.refusalCount) || refusals.length;
  if (refusalCount) {
    lines.push('<b>Refused orders</b>');
    lines.push(`  ${refusalCount} order(s) refused on record`);
    for (const r of refusals.slice(0, 3)) {
      lines.push(
        `  ${esc(r.symbol)} ${esc(r.side || '')} — ${esc(r.rule || 'refused')}: ${esc(r.reason || '')}`
      );
    }
    lines.push('');
  }

  // The demotions are reported where the owner reads the trading: a strategy
  // that no longer clears the promotion criteria has lost the right to open
  // risk, and the owner must hear it from the desk, not find it later.
  const demotions = (d.desk && d.desk.demotions) || [];
  if (demotions.length) {
    lines.push('<b>Demoted</b>');
    lines.push(
      `  ${demotions.length} strategy(s) lost their standing on record: ${demotions.map((x) => esc(x.id)).join(', ')}`
    );
    for (const dem of demotions.slice(0, 3)) {
      const actor = dem.by ? ` (${dem.by})` : '';
      lines.push(`  ${esc(dem.id)}${esc(actor)} — ${esc(dem.reason || 'no reason recorded')}`);
    }
    lines.push('');
  }

  if (d.brief) {
    // The brief is quoted as written, and it is dated: a brief older than
    // the current book state is marked, so the owner is never left
    // believing a morning read is the current one.
    const written = d.brief.writtenAt ? stamp(d.brief.writtenAt) : 'an unknown time';
    const behind = d.brief.writtenAt && d.bookStateAt && d.brief.writtenAt < d.bookStateAt;
    lines.push(
      `<b>Owner brief</b> (written ${esc(written)}${
        behind ? ` — older than the book state of ${esc(stamp(d.bookStateAt))}, read it as of that time` : ''
      })`
    );
    lines.push(`  ${esc(d.brief.text)}`);
    for (const claim of d.briefClaims || []) {
      lines.push(
        `  ⚠ the brief says ${esc(claim.id)} qualifies for promotion; the registry has it as ${esc(
          claim.status
        )}${claim.notes ? ` (${esc(claim.notes)})` : ''}`
      );
    }
    lines.push('');
  }

  lines.push('<b>Strategies</b>');
  lines.push(
    `  research ${esc(d.strategyCounts.research)} · validated ${esc(d.strategyCounts.validated)} · promoted ${esc(d.strategyCounts.promoted)} · retired ${esc(d.strategyCounts.retired)}`
  );
  for (const s of d.promoted) {
    const m = s.metrics || {};
    lines.push(
      `  live: ${esc(s.name)} (${esc((s.symbols || []).join(', '))}) sharpe ${esc((m.sharpe ?? 0).toFixed(2))}`
    );
  }
  if (d.promotedToday.length) {
    for (const s of d.promotedToday) {
      const oos = (s.metrics || {}).outOfSample || {};
      lines.push(
        `  promoted today: ${esc(s.name)} (${esc((s.symbols || []).join(', '))}) held-out sharpe ${esc((oos.sharpe ?? 0).toFixed(2))} over ${esc(oos.trades || 0)} held-out trades`
      );
    }
  }
  lines.push('');

  if (d.board) {
    const b = d.board;
    lines.push('<b>Office</b>');
    lines.push(
      `  done ${esc(b.byStatus.done || 0)} · in progress ${esc(b.byStatus.in_progress || 0)} · ready ${esc(b.byStatus.ready || 0)} · backlog ${esc(b.byStatus.backlog || 0)} · blocked ${esc(b.byStatus.blocked || 0)}`
    );
    for (const a of b.active.slice(0, 4)) lines.push(`  · ${esc(a.title)} (${esc(a.owner || 'unassigned')})`);
    if (b.blocked.length) {
      lines.push(`  blocked: ${esc(b.blocked.map((x) => x.title).join('; '))}`);
    }
    lines.push(
      `  escalations ${esc(b.escalations)} · decisions waiting ${esc(b.pendingDecisions)}`
    );
    lines.push('');
  }

  const gaps = market.gaps();
  if (gaps.length) {
    lines.push('<b>Known gap</b>');
    for (const g of gaps) {
      lines.push(`  ${esc(g.scope)} — not trading (needs ${esc(g.requires)})`);
    }
    lines.push('');
  }

  lines.push('<i>Simulated capital. No live broker, no real money.</i>');
  let text = lines.join('\n');
  if (text.length > TELEGRAM_MAX) {
    text = `${text.slice(0, TELEGRAM_MAX - 120)}\n\n(truncated — the full digest is in the weekly report)`;
  }
  return { text, data: d };
}

/** The weekly report. Markdown, for a file and for the channel. */
function weeklyReport(board) {
  const d = gather(board);
  const weekAgo = portfolio.navAt(7);
  const weekChange = weekAgo ? d.acct.nav / weekAgo - 1 : null;
  const monthAgo = portfolio.navAt(30);
  const monthChange = monthAgo ? d.acct.nav / monthAgo - 1 : null;

  const lines = [];
  lines.push(`# Virtual Stockbroker — Weekly Report`);
  lines.push('');
  lines.push(`**Week ending ${d.date}** · ${config.capital.currency} ${d.capital.amount.toLocaleString('en-US')} simulated capital`);
  lines.push('');
  lines.push('## Performance');
  lines.push('');
  lines.push('| Measure | Value |');
  lines.push('| --- | --- |');
  lines.push(`| Net asset value | ${idr(d.acct.nav)} |`);
  lines.push(`| Change today | ${pct(d.daily.percent)} |`);
  lines.push(`| Change this week | ${weekChange === null ? 'no mark yet' : pct(weekChange)} |`);
  lines.push(`| Change this month | ${monthChange === null ? 'no mark yet' : pct(monthChange)} |`);
  lines.push(`| Realised P&L | ${idr(d.acct.realizedPnl)} |`);
  lines.push(`| Fees and costs | ${idr(d.acct.feesPaid)} |`);
  lines.push(`| Peak-to-trough drawdown | ${pct(d.risk.drawdownPct)} |`);
  lines.push('');

  lines.push('## Book');
  lines.push('');
  if (!d.positions.length) {
    lines.push('The book is flat. No instrument is held.');
  } else {
    lines.push('| Instrument | Market | Side | Units | Value (IDR) | Unrealised |');
    lines.push('| --- | --- | --- | ---: | ---: | ---: |');
    for (const p of d.positions) {
      lines.push(
        `| ${p.symbol} | ${p.market} | ${p.side} | ${p.units.toFixed(4)} | ${Math.round(p.valueIdr).toLocaleString('en-US')} | ${pct(p.unrealisedPct)} |`
      );
    }
  }
  lines.push('');

  lines.push('## Trading');
  lines.push('');
  if (!d.desk || !d.desk.decisions.length) {
    lines.push('The desk placed no orders on the last run.');
  } else {
    lines.push('| Instrument | Action | Side | Units | Strategy | Reason |');
    lines.push('| --- | --- | --- | ---: | --- | --- |');
    for (const dec of d.desk.decisions) {
      lines.push(
        `| ${dec.symbol} | ${dec.action} | ${dec.side || '—'} | ${Number(dec.units || 0).toFixed(4)} | ${dec.strategyId || '—'} | ${(dec.reason || '').replace(/\|/g, '/')} |`
      );
    }
  }
  lines.push('');

  lines.push('## Promotions');
  lines.push('');
  if (!d.promotedWeek.length) {
    lines.push('No strategy was promoted in the last seven days.');
  } else {
    lines.push('| Instrument | Strategy | Held-out sharpe | Held-out trades |');
    lines.push('| --- | --- | ---: | ---: |');
    for (const s of d.promotedWeek) {
      const oos = (s.metrics || {}).outOfSample || {};
      lines.push(
        `| ${(s.symbols || []).join(', ')} | ${(s.name || s.id).replace(/\|/g, '/')} | ${(oos.sharpe ?? 0).toFixed(2)} | ${oos.trades || 0} |`
      );
    }
  }
  lines.push('');

  // The other half of the promotion record: what lost its standing, and why.
  const weekDemotions = (d.desk && d.desk.demotions) || [];
  lines.push('## Demotions');
  lines.push('');
  if (!weekDemotions.length) {
    lines.push('No strategy has lost its standing on record.');
  } else {
    lines.push('| Strategy | Actor | Reason |');
    lines.push('| --- | --- | --- |');
    for (const dem of weekDemotions) {
      lines.push(
        `| ${(dem.id || '').replace(/\|/g, '/')} | ${(dem.by || '—').replace(/\|/g, '/')} | ${(dem.reason || '').replace(/\|/g, '/')} |`
      );
    }
  }
  lines.push('');

  // The refusals: what the risk engine turned away, and the rule that
  // turned it away.
  const weekRefusals = (d.desk && d.desk.refusals) || [];
  const weekRefusalCount = (d.desk && d.desk.refusalCount) || weekRefusals.length;
  lines.push('## Refused orders');
  lines.push('');
  if (!weekRefusalCount) {
    lines.push('No order has been refused on record.');
  } else {
    lines.push(`${weekRefusalCount} order(s) refused on record.`);
    lines.push('');
    lines.push('| Instrument | Side | Rule | Reason | When |');
    lines.push('| --- | --- | --- | --- | --- |');
    for (const r of weekRefusals) {
      lines.push(
        `| ${(r.symbol || '').replace(/\|/g, '/')} | ${(r.side || '—').replace(/\|/g, '/')} | ${(r.rule || '—').replace(/\|/g, '/')} | ${(r.reason || '').replace(/\|/g, '/')} | ${r.refusedAt ? new Date(r.refusedAt).toISOString().slice(0, 10) : '—'} |`
      );
    }
  }
  lines.push('');

  lines.push('## Risk');
  lines.push('');
  lines.push(`- Gross exposure ${pct(d.risk.grossPct, 1)} of NAV (limit ${pct(d.risk.maxGrossPct, 0)})`);
  lines.push(`- Leverage, capital committed at risk ${d.risk.leverage.toFixed(2)}x (limit ${d.risk.maxLeverage}x)`);
  lines.push(`- Drawdown ${pct(d.risk.drawdownPct, 1)} (limit ${pct(d.risk.maxDrawdownPct, 0)})`);
  lines.push(`- Open positions ${d.risk.openPositions} of ${d.risk.maxOpenPositions} · trades today ${d.risk.tradesToday} of ${d.risk.maxDailyTrades}`);
  lines.push(`- Kill switch ${d.risk.killSwitch ? 'ENGAGED' : 'off'}`);
  lines.push('');

  lines.push('## Research pipeline');
  lines.push('');
  lines.push(`- research ${d.strategyCounts.research} · validated ${d.strategyCounts.validated} · promoted ${d.strategyCounts.promoted} · retired ${d.strategyCounts.retired}`);
  lines.push('');
  if (d.strategies.length) {
    lines.push('| Strategy | Market | Status | Sharpe | OOS Sharpe | Trades | Max DD |');
    lines.push('| --- | --- | --- | ---: | ---: | ---: | ---: |');
    for (const s of d.strategies) {
      const m = s.metrics || {};
      const oos = m.outOfSample || {};
      lines.push(
        `| ${s.name} | ${s.market || '—'} | ${s.status} | ${(m.sharpe ?? 0).toFixed(2)} | ${(oos.sharpe ?? 0).toFixed(2)} | ${m.trades ?? 0} | ${((m.maxDrawdown ?? 0) * 100).toFixed(1)}% |`
      );
    }
    lines.push('');
  }

  if (d.board) {
    const b = d.board;
    lines.push('## Office');
    lines.push('');
    lines.push(`- ${b.total} tasks: done ${b.byStatus.done || 0}, in progress ${b.byStatus.in_progress || 0}, ready ${b.byStatus.ready || 0}, backlog ${b.byStatus.backlog || 0}, blocked ${b.byStatus.blocked || 0}`);
    lines.push(`- Open escalations ${b.escalations} · decisions waiting for the owner ${b.pendingDecisions}`);
    if (b.blocked.length) {
      lines.push('- Blocked:');
      for (const x of b.blocked) lines.push(`  - ${x.title} — ${x.reason || 'no reason recorded'}`);
    }
    lines.push('');
  }

  lines.push('## Standing constraints');
  lines.push('');
  lines.push('- Simulated capital only. No live broker, no real money, no real-money credentials in this office.');
  lines.push('- No strategy may open risk until it is independently validated and promoted.');
  lines.push('- Hard limits are enforced in code. An agent cannot raise a limit or approve its own order.');
  lines.push('');

  const markdown = lines.join('\n');
  const file = path.join(REPORT_DIR, `weekly-${d.date}.md`);
  fs.writeFileSync(file, markdown, 'utf8');
  return { markdown, file, data: d };
}

/**
 * The weekly report, as the owner reads it on the channel.
 *
 * The full report is a markdown file; the channel carries the numbers that
 * decide whether the owner needs to open it. Nothing here is estimated: each
 * figure comes from the same gathered state the file is written from.
 */
function weeklyDigest(board) {
  const d = gather(board);
  const weekAgo = portfolio.navAt(7);
  const monthAgo = portfolio.navAt(30);
  const lines = [];
  lines.push('<b>Virtual Stockbroker — Weekly Report</b>');
  lines.push(`Week ending ${esc(d.date)} · ${esc(config.capital.currency)} ${esc(d.capital.amount.toLocaleString('en-US'))} simulated capital`);
  lines.push('');
  lines.push(
    `<b>NAV</b> ${esc(idr(d.acct.nav))} · week ${esc(weekAgo ? pct(d.acct.nav / weekAgo - 1) : 'no mark yet')} · month ${esc(monthAgo ? pct(d.acct.nav / monthAgo - 1) : 'no mark yet')}`
  );
  lines.push(`Realised ${esc(idr(d.acct.realizedPnl))} · Fees ${esc(idr(d.acct.feesPaid))}`);
  lines.push('');
  lines.push('<b>Book</b>');
  if (!d.positions.length) {
    lines.push('  flat — no instrument held');
  } else {
    for (const p of d.positions) {
      lines.push(
        `  ${esc(p.symbol)} ${esc(p.side)} ${esc(p.units.toFixed(4))} · ${esc(idr(p.valueIdr))} · ${esc(pct(p.unrealisedPct))}`
      );
    }
  }
  lines.push('');
  lines.push('<b>Risk</b>');
  lines.push(
    `  Gross ${esc(pct(d.risk.grossPct, 1))} / ${esc(pct(d.risk.maxGrossPct, 0))} · Leverage, committed ${esc(d.risk.leverage.toFixed(2))}x / ${esc(d.risk.maxLeverage)}x · Drawdown ${esc(pct(d.risk.drawdownPct, 1))} / ${esc(pct(d.risk.maxDrawdownPct, 0))}`
  );
  lines.push(
    `  Positions ${esc(d.risk.openPositions)} / ${esc(d.risk.maxOpenPositions)} · Trades today ${esc(d.risk.tradesToday)} / ${esc(d.risk.maxDailyTrades)} · Kill switch ${d.risk.killSwitch ? 'ENGAGED' : 'off'}`
  );
  lines.push('');
  const weeklyDemotions = (d.desk && d.desk.demotions) || [];
  if (weeklyDemotions.length) {
    lines.push('<b>Demoted</b>');
    lines.push(
      `  ${weeklyDemotions.length} strategy(s) lost their standing on record: ${weeklyDemotions.map((x) => esc(x.id)).join(', ')}`
    );
    for (const dem of weeklyDemotions.slice(0, 3)) {
      const actor = dem.by ? ` (${dem.by})` : '';
      lines.push(`  ${esc(dem.id)}${esc(actor)} — ${esc(dem.reason || 'no reason recorded')}`);
    }
    lines.push('');
  }
  const weeklyRefusals = (d.desk && d.desk.refusals) || [];
  const weeklyRefusalCount = (d.desk && d.desk.refusalCount) || weeklyRefusals.length;
  if (weeklyRefusalCount) {
    lines.push('<b>Refused orders</b>');
    lines.push(`  ${weeklyRefusalCount} order(s) refused on record`);
    for (const r of weeklyRefusals.slice(0, 3)) {
      lines.push(
        `  ${esc(r.symbol)} ${esc(r.side || '')} — ${esc(r.rule || 'refused')}: ${esc(r.reason || '')}`
      );
    }
    lines.push('');
  }
  lines.push('<b>Research pipeline</b>');
  lines.push(
    `  research ${esc(d.strategyCounts.research)} · validated ${esc(d.strategyCounts.validated)} · promoted ${esc(d.strategyCounts.promoted)} · retired ${esc(d.strategyCounts.retired)}`
  );
  for (const s of d.strategies) {
    const m = s.metrics || {};
    const oos = m.outOfSample || {};
    lines.push(
      `  ${esc(s.name)} — ${esc(s.status)} · sharpe ${esc((m.sharpe ?? 0).toFixed(2))} · oos ${esc((oos.sharpe ?? 0).toFixed(2))} · trades ${esc(m.trades ?? 0)} · dd ${esc(((m.maxDrawdown ?? 0) * 100).toFixed(1))}%`
    );
  }
  lines.push('');
  if (d.board) {
    const b = d.board;
    lines.push('<b>Office</b>');
    lines.push(
      `  ${esc(b.total)} tasks · done ${esc(b.byStatus.done || 0)} · in progress ${esc(b.byStatus.in_progress || 0)} · ready ${esc(b.byStatus.ready || 0)} · backlog ${esc(b.byStatus.backlog || 0)} · blocked ${esc(b.byStatus.blocked || 0)}`
    );
    lines.push(
      `  escalations ${esc(b.escalations)} · decisions waiting ${esc(b.pendingDecisions)}`
    );
    for (const x of b.blocked) {
      lines.push(`  blocked: ${esc(x.title)} — ${esc(x.reason || 'no reason recorded')}`);
    }
    lines.push('');
  }
  const gaps = market.gaps();
  if (gaps.length) {
    lines.push('<b>Known gap</b>');
    for (const g of gaps) {
      lines.push(`  ${esc(g.scope)} — not trading (needs ${esc(g.requires)})`);
    }
    lines.push('');
  }
  lines.push('<i>Simulated capital. No live broker, no real money.</i>');
  return { text: lines.join('\n'), data: d };
}

module.exports = {
  REPORT_DIR,
  TELEGRAM_MAX,
  gather,
  boardSummary,
  dailyDigest,
  weeklyDigest,
  weeklyReport,
};

// ------------------------------------------------------------------ CLI
// The office's agents read the digest through this. The board is optional:
// without it the report still carries the money and the risk.
if (require.main === module) {
  const cmd = process.argv[2] || 'digest';
  if (cmd === 'digest') {
    console.log(dailyDigest(null).text);
  } else if (cmd === 'weekly') {
    const r = weeklyReport(null);
    console.log(r.markdown);
    console.error(`\nwritten: ${r.file}`);
  } else {
    console.error(`unknown command ${cmd}`);
    process.exitCode = 2;
  }
}
