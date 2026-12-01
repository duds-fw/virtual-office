'use strict';
/**
 * risk-engine.js — the hard limits of the Virtual Stockbroker Company.
 *
 * This is the part of the business that is code and not judgement. Every
 * order is measured against it before it is filled, and the result is
 * recorded on the order. An agent can ask for anything; it cannot change a
 * limit, cannot raise one, and cannot mark its own order as approved.
 *
 * The rules come from business-config.js, so the limits the owner is told
 * about are the limits that are enforced.
 *
 * Two kinds of rule live here:
 *
 *   violation  the order is refused
 *   warning    the order is allowed, but the office is told about it
 *
 * A rule that reduces risk — closing a position, cutting a loss — is never
 * blocked by a limit that only limits new risk. An office that cannot cut
 * its own losses is worse than one that takes too much.
 */

const fs = require('fs');
const path = require('path');
const config = require('./business-config');
const clock = require('./business-clock');
const portfolio = require('./portfolio');

const { STATE: STATE_DIR } = require('./site-paths');
const KILL_SWITCH = path.join(STATE_DIR, config.risk.killSwitchFile);

/** Is the kill switch thrown? Its presence stops all new risk. */
function killSwitchEngaged() {
  return fs.existsSync(KILL_SWITCH);
}

/** Throw or release the kill switch. Used by the office, never by an agent. */
function setKillSwitch(engaged, reason = '') {
  if (engaged) {
    fs.writeFileSync(
      KILL_SWITCH,
      JSON.stringify({ engagedAt: Date.now(), reason }, null, 2),
      'utf8'
    );
  } else if (fs.existsSync(KILL_SWITCH)) {
    fs.unlinkSync(KILL_SWITCH);
  }
  return { engaged: killSwitchEngaged(), reason };
}

/** How many trades were placed today. */
function tradesToday(state) {
  const today = clock.dateKey();
  return state.orders.filter((o) => clock.dateKey(o.createdAt) === today).length;
}

/**
 * The strategies that may open risk.
 *
 * A strategy earns the right to trade by being validated and promoted, which
 * is a decision the risk engine can read but no agent can make for itself.
 */
function approvedStrategies() {
  const file = path.join(STATE_DIR, 'strategies.json');
  if (!fs.existsSync(file)) return [];
  try {
    const body = JSON.parse(fs.readFileSync(file, 'utf8'));
    const list = Array.isArray(body) ? body : body.strategies || [];
    return list.filter((s) => s && s.status === 'promoted');
  } catch (e) {
    return [];
  }
}

/**
 * The promoted strategy that stands behind an order, with the promotion
 * evidence the check saw.
 *
 * The approval has to be self-contained: the id of the strategy and the
 * moment it was promoted are read here, at check time, so the order can be
 * audited against the promotion without a free-text reason or a registry
 * that may have changed since. When no promoted strategy stands behind the
 * order, the same shape says so rather than being absent.
 */
function backingStrategy(intent) {
  const promoted = approvedStrategies();
  const found =
    intent && intent.strategyId ? promoted.find((s) => s.id === intent.strategyId) : null;
  return {
    id: found ? found.id : null,
    promotedAt: found && found.promotedAt ? found.promotedAt : null,
    promotedBy: found && found.promotedBy ? found.promotedBy : null,
  };
}

/**
 * Check one order against every limit.
 *
 * Returns the verdict and the list of what was measured, so the rejection
 * can be explained to the owner and audited later. It does not place the
 * order; the caller does that only when `allowed` is true.
 */
function checkOrder(intent, { account = null } = {}) {
  const acct = account || portfolio.account();
  const limits = config.risk;
  const violations = [];
  const warnings = [];
  const measured = {};
  // The strategy behind the order is read once, here, so the approval and
  // the rule below can never disagree about it.
  const backing = backingStrategy(intent);

  const state = portfolio.load();
  const existing = portfolio.positionOf(state, intent.symbol);
  // Only a close reduces: an opposite-side order whose units do not exceed
  // the units held. Every other order — a new position, a same-side add, a
  // flip past the units held — puts more exposure on the book than it had.
  const reduces =
    existing && existing.side !== intent.side && Math.abs(intent.units) <= existing.units + 1e-12;

  // The price the order is measured at and filled at.
  //
  // A position the office holds can always be cut: a market that cannot
  // price the symbol does not stop a close. The order falls back to the
  // price the book carries for the position, the fallback is recorded on
  // the order, and the office is told the market could not price it. An
  // order that opens or enlarges risk still needs a real price — without
  // one there is no notional to measure against a limit.
  const marketPrice = portfolio.priceIdr(intent.symbol);
  let price = marketPrice;
  let priceSource = 'market';
  if (!price && reduces) {
    price = portfolio.fallbackPriceIdr(state, intent.symbol);
    priceSource = price ? 'book_value' : 'none';
  }
  if (!price) {
    violations.push({
      rule: 'priceable',
      severity: 'violation',
      detail: `no current price for ${intent.symbol}`,
    });
    return { allowed: false, violations, warnings, measured, backingStrategy: backing };
  }
  measured.priceSource = priceSource;
  measured.priceIdr = price.idr;
  if (priceSource !== 'market') {
    warnings.push({
      rule: 'stale_price',
      detail: `no current price for ${intent.symbol}; the close is priced at the book's ${Math.round(price.idr)} IDR`,
    });
  }

  const notional = Math.abs(intent.units * price.idr);
  measured.orderNotionalIdr = notional;
  measured.nav = acct.nav;
  measured.drawdownPct = acct.drawdownPct;
  measured.reduceOnly = reduces;

  // --- the kill switch stops every new order -------------------------
  // It never blocks an order that cuts risk: the office must always be
  // able to close what it carries (docs/business-mandate.md, "The kill
  // switch"). A switch that traps the office inside its positions is a
  // switch that holds the loss as surely as any position does.
  if (killSwitchEngaged() && !reduces) {
    violations.push({
      rule: 'kill_switch',
      severity: 'violation',
      detail: 'the risk kill switch is engaged; no new order is accepted',
    });
  }

  // --- only a promoted strategy may open or enlarge risk ---------------
  // A same-side add is not a new position, but it carries the same
  // notional, so the risk it adds needs a promoted strategy behind it
  // exactly as an opening does.
  if (!reduces) {
    const promoted = approvedStrategies().map((s) => s.id);
    if (!backing.id) {
      violations.push({
        rule: 'approved_strategy',
        severity: 'violation',
        detail: intent.strategyId
          ? `strategy "${intent.strategyId}" is not promoted; promoted: ${promoted.join(', ') || 'none'}`
          : 'order names no strategy; only a promoted strategy may open risk',
      });
    }
  }

  // The day's change is measured once, here: the loss brake, the measured
  // figure and the early warning all read the same number.
  const daily = portfolio.dailyChange();

  // --- portfolio-level risk state --------------------------------------
  if (!reduces) {
    if (acct.drawdownPct >= limits.maxDrawdownPct) {
      violations.push({
        rule: 'max_drawdown',
        severity: 'violation',
        detail: `drawdown ${(acct.drawdownPct * 100).toFixed(2)}% is at or past the ${(limits.maxDrawdownPct * 100).toFixed(0)}% limit`,
        value: acct.drawdownPct,
        limit: limits.maxDrawdownPct,
      });
    }
    measured.dailyChangePct = daily.percent;
    if (daily.percent <= -limits.maxDailyLossPct) {
      violations.push({
        rule: 'max_daily_loss',
        severity: 'violation',
        detail: `today's loss ${(daily.percent * 100).toFixed(2)}% is at or past the ${(limits.maxDailyLossPct * 100).toFixed(0)}% limit`,
        value: daily.percent,
        limit: limits.maxDailyLossPct,
      });
    }
  }

  // --- one order -------------------------------------------------------
  if (!reduces) {
    const orderPct = acct.nav > 0 ? notional / acct.nav : 1;
    measured.orderPctOfNav = orderPct;
    if (orderPct > limits.maxOrderNotionalPct + 1e-9) {
      violations.push({
        rule: 'max_order_notional',
        severity: 'violation',
        detail: `order is ${(orderPct * 100).toFixed(2)}% of NAV; the limit is ${(limits.maxOrderNotionalPct * 100).toFixed(0)}%`,
        value: orderPct,
        limit: limits.maxOrderNotionalPct,
      });
    }
    if (notional < limits.minNotionalIdr) {
      violations.push({
        rule: 'min_notional',
        severity: 'violation',
        detail: `order notional ${Math.round(notional)} IDR is below the ${limits.minNotionalIdr} IDR floor`,
        value: notional,
        limit: limits.minNotionalIdr,
      });
    }
  }

  // --- one position ----------------------------------------------------
  // The measured figure is recorded whatever the order is, so the approval
  // carries the evidence either way. The limit itself never blocks a
  // reduce: a position that has grown past the cap has to be cut, and the
  // only way to cut it is to let the order out.
  const positionValue = existing ? Math.abs(existing.units * price.idr) : 0;
  const postPositionValue = reduces
    ? Math.max(0, positionValue - notional)
    : positionValue + notional;
  const positionPct = acct.nav > 0 ? postPositionValue / acct.nav : 1;
  measured.postPositionPctOfNav = positionPct;
  if (!reduces && positionPct > limits.maxPositionPct + 1e-9) {
    violations.push({
      rule: 'max_position_pct',
      severity: 'violation',
      detail: `${intent.symbol} would be ${(positionPct * 100).toFixed(2)}% of NAV; the limit is ${(limits.maxPositionPct * 100).toFixed(0)}%`,
      value: positionPct,
      limit: limits.maxPositionPct,
    });
  }

  // --- the whole book ---------------------------------------------------
  const postGross = acct.gross - (reduces ? notional : 0) + (reduces ? 0 : notional);
  const grossPct = acct.nav > 0 ? postGross / acct.nav : 1;
  measured.postGrossPctOfNav = grossPct;
  if (!reduces && grossPct > limits.maxGrossExposurePct + 1e-9) {
    violations.push({
      rule: 'max_gross_exposure',
      severity: 'violation',
      detail: `gross exposure would be ${(grossPct * 100).toFixed(2)}% of NAV; the limit is ${(limits.maxGrossExposurePct * 100).toFixed(0)}%`,
      value: grossPct,
      limit: limits.maxGrossExposurePct,
    });
  }

  // --- leverage: the capital committed at risk --------------------------
  // Leverage is the capital the office has committed against the positions
  // it holds — what it paid for the units it still holds — measured against
  // net asset value. It is not the market value of the book: a position
  // that has fallen is still capital at risk, and that is exactly what this
  // limit is for.
  //
  // The whole-book rule above caps the market value of the book at 100% of
  // NAV. This line bites when the market has fallen far enough that the
  // capital behind the positions is more than twice what the owner has
  // left — a book that can no longer be unwound without the loss
  // compounding. It adds a backstop; it never loosens the ceiling above,
  // because both limits have to hold.
  const committed = Number(acct.committedNotional) || 0;
  const committedDelta = reduces
    ? -Math.abs(intent.units * existing.avgPriceIdr)
    : notional;
  const postCommitted = committed + committedDelta;
  const leverage = acct.nav > 0 ? postCommitted / acct.nav : 0;
  measured.committedNotionalIdr = committed;
  measured.postCommittedNotionalIdr = postCommitted;
  measured.postLeverage = leverage;
  if (!reduces && leverage > limits.maxLeverage + 1e-9) {
    violations.push({
      rule: 'max_leverage',
      severity: 'violation',
      detail: `capital committed at risk would be ${leverage.toFixed(2)}x NAV; the limit is ${limits.maxLeverage}x`,
      value: leverage,
      limit: limits.maxLeverage,
    });
  }

  // --- how many positions ----------------------------------------------
  const postPositions = reduces
    ? acct.openPositions - (existing && Math.abs(intent.units) >= existing.units - 1e-12 ? 1 : 0)
    : acct.openPositions + (existing ? 0 : 1);
  measured.postOpenPositions = postPositions;
  if (postPositions > limits.maxOpenPositions) {
    violations.push({
      rule: 'max_open_positions',
      severity: 'violation',
      detail: `the book would hold ${postPositions} positions; the limit is ${limits.maxOpenPositions}`,
      value: postPositions,
      limit: limits.maxOpenPositions,
    });
  }

  // --- turnover ---------------------------------------------------------
  const today = tradesToday(state);
  measured.tradesToday = today;
  if (!reduces && today >= limits.maxDailyTrades) {
    violations.push({
      rule: 'max_daily_trades',
      severity: 'violation',
      detail: `${today} trades today; the limit is ${limits.maxDailyTrades}`,
      value: today,
      limit: limits.maxDailyTrades,
    });
  }

  // --- warnings: near a limit is worth knowing about --------------------
  const near = (value, limit, ratio = 0.8) => limit > 0 && value / limit >= ratio;
  if (near(positionPct, limits.maxPositionPct)) {
    warnings.push({
      rule: 'near_max_position',
      detail: `${intent.symbol} would be at ${(positionPct * 100).toFixed(1)}% of NAV, close to the ${(limits.maxPositionPct * 100).toFixed(0)}% limit`,
    });
  }
  if (near(grossPct, limits.maxGrossExposurePct)) {
    warnings.push({
      rule: 'near_max_gross',
      detail: `gross exposure would be ${(grossPct * 100).toFixed(1)}% of NAV, close to the ${(limits.maxGrossExposurePct * 100).toFixed(0)}% limit`,
    });
  }
  // The day's loss is measured on its own: the office has to know that the
  // day is nearly spent, whether or not this order adds risk. Only a loss
  // counts: a day that is up is not close to the limit.
  const dailyLoss = Math.max(0, -daily.percent);
  if (near(dailyLoss, limits.maxDailyLossPct)) {
    warnings.push({
      rule: 'near_daily_loss',
      detail: `today's loss is ${(dailyLoss * 100).toFixed(2)}%, close to the ${(limits.maxDailyLossPct * 100).toFixed(0)}% limit`,
    });
  }

  return {
    allowed: violations.length === 0,
    violations,
    warnings,
    measured,
    checkedAt: Date.now(),
    // The price the check measured the order at, and where that price came
    // from. It travels to the fill so the order that was measured is the
    // order that is booked.
    price,
    priceSource,
    // The strategy that stands behind the order, and the promotion the check
    // saw. It travels with the approval, so the order carries its own
    // evidence.
    backingStrategy: backing,
  };
}

/**
 * Check an order and, when it passes, place it.
 *
 * The one path from intent to fill. Nothing else in the office calls
 * `portfolio.executeOrder` with new risk, so this cannot be stepped around.
 */
function submitOrder(intent, { source = 'office' } = {}) {
  const verdict = checkOrder(intent);
  if (!verdict.allowed) {
    // A refused order leaves a record. The mandate says a rejected order is
    // reported, never hidden, and an order that was never written leaves
    // nothing behind to report.
    const refusal = portfolio.recordRefusal(intent, verdict, { source });
    return { ok: false, reason: 'risk_rejected', verdict, refusal };
  }
  const result = portfolio.executeOrder(intent, {
    source,
    // The price the check measured the order at. A close the market cannot
    // price is filled at the price the check resolved, so the approval and
    // the fill cannot disagree.
    price: verdict.price,
    riskApproval: {
      checkedAt: verdict.checkedAt,
      warnings: verdict.warnings,
      measured: verdict.measured,
      // The approval carries the strategy that stands behind the order and
      // the promotion evidence the check saw.
      backingStrategy: verdict.backingStrategy,
    },
  });
  return { ...result, verdict };
}

module.exports = {
  KILL_SWITCH,
  killSwitchEngaged,
  setKillSwitch,
  checkOrder,
  submitOrder,
  approvedStrategies,
  tradesToday,
};

// ------------------------------------------------------------------ CLI
// The office's agents read the risk state through this. It reports; it does
// not decide, and it cannot change a limit.
if (require.main === module) {
  const cmd = process.argv[2] || 'report';
  const acct = portfolio.account();
  const daily = portfolio.dailyChange();
  const promoted = approvedStrategies();
  if (cmd === 'report') {
    console.log(
      JSON.stringify(
        {
          killSwitch: killSwitchEngaged(),
          nav: acct.nav,
          cash: acct.cash,
          gross: acct.gross,
          grossPctOfNav: acct.nav > 0 ? acct.gross / acct.nav : 0,
          committedNotional: acct.committedNotional,
          leverage: acct.leverage,
          drawdownPct: acct.drawdownPct,
          dailyChangePct: daily.percent,
          openPositions: acct.openPositions,
          tradesToday: tradesToday(portfolio.load()),
          limits: config.risk,
          positions: acct.positions.map((p) => ({
            symbol: p.symbol,
            side: p.side,
            units: p.units,
            valueIdr: p.valueIdr,
            pctOfNav: acct.nav > 0 ? Math.abs(p.valueIdr) / acct.nav : 0,
          })),
          promotedStrategies: promoted.map((s) => ({ id: s.id, name: s.name, symbols: s.symbols })),
        },
        null,
        2
      )
    );
  } else if (cmd === 'check') {
    const intent = {
      symbol: process.argv[3],
      side: process.argv[4] || 'buy',
      units: Number(process.argv[5]),
      strategyId: process.argv[6] || undefined,
    };
    const verdict = checkOrder(intent);
    console.log(JSON.stringify(verdict, null, 2));
    if (!verdict.allowed) process.exitCode = 1;
  } else {
    console.error(`unknown command ${cmd}`);
    process.exitCode = 2;
  }
}
